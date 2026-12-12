# Ærend Partner — developer guide: "Courier before kitchen"

**Prototype:** `Ærend Partner.dc.html` (single file, 7,339 lines). Template = lines 1–3958, logic class = line 3959 onward.
**Standalone build:** `Ærend Partner (frittstående).html` (one file, works offline).
**Version:** 1 December 2026.

Line numbers below are valid for this version and will drift. **Method names and template value names are the stable anchors** — search for those.

UI copy is Norwegian and is quoted verbatim so you can search for it.

---

## 1. What changed

An order now arrives at the store **with a courier already booked**. The store never gets an order that no courier has said yes to.

Three consequences run through the whole prototype:

1. The courier's progress is its **own field on the order** (`courier_progress`, stored as `o.cp`), separate from the order status.
2. "Aksepter" and "Merk som klar" change **only the order status**. What the courier does changes **only `o.cp`**.
3. Every surface that shows the courier reads **one function**: `bpCp(o)`.

All new logic uses the prefix `bp*` and sits in one block (lines 4400–4466), plus a few hooks listed in section 5.

---

## 2. How to run and test it

### Tweaks (panel in the prototype)

| Tweak | Values | Use |
|---|---|---|
| `layout` | Telefon / Nettbrett | Phone 390×844 or tablet landscape 1024×768 |
| `fargemodus` | Mørk / Lys | Dark / light |
| `utvikler` | on/off | Shows the developer view under the device: status key, `courier_progress`, HTTP code, one column per app, event log |
| `visKunde`, `visBud` | on/off | Show/hide the customer and courier columns in the developer view |
| `omvisning` | Auto / K1 … / Kasse / Kjøkken / Henting / Av | Starts the guided tour at a chapter |

The courier flow has **no tweaks of its own**. It is driven from the Demo panel.

### Demo panel

**Tap the Ærend logo in the top bar five times within 1.5 s** (`demoTapp`, logic line 5334, template line 1000). Rows are defined in `demoRader` (line 5336) and handled in `demoHandling(id)` (line 4625).

Rows that drive the courier flow (all act on the shared order **Æ-42K**):

| Row (as shown) | Handler id | Calls | Requires |
|---|---|---|---|
| Start flyten på nytt | `nullstill` | `nullstillFlyt()` | — |
| Æ-42K på nytt | `fellesReset` | resets Æ-42K only | — |
| 422 · kunden kansellerte før aksept | `fellesKansellert` | next "Aksepter" returns 422 `ORDER_ALREADY_CANCELLED` | — |
| Budet drar (fra Ærend Bud) | `fellesBudDrar` | `bpDrar` | Æ-42K in Lages/Klar, has courier |
| Budet er her (fra Ærend Bud) | `fellesBudHer` | `bpErHer` | same |
| Budet melder vare mangler | `fellesBudMangler` | sheet `ITEM_MISSING_AT_PICKUP` | courier is `at_pickup` |
| Budet gir tilbake turen | `fellesBudAvbryter` | `bpGiTilbake` | Æ-42K in Lages/Klar, has courier |
| Uten bud · 5 min / 10 min / 12 min | `utenBud5/10/12` | `bpSok(kode, 5/10/12)` | Æ-42K in Lages/Klar, **no** courier |
| Nytt bud tar turen | `nyttBud` | `bpNyttBud(kode, 'leah', 'en_route_pickup')` | no courier |
| Kunden henter selv | `kundenHenter` | `bpHentSelv` | no courier **and** "Uten bud · 12 min" done first |

The preconditions are checked in `bpKrav(o, medBud)` (line 4673); a failed check shows a short message instead of acting.

Older rows ("Bud ankommer", "Bud venter +1 min", "Skann", …) predate this flow and act on the seed courier Noor and the first matching order.

---

## 3. Data model

### `courier_progress` → `o.cp`

