import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { marked } from "marked";

const ROOT = resolve(import.meta.dirname, "..");
const DOCS_DIR = resolve(ROOT, "src/content/docs");
const DIAGRAMS_DIR = resolve(ROOT, "src/assets/diagrams");
const OUT_FILE = resolve(ROOT, "src/data/docs.generated.ts");

/** Canonical navigation structure matching the original Starlight v1 sidebar. */
export const NAV_TREE = [
  { type: "link", label: "Home", slug: "index" },
  { type: "link", label: "Cheat sheet", slug: "cheat-sheet", highlight: true },
  { type: "link", label: "What is git?", slug: "what-is-git" },
  {
    type: "group",
    label: "Alternatives to Git",
    items: [
      { label: "Git vs Fossil", slug: "alternatives/fossil" },
      { label: "Git vs Mercurial", slug: "alternatives/mercurial" },
    ],
  },
  {
    type: "group",
    label: "Tutorial",
    items: [{ label: "Getting started", slug: "getting-started" }],
  },
  {
    type: "group",
    label: "How-to guides",
    items: [
      { label: "Put my project on GitHub", slug: "how-to/put-project-on-github" },
      { label: "Create a new branch", slug: "how-to/create-a-branch" },
      { label: "See what I changed", slug: "how-to/see-what-changed" },
      { label: "Undo my last commit", slug: "how-to/undo-last-commit" },
      { label: "Fix typo in last commit", slug: "how-to/fix-typo-in-last-commit" },
    ],
  },
  {
    type: "group",
    label: "Reference: commands",
    items: [
      { label: "status", slug: "commands/status" },
      { label: "add", slug: "commands/add" },
      { label: "commit", slug: "commands/commit" },
      { label: "push", slug: "commands/push" },
      { label: "pull", slug: "commands/pull" },
      { label: "branch", slug: "commands/branch" },
      { label: "checkout / switch", slug: "commands/checkout" },
      { label: "merge", slug: "commands/merge" },
      { label: "log", slug: "commands/log" },
      { label: "diff", slug: "commands/diff" },
      { label: "clone", slug: "commands/clone" },
    ],
  },
  {
    type: "group",
    label: "Explanation",
    items: [
      { label: "How the commands fit together", slug: "workflow" },
      { label: "Why Git feels hard", slug: "why-git-feels-hard" },
      { label: "Background — how Git got this way", slug: "background" },
      { label: "About this site", slug: "about-this-site" },
    ],
  },
];

const DIAGRAM_MAP = {
  workflow: {
    file: "workflow.svg",
    caption: "Overview of how Git commands connect from clone through daily loop, branches, and inspection.",
    matchKey: "subgraph daily",
  },
  "simple-vs-steps": {
    file: "simple-vs-steps.svg",
    caption: "One goal (“save my work and send it”) splits into three commands: add, commit, and push.",
    matchKey: "Save my work and send it",
  },
};

function slugToPath(slug) {
  return slug === "index" ? "/" : `/${slug}/`;
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { meta: {}, body: normalized };
  }
  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) {
    return { meta: {}, body: normalized };
  }
  const fmText = normalized.slice(4, end);
  const body = normalized.slice(end + 5).trim();
  const meta = {};
  for (const line of fmText.split("\n")) {
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    let val = line.slice(colon + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (val === "true") val = true;
    else if (val === "false") val = false;
    meta[key] = val;
  }
  return { meta, body };
}

function loadDiagrams() {
  const result = {};
  for (const [id, info] of Object.entries(DIAGRAM_MAP)) {
    const svg = readFileSync(resolve(DIAGRAMS_DIR, info.file), "utf8").trim();
    result[id] = { id, svg, caption: info.caption };
  }
  return result;
}

function flattenNav() {
  const out = [];
  for (const entry of NAV_TREE) {
    if (entry.type === "link") {
      out.push({
        slug: entry.slug,
        label: entry.label,
        path: slugToPath(entry.slug),
        section: entry.slug === "cheat-sheet" ? "Reference" : entry.slug === "index" ? "Overview" : "Explanation",
        highlight: Boolean(entry.highlight),
      });
    } else {
      for (const item of entry.items) {
        out.push({
          slug: item.slug,
          label: item.label,
          path: slugToPath(item.slug),
          section: entry.label,
          highlight: false,
        });
      }
    }
  }
  return out;
}

