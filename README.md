# Ærend — Design System

**Ærend** (Norwegian for *"errand"*) is an on-demand delivery marketplace. Customers
order **food, fashion, and everyday goods** from local stores and have them delivered.
The product is a **three-app system**:

| App | Audience | What it does |
|-----|----------|--------------|
| **Consumer app** | Shoppers | Browse a marketplace of restaurants & stores, order food/goods, track delivery live, plus a social **Ærend Feed** of trending meals + people you follow. |
| **Partner / Store app** | Merchants | Manage stores, accept/process/dispatch live orders, edit products, set hours, run offers, view wallet & history. |
| **Driver app** | Couriers | Go online, claim nearby orders, navigate to pickup & drop-off, confirm delivery with OTP, get paid. |

The brand is **purple-forward, warm and human**. It launched in Norway — pricing is in
**NOK**, locations reference **Bergen**, and copy is **bilingual (Norwegian + English)**.

> Origin note: the source Figma was a purchased "HARE" template; the team is rebranding
> it to **Ærend** with the Æ logomark. The `redesigns/` HTML files in the source codebase
> are the **canonical, production-refined** versions and were treated as the source of truth
> for this system (the raw template screens are lossier).

---

## Sources

This system was reverse-engineered from a local codebase (read-only, mounted):

- **`aerend claude/redesigns/`** — hand-built, production-refined HTML recreations of every
  screen, with three layered stylesheets: `_shared.css` (foundation), `_driver.css`
  (driver components), `_partner.css` (merchant components). **This is the primary source.**
- **`aerend claude/_fig/HARE-Project/`** — Figma export: `tokens.css` (raw variables),
  `typography.css` (empty), `inventory.json` (page map), and `components/` (≈2,500
  auto-converted icon stubs — **not usable as real SVGs**; see Iconography).
- **`aerend claude/assets/`** — the Æ logomark + two navbar SVGs (copied into `assets/`).
- **`aerend claude/screens/`** & `_screenshots/` — ~150 raw template screenshots used only
  as high-level visual reference.

Original Figma file: **"HARE Project.fig"** (101k nodes). Not linked here; ask the team for access.

---

## Content fundamentals

**Voice — warm, direct, confident, never corporate.** Ærend talks like a helpful local, not a
logistics platform. Short sentences. Benefit-first.

