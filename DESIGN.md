# Git-GUD Design System

- **Complexity tier:** `minimal`
- **Aesthetic direction:** Calm, disciplined technical reference faithful to the original Starlight v1 layout — flat cool slate surfaces, crisp hairlines, zero loud decorative gradients, and the preserved `g1t-GUD` terminal wordmark (`#1d2baf` cobalt in light, `#00ff41` terminal green in dark).
- **Component foundation:** SolidJS 2.0 + `@hci-nerdz/cult-ui-solid` (neutralized: softened shadows, tighter 2-step radii, single signal accent).

## Typography (Self-Hosted via Fontsource)

- **UI & reading sans:** `Inter Variable` (`@fontsource-variable/inter`) — optical sizing (`opsz`), subtle `cv02`/`cv03`/`cv04`/`cv11` features for crisp small sizes and tabular clarity.
- **Code & terminal mono:** `JetBrains Mono Variable` (`@fontsource-variable/jetbrains-mono`) — legible command tables, code blocks, and the `g1t` wordmark prefix.
- **Lockfile:** `.devcentr/fonts.kdl` (claimed in `.devcentr/file-ownership.kdl`).

## Palette (Light / Dark Paired)

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--background` | `hsl(210 20% 98%)` | `hsl(222 22% 9%)` | Primary page canvas |
| `--muted` | `hsl(210 18% 94%)` | `hsl(222 18% 15.5%)` | Subtle bands, inline code, table headers, callouts |
| `--card` | `hsl(0 0% 100%)` | `hsl(222 19% 12.5%)` | Elevated code bodies, tables, author card, diagrams |
| `--foreground` | `hsl(222 26% 12%)` | `hsl(210 20% 93%)` | Primary body & heading ink |
| `--muted-foreground` | `hsl(215 16% 36%)` | `hsl(215 14% 68%)` | Metadata, TOC, footer column headers, breadcrumbs |
| `--border` | `hsl(214 18% 85%)` | `hsl(220 15% 23%)` | Hairline dividers and control outlines |
| `--accent-signal` | `hsl(228 70% 42%)` | `hsl(224 82% 72%)` | Interactive links, active nav, Cheat sheet button, focus ring |
| `--brand-terminal` | `#1d2baf` | `#00ff41` | Reserved strictly for the `g1t-GUD` mark and `g1t` wordmark prefix |

## Radii & Elevation

- **Controls (`--radius-control`):** `0.5rem` (8px) — buttons, search trigger, sidebar items.
- **Panels (`--radius-panel`):** `0.75rem` (12px) — code blocks, tables, expandable intro, author card, diagram frames.
- **Elevation:** Flat border separation by default; subtle soft shadow reserved strictly for the search modal overlay.

## Cult UI Restraint Rules

- **Allowed:** `TextureButton` (flattened via `.gg-btn-accent` / `.gg-btn-quiet`), `Expandable` / `ExpandableCard` (flattened via `.gg-expandable-card`), `MinimalCard` (flattened via `.gg-card-neutral`), `CodeBlock` + `CopyButton` (flattened via `.gg-codeblock`).
- **Disallowed:** Beveled multi-ring card stacks, animated border beams, glowing gradient headlines, floating background blobs, raw Tailwind slate/indigo palette literals in components.

## Link & Theme Rules

- Inline prose links stay underlined (`text-underline-offset: 3px`).
- Footer navigation links have no resting underline and shift to `--accent-signal` + underline on hover/focus.
- Light/dark theme follows `prefers-color-scheme`; manual header toggle switches between light and dark, and any OS theme change clears the manual override.
