import { For, Show, createEffect, createMemo, createSignal } from "solid-js";
import { navigate } from "~/lib/router";
import { searchDocs } from "~/lib/webmcp";

export interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal(props: SearchModalProps) {
  const [query, setQuery] = createSignal("");
  const [selectedIdx, setSelectedIdx] = createSignal(0);
  let inputRef: HTMLInputElement | undefined;

  const results = createMemo(() => searchDocs(query(), 10));

  createEffect(
    () => props.open,
    (isOpen) => {
      if (!isOpen) {
        setQuery("");
        setSelectedIdx(0);
        return;
      }
      requestAnimationFrame(() => inputRef?.focus());
      const onKey = (ev: KeyboardEvent) => {
        if (ev.key === "Escape") {
          ev.preventDefault();
          props.onClose();
        } else if (ev.key === "ArrowDown") {
          ev.preventDefault();
          setSelectedIdx((i) => Math.min(i + 1, Math.max(0, results().length - 1)));
        } else if (ev.key === "ArrowUp") {
          ev.preventDefault();
          setSelectedIdx((i) => Math.max(i - 1, 0));
        } else if (ev.key === "Enter") {
          const hit = results()[selectedIdx()];
          if (hit) {
            ev.preventDefault();
            navigate(hit.path);
            props.onClose();
          }
        }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    },
  );

  const pick = (path: string) => {
    navigate(path);
    props.onClose();
  };

  return (
    <Show when={props.open}>
      <div
        class="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10vh]"
        role="dialog"
        aria-modal="true"
        aria-label="Search documentation"
      >
        <div
          class="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
          onClick={() => props.onClose()}
        />
        <div class="relative z-10 w-full max-w-xl overflow-hidden rounded-[var(--radius-panel)] border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-soft-md">
          <div class="flex items-center gap-2.5 border-b border-[hsl(var(--border))] px-4 py-3">
            <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-[hsl(var(--muted-foreground))]" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" stroke-linecap="round" />
            </svg>
            <input
              ref={(el) => {
                inputRef = el;
              }}
              type="search"
              value={query()}
              onInput={(ev) => {
                setQuery(ev.currentTarget.value);
                setSelectedIdx(0);
              }}
              placeholder="Search commands, guides, or questions..."
              aria-label="Search Git-GUD documentation"
              class="w-full bg-transparent text-base text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => props.onClose()}
              class="inline-flex min-h-8 cursor-pointer items-center rounded-[var(--radius-control)] border border-[hsl(var(--border))] px-2 font-mono text-xs text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
            >
              Esc
            </button>
          </div>

          <div class="max-h-[60vh] overflow-y-auto p-2">
            <Show
              when={results().length > 0}
              fallback={
                <p class="px-3 py-8 text-center text-sm text-[hsl(var(--muted-foreground))]">
                  No pages match &ldquo;{query()}&rdquo;.
                </p>
              }
            >
              <ul role="listbox" class="space-y-0.5">
                <For each={results()}>
                  {(hit, idx) => (
                    <li>
                      <button
                        type="button"
                        role="option"
                        aria-selected={selectedIdx() === idx() ? "true" : "false"}
                        onMouseEnter={() => setSelectedIdx(idx())}
                        onClick={() => pick(hit.path)}
                        class={`flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-[var(--radius-control)] px-3 py-2.5 text-left transition-colors ${
                          selectedIdx() === idx()
                            ? "bg-[hsl(var(--accent-soft))] text-[hsl(var(--foreground))]"
                            : "hover:bg-[hsl(var(--muted))]"
                        }`}
                      >
                        <div class="flex w-full items-center justify-between gap-2">
                          <span class="text-sm font-semibold text-[hsl(var(--foreground))]">
                            {hit.title}
                          </span>
                          <span class="shrink-0 font-mono text-[11px] text-[hsl(var(--muted-foreground))]">
                            {hit.section}
                          </span>
                        </div>
                        <Show when={hit.description}>
                          <span class="line-clamp-1 text-xs text-[hsl(var(--muted-foreground))]">
                            {hit.description}
                          </span>
                        </Show>
                      </button>
                    </li>
                  )}
                </For>
              </ul>
            </Show>
          </div>
        </div>
      </div>
    </Show>
  );
}
