import {
  Expandable,
  ExpandableCard,
  ExpandableContent,
  ExpandableTrigger,
  MinimalCard,
  MinimalCardContent,
  TextureButton,
  useExpandable,
} from "@hci-nerdz/cult-ui-solid";
import type { DocPage } from "~/data/docs.generated";
import { handleInternalLinkClick, navigate } from "~/lib/router";

function NewHereChevron() {
  const { isExpanded } = useExpandable();
  return (
    <svg
      viewBox="0 0 24 24"
      class={`h-4 w-4 shrink-0 text-[hsl(var(--muted-foreground))] transition-transform duration-200 ${
        isExpanded() ? "rotate-180" : ""
      }`}
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export function HomeView(props: { page: DocPage }) {
  const go = (ev: MouseEvent, path: string) => {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    navigate(path);
  };

  return (
    <div class="mx-auto w-full max-w-[54rem]" data-ui-check-page="document">
      {/* Hero section (compact, calm pacing matching v1) */}
      <section class="pt-6 pb-7 md:pt-10 md:pb-8">
        <p class="eyebrow mb-3">Plain-English Reference</p>
        <h1 class="text-[2.25rem] leading-[1.12] font-bold tracking-tight text-[hsl(var(--foreground))] sm:text-[2.75rem]">
          Git-GUD
        </h1>
        <p class="mt-3 max-w-2xl text-lg leading-relaxed text-[hsl(var(--muted-foreground))]">
          Git Guided Usage Document. A complete Git reference in simple words. For everyone.
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-3">
          <TextureButton
            as="a"
            href="/cheat-sheet/"
            variant="accent"
            size="default"
            onClick={(ev: MouseEvent) => go(ev, "/cheat-sheet/")}
            class="gg-btn-accent no-underline"
            innerClass="px-5 font-semibold"
          >
            Cheat sheet
          </TextureButton>
          <TextureButton
            as="a"
            href="/getting-started/"
            variant="secondary"
            size="default"
            onClick={(ev: MouseEvent) => go(ev, "/getting-started/")}
            class="gg-btn-quiet no-underline"
            innerClass="px-5 font-medium"
          >
            Getting started
          </TextureButton>
        </div>
      </section>

      <hr class="border-0 border-t border-[hsl(var(--border))]" />

      {/* Neutralized Expandable card from cult-ui-solid */}
      <section class="my-6" onClick={handleInternalLinkClick}>
        <Expandable>
          <ExpandableCard class="gg-expandable-card">
            <ExpandableTrigger class="min-h-12 px-5 py-3.5 text-[1rem] font-semibold text-[hsl(var(--foreground))]">
              <span>I&rsquo;m new. Where do I start?</span>
              <NewHereChevron />
            </ExpandableTrigger>
            <ExpandableContent class="px-5 pt-3 pb-4">
              <ol class="list-decimal space-y-2 pl-5 text-[0.95rem] leading-relaxed text-[hsl(var(--foreground))]">
                <li>
                  Read <a href="/what-is-git/" class="font-medium text-[hsl(var(--accent-signal))] underline underline-offset-3">What is Git?</a> &mdash; a short answer in plain words.
                </li>
                <li>
                  Follow <a href="/getting-started/" class="font-medium text-[hsl(var(--accent-signal))] underline underline-offset-3">Getting started</a> &mdash; install Git and make your first save, step by step.
                </li>
                <li>
                  When you need to do a specific thing (for example put your project on GitHub), use a{" "}
                  <a href="/how-to/put-project-on-github/" class="font-medium text-[hsl(var(--accent-signal))] underline underline-offset-3">How-to guide</a>.
                </li>
                <li>
                  When you need to look up a command, use the{" "}
                  <a href="/cheat-sheet/" class="font-medium text-[hsl(var(--accent-signal))] underline underline-offset-3">Cheat sheet</a> or the command pages in the sidebar.
                </li>
              </ol>
            </ExpandableContent>
          </ExpandableCard>
        </Expandable>
      </section>

      {/* Main home Markdown body (intro, Diátaxis table, Steve Bennett credit) */}
      <div class="doc-prose" onClick={handleInternalLinkClick}>
        {props.page.segments.map((seg) =>
          seg.type === "html" ? <div innerHTML={seg.html} /> : null,
        )}
      </div>

      {/* Created by card using neutralized MinimalCard from cult-ui-solid */}
      <section class="mt-10 border-t border-[hsl(var(--border))] pt-8">
        <h2 class="mb-4 text-[1.25rem] font-semibold tracking-tight text-[hsl(var(--foreground))]">
          Created by
        </h2>
        <MinimalCard class="gg-card-neutral max-w-sm p-4">
          <MinimalCardContent class="p-0">
            <div class="flex items-center gap-4">
              <img
                src="https://github.com/AMDphreak.png"
                alt="Ryan Johnson"
                width="64"
                height="64"
                loading="lazy"
                class="h-16 w-16 shrink-0 rounded-full border border-[hsl(var(--border))] object-cover"
              />
              <div>
                <p class="text-base font-semibold text-[hsl(var(--foreground))]">Ryan Johnson</p>
                <p class="mt-0.5 text-sm text-[hsl(var(--muted-foreground))]">Created this site.</p>
              </div>
            </div>
            <div class="mt-4 flex flex-wrap gap-2">
              <TextureButton
                as="a"
                href="https://github.com/AMDphreak"
                target="_blank"
                rel="noopener noreferrer"
                variant="accent"
                size="sm"
                class="gg-btn-accent no-underline"
                innerClass="min-h-9 px-3.5 text-xs font-medium"
              >
                GitHub Profile
              </TextureButton>
              <TextureButton
                as="a"
                href="https://ryanjohnson.dev"
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="sm"
                class="gg-btn-quiet no-underline"
                innerClass="min-h-9 px-3.5 text-xs font-medium"
              >
                Developer Profile
              </TextureButton>
            </div>
          </MinimalCardContent>
        </MinimalCard>
      </section>
    </div>
  );
}
