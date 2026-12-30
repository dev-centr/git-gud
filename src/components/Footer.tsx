import { navigate } from "~/lib/router";

const GUIDE_LINKS = [
  { label: "Cheat sheet", path: "/cheat-sheet/" },
  { label: "Getting started", path: "/getting-started/" },
  { label: "Workflow", path: "/workflow/" },
  { label: "About this site", path: "/about-this-site/" },
];

export function Footer() {
  const onNav = (ev: MouseEvent, path: string) => {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    navigate(path);
  };

  return (
    <footer class="mt-12 border-t border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40">
      <div class="mx-auto w-full max-w-[90rem] px-4 py-10 md:px-6">
        <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div class="space-y-2">
            <p class="text-sm font-semibold text-[hsl(var(--foreground))]">
              <span class="gg-brand-terminal">g1t</span>-GUD
            </p>
            <p class="max-w-xs text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
              Git Guided Usage Document. A calm, plain-English Git reference — common commands first.
            </p>
          </div>

          <nav aria-label="Guide links">
            <h2 class="mb-2.5 text-[13px] font-medium text-[hsl(var(--muted-foreground))]">Guide</h2>
            <ul class="space-y-0.5">
              {GUIDE_LINKS.map((item) => (
                <li>
                  <a
                    href={item.path}
                    onClick={(ev) => onNav(ev, item.path)}
                    class="gg-footer-link"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="DevCentr links">
            <h2 class="mb-2.5 text-[13px] font-medium text-[hsl(var(--muted-foreground))]">DevCentr</h2>
            <ul class="space-y-0.5">
              <li>
                <a
                  href="https://devcentr.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="gg-footer-link"
                >
                  devcentr.org
                </a>
              </li>
              <li>
                <a
                  href="https://docs.devcentr.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="gg-footer-link"
                >
                  docs.devcentr.org
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/dev-centr/git-gud"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="gg-footer-link"
                >
                  GitHub (dev-centr/git-gud)
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div class="mt-8 flex flex-col gap-2 border-t border-[hsl(var(--border))] pt-5 text-xs text-[hsl(var(--muted-foreground))] sm:flex-row sm:items-center sm:justify-between">
          <p>Git-GUD &middot; Part of DevCentr &middot; Licensed under GPL-3.0</p>
          <p>Original v1 layout preserved at tag <code class="font-mono">legacy-starlight-v1</code></p>
        </div>
      </div>
    </footer>
  );
}
