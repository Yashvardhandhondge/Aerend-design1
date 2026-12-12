/* Ærend — språkstøtte (NO / EN).
   Valget lagres i localStorage og gjelder hele appen.
   Bruk:  const { t, lang, setLang } = useLang();   →  t("auth.signIn")
   Mangler en nøkkel, faller den tilbake til norsk, så appen aldri viser tomme strenger. */

const AE_LANG_KEY = "ae-lang";

const AE_STRINGS = {
  no: {
    /* --- auth --- */
    "auth.title": "Kom i gang med Ærend",
    "auth.sub.customer": "Støtt idrettslaget ditt — hver bestilling gir tilbake til klubben.",
    "auth.email": "E-post eller telefon",
    "auth.emailPh": "deg@eksempel.no",
    "auth.password": "Passord",
    "auth.passwordPh": "Skriv inn passordet ditt",
    "auth.forgot": "Glemt passord?",
    "auth.signIn": "Logg inn",
    "auth.or": "eller",
    "auth.google": "Fortsett med Google",
    "auth.apple": "Fortsett med Apple",
    "auth.noAccount": "Har du ikke konto?",
    "auth.register": "Registrer deg",
    "auth.registerShort": "Registrer",
    "auth.createAccount": "Opprett konto",
    "auth.emailOnly": "E-post",
    "auth.orEmail": "eller med e-post",
    "auth.browseFirst": "Se deg rundt først",
    "otp.title": "Bekreft nummeret ditt",
    "otp.subPhone": "Vi sender deg en kode på SMS.",
    "otp.subCode": "Skriv inn koden vi sendte til",
    "otp.doneTitle": "Nummeret er bekreftet",
    "otp.doneSub": "Du er klar — velkommen til Ærend.",
    "otp.phone": "Telefonnummer",
    "otp.code": "Engangskode (SMS)",
    "otp.resend": "Send på nytt",
    "otp.send": "Send kode",
    "otp.confirm": "Bekreft",
    "reg.viaLink": "Via vervelenke",
    "reg.organic": "Organisk",
    "reg.invitedTo": "Du er invitert til",
    "reg.referredBy": "Vervet av",
    "reg.haveCode": "Har du en vervekode?",
    "reg.useCode": "Bruk kode",
    "reg.errInvalid": "Fant ikke denne koden. Sjekk og prøv igjen.",
    "reg.errSelf": "Du kan ikke bruke din egen vervekode.",
    "reg.hint": "Prøv: FANA-4827 (gyldig) · MEG-0001 (din egen)",
    "auth.modeTitle": "Velg modus",
    "mode.title": "Velg modus",
    "mode.sub": "Hvordan vil du bruke Ærend?",
    "mode.dugnad": "Dugnad",
    "mode.active": "Aktiv",
    "mode.dugnadSub": "Bestill gjennom laget ditt og støtt klubben",
    "mode.commercial": "Kommersiell",
    "mode.soon": "Kommer snart",
    "mode.commercialSub": "Vanlig levering fra butikker i nærheten",
    "mode.note": "Kommersiell modus lanseres senere. Inntil da bruker dere Ærend i dugnad-modus.",
    "mode.switch": "Bytt modus",
    "mode.commActiveSub": "Aktiv nå · vanlig budlevering",
    "mode.dugnadActiveSub": "Aktiv nå · støtt laget ditt",
    "mode.dugnadDriverSub": "Kjør for et idrettslag — egen app",
    "mode.dugnadOwnApp": "Dugnad er en egen app for klubb-bud",
    "mode.commSoonSub": "Vanlig modus — lanseres senere",
    "mode.commSoonToast": "Kommersiell modus kommer snart",
    "mode.switch": "Bytt modus",
    "mode.commActiveSub": "Aktiv nå · vanlig budlevering",
    "mode.dugnadActiveSub": "Aktiv nå · støtt laget ditt",
    "mode.dugnadDriverSub": "Kjør for et idrettslag — egen app",
    "mode.dugnadOwnApp": "Dugnad er en egen app for klubb-bud",
    "mode.commSoonSub": "Vanlig modus — lanseres senere",
    "mode.commSoonToast": "Kommersiell modus kommer snart",
    "auth.modeSub": "Du kan bytte når som helst.",
    /* --- nav --- */
    "nav.home": "Hjem",
    "nav.offers": "Tilbud",
    "nav.campaigns": "Kampanje",
    "nav.shop": "Shop",
    "nav.leaderboard": "Toppliste",
    "nav.profile": "Profil",
    "nav.cart": "Kurv",
    "nav.notifications": "Varsler",
    /* --- vanlige handlinger --- */
    "common.cancel": "Avbryt",
    "common.save": "Lagre",
    "common.done": "Ferdig",
    "common.close": "Lukk",
    "common.back": "Tilbake",
    "common.next": "Fortsett",
    "club.title": "Velg din klubb",
    "club.sub": "Velg laget du vil støtte. Hver bestilling du gjør sender en andel tilbake til klubben.",
    "club.search": "Søk etter klubben din …",
    "club.note": "Du kan bytte klubb når som helst — valget er aldri bindende.",
    "club.skip": "Bla rundt uten å velge",
    "club.stores": "butikker",
    "club.store": "butikk",
    "club.mine": "Min klubb",
    "club.switch": "Bytt klubb",
    "common.change": "Endre",
    "common.delete": "Slett",
    "common.keep": "Behold",
    "common.add": "Legg til",
    "common.loading": "Laster …",
    "common.seeAll": "Se alle",
    /* --- levering / kasse (venter på at kasseskjermen rutes gjennom t()) --- */
    "checkout.method": "Leveringsmåte",
    "checkout.delivery": "Levering",
    "checkout.pickup": "Henting",
    "checkout.deliveredBy": "Leveres",
    "checkout.noAddrTitle": "Legg til en leveringsadresse",
    "checkout.noAddrBody": "Du må registrere en adresse før du kan bestille med levering. Velg Henting hvis du vil hente selv.",
    "checkout.addAddress": "Legg til adresse",
    "checkout.addAddressToOrder": "Legg til adresse for å bestille",
    "checkout.swipeToPay": "Sveip for å betale",
    "checkout.paying": "Betaler…",
    /* --- adresser (venter på at adresseskjermen rutes gjennom t()) --- */
    "addr.title": "Leveringsadresse",
    "addr.searchPh": "Søk etter gate og nummer",
    "addr.suggestFoot": "Forslag fra stedssøk",
    "addr.save": "Lagre adresse",
    "addr.default": "Standard",
    "addr.deleteTitle": "Slett adressen?",
    "addr.deleteBody": "Adressen fjernes fra listen. Du kan legge den til igjen senere.",
    "addr.deleteConfirm": "Slett adresse",
    "addr.note": "Adressen lagres for fremtidige leveringer. Du kan endre den når som helst.",
    /* --- profil --- */
    "profile.logout": "Logg ut",
    "profile.account": "Min konto",
    "profile.language": "Språk",
    "welcome.title": "Gratulerer som ny bruker av Ærend-appen!",
    "tour.row": "Gjennomgang av appen",
    "tour.rowSub": "Se hvordan poeng, lag og STØ fungerer",
    "welcome.msg": "Ditt idrettslag er heldig som har slike som deg 💜",
    "welcome.cta": "Kom i gang",
    "welcome.bonus": "poeng i velkomstbonus",
    "welcome.note": "Du starter med et lite forsprang — så gapet til veteranene føles overkommelig fra dag én.",
    "lang.title": "Språk og valuta",
    "lang.language": "Språk",
    "lang.currency": "Valuta",
    "lang.save": "Lagre valg",
    "lang.currentName": "Norsk bokmål",
  },
  en: {
    /* --- auth --- */
    "auth.title": "Get started with Ærend",
    "auth.sub.customer": "Support your local club — every order gives back to the team.",
    "auth.email": "Email or phone",
    "auth.emailPh": "you@example.com",
    "auth.password": "Password",
    "auth.passwordPh": "Enter your password",
    "auth.forgot": "Forgot password?",
    "auth.signIn": "Sign in",
    "auth.or": "or",
    "auth.google": "Continue with Google",
    "auth.apple": "Continue with Apple",
    "auth.noAccount": "Don't have an account?",
    "auth.register": "Sign up",
    "auth.registerShort": "Sign up",
    "auth.createAccount": "Create account",
    "auth.emailOnly": "Email",
    "auth.orEmail": "or with email",
    "auth.browseFirst": "Browse first",
    "otp.title": "Confirm your number",
    "otp.subPhone": "We'll send you a code by SMS.",
    "otp.subCode": "Enter the code we sent to",
    "otp.doneTitle": "Number confirmed",
    "otp.doneSub": "You're all set — welcome to Ærend.",
    "otp.phone": "Phone number",
    "otp.code": "One-time code (SMS)",
    "otp.resend": "Send again",
    "otp.send": "Send code",
    "otp.confirm": "Confirm",
    "reg.viaLink": "Via referral link",
    "reg.organic": "Organic",
    "reg.invitedTo": "You've been invited to",
    "reg.referredBy": "Referred by",
    "reg.haveCode": "Have a referral code?",
    "reg.useCode": "Apply code",
    "reg.errInvalid": "We couldn't find that code. Check it and try again.",
    "reg.errSelf": "You can't use your own referral code.",
    "reg.hint": "Try: FANA-4827 (valid) · MEG-0001 (your own)",
    "auth.modeTitle": "Choose mode",
    "mode.title": "Choose mode",
    "mode.sub": "How would you like to use Ærend?",
    "mode.dugnad": "Fundraising",
    "mode.active": "Active",
    "mode.dugnadSub": "Order through your team and support the club",
    "mode.commercial": "Commercial",
    "mode.soon": "Coming soon",
    "mode.commercialSub": "Regular delivery from nearby stores",
    "mode.note": "Commercial mode launches later. Until then you'll use Ærend in fundraising mode.",
    "mode.switch": "Switch mode",
    "mode.commActiveSub": "Active now · regular courier delivery",
    "mode.dugnadActiveSub": "Active now · support your team",
    "mode.dugnadDriverSub": "Drive for a sports club — separate app",
    "mode.dugnadOwnApp": "Fundraising is a separate app for club couriers",
    "mode.commSoonSub": "Regular mode — launching later",
    "mode.commSoonToast": "Commercial mode is coming soon",
    "mode.switch": "Switch mode",
    "mode.commActiveSub": "Active now · regular courier delivery",
    "mode.dugnadActiveSub": "Active now · support your team",
    "mode.dugnadDriverSub": "Drive for a sports club — separate app",
    "mode.dugnadOwnApp": "Fundraising is a separate app for club couriers",
    "mode.commSoonSub": "Regular mode — launching later",
    "mode.commSoonToast": "Commercial mode is coming soon",
    "auth.modeSub": "You can switch at any time.",
    /* --- nav --- */
    "nav.home": "Home",
    "nav.offers": "Offers",
    "nav.campaigns": "Campaigns",
    "nav.shop": "Shop",
    "nav.leaderboard": "Leaderboard",
    "nav.profile": "Profile",
    "nav.cart": "Cart",
    "nav.notifications": "Notifications",
    /* --- common actions --- */
    "common.cancel": "Cancel",
    "common.save": "Save",
    "common.done": "Done",
    "common.close": "Close",
    "common.back": "Back",
    "common.next": "Continue",
    "club.title": "Choose your club",
    "club.sub": "Pick the team you want to support. Every order you place sends a share back to the club.",
    "club.search": "Search for your club …",
    "club.note": "You can switch clubs at any time — the choice is never binding.",
    "club.skip": "Browse without choosing",
    "club.stores": "stores",
    "club.store": "store",
    "club.mine": "My club",
    "club.switch": "Switch club",
    "common.change": "Change",
    "common.delete": "Delete",
    "common.keep": "Keep",
    "common.add": "Add",
    "common.loading": "Loading …",
    "common.seeAll": "See all",
    /* --- delivery / checkout (pending: checkout screen not yet routed through t()) --- */
    "checkout.method": "Delivery method",
    "checkout.delivery": "Delivery",
    "checkout.pickup": "Pickup",
    "checkout.deliveredBy": "Delivered",
    "checkout.noAddrTitle": "Add a delivery address",
    "checkout.noAddrBody": "You need a saved address before you can order delivery. Choose Pickup if you'd rather collect it yourself.",
    "checkout.addAddress": "Add address",
    "checkout.addAddressToOrder": "Add an address to order",
    "checkout.swipeToPay": "Swipe to pay",
    "checkout.paying": "Paying…",
    /* --- addresses (pending: address screen not yet routed through t()) --- */
    "addr.title": "Delivery address",
    "addr.searchPh": "Search street and number",
    "addr.suggestFoot": "Suggestions from place search",
    "addr.save": "Save address",
    "addr.default": "Default",
    "addr.deleteTitle": "Delete this address?",
    "addr.deleteBody": "The address is removed from your list. You can add it again later.",
    "addr.deleteConfirm": "Delete address",
    "addr.note": "The address is saved for future deliveries. You can change it at any time.",
    /* --- profile --- */
    "profile.logout": "Sign out",
    "profile.account": "My account",
    "profile.language": "Language",
    "welcome.title": "Welcome to Ærend!",
    "tour.row": "App walkthrough",
    "tour.rowSub": "See how points, teams and STØ work",
    "welcome.msg": "Your club is lucky to have someone like you 💜",
    "welcome.cta": "Get started",
    "welcome.bonus": "points as a welcome bonus",
    "welcome.note": "You start with a small head start — so the gap to the veterans feels within reach from day one.",
    "lang.title": "Language and currency",
    "lang.language": "Language",
    "lang.currency": "Currency",
    "lang.save": "Save choice",
    "lang.currentName": "English",
  },
};

