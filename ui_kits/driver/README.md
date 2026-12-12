# Ærend — Driver (Courier) app UI kit

A high-fidelity, interactive recreation of the **courier app** used by Ærend drivers.

Open **`index.html`** for the prototype and walk the full delivery flow.

## Flow
`Home (go online) → New order sheet → Accept → Navigate to pickup → Order picked up →
Navigate to drop-off → Arrived → Delivery OTP → Payout summary → Back to orders`.

## Screens & components
| File | Component(s) | Notes |
|------|--------------|-------|
| `Home.jsx` | `DriverHome`, `DriverMap` | Map view with today's stats, and a driver dock (avatar, **online/offline toggle**, vehicle, New order). `DriverMap` is a lightweight CSS map (roads, water, parks, dashed route + pins) — no Google Maps dependency. |
| `Flow.jsx` | `DriverOrderSheet`, `DriverNav`, `DriverOTP`, `DriverPayout` | Incoming-order bottom sheet (payout/distance/ETA + route + Accept); turn-by-turn nav screen (pickup & drop-off phases, call/chat, sticky advance CTA); 4-digit **delivery confirmation OTP** with keypad; and the completed-job **payout summary** (earnings, route, base fare + tip). |
| `Drawer.jsx` | `DriverDrawer` | Courier side drawer — identity, stats, navigation. |

## Shared dependencies
- `../../colors_and_type.css` — tokens
- `../kit-shared.css` — device frame + primitives
- `../icons.jsx` — `Icon` + `StatusBar`
- `_driver.css` — the **canonical** driver component stylesheet (copied verbatim from `redesigns/`)
- `app.css` — the stylized map + home-dock styles not in the canonical sheet

⚠️ The real app embeds **Google Maps**; here the map is an on-brand CSS stand-in so the kit works
offline. Swap in a real map tile layer for production. Addresses use Bergen / Fyllingsdalen;
payouts are in **NOK**.
