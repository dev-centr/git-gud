import { Show } from "solid-js";
import { TextureButton } from "@hci-nerdz/cult-ui-solid";
import { BrandMark } from "~/components/BrandMark";
import { navigate } from "~/lib/router";
import { currentThemeMode, toggleThemeMode } from "~/lib/theme";

export interface HeaderProps {
  onOpenSearch: () => void;
  onToggleMenu: () => void;
  menuOpen: boolean;
}

export function Header(props: HeaderProps) {
  const isDark = () => currentThemeMode() === "dark";

  return (
    <header class="sticky top-0 z-40 border-b border-[hsl(var(--border))] bg-[hsl(var(--background))]/92 backdrop-blur-md">
      <div class="mx-auto flex h-14 w-full max-w-[90rem] items-center justify-between gap-2 px-4 md:px-6">
        <a
          href="/"
          onClick={(ev) => {
            if (ev.button === 0 && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey) {
              ev.preventDefault();
              navigate("/");
            }
          }}
          class="inline-flex min-h-9 items-center rounded-[var(--radius-control)] no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
          aria-label="Git-GUD home"
        >
          <BrandMark />
        </a>

        <div class="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => props.onOpenSearch()}
            aria-label="Search documentation"
            class="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-control)] border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-2.5 text-sm text-[hsl(var(--muted-foreground))] transition-colors hover:border-[hsl(var(--input))] hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] sm:min-w-[11rem] sm:justify-between"
          >
            <span class="inline-flex items-center gap-2">
              <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" stroke-linecap="round" />
              </svg>
              <span class="hidden sm:inline">Search</span>
            </span>
            <kbd class="hidden rounded border border-[hsl(var(--border))] bg-[hsl(var(--muted))] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[hsl(var(--muted-foreground))] sm:inline">
              Ctrl K
            </kbd>
          </button>

          <a
            href="https://devcentr.org"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden min-h-9 items-center rounded-[var(--radius-control)] px-2.5 text-sm font-medium text-[hsl(var(--muted-foreground))] no-underline transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] sm:inline-flex"
          >
            DevCentr
          </a>

          <a
            href="https://github.com/dev-centr/git-gud"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Git-GUD on GitHub"
            class="hidden min-h-9 min-w-9 items-center justify-center rounded-[var(--radius-control)] text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] sm:inline-flex"
          >
            <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48l-.01-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85l-.01 2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
            </svg>
          </a>

          <TextureButton
            type="button"
            variant="minimal"
            size="sm"
            onClick={() => toggleThemeMode()}
            aria-label={isDark() ? "Switch to light theme" : "Switch to dark theme"}
            class="gg-btn-quiet"
            innerClass="min-h-9 min-w-9 px-0"
          >
            <Show
              when={isDark()}
              fallback={
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
                </svg>
              }
            >
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke-linecap="round" />
              </svg>
            </Show>
          </TextureButton>

          <button
            type="button"
            onClick={() => props.onToggleMenu()}
            aria-label={props.menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={props.menuOpen ? "true" : "false"}
            class="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--muted))] lg:hidden"
          >
            <Show
              when={props.menuOpen}
              fallback={
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" />
                </svg>
              }
            >
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
              </svg>
            </Show>
          </button>
        </div>
      </div>
    </header>
  );
}
