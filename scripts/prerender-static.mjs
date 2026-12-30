import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = resolve(ROOT, "dist");
const SITE_URL = "https://git-gud.devcentr.org";
const TODAY = new Date().toISOString().slice(0, 10);

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function loadGeneratedData() {
  const src = readFileSync(resolve(ROOT, "src/data/docs.generated.ts"), "utf8");
  const extract = (name) => {
    const marker = `export const ${name}:`;
    const start = src.indexOf(marker);
    if (start === -1) throw new Error(`Could not find ${name} in docs.generated.ts`);
    const eq = src.indexOf("=", start);
    const jsonStart = src.indexOf(src[eq + 1] === " " ? src[eq + 2] : src[eq + 1], eq + 1);
    const endMarker = src.indexOf(";\n", jsonStart);
    return JSON.parse(src.slice(jsonStart, endMarker));
  };
  return {
    navTree: extract("NAV_TREE"),
    pages: extract("DOC_PAGES"),
  };
}

function findFontPreloads() {
  const assetsDir = resolve(DIST, "assets");
  if (!existsSync(assetsDir)) return [];
  const files = readdirSync(assetsDir);
  const picks = [];
  for (const prefix of ["inter-latin-wght-normal", "jetbrains-mono-latin-wght-normal"]) {
    const match = files.find((f) => f.startsWith(prefix) && f.endsWith(".woff2"));
    if (match) {
      picks.push(`<link rel="preload" as="font" type="font/woff2" href="/assets/${match}" crossorigin />`);
    }
  }
  return picks;
}

function renderNavHtml(navTree, activePath) {
  const parts = ['<nav aria-label="Documentation">'];
  parts.push("<ul>");
  for (const entry of navTree) {
    if (entry.type === "link") {
      const cur = entry.path === activePath ? ' aria-current="page"' : "";
      parts.push(`<li><a href="${entry.path}"${cur}>${escapeHtml(entry.label)}</a></li>`);
    } else {
      parts.push(`<li><strong>${escapeHtml(entry.label)}</strong><ul>`);
      for (const item of entry.items) {
        const cur = item.path === activePath ? ' aria-current="page"' : "";
        parts.push(`<li><a href="${item.path}"${cur}>${escapeHtml(item.label)}</a></li>`);
      }
      parts.push("</ul></li>");
    }
  }
  parts.push("</ul></nav>");
  return parts.join("");
}

function buildJsonLd(page) {
  const canonical = `${SITE_URL}${page.path}`;
  const graph = [
    {
      "@type": "Organization",
      name: "DevCentr",
      url: "https://devcentr.org/",
    },
    {
      "@type": "WebSite",
      name: "Git-GUD",
      alternateName: "Git Guided Usage Document",
      url: `${SITE_URL}/`,
      description:
        "A complete Git reference in simple words. Tutorials, how-to guides, and command reference.",
    },
  ];

  const breadcrumbs = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Git-GUD",
      item: `${SITE_URL}/`,
    },
  ];

  if (page.slug !== "index") {
    breadcrumbs.push({
      "@type": "ListItem",
      position: 2,
      name: page.title,
      item: canonical,
    });
    graph.push({
      "@type": "TechArticle",
      headline: page.title,
      description: page.description,
      url: canonical,
      inLanguage: "en",
      author: {
        "@type": "Person",
        name: "Ryan Johnson",
        url: "https://ryanjohnson.dev",
      },
      publisher: {
        "@type": "Organization",
        name: "DevCentr",
        url: "https://devcentr.org/",
      },
      isPartOf: {
        "@type": "WebSite",
        name: "Git-GUD",
        url: `${SITE_URL}/`,
      },
    });
  }

  graph.push({
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs,
  });

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}

function renderNoJsShell(page, navTree) {
  const navHtml = renderNavHtml(navTree, page.path);
  const articleBody = page.staticHtml;
  const authorNote =
    page.slug === "index"
      ? `<section><h2>Created by</h2><p>Ryan Johnson — <a href="https://github.com/AMDphreak">GitHub Profile</a> · <a href="https://ryanjohnson.dev">Developer Profile</a></p></section>`
      : "";

  return `<header><a href="/">g1t-GUD</a> · <a href="/cheat-sheet/">Cheat sheet</a> · <a href="https://devcentr.org">DevCentr</a> · <a href="https://github.com/dev-centr/git-gud">GitHub</a></header>${navHtml}<main><article><p>${escapeHtml(page.section)}</p><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.description)}</p>${articleBody}${authorNote}</article></main><footer><p>Git-GUD · Part of DevCentr · Licensed under GPL-3.0</p></footer>`;
}

function injectPageHtml(template, page, navTree, preloads) {
  const fullTitle =
    page.slug === "index" ? "Git-GUD — Git Guided Usage Document" : `${page.title} | Git-GUD`;
  const canonical = `${SITE_URL}${page.path}`;
  const desc = escapeHtml(page.description || "Git Guided Usage Document.");
  const jsonLd = buildJsonLd(page);

  const headExtras = [
    ...preloads,
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:type" content="${page.slug === "index" ? "website" : "article"}" />`,
    `<meta property="og:site_name" content="Git-GUD" />`,
    `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeHtml(fullTitle)}" />`,
    `<meta name="twitter:description" content="${desc}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join("\n    ");

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(fullTitle)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="${desc}" />`,
  );
  html = html.replace("</head>", `    ${headExtras}\n  </head>`);
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${renderNoJsShell(page, navTree)}</div>`,
  );
  return html;
}

function main() {
  const template = readFileSync(resolve(DIST, "index.html"), "utf8");
  const { navTree, pages } = loadGeneratedData();
  const preloads = findFontPreloads();

  for (const page of pages) {
    const outHtml = injectPageHtml(template, page, navTree, preloads);
    if (page.slug === "index") {
      writeFileSync(resolve(DIST, "index.html"), outHtml, "utf8");
    } else {
      const targetDir = join(DIST, page.slug);
      mkdirSync(targetDir, { recursive: true });
      writeFileSync(join(targetDir, "index.html"), outHtml, "utf8");
    }
  }

  // Clean 404 fallback page for GitHub Pages
  const notFoundPage = {
    slug: "404",
    path: "/404.html",
    title: "Page not found",
    description: "We could not find that Git-GUD documentation page.",
    section: "404",
    staticHtml: '<p>Try the <a href="/cheat-sheet/">Cheat sheet</a> or return to the <a href="/">home page</a>.</p>',
  };
  writeFileSync(resolve(DIST, "404.html"), injectPageHtml(template, notFoundPage, navTree, preloads), "utf8");

  // Sitemap XML
  const sitemapUrls = pages
    .map(
      (p) =>
        `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n    <lastmod>${TODAY}</lastmod>\n  </url>`,
    )
    .join("\n");
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`;
  writeFileSync(resolve(DIST, "sitemap.xml"), sitemap, "utf8");

  // Robots.txt
  const robots = `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  writeFileSync(resolve(DIST, "robots.txt"), robots, "utf8");

  // Ensure CNAME exists for GitHub Pages
  writeFileSync(resolve(DIST, "CNAME"), "git-gud.devcentr.org\n", "utf8");

  console.log(
    `Prerendered ${pages.length} static routes, 404.html, sitemap.xml, robots.txt, CNAME (${preloads.length} font preloads).`,
  );
}

main();
