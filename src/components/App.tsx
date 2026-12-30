import { Show, createEffect, createMemo, createSignal, onSettled } from "solid-js";
import { DocView } from "~/components/DocView";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";
import { HomeView } from "~/components/HomeView";
import { SearchModal } from "~/components/SearchModal";
import { Sidebar } from "~/components/Sidebar";
import { DOC_PAGES_BY_PATH } from "~/data/docs.generated";
import { initRouter, navigate, routePath } from "~/lib/router";
import { initTheme, toggleThemeMode } from "~/lib/theme";
import { registerSiteWebMCP } from "~/lib/webmcp";

export default function App() {
  const [searchOpen, setSearchOpen] = createSignal(false);
  const [menuOpen, setMenuOpen] = createSignal(false);

  const activePage = createMemo(() => DOC_PAGES_BY_PATH[routePath()] ?? null);

  onSettled(() => {
    const cleanTheme = initTheme();
    const cleanRouter = initRouter();
    registerSiteWebMCP({
      navigate: (p) => navigate(p),
      toggleTheme: () => toggleThemeMode(),
    });

    const onKey = (ev: KeyboardEvent) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (ev.key === "/" && !searchOpen()) {
        const tag = (ev.target as HTMLElement | null)?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          ev.preventDefault();
          setSearchOpen(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cleanTheme();
      cleanRouter();
      window.removeEventListener("keydown", onKey);
    };
  });

  createEffect(activePage, (page) => {
    if (!page) {
      document.title = "Page not found | Git-GUD";
      return;
    }
    document.title =
      page.slug === "index"
        ? "Git-GUD — Git Guided Usage Document"
        : `${page.title} | Git-GUD`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && page.description) {
      metaDesc.setAttribute("content", page.description);
    }
  });

  return (
    <div class="flex min-h-dvh flex-col bg-[var(--surface-primary)] text-[var(--text-primary)]">
      <Header
        onOpenSearch={() => setSearchOpen(true)}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        menuOpen={menuOpen()}
      />

      <div class="mx-auto flex w-full max-w-[90rem] flex-1">
        <Sidebar mobileOpen={menuOpen()} onCloseMobile={() => setMenuOpen(false)} />

        <div class="flex min-w-0 flex-1 flex-col">
          <main class="flex-1 px-4 py-7 sm:px-6 md:px-10 md:py-9">
            <Show
              when={activePage()}
              fallback={
                <div class="mx-auto max-w-xl py-16 text-center" data-ui-check-page="document">
                  <p class="eyebrow mb-3">404</p>
                  <h1 class="text-3xl font-bold tracking-tight text-[hsl(var(--foreground))]">
                    Page not found
                  </h1>
                  <p class="mt-3 text-[hsl(var(--muted-foreground))]">
                    We could not find a guide at <code class="font-mono">{routePath()}</code>.
                  </p>
                  <div class="mt-6 flex justify-center gap-3">
                    <a
                      href="/"
                      onClick={(ev) => {
                        ev.preventDefault();
                        navigate("/");
                      }}
                      class="inline-flex min-h-10 items-center rounded-[var(--radius-control)] bg-[hsl(var(--accent-signal))] px-4 text-sm font-semibold text-[hsl(var(--accent-on-signal))] no-underline"
                    >
                      Go home
                    </a>
                    <a
                      href="/cheat-sheet/"
                      onClick={(ev) => {
                        ev.preventDefault();
                        navigate("/cheat-sheet/");
                      }}
                      class="inline-flex min-h-10 items-center rounded-[var(--radius-control)] border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 text-sm font-medium text-[hsl(var(--foreground))] no-underline"
                    >
                      Cheat sheet
                    </a>
                  </div>
                </div>
              }
            >
              {(page) => (
                <Show when={page().slug === "index"} fallback={<DocView page={page()} />}>
                  <HomeView page={page()} />
                </Show>
              )}
            </Show>
          </main>

          <Footer />
        </div>
      </div>

      <SearchModal open={searchOpen()} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