| Value | Meaning |
|---|---|
| `assigned` | Courier has said yes, has not left yet |
| `en_route_pickup` | On the way to the store |
| `at_pickup` | In the store |
| `none` | The order has lost its courier / is searching |
| `null` (from `bpCp`) | Not a courier order: pickup, store delivers itself, or customer collects instead |

`bpCp(o)` (line 4403) is the only reader. It returns `o.cp` when set. For older seed orders without the field it derives a value from `S.bud[o.bud].eta` (`0` → `at_pickup`, a number → `en_route_pickup`, `null` → `assigned`). With no courier and `delivery_actor === 'aerend_courier'` it returns `none`.

`bpFor(o)` (line 4404) = the order is in Ny/Lages/Klar **and** `bpCp(o)` is not null. Use it as the guard for "does this card show courier state".

### Other fields on the order

| Field | Set by | Meaning |
|---|---|---|
| `bud` | `bpInit`, `bpNyttBud` | Key into `S.bud` (`kari`, `leah`, `siri`, `noor`) |
| `budVenterMin` | `bpErHer` | Minutes the courier has waited in the store (badge "Venter N min") |
| `sokSteg` | `bpSok` | Minutes searched without a courier: 0, 5, 10, 12 |
| `nyTid` | `bpSok(…, 12)` | New customer window, shown as "Ny tid 18:24–18:34" |
| `sokEgen` | `bpSendTilBud` | The store itself sent the order to a courier (wording: "Finner bud", not "Finner **nytt** bud") |
| `selvSvart` | sheet "Vi finner ikke bud akkurat nå" | Store has answered "deliver yourselves?" — do not ask again |
| `hentSelv` | `bpHentSelv` | Customer collects instead; order becomes `type: 'HENT'` |
| `forrigeBud` | `bpGiTilbake` | Name of the courier who handed back |
| `delivery_actor` | accept / "Hvem leverer …?" | `aerend_courier` or `partner` |

### Order status vs. server

The store sends only store actions (`FELLES_HANDLING`, line 4525):

`store_accept` → `store_mark_ready` → `store_handover_courier` (or `store_reject`, `store_handover_customer`).

Status path seen from Partner: `order_status_received` → `order_status_preparing` → `order_status_ready` → out for delivery. **Partner never sends `courier_accept` or `courier_arrived_store`.** The mock server lives in `aerend-ordre.js` (`server.handle`, `server.hendelse`, `STATUSER`, `AVVIK`).

All store calls go through `bpSrv(handling)` (line 4527), which also writes the server's answer to the event log.

---

## 4. Events: what the courier does

All in lines 4454–4466. Each returns `false` when the step does not apply, so the simulated flow can skip it.

| Method | Effect on the order | Log entry | What the store sees |
|---|---|---|---|
| `bpDrar(kode)` | `cp: en_route_pickup` | `courier_on_my_way` | "Kari er på vei · 4 min unna" |
| `bpErHer(kode)` | `cp: at_pickup`, `budVenterMin: 1` | `courier_arrived_store` | "Kari er i butikken · gi posen for Æ-42K" |
| `bpGiTilbake(kode)` | `cp: none`, `bud: null`, search reset | `hendelse HAND_BACK` | Sheet "Kari måtte avbryte" (HTTP 200, code `HAND_BACK`) |
| `bpSok(kode, steg)` | `sokSteg`; at 12 also `nyTid` | `search_step N` | See section 6 |
| `bpNyttBud(kode, bud, cp)` | new `bud` and `cp`, search reset | `hendelse COURIER_FOUND` | "Leah har tatt turen · 4 min unna" |
| `bpLeverSelv(kode)` | `delivery_actor: partner`, `cp: null`, no courier | (delivery log) | "… dere leverer selv · vi leter ikke lenger etter bud" |
| `bpHentSelv(kode)` | `type: 'HENT'`, `hentSelv: true`, `cp: null` | `hendelse COLLECT_INSTEAD` | Sheet "Kunden henter selv" |
| `bpSendTilBud(kode)` | `cp: none`, `sokEgen: true`; Siri takes it after 8 s | `hendelse COURIER_FOUND` (when found) | "Finner bud til maten er klar" → "Siri · henter …" |

