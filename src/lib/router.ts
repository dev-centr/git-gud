import { createSignal } from "solid-js";
import { DOC_PAGES_BY_PATH } from "~/data/docs.generated";

export function normalizePath(raw: string): string {
  const clean = (raw || "/").split("?")[0].split("#")[0];
  if (!clean || clean === "/") return "/";
  const withLead = clean.startsWith("/") ? clean : `/${clean}`;
  return withLead.endsWith("/") ? withLead : `${withLead}/`;
}

const initialPath = typeof window !== "undefined" ? normalizePath(window.location.pathname) : "/";
const [currentPath, setCurrentPath] = createSignal<string>(initialPath);

export function routePath(): string {
  return currentPath();
}

export function navigate(to: string, opts?: { replace?: boolean; hash?: string }): void {
  if (typeof window === "undefined") return;
  const [pathPart, hashPart] = to.split("#");
  const normalized = normalizePath(pathPart || "/");
  const hash = opts?.hash ?? (hashPart ? `#${hashPart}` : "");
  const fullUrl = `${normalized}${hash}`;

  if (opts?.replace) {
    window.history.replaceState(null, "", fullUrl);
  } else if (window.location.pathname + window.location.hash !== fullUrl) {
    window.history.pushState(null, "", fullUrl);
  }

  setCurrentPath(normalized);

  if (hash) {
    requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  } else {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

export function initRouter(): () => void {
  const onPop = () => setCurrentPath(normalizePath(window.location.pathname));
  window.addEventListener("popstate", onPop);
  return () => window.removeEventListener("popstate", onPop);
}

export function handleInternalLinkClick(ev: MouseEvent): void {
  if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) {
    return;
  }
  const target = (ev.target as HTMLElement | null)?.closest?.("a");
  if (!target) return;
  const href = target.getAttribute("href");
  if (!href || href.startsWith("http://") || href.startsWith("https://") || href.startsWith("mailto:")) {
    return;
  }
  if (target.target === "_blank") return;
  if (href.startsWith("#")) return;
  const normalized = normalizePath(href);
  if (DOC_PAGES_BY_PATH[normalized]) {
    ev.preventDefault();
    navigate(href);
  }
}
