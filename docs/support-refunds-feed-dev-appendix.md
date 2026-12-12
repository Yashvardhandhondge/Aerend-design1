# Ærend — Developer Appendix: Support & Exceptions, Refunds, Feed Pre-Publication Screening (v1.0)

Scope: Hare-AdminPanel (commercial part), aerend-app («Ærend Kunde Bergen»), Hare-Store («Ærend Partner»), Hare-Driver («Ærend Bud»). Spec: *Support & Exceptions, Refunds, and Feed Pre-Publication Screening v1.0* (supersedes §1.1 «live immediately» in the Store App & Feed Update Spec).

Conventions: server-authoritative state; nothing hardcoded in screens (caps, deadlines, dispute window and SLAs come from `agent_config`); 422 business codes with dedicated UI states; ARB keys EN default / NB bokmål; Europe/Oslo. Sender is «Ærend AI» in the panel, Partner and Bud; always plain «Ærend» in the customer app.

Prototype mocks: `admin/support-data.jsx` (panel, `window.SUP`) and `support-mock.js` (apps, ES module). Same order numbers across all four: `Æ-40H`, `Æ-42K`, `Æ-33R`, `AE-3207`, `AE-3201`, `AE-3188`, `AE-3206`.

## 1. Screens ↔ spec ↔ data model

### Admin panel (commercial)
| Screen | Spec | Data model |
|---|---|---|
| Support → Saker (queue, filters type/source/fault/amount/status, SLA timer) | §2.1, §2.4, §2.5 | `support_case` (type, source, order_id, reporter, severity, fault_party, status open/proposed/approved/auto_executed/executed/closed/escalated/reopened, sla_due_at) |
| Support → case card: timeline, evidence panel, proposal, drafted replies, Approve / Edit / Reject | §2.2 steps 2–5, §2.3 catalogue | `case_event`, `resolution` (kind reply/goodwill/partial_refund/full_refund/redelivery/escalate, amount, cost_party, proposed_by, decided_by, executed_at) |
| Support → Refusjoner og hovedbok (refund states, manual refund, ledger per order) | §3.1, §3.2 | `refund` (case_id, provider stripe/vipps, operation cancel/refund, amount, idempotency_key, provider_ref, status requested/submitted/succeeded/failed/pending_provider, error), `ledger_entry` |
| Support → Justeringer (proposed → disputed → applied; dispute freezes line) | §3.2 settlement adjustments | `settlement_adjustment` (partner_id, order_id, case_id, amount, status, settlement_id) |
| Support → Mønstre (courier/partner case rates, flags only) | §2.3 courier-caused loss, governing rule 2 | aggregated `support_case` per courier_id / partner_id |
| Moderering (held + proposed-reject posts, checks, reasons, SLA, Approve / Edit-and-publish / Reject) | §4.1–4.4 | `feed_post.status` (+pending_review/held/rejected), `screening_result` (post_id, checks_json, outcome clean/hold/propose_reject, reasons_no, decided_by, decided_at) |
| Ærend AI → Support · Agent F (kill switch, thresholds, SLAs, caps, global no-money switch) | §3.3 | `agent_config` (support caps, daily limits, evidence rule) |
| Ærend AI → Feed · Agent G (kill switch, auto-publish clean, hold SLA, post limits) | §4.3 | `agent_config` (feed SLAs, post limits) |
| Ærend AI → Styring (approval rate, median decision time, edit-before-approve, overturn on samples, weekly sampling list) | §5 | audit sample records; derived from `case_event` / `screening_result` decisions |
| Ordrer → «Sak · refusjon» column | §2.4, §3.2 | `support_case` + `refund` by order_id |

### Ærend Kunde Bergen (customer) — DEL 2 only
| Screen | Spec | Data |
|---|---|---|
| Order sheet: case status «Vi ser på det · svar innen 30 min» → «Løst · 89 kr refundert», reply from Ærend, one button «Ikke løst» | §2.2 step 1, §2.4 | `support_case.status`, `resolution.amount`, reply text; reopen → status reopened, SLA `reopenMinutes` |
| Help sheet: «Noe mangler», «Feil vare», «Kom aldri», customer service → case + «Vi har mottatt saken.» | §2.1 customer source | `support_case` (type missing_item/wrong_item/not_delivered/other, source customer) |
| Notification: refund confirmation with amount and ETA («2–5 virkedager» card / «vanligvis samme dag» Vipps) | §3.2 customer communication | `refund.status = succeeded`, `config.refundEta[provider]` |

