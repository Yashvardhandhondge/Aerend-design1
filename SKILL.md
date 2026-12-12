---
name: aerend-design
description: Use this skill to generate well-branded interfaces and assets for Ærend (a Norwegian on-demand delivery marketplace with a Consumer, Partner/Store and Driver app), either for production or throwaway prototypes/mocks. Contains essential design guidelines, colors, type, fonts, logo assets, icon guidance and interactive UI-kit components for prototyping.
user-invocable: true
---

Read the **README.md** file in this skill first — it covers the product context, content
fundamentals (voice, casing, bilingual NO/EN copy), visual foundations (color, type, spacing,
motion, states), and iconography. Then explore the other files:

- **`colors_and_type.css`** — all design tokens (color ramp, semantic type scale, spacing,
  radii, shadows) plus helper classes. Import or copy this into anything you build.
- **`assets/`** — the Æ logomark (`aerend-mark.svg`) and bottom-navbar SVGs.
- **`preview/`** — small reference cards for color, type, spacing, components, brand.
- **`ui_kits/`** — interactive React recreations of all three apps, each a **separate standalone
  prototype**: `customer/`, `partner/`, `driver/` (open each one's `index.html`). Each kit has its
  own `README.md` and well-factored `*.jsx` components. `ui_kits/kit-shared.css`
  is the device frame + primitives; `ui_kits/icons.jsx` exports `<Icon>` + `<StatusBar>`.

If creating visual artifacts (slides, mocks, throwaway prototypes), **copy the assets out** and
build static HTML files for the user to view — reference `../colors_and_type.css`, the kit CSS,
and the SVG logo. If working on production code, copy assets and read the rules here to become an
expert in designing with this brand.

If the user invokes this skill without other guidance, ask what they want to build or design, ask
a few focused questions, then act as an expert designer who outputs HTML artifacts _or_
production code, depending on the need. Stay on-brand: purple primary (`#7F5FC4`), lavender
canvas, midnight headings, Plus Jakarta Sans + JetBrains Mono, soft purple-tinted shadows,
rounded corners, 2px rounded line icons (Lucide), sentence-case copy, NOK pricing, and a warm,
human, bilingual Norwegian/English voice.