`bpSendTilBud` is triggered from `patch()` (line 4339) when an order without a courier gets `delivery_actor: 'aerend_courier'` (the store chose "Send til Ærend-bud").

`simFelles(til)` (line 4536) plays the courier automatically so the flow can be followed without the Demo panel: after "Merk som klar" → `bpDrar` at 2.5 s, `bpErHer` at 8 s; after handover → arrived at customer at 5 s, delivered at 9 s.

---

## 5. Where it shows in the UI

| UI element | Template line · values | Logic |
|---|---|---|
| **Courier line on the order card** ("Kari · henter 18:05") | 1181 · `o.budTx`, `o.budBg`, `o.budC`; badge `o.visBudVenter` / `o.budVenter` | `kort(o)` 4771 → `bpBudTx(o)` 4410, `bpGul(o)` 4409 |
| **"KUNDEN SER" box** on the card | 1177 · `o.kundeKort`, `o.kundeRest` | `kundeblikk(o)` 4467 → `bpKunde(o)` 4420 |
| **"Neste ·" line** on the card | `o.nesteTx` | `bpNeste(o)` 4431 (overrides the default in `kort`) |
| **Primary button** "Aksepter · klar 18:05" | 1210 · `o.primTx`, `o.primKompakt` / `o.primVanlig` | `kort(o)`; time = `bpHentKl(o)` 4406 |
| **Tile "Neste bud"** in the header | 1069 · `kpBudVal`, `kpBudUnder` | `bpNesteBud()` 4758 |
| **Guidance card** "ÆREND AI · …" | 1125 · `vEtikett`, `vTittel`, `vTx` | `veileder()` 4360, `etterFlytt(o)` 4348 |
| **"Trenger deg" list** | `trenger` | `trengerListe()` 4740 |
| **Server sheets** ("Kari måtte avbryte", "Kunden henter selv", "Bestillingen er avlyst") | 3821 · `avvikTittel`, `avvikTekst`, `avvikCta`, `avvikKunde` | `avvikVis(kode, x)` 4552, `avvikLukk()` 4553; texts set in `bpInit` 4441 |
| **Choice-card sheets** "Hvem leverer …?" and "Vi finner ikke bud akkurat nå" | 3007 · `arkErValgkort`, `arkErLevValg`, `arkErBpSelv`, `levVs*`, `levVb*` | `arkVals()` 6999 (branches `levValg`, `bpSelv`); `levKortStil` 4767; `bpSelvBekreft` 4769 |
| **Order sheet · "HANDLINGER"** | 2824 · `ovHandl` | `ordreArkVals(o)` 4309, `budChatRad` 4268, `budNavnFor` 4260 |
| **Order sheet · "HENDELSER"** | 2820 · `ovLogg` | `turLogg(o)` 4967 |
| **Kitchen card** "Kunden ser:" | 1302 · `k.kundeblikk` | `kjokkenVals` 5426 |
| **Pickup tiles** (role Henting) | 1319 · `h.hvem`; 1334 · `h.skyvTx` | `hentingVals` 5446 |
| **Developer view** | 3912 · `utvKolonner`; 3920 · `utvLogg`; `utvKey` | `fellesVals()` 5402 |
| **Guided tour** practice order | 1174 · `data-tur="ov-lovet"` | `turOvSett` 4963, `turKapitlerDef` 4970 |

### Rules worth copying exactly