### Ærend Partner — DEL 3
| Screen | Spec | Data |
|---|---|---|
| Kasse: «Utsolgt etter betaling» → case sent, «Ærend håndterer kunden» line in Trenger deg | §2.1 partner source | `support_case` (type partner_shortfall, source partner) |
| Trenger deg + Oppgjør → Justeringer: proposed adjustment with evidence, amount, «Bestrid» + deadline; after window: calm 422 «Fristen for å bestride er passert»; lines in Oppgjør with status | §2.4, §3.2 | `settlement_adjustment`, `config.disputeWindowHours` |
| Feed: post status flow «Til gjennomgang · publiseres normalt innen ett minutt» → «Publisert» / «Til gjennomgang · vi svarer innen 2 timer» / «Avvist» + reason + «Endre og send på nytt»; preview unchanged | §4.1, §4.4, §4.5 | `feed_post.status`, `screening_result.reasons_no` |

### Ærend Bud — DEL 4
| Screen | Spec | Data |
|---|---|---|
| Inntekt → trip rows: «Håndtert av Ærend» chip; trip sheet: case block without amount, «Det jeg husker» context input | §2.4 | `support_case` linked by order_id + courier_id (read-only for courier), `case_event` (courier_context) |
| Pickup checklist deviation (ITEM_MISSING_AT_PICKUP) → case created automatically, short confirmation | §2.1 courier source | `support_case` (type missing_item, source courier) |

## 2. Backend interactions and expected 422 states

| Action | Endpoint | 422 codes / UI state |
|---|---|---|
| Approve case | `POST /support/cases/:id/approve {resolution?}` | `CASE_ALREADY_DECIDED`, `NO_PROPOSAL_YET`, `PAYMENT_NOT_CAPTURED` (partial refund on uncaptured authorization → panel shows «cancel authorization instead»), `PROVIDER_LIMIT` (refund window / partial rules) |
| Edit resolution | `PATCH /support/cases/:id/resolution` | same as approve; flags `edited_by_team` (governance edit-rate) |
| Reject proposal | `POST /support/cases/:id/reject {reason}` | `REASON_REQUIRED`, `CASE_ALREADY_DECIDED` |
| Escalate | `POST /support/cases/:id/escalate` | — (fraud-signal cases arrive escalated) |
| Manual refund | `POST /refunds {order_id, amount, reason}` | `PAYMENT_NOT_CAPTURED`, `AMOUNT_EXCEEDS_CAPTURE`, `AMOUNT_INVALID`, `REASON_REQUIRED`, `PAYMENT_NOT_FOUND`. Idempotency key `case_id:amount:attempt`. |
| Retry failed refund | `POST /refunds/:id/retry` | `REFUND_NOT_FAILED`; attempt increments; auto re-queue once then human |
| Decide dispute | `POST /settlements/adjustments/:id/decide {uphold}` | `NOT_DISPUTED` |
| Approve post | `POST /feed/posts/:id/approve {text?, override_reason?}` | `POST_ALREADY_DECIDED`, `PRODUCT_LINK_REQUIRED`, `OVERRIDE_REASON_REQUIRED` (Ærend author publishing over a hold) |
| Reject post | `POST /feed/posts/:id/reject {reason}` | `REASON_REQUIRED`, `POST_ALREADY_DECIDED`; reason shown verbatim to partner |
| Agent config | `PATCH /agents/agent_support`, `PATCH /agents/agent_feed_screen` | caps ≥ 0; `noAutoMoney` is a separate global flag |
| Audit sample | `POST /audit/samples/:id {result right/wrong, note}` | — |
| Customer: create case | `POST /cases {order_id, type, source: customer, text}` | acknowledgement ≤ 1 min automatic («Vi ser på det · svar innen {min} min») |
| Customer: reopen | `POST /cases/:id/reopen {text}` | `CASE_ALREADY_REOPENED` → toast with reopen SLA |
| Partner: dispute adjustment | `POST /partner/adjustments/:id/dispute {note}` | `DISPUTE_WINDOW_PASSED` → calm state «Fristen for å bestride er passert»; `REASON_REQUIRED`; `ALREADY_DECIDED` |
| Partner: submit post | `POST /partner/feed/posts` | status `pending_review`; Agent G ≤ 60 s → `published` / `held` / `propose_reject` (shown to partner as held until human confirms); `PRODUCT_LINK_REQUIRED` for offers without a live product |
| Courier: pickup deviation | `POST /courier/orders/:id/deviation {code: ITEM_MISSING_AT_PICKUP, item}` | creates case (source courier); confirmation only |
| Courier: add context | `POST /cases/:id/context {text}` | `TEXT_REQUIRED`, `CASE_NOT_FOUND` |

## 3. ARB keys for new text (EN default · NB)