function stripMarkdownToPlain(md) {
  return md
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-z]*\n?/gi, " "))
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_`~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function compileMarkdown(body, diagrams) {
  const headings = [];
  const usedIds = new Map();
  const segments = [];
  let htmlBuffer = "";
  let staticHtml = "";

  const tokens = marked.lexer(body, { gfm: true, breaks: false });

  const flushHtml = () => {
    const trimmed = htmlBuffer.trim();
    if (trimmed) {
      segments.push({ type: "html", html: trimmed });
      htmlBuffer = "";
    }
  };

  const makeRenderer = () => {
    const r = new marked.Renderer();
    r.heading = function ({ tokens: hTokens, depth }) {
      const inner = this.parser.parseInline(hTokens);
      const plain = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
      let id = slugifyHeading(plain) || `section-${headings.length + 1}`;
      const count = usedIds.get(id) ?? 0;
      usedIds.set(id, count + 1);
      if (count > 0) id = `${id}-${count + 1}`;
      if (depth === 2 || depth === 3) {
        headings.push({ depth, id, text: plain });
      }
      return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
    };
    r.table = function (token) {
      const tableHtml = marked.Renderer.prototype.table.call(this, token);
      return `<div class="gg-table-wrap">${tableHtml}</div>\n`;
    };
    return r;
  };

  const renderer = makeRenderer();

  for (const tok of tokens) {
    if (tok.type === "code") {
      if ((tok.lang || "").trim().toLowerCase() === "mermaid") {
        let diagId = null;
        for (const [id, info] of Object.entries(DIAGRAM_MAP)) {
          if (tok.text.includes(info.matchKey)) {
            diagId = id;
            break;
          }
        }
        if (diagId && diagrams[diagId]) {
          flushHtml();
          segments.push({ type: "diagram", id: diagId, caption: diagrams[diagId].caption });
          staticHtml += `<figure class="gg-diagram-figure"><div class="gg-diagram-svg">${diagrams[diagId].svg}</div><figcaption>${escapeHtml(diagrams[diagId].caption)}</figcaption></figure>\n`;
          continue;
        }
      }
      flushHtml();
      const lang = (tok.lang || "bash").trim();
      segments.push({ type: "code", lang, code: tok.text });
      staticHtml += `<pre><code class="language-${escapeHtml(lang)}">${escapeHtml(tok.text)}</code></pre>\n`;
      continue;
    }

    const rendered = marked.parser([tok], { renderer, gfm: true, breaks: false });
    htmlBuffer += rendered;
    staticHtml += rendered;
  }

  flushHtml();
  return { headings, segments, staticHtml: staticHtml.trim() };
}

function main() {
  const diagrams = loadDiagrams();
  const flat = flattenNav();
  const pages = [];

  for (let i = 0; i < flat.length; i++) {
    const entry = flat[i];
    const mdPath = resolve(DOCS_DIR, `${entry.slug}.md`);
    const raw = readFileSync(mdPath, "utf8");
    const { meta, body } = parseFrontmatter(raw);
    const { headings, segments, staticHtml } = compileMarkdown(body, diagrams);
    const prev = i > 0 ? { label: flat[i - 1].label, path: flat[i - 1].path } : null;
    const next = i < flat.length - 1 ? { label: flat[i + 1].label, path: flat[i + 1].path } : null;

    pages.push({
      slug: entry.slug,
      path: entry.path,
      title: String(meta.title || entry.label),
      navLabel: entry.label,
      description: String(meta.description || ""),
      section: entry.section,
      isSplash: meta.template === "splash",
      showToc: meta.tableOfContents !== false && meta.template !== "splash",
      headings,
      segments,
      staticHtml,
      plainText: stripMarkdownToPlain(`${meta.title || ""} ${meta.description || ""} ${body}`),
      prev,
      next,
    });
  }

  const output = `/* Auto-generated by scripts/build-docs.mjs — do not edit by hand. */

export interface DocHeading {
  depth: number;
  id: string;
  text: string;
}

export type DocSegment =
  | { type: "html"; html: string }
  | { type: "code"; lang: string; code: string }
  | { type: "diagram"; id: string; caption: string };

export interface DocLink {
  label: string;
  path: string;
}

export interface DocPage {
  slug: string;
  path: string;
  title: string;
  navLabel: string;
  description: string;
  section: string;
  isSplash: boolean;
  showToc: boolean;
  headings: DocHeading[];
  segments: DocSegment[];
  staticHtml: string;
  plainText: string;
  prev: DocLink | null;
  next: DocLink | null;
}

export interface NavLinkEntry {
  type: "link";
  label: string;
  slug: string;
  path: string;
  highlight?: boolean;
}

export interface NavGroupEntry {
  type: "group";
  label: string;
  items: { label: string; slug: string; path: string }[];
}

export type NavEntry = NavLinkEntry | NavGroupEntry;

export interface DiagramAsset {
  id: string;
  svg: string;
  caption: string;
}

export const NAV_TREE: NavEntry[] = ${JSON.stringify(
    NAV_TREE.map((entry) =>
      entry.type === "link"
        ? { ...entry, path: slugToPath(entry.slug) }
        : { ...entry, items: entry.items.map((item) => ({ ...item, path: slugToPath(item.slug) })) },
    ),
    null,
    2,
  )};

export const DIAGRAMS: Record<string, DiagramAsset> = ${JSON.stringify(diagrams, null, 2)};

export const DOC_PAGES: DocPage[] = ${JSON.stringify(pages, null, 2)};

export const DOC_PAGES_BY_PATH: Record<string, DocPage> = Object.fromEntries(
  DOC_PAGES.map((p) => [p.path, p]),
);
`;

  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, output, "utf8");
  console.log(`Built ${pages.length} documentation pages and ${Object.keys(diagrams).length} themed SVG diagrams.`);
}

main();