- **Pickup time on the button and courier line:** `bpHentKl(o)` = first time in the promised window minus 7 minutes ("LOVET 18:12–18:22" → "henter 18:05").
- **Yellow courier line:** `bpGul(o)` = no courier and `sokSteg >= 5`. Green background when the courier is `at_pickup`.
- **Order sheet without a courier** (`bpCp(o) === 'none'`): the rows "Kontakt budet", "Melding til …" and "Utlevert til bud" are hidden. They return when a courier takes the trip, named after **the courier who has the trip now** ("Melding til Leah").
- **"Merk som klar" while the courier is in the store:** message "Æ-42K er klar · gi posen til Kari" (`bump`, line 4674) and guidance "Kari står i butikken. Gi posen til Kari." (`etterFlytt`).
- **"HENDELSER" line for Klar** follows the order: with courier "· budet varslet"; `none` "· finner bud"; store delivers itself nothing after the shelf; pickup "· kunden varslet".
- **Cancelled by the customer** shows the badge "Avlyst", never "Avvist" (`avvistGrunn === 'Avlyst'`).

---

## 6. Texts by state

### Courier line — `bpBudTx(o)`

| State | Text |
|---|---|
| `assigned` | "Kari · henter 18:05" |
| `en_route_pickup` | "Kari · 4 min unna" |
| `at_pickup` | "Kari · er her" (+ badge "Venter 1 min") |
| `none`, store sent it itself | "Finner bud til maten er klar" (Lages) / "Finner bud" (Klar) |
| `none`, courier handed back | "Finner nytt bud" |
| `none`, 5 min | "Finner bud · det tar lenger tid enn vanlig" (yellow) |
| `none`, 12 min | "Finner fortsatt bud · kunden har fått ny tid" (yellow) |

### What the customer sees — `bpKunde(o)` (title · line)

| State | Lages | Klar |
|---|---|---|
| Order in Ny | "Bekreftet · Burger King har fått bestillingen." | — |
| `assigned` | "Tilberedes · Burger King lager maten. Et bud er klart til å hente den." | "Tilberedes · Maten er klar. Et bud er klart til å hente den." |
| `en_route_pickup` | "Tilberedes · Budet er på vei til Burger King." | same |
| `at_pickup` | "Tilberedes · Budet er hos Burger King og venter på maten." | "Tilberedes · Budet henter bestillingen" |
| `none`, new time given | "Tilberedes · Ny tid 18:24–18:34" | same |
| `none`, store sent it itself | "Tilberedes · Burger King lager maten. Vi finner bud til den er klar." | "Tilberedes · Maten er klar. Vi finner bud." |
| `none`, courier handed back | "Tilberedes · Burger King lager maten. Vi finner et nytt bud." | "Tilberedes · Maten er klar. Vi finner et nytt bud." |

The customer sees "Tilberedes" for as long as the food is in the store, also when it is ready.

### Searching without a courier — timeline

| Minutes | Store sees | Store must act? |
|---|---|---|
| 0 | "Finner nytt bud" | No |
| 5 | Yellow courier line; guidance card "ÆREND AI · FINNER BUD" | No |
| 10 | Row in "Trenger deg": "Vil dere levere selv? · Æ-42K" → sheet "Vi finner ikke bud akkurat nå" with two cards, "Vent på bud" preselected | Optional. Only shown when `lev.can_self_deliver` |
| 12 | "Finner fortsatt bud · kunden har fått ny tid"; customer may choose to collect | No |

---

## 7. Orders in the prototype

Built in `componentDidMount` (line 4197; the three orders at line 4213).

| Order | Type | Purpose |
|---|---|---|
| **Æ-42K** | Delivery, shared order (`felles: true`, from `M.ORDRE`) | Arrives with Kari (`cp: 'assigned'`, set in `bpInit`). Server-authoritative; all Demo rows act on it |
| **Æ-46P** | Delivery, store chooses | "Start" opens "Hvem leverer …?". "Send til Ærend-bud" → Siri takes it after 8 s |
| **Æ-47H** | Pickup | Unchanged; `bpCp` returns `null` |
| **Æ-ØV1 / Æ-ØV2** | Practice orders in the tour | Have Noor from the start. `cp` is set on the order itself, not on Noor |