Panel: `support.status.*` (open/proposed/approved/executed/closed/escalated/reopened), `support.action.approve|edit|reject|retry|escalate`, `support.caps.zero`, `support.gov.warning`, `refund.status.*`, `adjust.status.*`, `feed.status.*`, `feed.action.approve|edit_publish|reject`, `feed.sla.passed` — full table in `admin/support-data.jsx → ARB`.

Customer: `case_ack`, `case_resolved_refund`, `case_resolved_reply`, `case_reopened`, `case_not_resolved`, `case_received`, `refund_notice_title`, `refund_eta_card`, `refund_eta_vipps`, `help_wrong_item`, `help_never_arrived`.

Partner: `shortfall_sent`, `adjust_title`, `adjust_dispute`, `adjust_deadline`, `adjust_window_passed`, `adjust_frozen`, `feed_pending`, `feed_published`, `feed_held`, `feed_rejected`, `feed_resubmit`.

Courier: `case_handled`, `case_add_context`, `case_context_saved`, `pickup_case_created`.

Full strings: `support-mock.js → ARB`.

## 4. Deliberately not built

- **Automatic money movement above 0 kr.** All caps (goodwill per case, refund per case, daily total, daily per customer) read 0 kr from config; the global «Ingen automatisk pengeflytting» switch is on and separate from the agent kill switches. Raising caps is a product-owner decision after ≥ 1 month of overturn-rate data (§7).
- **Courier earnings deductions.** No endpoint, no UI. Courier-caused loss is borne by Ærend in v1 and logged on the courier record (§2.3). The courier app shows neither amounts nor deductions.
- **Deactivating or restricting couriers/partners.** Pattern views are flags only; no action exists anywhere in the panel.
- **Automatic rejection of feed posts.** Agent G publishes (clean) and holds; rejection is always human-confirmed (§4.3).
- **Auto-publish after SLA.** Posts past the hold SLA are marked and alerted, never published by timeout (§4.3).

Out of scope: the dugnad part of the panel, the Stripe/Vipps integrations themselves, customer-app changes beyond DEL 2.


---

# Developer Appendix B: Support System v1.0 (conversations, assistant, human workflow)

Spec: *Ærend Support System v1.0*. Builds on Appendix A above (Agent F cases, refunds). Mocks: `samtale-mock.js` (apps, ES module) and `admin/samtale-data.jsx` (panel, generated copy → `window.SAM`). Same conversations in all four prototypes: cv-101 (customer «Noe mangler» → refund card), cv-102 (proactive delay), cv-103 (partner dispute, human takeover), cv-104 (courier payout, EN with translation), cv-105 (courier safety, Haster), cv-106 (customer after hours), cv-107 (KB gap).

## B1. Screens ↔ spec ↔ data model

### Admin panel — Support module (Samtaler · Saker · Kunnskapsbase · Kvalitet)
| Screen | Spec | Data |
|---|---|---|
| Samtaler → inbox (queues Kunde/Partner/Bud/Haster with counts, SLA per conversation, hours per queue; filters queue/language/case/escalation; claim) | §5.2, §7 | `conversation` (party_type, party_id, order_id?, case_id?, state ai/human/closed, queue, assignee, language, opened_by user/proactive, sla_due_at, csat), `support_hours` |
| Samtalevisning left: thread with sender markers (user · «Ærend-assistent · AI» · human first name · system); AI messages show KB article / live field reference (panel only) | §2.1, §3, §4.3 | `message` (sender_type, text, cards_json, translated_text?, kb_refs, sent_at) |
| Samtalevisning right: case panel (Agent F case, evidence, proposal, amount, cost party), order timeline, party profile + history | §5.2 | `support_case`, `resolution`, `case_event` (Appendix A) |
| Ta over / Gi tilbake (optional instruction) | §5.2 | `conversation.state`, `assignee`; system message «{Name} fra Ærend tok over» |
| Kopilot (summary, suggested reply, suggested resolution, KB articles — editable, never auto-sent) | §5.2, §7 | derived; writes nothing until human presses Send |
| Interne notater, ferdigsvar (KB-linked), slå sammen duplikater | §5.2 | `conversation.note` (internal), `canned_response` (queue, title, body, kb_ref) |
| Utenfor åpningstid banner («Vi svarer fra 08:00») | §5.2 | `support_hours` |
| Haster-kø (red; on-call name + phone; incident thread; no copilot; assistant stopped) | §5.3 | `on_call`, `conversation.queue = haster` |
| Kunnskapsbase → artikler (audience, status, version, owner, effective date; edit → new version; preview as the assistant cites it) | §3, §7 | `kb_article`, `kb_version` |
| Kunnskapsbase → Hull-kø (question, source conversation, assistant draft; Godkjenn / Rediger / Avvis) | §3 gap loop | `kb_gap` (question, conversation_id, draft_article_id, status) |
| Kvalitet (CSAT, deflection, escalation by trigger, time to human, resolution time, reopen; grounding audits; assistant on/off per queue + global) | §7 | `transcript_audit` (grounding_issues, reviewer, notes), `agent_config` |

