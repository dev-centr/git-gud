import { DOC_PAGES, DOC_PAGES_BY_PATH } from "~/data/docs.generated";

interface ModelContextTool {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => unknown;
}

interface ModelContext {
  registerTool: (tool: ModelContextTool) => void;
}

declare global {
  interface Document {
    modelContext?: ModelContext;
  }
}

export function searchDocs(query: string, limit = 10) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return DOC_PAGES.slice(0, limit).map((p) => ({
      title: p.title,
      path: p.path,
      description: p.description,
      section: p.section,
      score: 1,
    }));
  }
  const terms = q.split(/\s+/).filter(Boolean);
  return DOC_PAGES.map((p) => {
    const titleLower = p.title.toLowerCase();
    const descLower = p.description.toLowerCase();
    const textLower = p.plainText.toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (titleLower === term || p.navLabel.toLowerCase() === term) score += 20;
      else if (titleLower.includes(term)) score += 10;
      if (descLower.includes(term)) score += 5;
      if (textLower.includes(term)) score += 2;
    }
    return {
      title: p.title,
      path: p.path,
      description: p.description,
      section: p.section,
      score,
    };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export interface WebMCPHandlers {
  navigate: (path: string) => void;
  toggleTheme: () => void;
}

export function registerSiteWebMCP(handlers: WebMCPHandlers): void {
  const mc = typeof document !== "undefined" ? document.modelContext : undefined;
  if (!mc || typeof mc.registerTool !== "function") return;

  mc.registerTool({
    name: "get_site_entrypoints",
    description: "List canonical routes and metadata for Git-GUD (Git Guided Usage Document).",
    execute: () => ({
      brand: "Git-GUD",
      organization: "DevCentr",
      url: "https://git-gud.devcentr.org/",
      repository: "https://github.com/dev-centr/git-gud",
      license: "GPL-3.0",
      routes: DOC_PAGES.map((p) => ({
        title: p.title,
        path: p.path,
        section: p.section,
        description: p.description,
      })),
    }),
  });

  mc.registerTool({
    name: "search_git_docs",
    description: "Search Git-GUD documentation pages by keyword or Git command name.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search keyword or command (e.g. 'undo commit', 'merge')." },
        limit: { type: "number", description: "Maximum number of results to return." },
      },
      required: ["query"],
    },
    execute: (args) => {
      const q = typeof args.query === "string" ? args.query : "";
      const lim = typeof args.limit === "number" ? Math.min(Math.max(1, args.limit), 25) : 10;
      return { results: searchDocs(q, lim) };
    },
  });

  mc.registerTool({
    name: "navigate_doc",
    description: "Navigate to a Git-GUD documentation page by route path.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Canonical route path, e.g. '/cheat-sheet/' or '/commands/status/'." },
      },
      required: ["path"],
    },
    execute: (args) => {
      const raw = typeof args.path === "string" ? args.path : "/";
      const normalized = raw.endsWith("/") ? raw : `${raw}/`;
      if (!DOC_PAGES_BY_PATH[normalized]) {
        return { ok: false, error: `Unknown documentation route: ${raw}` };
      }
      handlers.navigate(normalized);
      return { ok: true, path: normalized, title: DOC_PAGES_BY_PATH[normalized].title };
    },
  });

  mc.registerTool({
    name: "toggle_theme",
    description: "Toggle Git-GUD between light and dark themes.",
    execute: () => {
      handlers.toggleTheme();
      return { ok: true };
    },
  });
}