/* Global språkstate — enkel pub/sub, så alle skjermer oppdateres samtidig. */
let AE_LANG = (() => { try { return localStorage.getItem(AE_LANG_KEY) || "no"; } catch (e) { return "no"; } })();
const AE_LANG_SUBS = new Set();
/* Apply the persisted choice to the document at load — otherwise <html lang> keeps the
   markup literal while the UI renders the other language. */
try { document.documentElement.setAttribute("lang", AE_LANG === "en" ? "en" : "nb"); } catch (e) {}
function aeSetLang(l) {
  AE_LANG = l === "en" ? "en" : "no";
  try { localStorage.setItem(AE_LANG_KEY, AE_LANG); } catch (e) {}
  document.documentElement.setAttribute("lang", AE_LANG === "en" ? "en" : "nb");
  AE_LANG_SUBS.forEach((fn) => fn(AE_LANG));
}
function aeT(key, lang) {
  const l = lang || AE_LANG;
  const dict = AE_STRINGS[l] || AE_STRINGS.no;
  return dict[key] != null ? dict[key] : (AE_STRINGS.no[key] != null ? AE_STRINGS.no[key] : key);
}

function useLang() {
  const [lang, setL] = React.useState(AE_LANG);
  React.useEffect(() => {
    const fn = (l) => setL(l);
    AE_LANG_SUBS.add(fn);
    return () => AE_LANG_SUBS.delete(fn);
  }, []);
  return { lang, setLang: aeSetLang, t: (k) => aeT(k, lang) };
}

/* Liten NO / EN-bryter. Plasseres øverst til høyre på innloggingen. */
function LangToggle({ className = "" }) {
  const { lang, setLang } = useLang();
  return (
    <div className={"ae-lang" + (className ? " " + className : "")} data-lang={lang} role="group" aria-label="Språk / Language">
      <span className="ae-lang-pill" aria-hidden="true"></span>
      <button type="button" className={lang === "no" ? "on" : ""} onClick={() => setLang("no")} aria-pressed={lang === "no"}>NO</button>
      <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button>
    </div>
  );
}

Object.assign(window, { useLang, aeT, aeSetLang, LangToggle, AE_STRINGS });