### Ærend Kunde Bergen (DEL 2 only)
| Entry / UI | Spec |
|---|---|
| Order → Hjelp: «Noe mangler», «Feil vare», «Kom aldri», kundeservice-chat open the support chat with order context | §6 |
| Meg → Support: opens chat; lists previous conversation and the guest flow | §6 |
| Proactive threads arrive as notification (v0 → cv-101) | §4.1 |
| Chat: order card at top; case card; quick-reply chips; fixed «Snakk med et menneske» under the input; AI label on first message; refund card only after execution (mock: 9 s after case creation) | §4.2, §4.3, §6 |
| Guest: order number → one-time code to checkout phone; 422 `ORDER_NOT_FOUND` / `INVALID_CODE` before any order detail | §6 |

### Ærend Partner (DEL 3)
| Entry / UI | Spec |
|---|---|
| Order sheet → «Hjelp med ordren»; Oppgjør → «Spørsmål om oppgjør»; Feed → «Hjelp med feed og gjennomgang»; Innstillinger → Support; justering sheet → chat | §6 |
| Chat: settlement and adjustment cards inline; «Bestrid» on adjustment card; hours notice in header; human first name on takeover; «Ring Ærend» for outage during hours (→ Haster) | §5.3, §6 |

### Ærend Bud (DEL 4)
| Entry / UI | Spec |
|---|---|
| On shift: «Hjelp» (order context) and a separate big red «Ring Ærend» (opens phone + incident thread in Haster; human only) | §5.3, §6 |
| Inntekt → «Spørsmål om utbetaling» (earnings card from Agent C data) | §6 |
| Profil → Support; «Språk for support» (nb, en + configured); replies shown in chosen language marked «oversatt» | §4.1, §6 |
| Never: deductions, warnings, «pattern», account status | §8 |

## B2. Backend interactions (422 states)
| Action | Endpoint | 422 |
|---|---|---|
| Send message | `POST /conversations/:id/messages {text}` | `TEXT_REQUIRED`, `CONVERSATION_CLOSED`, `NOT_ASSIGNED` (human sends without takeover) |
| Take over | `POST /conversations/:id/takeover` | `ALREADY_HUMAN`, `CONVERSATION_CLOSED` |
| Hand back | `POST /conversations/:id/handback {instruction?}` | `NOT_HUMAN` |
| Escalate | `POST /conversations/:id/escalate {trigger}` | `ALREADY_HUMAN`; response carries queue position + honest wait; `safety` moves to haster |
| Claim / close / merge | `POST /conversations/:id/claim` etc. | `ALREADY_ASSIGNED` |
| Open conversation | `POST /conversations {party, order_id?, context}` | after hours → first message carries hours card «Vi svarer fra {time}» |
| Approve KB gap | `POST /kb/gaps/:id/approve {body?}` · `/reject` | — (publishes v1; never automatic) |
| Publish article version | `POST /kb/articles/:id/versions` | — |
| Verify guest | `POST /support/guest/verify {order_id, code}` | `ORDER_NOT_FOUND`, `INVALID_CODE` |
| Courier support language | `PATCH /courier/support-language {lang}` | must be in `config.languages` |
| Response contract | enforced server-side before send | outcome claims vs ledger/case; amounts only from resolution; first-message AI label; loop guard 2 → offer human, 3 → escalate |

## B3. ARB keys (EN · NB; courier languages via the same keys)
`common.talk_to_human`, `common.ai_label`, `common.took_over`, `common.we_reply_from`, `common.sent_for_review`, `common.refund_sent`, `common.queue_position`, `common.translated`; `customer.help|support|guest_title|guest_order|guest_code|guest_send_code|guest_invalid`; `partner.settlement_q|call_aerend|hours_notice`; `courier.help|call_aerend|safety_sub|payout_q|support_language`; `panel.inbox|take_over|hand_back|internal_note|copilot|kb_gaps|grounding`. Full strings in `samtale-mock.js → ARB`.

## B4. Deliberately not built
- **Automatic sending of copilot suggestions** — copilot fills the reply field; the human presses Send.
- **AI in the Haster queue** — urgent lane shows on-call + phone; assistant stopped; no copilot panel.
- **Warnings, scores or account status for couriers** — nothing in the courier app; panel shows history as flags only.
- **Hidden or conditional «Snakk med et menneske»** — fixed button under the input in every AI conversation in all three apps.

Out of scope: dugnad part of the panel, the language model and translation service, telephony, WhatsApp support (v2), customer-app changes beyond DEL 2.
