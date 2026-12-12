# Ærend — Customer app UI kit

A high-fidelity, click-through recreation of the **shopper (Customer) app**: browse a marketplace,
open a store, add to cart, check out, and explore the **Ærend Feed**.

Open **`index.html`** for the interactive prototype.

## Flow
`Login → Home → (tap a store) Store detail → add items → Checkout → Place order`.
The bottom nav switches **Home · Search · Feed (center Æ) · Cart · Profile**.

**Social layer** — from the **Home search bar** → Ærend AI; from the **Feed header** → Reels (grid
icon), Chat (message icon); the **stories strip** on the Feed → Stories viewer. Chat list → tap a
conversation → DM.

## Components
| File | Component(s) | Notes |
|------|--------------|-------|
| `Login.jsx` | `ConsumerLogin` | Email/password + Google/Apple SSO, sentence-case copy. |
| `Home.jsx` | `ConsumerHome` | Purple hero, **category wheel** with the Æ orb, exclusive-offer promo, horizontal restaurant rails, lowest-price banner. |
| `Store.jsx` | `ConsumerStore` | Photo hero + floating logo, rating, info/Del actions, search, category tabs, product list with add buttons + sticky "View cart". |
| `Checkout.jsx` | `ConsumerCheckout` | Delivery/Pick-up segment, address + payment (Vipps) rows, itemised order, totals, sticky "Place order" with running total. |
| `Feed.jsx` | `ConsumerFeed` | The redesigned feed — **auto-populated from purchase data**, Trending/New swipe tabs, orderable meal cards, each with a "why am I seeing this" strip. |
| `Extra.jsx` | `ConsumerSearch`, `ConsumerProfile` | Search (recent + category grid) and profile (account card + settings list + log out). |
| `AI.jsx` | `CustomerAI` | **Ærend AI** — store recommendations grid + "Ask with AI" suggested questions + chat input. Reached from the Home search bar. |
| `Reels.jsx` | `CustomerReels` | Full-screen vertical **Reels** video feed — progress bars, like/comment/share rail, author + follow + music, dark bottom nav. Reached from the Feed header. |
| `Stories.jsx` | `CustomerStories` | Tap-through **Historie/Stories** viewer with segmented progress and reply bar. Reached from the Feed/Chat stories strip. |
| `Chat.jsx` | `CustomerChatList`, `CustomerChatConvo` | **Meldinger** — conversation list (stories strip, search, requests) and a DM conversation (profile card, bubbles, attach/send). Reached from the Feed header. |
| `Nav.jsx` | `ConsumerNav` | Bottom navigation with the raised purple Æ action. |

## Shared dependencies
- `../../colors_and_type.css` — tokens
- `../kit-shared.css` — device frame + primitives
- `../icons.jsx` — `Icon` + `StatusBar`
- `app.css` — consumer-specific component styles

Photography is represented by warm gradient placeholders (peach→terracotta). Drop in real
food/store imagery for production. Prices are in **NOK**; copy mixes Norwegian + English as the
product ships (e.g. *Del*, *Søk i…*, *Bestill*, *Endre*).
