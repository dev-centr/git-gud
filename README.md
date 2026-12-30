# Git-GUD (Git Guided Usage Document)

A beginner-friendly Git reference: **common commands first**, workflow diagram, full-width cheat sheet, and left-aligned navigation. Part of [DevCentr](https://devcentr.org).

- **Live site:** https://git-gud.devcentr.org
- **Repository:** https://github.com/dev-centr/git-gud
- **Stack:** SolidJS 2.0, [`@hci-nerdz/cult-ui-solid`](https://github.com/HCI-Nerdz/cult-ui-solid) (disciplined neutral preset), Tailwind CSS v4, Vite 8
- **Fonts:** Self-hosted `Inter Variable` + `JetBrains Mono Variable` via Fontsource (`.devcentr/fonts.kdl`)
- **Legacy v1 snapshot:** Git tag `legacy-starlight-v1` preserves the original Astro + Starlight `git-gud.info` design.

## Local development

```bash
pnpm install
pnpm dev
```

## Build & verify

```bash
pnpm build
pnpm verify:static
```

`pnpm build` compiles all Markdown pages and Themed SVG diagrams (`scripts/build-docs.mjs`), typechecks, bundles the SolidJS 2.0 app with Vite, and prerenders static no-JS HTML, `404.html`, `sitemap.xml`, `robots.txt`, and `CNAME` (`scripts/prerender-static.mjs`).

## Structure

- **Homepage** — Hero, expandable "I’m new. Where do I start?" card, Diátaxis guide table, Steve Bennett acknowledgment, and author card
- **Cheat sheet** — Full-width command reference tables grouped by use
- **Workflow & Why Git feels hard** — Inline Themed SVG diagrams (light/dark reactive via semantic CSS tokens)
- **Commands** — One page per command, ordered by frequency (`status`, `add`, `commit`, `push`, `pull`, `branch`, `checkout / switch`, `merge`, `log`, `diff`, `clone`)
- **WebMCP** — Registers `get_site_entrypoints`, `search_git_docs`, `navigate_doc`, and `toggle_theme` when `document.modelContext` is available

## Deploy

GitHub Actions builds and deploys `dist/` to GitHub Pages on push to `main` with custom domain `git-gud.devcentr.org`. No Netlify required.

## License

GPL-3.0 (copyleft). See [LICENSE](LICENSE).