- **Person:** Address the user as **you** ("Enter your email and we'll send you a link").
  The brand refers to itself as **we** ("We'll never share your email", *"Vi kan alltid
  garantere de laveste prisene i markedet"* — "We can always guarantee the lowest prices").
- **Casing:** **Sentence case** everywhere — headings, buttons, labels. Not Title Case.
  ("Create your account", "Send reset link", "Fastest delivery", "Lunch near you").
  The wordmark **ærend** is lowercase in body copy; the **Æ** mark stands alone as the glyph.
- **Buttons are verbs + objects:** "Create account" (not "Next"), "Send reset link",
  "Order", "Verify". Always say what happens.
- **Bilingual:** UI ships in **Norwegian and English**. Norwegian examples from the product:
  *Del* (Share), *Del via* (Share via), *Kopier lenke* (Copy link), *Meldinger* (Messages),
  *Søk i…* (Search in…), *Logg inn* (Log in), *Opprett brukernavn* (Create username),
  *Passord*, *Velkommen* (Welcome), *Historie* (Story/History). Keep translations natural,
  not literal.
- **Microcopy is reassuring & specific.** Empty/error states explain and offer a next step
  ("No worries. Enter your email and we'll send you a link to reset it."). Feed cards justify
  themselves with real social proof: *"Most ordered in Bergen center · last 2 hours"*,
  *"3 of your friends ordered this last week"*.
- **Numbers carry trust:** ratings (★ 4,9 — note the **Norwegian decimal comma**), counts
  ("12K ratings"), ETAs ("20–40 min"), prices in **NOK**, distance in km. Use them, but only
  when real and useful — never decorative stat-slop.
- **Emoji:** **not used** in product UI. (A couple appear only inside Figma variable *names*,
  never in shipped copy.)
- **Tone in one line:** *trustworthy neighbour who's fast, fair on price, and a little social.*

---

## Visual foundations

**Overall vibe:** soft, rounded, friendly fintech-meets-marketplace. A calm **lavender**
canvas, **white floating cards**, one confident **purple** action color, and **midnight**
ink for headings. Generous spacing, big touch targets, nothing harsh.

### Color
- **One brand hue (purple), used with discipline.** Deep purple `#7F5FC4` is the only primary
  action color. Lighter purples are for icons, chips, and tinted surfaces. Midnight `#2D1B5B`
  is for headings and dark buttons.
- **Backgrounds:** app canvas is **lavender** `#F4F0FB`; cards/sheets are **white**. A few
  surfaces invert to near-black (`rgb(13,11,22)`) for media-forward screens (Reels/Stories).
- **Status:** green = success/open/paid, red = error/closed/reject, amber = on-hold/pending.
- **Imagery color:** food/product photography is **warm** (peach→amber→terracotta gradients
  stand in for photos in the recreations). Avatars use warm earth-tone gradients. No cold/blue
  or B&W treatments; no heavy grain.

### Type
- **Plus Jakarta Sans** for everything UI — geometric, friendly, set **tight** (negative
  tracking on headings) and **heavy** (800 for headings/titles, 700 for buttons, 500–600 body).
- **JetBrains Mono** for data: order IDs, codes, timestamps, version strings, store hours.
- Headings are big and confident; body stays compact (12–15px) because screens are dense.

### Spacing, radius, elevation
- **4-based spacing** scale (4 → 56). Screen padding is typically **20px**.
- **Rounded, never sharp:** chips/buttons use 14px, cards 16–18px, sheets 24–26px, pills full.
  The phone frame itself is a 44px superellipse.
- **Soft, brand-tinted shadows** (never neutral black): a low card shadow, a glowing purple
  button shadow, and a deep shadow for floating sheets/modals. Cards = white + radius + soft
  shadow, **no border** (hairlines `--ae-gray-100` separate list rows instead).

### Backgrounds & texture
- Mostly flat lavender/white. **Purple gradients are used intentionally** on hero headers
  (consumer home, feed top) — a soft 170° `purple-600 → purple-700`. Not on every surface.
- The driver avatar uses a subtle dotted **halftone** texture. Otherwise no patterns/noise.

### Motion
- **Subtle and quick.** Background/transform transitions ~120ms ease; press is a 60ms
  `translateY(1px)`. Live/processing states get a gentle **pulse** (opacity or expanding ring,
  1.5–1.8s). No bounces, no long decorative loops. Honor `prefers-reduced-motion`.

### Interaction states
- **Hover:** primary buttons darken to `purple-700`; ghost/secondary get a faint purple/gray
  wash. **Press:** 1px nudge down. **Disabled:** flatten to `purple-400`, drop the shadow.
- **Focus (inputs):** border switches to `purple-600` + a 4px `rgba(127,95,196,0.12)` ring.
- **Selected (tabs/segments):** filled purple pill or a 2–3.5px purple underline.

### Layout rules
- Designed at **375 × 812** (iPhone). Status bar (54px) + scrollable body + sticky bottom nav
  or sticky CTA. CTAs sit in a sticky footer with a lavender→transparent fade so content scrolls
  cleanly beneath. Bottom nav is a white bar with a raised circular center action (purple, white
  ring). A 134px home indicator pins the bottom.

### Transparency & blur
- Used sparingly: translucent white circle-buttons on photo/gradient heroes get `backdrop-filter:
  blur(8px)`; image overlays use dark radial protection gradients so white text stays legible on
  photography. Modals dim the screen with `rgba(45,27,91,0.45–0.55)`.

---

## Iconography

- **Style:** clean **line icons, ~2px stroke, rounded caps & joins, 24×24 viewBox** — a
  Feather / Lucide aesthetic. `currentColor` so they inherit text color. A few glyphs are
  filled (favorite heart active, verified badge, sparkle/star). Icon sizes: 12–14px inline,
  16–22px in buttons/nav, 36–60px in empty-state glyphs.
- **In the source codebase** these are **hand-authored inline `<svg>`** inside each screen —
  there is no shipped icon font or sprite. The original Figma referenced the **Untitled UI**
  icon set (the `_fig/.../components/*.jsx` names — `AlertCircle`, `ArrowCircleBrokenDownLeft`,
  etc. — are Untitled UI), but those exports are auto-converted positioned `<div>`s, **not real
  paths**, so they can't be reused.
- **Recommendation / substitution:** use **[Lucide](https://lucide.dev)** (CDN) as the icon
  system — it's the closest match to the hand-drawn set (same 2px rounded line language) and is
  what these kits load. ⚠️ *This is a substitution for the original Untitled UI set;* if you have
  an Untitled UI license, swap in those SVGs for exact parity. Lucide's `meta-icons` and stroke
  weight (2) match Ærend's usage well.
- **Emoji / unicode:** not used as icons. The only non-SVG glyphs are the **★** star in ratings
  and **$** repeated for price tiers (`$$$``$$` with the unaffordable tiers greyed).
- **Logo:** the **Æ** mark (`assets/aerend-mark.svg`) — a white Æ ligature built from rounded
  strokes on a purple superellipse square. Also reproducible in CSS via `.ae-mark`. Two
  composite bottom-navbar SVGs are in `assets/` (`aerend-navbar.svg`, `aerend-navbar-stores.svg`).

---

## Index / manifest

Root files:
- **`README.md`** — this file.
- **`colors_and_type.css`** — color + type tokens and semantic helper classes (start here).
- **`SKILL.md`** — Agent-Skill front-matter so this folder works as a Claude Skill.
- **`assets/`** — `aerend-mark.svg` (logo), `aerend-navbar.svg`, `aerend-navbar-stores.svg`.
- **`preview/`** — the Design System tab cards (type, color, spacing, components, brand).
- **`ui_kits/`** — high-fidelity, interactive recreations. Each app is a **separate, standalone
  prototype** — open its own `index.html`:
  - `ui_kits/customer/index.html` — **Customer** shopper app (login, marketplace home, store detail, checkout, feed).
  - `ui_kits/partner/index.html` — **Partner** merchant app (live orders, products, store status, history).
  - `ui_kits/driver/index.html` — **Driver** courier app (go-online home, order list, navigation, delivery OTP, payout).
  - `ui_kits/kit-shared.css` (device frame + primitives) and `ui_kits/icons.jsx` (`Icon` +
    `StatusBar`) are shared by all three kits.
- **`_ref/`** — a handful of original screenshots kept for visual reference (not brand assets).
- **`lib/`** & **`dugnad/`** — the shared runtime the three kits load from the project root:
  `lib/button-press.js` (press feedback), `lib/prep-sync.js` (`AePrep` — prep-time sync across
  apps), `lib/surprise.js` (`AE_SURPRISE` — forundringspose data), `lib/courier-chat.js`
  (`AeChat`), `lib/partner-analytics.js` (`AeAnalytics`); `dugnad/i18n.jsx` (`t`, `useLang`,
  `<LangToggle>`), `dugnad/swipe.jsx` (`<SwipeButton>`, `<ModeChip>`, `<ModeSheet>`),
  `dugnad/auth.jsx` (`<DugnadAuth>`), `dugnad/dugnad.css`. Plus `tweaks-panel.jsx` at the root.

> ⚠️ **Rebuilt on import.** These `lib/`, `dugnad/` and `tweaks-panel.jsx` files were **not in the
> transferred archive** — they live outside the design-system folder in the source project. They
> have been reconstructed here from the kits' usage so all three prototypes run. Behaviour and
> styling match the Ærend language, but the demo *data* (surprise bags, analytics numbers,
> support threads, the Fana Fotball crest) is stand-in. Drop the originals over these files if
> you can export them.

No slide template was provided in the source, so `slides/` is intentionally omitted.
