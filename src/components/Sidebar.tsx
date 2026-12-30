import { For, Show, createEffect } from "solid-js";
import { NAV_TREE, type NavEntry } from "~/data/docs.generated";
import { navigate, routePath } from "~/lib/router";

export interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarList(props: { onNavigate?: () => void }) {
  const active = () => routePath();

  const onLink = (ev: MouseEvent, path: string) => {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    navigate(path);
    props.onNavigate?.();
  };

  return (
    <nav aria-label="Documentation" class="space-y-1">
      <For each={NAV_TREE}>
        {(entry: NavEntry) => (
          <Show
            when={entry.type === "group"}
            fallback={(() => {
              const link = entry as Extract<NavEntry, { type: "link" }>;
              const isCurrent = () => active() === link.path;
              return (
                <div class={link.highlight ? "py-1.5" : ""}>
                  <Show
                    when={link.highlight}
                    fallback={
                      <a
                        href={link.path}
                        aria-current={isCurrent() ? "page" : undefined}
                        onClick={(ev) => onLink(ev, link.path)}
                        class={`flex min-h-9 items-center gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[0.9rem] font-medium no-underline transition-colors ${
                          isCurrent()
                            ? "bg-[hsl(var(--accent-soft))] text-[hsl(var(--accent-signal))]"
                            : "text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
                        }`}
                      >
                        <Show when={link.slug === "index"}>
                          <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
                            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                          </svg>
                        </Show>
                        <span>{link.label}</span>
                      </a>
                    }
                  >
                    <a
                      href={link.path}
                      aria-current={isCurrent() ? "page" : undefined}
                      onClick={(ev) => onLink(ev, link.path)}
                      class="gg-sidebar-cheatsheet"
                    >
                      {link.label}
                    </a>
                  </Show>
                </div>
              );
            })()}
          >
            {(() => {
              const group = entry as Extract<NavEntry, { type: "group" }>;
              return (
                <details open class="group pt-2">
                  <summary class="flex min-h-8 cursor-pointer list-none items-center justify-between rounded-[var(--radius-control)] px-2.5 py-1 text-[0.875rem] font-semibold text-[hsl(var(--foreground))] select-none hover:bg-[hsl(var(--muted))]">
                    <span>{group.label}</span>
                    <svg
                      viewBox="0 0 24 24"
                      class="h-4 w-4 shrink-0 text-[hsl(var(--muted-foreground))] transition-transform duration-150 group-open:rotate-90"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      aria-hidden="true"
                    >
                      <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </summary>
                  <ul class="mt-0.5 ml-3 space-y-0.5 border-l border-[hsl(var(--border))] pl-2.5">
                    <For each={group.items}>
                      {(item) => {
                        const isCurrent = () => active() === item.path;
                        return (
                          <li>
                            <a
                              href={item.path}
                              aria-current={isCurrent() ? "page" : undefined}
                              onClick={(ev) => onLink(ev, item.path)}
                              class={`flex min-h-8 items-center rounded-[var(--radius-control)] px-2.5 py-1 text-[0.875rem] no-underline transition-colors ${
                                isCurrent()
                                  ? "bg-[hsl(var(--accent-soft))] font-semibold text-[hsl(var(--accent-signal))]"
                                  : "text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
                              }`}
                            >
                              {item.label}
                            </a>
                          </li>
                        );
                      }}
                    </For>
                  </ul>
                </details>
              );
            })()}
          </Show>
        )}
      </For>
    </nav>
  );
}

export function Sidebar(props: SidebarProps) {
  createEffect(
    () => props.mobileOpen,
    (isOpen) => {
      if (!isOpen) return;
      const onKey = (ev: KeyboardEvent) => {
        if (ev.key === "Escape") props.onCloseMobile();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    },
  );

  return (
    <>
      {/* Desktop sticky sidebar */}
      <aside class="hidden w-64 shrink-0 border-r border-[hsl(var(--border))] lg:block">
        <div class="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto px-4 py-5">
          <SidebarList />
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      <Show when={props.mobileOpen}>
        <div class="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            class="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => props.onCloseMobile()}
          />
          <aside class="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-[hsl(var(--border))] bg-[hsl(var(--background))] shadow-xl">
            <div class="flex h-14 items-center justify-between border-b border-[hsl(var(--border))] px-4">
              <span class="text-sm font-semibold text-[hsl(var(--foreground))]">Navigation</span>
              <button
                type="button"
                onClick={() => props.onCloseMobile()}
                aria-label="Close navigation menu"
                class="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--foreground))]"
              >
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
                </svg>
              </button>
            </div>
            <div class="flex-1 overflow-y-auto px-4 py-4">
              <SidebarList onNavigate={props.onCloseMobile} />
              <div class="mt-6 space-y-1 border-t border-[hsl(var(--border))] pt-4">
                <a
                  href="https://devcentr.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex min-h-9 items-center rounded-[var(--radius-control)] px-2.5 text-sm font-medium text-[hsl(var(--muted-foreground))] no-underline hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
                >
                  DevCentr
                </a>
                <a
                  href="https://github.com/dev-centr/git-gud"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex min-h-9 items-center rounded-[var(--radius-control)] px-2.5 text-sm font-medium text-[hsl(var(--muted-foreground))] no-underline hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
                >
                  GitHub (dev-centr/git-gud)
                </a>
              </div>
            </div>
          </aside>
        </div>
      </Show>
    </>
  );
}
