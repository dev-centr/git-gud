import { For, Show, createMemo } from "solid-js";
import { CodeBlock } from "@hci-nerdz/cult-ui-solid";
import { DIAGRAMS, type DocPage } from "~/data/docs.generated";
import { handleInternalLinkClick, navigate } from "~/lib/router";

export function DocView(props: { page: DocPage }) {
  const tocHeadings = createMemo(() =>
    props.page.showToc ? props.page.headings.filter((h) => h.depth === 2) : [],
  );

  const hasToc = () => tocHeadings().length >= 2;

  const go = (ev: MouseEvent, path: string) => {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    navigate(path);
  };

  return (
    <div
      class={props.page.isSplash ? "mx-auto w-full max-w-[58rem]" : "mx-auto flex w-full max-w-[74rem] gap-10"}
      data-ui-check-page="document"
    >
      <article class="min-w-0 flex-1 max-w-[54rem]">
        <header class="mb-7 border-b border-[hsl(var(--border))] pb-6">
          <p class="eyebrow mb-2">{props.page.section}</p>
          <h1 class="text-[2rem] leading-[1.18] font-bold tracking-tight text-[hsl(var(--foreground))] sm:text-[2.35rem]">
            {props.page.title}
          </h1>
          <Show when={props.page.description}>
            <p class="mt-2.5 text-[1.0625rem] leading-relaxed text-[hsl(var(--muted-foreground))]">
              {props.page.description}
            </p>
          </Show>
        </header>

        <div class="doc-prose" onClick={handleInternalLinkClick}>
          <For each={props.page.segments}>
            {(seg) => {
              if (seg.type === "html") {
                return <div innerHTML={seg.html} />;
              }
              if (seg.type === "code") {
                return (
                  <CodeBlock
                    code={[{ label: seg.lang || "shell", code: seg.code }]}
                    class="gg-codeblock"
                  />
                );
              }
              const diag = DIAGRAMS[seg.id];
              return diag ? (
                <figure class="my-6 overflow-hidden rounded-[var(--radius-panel)] border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
                  <div class="gg-diagram-svg overflow-x-auto" innerHTML={diag.svg} />
                  <figcaption class="mt-3 text-center text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                    {seg.caption}
                  </figcaption>
                </figure>
              ) : null;
            }}
          </For>
        </div>

        {/* Previous / Next navigation */}
        <Show when={props.page.prev || props.page.next}>
          <nav
            aria-label="Page pagination"
            class="mt-12 grid gap-3 border-t border-[hsl(var(--border))] pt-6 sm:grid-cols-2"
          >
            <div>
              <Show when={props.page.prev}>
                {(prev) => (
                  <a
                    href={prev().path}
                    onClick={(ev) => go(ev, prev().path)}
                    class="flex min-h-14 flex-col justify-center rounded-[var(--radius-panel)] border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-3 no-underline transition-colors hover:border-[hsl(var(--input))] hover:bg-[hsl(var(--muted))]/60"
                  >
                    <span class="font-mono text-[11px] uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                      &larr; Previous
                    </span>
                    <span class="mt-0.5 text-sm font-semibold text-[hsl(var(--foreground))]">
                      {prev().label}
                    </span>
                  </a>
                )}
              </Show>
            </div>
            <div>
              <Show when={props.page.next}>
                {(next) => (
                  <a
                    href={next().path}
                    onClick={(ev) => go(ev, next().path)}
                    class="flex min-h-14 flex-col items-start justify-center rounded-[var(--radius-panel)] border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-3 text-left no-underline transition-colors hover:border-[hsl(var(--input))] hover:bg-[hsl(var(--muted))]/60"
                  >
                    <span class="font-mono text-[11px] uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                      Next &rarr;
                    </span>
                    <span class="mt-0.5 text-sm font-semibold text-[hsl(var(--foreground))]">
                      {next().label}
                    </span>
                  </a>
                )}
              </Show>
            </div>
          </nav>
        </Show>
      </article>

      <Show when={hasToc()}>
        <aside class="hidden w-52 shrink-0 xl:block">
          <div class="sticky top-20">
            <h2 class="eyebrow mb-3">On this page</h2>
            <ul class="space-y-1.5 border-l border-[hsl(var(--border))] pl-3">
              <For each={tocHeadings()}>
                {(h) => (
                  <li>
                    <a
                      href={`#${h.id}`}
                      class="block py-0.5 text-[0.8125rem] leading-snug text-[hsl(var(--muted-foreground))] no-underline transition-colors hover:text-[hsl(var(--accent-signal))]"
                    >
                      {h.text}
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </aside>
      </Show>
    </div>
  );
}
