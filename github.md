repo: Yashvardhandhondge/Aerend-driver
branch: main
path: lib

Ekstra repo revidert i samme leveranse (butikkappen):
repo2: Yashvardhandhondge/Aerend-store
branch2: main
path2: lib

## Last sync
date: 2026-09-04T19:40:05Z

### Updated in this project
- Funksjonsregister for Ærend Bud revidert mot Aerend-driver `lib/` (220 filer, 34 kapasiteter, 3 flagget)
- Funksjonsregister for Ærend Partner revidert mot Aerend-store `lib/` (231 filer, 29 kapasiteter, 3 flagget)
- Oppførsel verifisert ved lesing: `home_screen.dart` (3 faner via TabController), `home_dl.dart` (bare ordrelister + HomeOrderCounts), `dispatch_orders.dart` (ingen hentekode eller bud-ETA)
- Funn: nattmodus finnes men er av i driver-`main.dart`; feeden i butikkappen er alt utbygget (komponist, stories, Cloudinary, JWT)

## Screen map
| Skjerm i prosjektet | Filer i repoene |
| --- | --- |
| register og system · 11a Bud-register | driver: lib/screens/* (30 mapper), lib/dialog/*, lib/services/*, lib/theme/sc_saas_theme.dart, lib/main.dart, lib/constant/colors.dart |
| register og system · 11b Partner-register | store: lib/screen/* (18 mapper), lib/screens/feed/* + widgets, lib/dialog/rejectDialog, lib/utils/order_status.dart, lib/screen/homeScreen/home_screen.dart, home_dl.dart, orders/dispatchOrder/dispatch_orders.dart, settingScreen/setting_dl.dart, offerScreen/offer_dl.dart |
| register og system · 11c Systemark | driver: lib/constant/dimens.dart, lib/theme/responsive/responsive_tokens.dart, lib/l10n/app_localizations_no.dart · store: lib/utils/order_status.dart |
| Sjåfør app.dc.html (prototype) | ui_kits/driver/* (lokal) ← driver: homeScreen, newRequestScreen, runningRideScreen, paymentSummaryScreen |
| Partner app.dc.html (prototype) | ui_kits/partner/* (lokal) ← store: homeScreen/orders/*, productsScreen, ordersHistoryScreen |

## Sync history
- 2026-09-04T19:35:50Z — Partner-registeret revidert mot Aerend-store (erstattet foreløpig tabell)
- 2026-09-04T19:26:25Z — første import: Bud-registeret + systemarket fra Aerend-driver