Couriers: `S.bud.kari`, `leah`, `siri` are added in `bpInit`; `noor` comes from `partner-seed.js`.

---

## 8. Files

| File | Role |
|---|---|
| `Ærend Partner.dc.html` | The prototype |
| `partner-seed.js` | Store, menu, couriers, clock (`NOW` = 17:30) |
| `aerend-ordre.js` | **Shared with Ærend Bud.** Order Æ-42K, statuses, error codes (`AVVIK`), mock server |
| `support-mock.js`, `samtale-mock.js`, `geo-mock.js` | Support, conversations, geography |
| `aerend-mods-partner.js` | **Generated.** Non-module copies of the five files above for the standalone build (`window.__AE_MOD`), read through `mod(p)` (line 3987) |

**Partner-specific texts on server errors.** `bpInit` adds the fields `partnerKode`, `partnerHttp`, `partnerTittel`, `partnerTekst`, `partnerCta`, `partnerKunde`, `partnerKundeLinje` to entries in `AVVIK`, and adds the entry `COLLECT_INSTEAD`. The courier app's own fields (`budTittel`, `budTekst`, …) are left untouched.

**`NO_COURIER_FOUND`.** Partner no longer uses it; the WhatsApp suggestion is removed from Partner. The entry still exists in the shared `aerend-ordre.js` because Ærend Bud reads it. It is stripped from Partner's generated copy.

---

## 9. Prototype only — do not copy as-is

- **Timers** (2.5 s, 8 s, 5 s, 9 s) stand in for real courier events.
- **The clock is fixed** at 17:30; every log line carries that time.
- **"4 min unna"**, the 7-minute pickup offset, the new window "18:24–18:34" and the search steps 5/10/12 are fixed sample values. Take the real values from the spec.
- **`bpCp` deriving state from `S.bud[…].eta`** exists only for old seed orders. In production `courier_progress` is always a field from the server.
- **The apps are not connected.** Partner, Kunde Bergen and Bud each simulate the others. Only the store–courier chat is shared (`localStorage['aerend.chat.v1']`).
- **State is in memory.** A reload resets the flow.

---

## 10. Known gaps

- After "Vi leverer selv", "Merk som klar" still shows "Æ-42K er klar · budet varsles", although there is no courier.
- In tour step K1 · 4/7 on phone, the speech bubble sits above the highlighted block instead of below it (the list cannot scroll further). The courier line is visible.

---

## 11. Walkthrough to verify an implementation

1. **Accept.** "Aksepter" on Æ-42K → card moves to Lages, courier line "Kari · henter 18:05", customer "Tilberedes".
2. **Courier arrives early.** Demo "Budet er her" → "Kari · er her", badge "Venter 1 min". "Merk som klar" → "Æ-42K er klar · gi posen til Kari".
3. **Hand-back.** Restart, accept, Demo "Budet gir tilbake turen" → sheet "Kari måtte avbryte", courier line "Finner nytt bud", order status unchanged.
4. **Search.** Demo "Uten bud · 5 min" (yellow line) → "10 min" ("Trenger deg" → two choice cards) → "12 min" (new customer time).
5. **New courier.** Demo "Nytt bud tar turen" → "Leah · 4 min unna"; order sheet shows "Melding til Leah".
6. **Store delivers itself.** In the 10-minute sheet choose "Vi leverer selv" → no courier line; developer view shows no courier on the way.
7. **Customer collects.** After 12 min, Demo "Kunden henter selv" → sheet "Kunden henter selv", order becomes a pickup.
8. **Cancelled before accept.** Demo "422 · kunden kansellerte før aksept", then "Aksepter" → sheet "Bestillingen er avlyst", badge "Avlyst".
9. **Developer view.** After step 3 the log reads `17:30 hendelse COURIER_BOOKED · 17:30 store_accept → order_status_preparing · 17:30 hendelse HAND_BACK`.
