# Ærend — Order lifecycle handoff (Hare-Driver ↔ aerend-app ↔ Hare-Store)

Source of truth for the shared demo order: `aerend-ordre.js` (project root). Prototypes: «Ærend Kunde Bergen» (customer, frozen reference), «Ærend Bud» (courier). All times Europe/Oslo. The courier never handles money — the courier UI shows "Betalt i appen".

## 1. Order status table (shared by all three apps)

Keys are stable ARB keys (English default; `nb` shown). Transitions are server-authoritative: clients POST an action and render the returned status. Clients never derive status locally.

| # | Key | nb (display) | Triggered by | Courier app (Hare-Driver) | Customer app (aerend-app) | Store app (Hare-Store) |
|---|-----|--------------|--------------|---------------------------|---------------------------|------------------------|
| 1 | `order_status_received` | Bestilling mottatt | Customer pays | Nothing yet | «Bekreftet» + order number | New order |
| 2 | `order_status_preparing` | Tilberedes | Store accepts | Offer pushed to pool | «Tilberedes» | Preparing |
| 3 | `order_status_courier_to_store` | Bud på vei til butikk | Courier accepts (`courier_accept`) | Active order, navigation | «Tilberedes · Budet er på vei til [store]» | Courier assigned |
| 4 | `order_status_courier_at_store` | Budet henter | Courier arrives (`courier_arrived_store`) | Pickup checklist + scan/code | «Tilberedes · Budet henter bestillingen» | Courier is here |
| 5 | `order_status_out_for_delivery` | På vei til deg | Courier confirms pickup (`courier_confirm_pickup`) | Navigation to customer | «På vei» + live ETA (courier ETA drives it) | Picked up |
| 6 | `order_status_courier_arrived` | Budet er fremme | Courier arrives at address (`courier_arrived_customer`) | Handover (PIN 4831) | «På vei · Budet er fremme» + show code | – |
| 7 | `order_status_delivered` | Levert | Courier confirms delivery (`courier_confirm_delivery`) | Earnings | «Levert» | Completed |

Customer status names 1/2/5/7 are the existing labels in «Ærend Kunde Bergen» (Bekreftet · Tilberedes · På vei · Levert). Statuses 3, 4 and 6 render in the customer app as sub-lines under the existing 4-step tracker, not as new steps.

Allowed transitions (anything else → HTTP 422 `INVALID_TRANSITION`):
`preparing → courier_to_store → courier_at_store → out_for_delivery → courier_arrived → delivered`

## 2. Shared mock order `Æ-42K`

- Store: Burger King, Bryggen 7, 5003 Bergen (Bergenhus)
- Customer address exactly as typed at checkout: `Hjem · Nygårdsgaten 5, 3. etasje` · door note «Ring på hos Didrik»
- Items (with all options): 1× Dobbel cheeseburger (Stor, Sprøstekt bacon, Litt chili) 203 kr · 1× Crispy chicken (Standard, Uten løk) 129 kr · 1× Pommes frites, stor 59 kr
- Items 391 kr · delivery 0 kr (free over 300 kr) · total 391 kr · paid with Vipps (courier sees «Betalt i appen»)
- Times: ordered 17:42 · ready 18:05 · window 18:12–18:22 · delivered 18:11
- Delivery proof: PIN `4831` («Vis denne til budet») — exists in the customer app, therefore built in the courier app
- Courier: Kari · el-sykkel
- Courier pay: placeholder from config (`config.courier_pay.placeholder`); the pay model is not final. Before accept the courier sees the delivery zone (bydel · strøk) only; full address after accept.

## 3. Business codes (HTTP 422 unless noted) and screen states

| Code | Trigger | Courier app state | Customer app mirror | Store app |
|------|---------|-------------------|---------------------|-----------|
| `OFFER_ALREADY_TAKEN` | Race on accept | Calm «Tilbudet er tatt» sheet → back to available offers | Nothing (customer unaware) | Courier assigned (other courier) |
| `ORDER_CANCELLED_BY_CUSTOMER` | Customer cancels before pickup; returned on courier's next action | «Kunden avbestilte» sheet, order removed, paid for distance driven | «Kansellert» + refund note | Cancelled |
| `STORE_DELAYED` (200, push event) | Store reports delay | Banner with new ready time; waiting pay from 3 min | «Tilberedes · Litt forsinket · nytt estimat …» | Delayed |
| `CUSTOMER_UNREACHABLE` | Courier cannot reach customer at door | Relay contact via app (no phone number — see Gaps) | «Budet er fremme og prøver å nå deg» | – |
| `ITEM_MISSING_AT_PICKUP` | Item missing at store | Report to support with item id | «En vare mangler · vi jobber med butikken» (customer chooses refund/wait) | Item missing |
| `COURIER_ABORTED_BEFORE_PICKUP` | Courier aborts before pickup | «Du avbrøt oppdraget» → order back to pool | «Tilberedes · Finner nytt bud» | Courier assigned (waiting) |

All six are wired in «Ærend Bud» via the demo panel (five taps on the logo) and shown as a bottom sheet labelled with code + HTTP status.

## 4. Gaps in Ærend Kunde Bergen

Data the courier would need that the customer checkout does not collect. Not added to either prototype.

- **Guest vs. authenticated checkout is unresolved in production. Courier-to-customer contact and order ownership depend on it.**
- No phone number is collected at checkout → no direct call; courier→customer contact must be in-app relay/chat.
- No door code / building access instructions; only the free-text door note («Ring på hos Didrik»).
- No «leave at door» / contactless option → delivery is always PIN handover; photo proof is not built (no equivalent customer choice).
- No delivery instructions field beyond the door note; no alternate recipient.
- Order summary sheet in the customer prototype still shows stale demo copy (store «Casa Maria», items «Pizza margherita · Pad thai», total «402 kr») that does not match the live cart; production must render from the order object.
- Customer ETA is currently static text (18:12–18:22 / 18:14); production must read the courier ETA from the same order object (status 5).
- `kunde-seed.js` `aktivOrdre` (Torgboden / fiskesuppe) predates the Burger King flow and is not what the customer sees; `aerend-ordre.js` is the authoritative demo order.

## 5. Out of scope

Pickup («Hent selv») orders, mystery bags (picked up in store), Express (marked «Snart»), Reen Dugnad campaigns, any change to «Ærend Kunde Bergen» or Ærend Partner, and the aerend-app colour palette decision.
