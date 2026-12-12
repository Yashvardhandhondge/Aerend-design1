# Ærend — Partner (Store) app UI kit

A high-fidelity, interactive recreation of the **merchant app** used by store owners to run
their storefront on Ærend.

Open **`index.html`** for the prototype. The hamburger opens the side drawer to switch screens.

## Screens & components
| File | Component(s) | Notes |
|------|--------------|-------|
| `LiveOrders.jsx` | `PartnerLiveOrders` | The core screen — **New / Processing / Dispatch** segmented tabs, kitchen-ticket order cards (customer, amount, items, fulfilment), live **Accept → Ready → Dispatch** flow with pulse indicators, and a sticky **store status dock** with an online/offline toggle. |
| `Screens.jsx` | `PartnerProducts`, `PartnerHistory` | Products grouped by category with availability toggles + prices; Order history with a 2×2 stats grid and a recent-orders list. |
| `Drawer.jsx` | `PartnerDrawer` | The merchant side drawer — store identity, quick stats, navigation rows (the original third-party "REEN" logo is replaced by an on-brand purple storefront glyph). |

## Shared dependencies
- `../../colors_and_type.css` — tokens
- `../kit-shared.css` — device frame + primitives
- `../icons.jsx` — `Icon` + `StatusBar`
- `_driver.css` + `_partner.css` — the **canonical** merchant/driver component stylesheets
  (copied verbatim from the source `redesigns/`).

The live-order flow is interactive: accept a New order and it moves to Processing; mark it ready
and it moves to Dispatch. Empty tabs show the on-brand purple-glyph empty state.
