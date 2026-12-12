/* Ærend Dugnad — legal pages (Kjøpsvilkår + Personvernerklæring).
   Full standalone pages, reachable from the consent gate and the site
   footer via the hash routes #/vilkar and #/personvern. NO/EN aware,
   matched to the Reen brand vocabulary. */

const WLG_UPDATED = { no: "Sist oppdatert: 3. mai 2026", en: "Last updated: 3 May 2026" };

/* block helpers: ["p", "text"] paragraph · ["ul", [items]] bullet list */
const WLEGAL = {
  terms: {
    no: {
      title: "Kjøpsvilkår",
      sections: [
        { h: "1. Partene", b: [
          ["p", "Selger: AI Logistics AS, org.nr. 936 971 857 («vi», «oss»)."],
          ["p", "Kjøper er den personen som foretar bestilling i nettbutikken."],
        ]},
        { h: "2. Virkeområde", b: [
          ["p", "Disse vilkårene gjelder kjøp i denne nettbutikken i tilknytning til annonserte kampanjer. Ved bestilling bekrefter du at du er myndig eller har samtykke fra foresatte."],
        ]},
        { h: "3. Produkt og pris", b: [
          ["p", "Priser oppgis i norske kroner (NOK) inkl. mva. der annet ikke er oppgitt. Beskrivelse av innhold og levering følger av kampanje- og produktsider."],
        ]},
        { h: "4. Bestilling og avtale", b: [
          ["p", "Avtale anses inngått når du har fullført bestilling og vi har sendt ordrebekreftelse på e-post. Vi forbeholder oss retten til å avvise eller heve ordre ved åpenbar feil i pris eller teknisk feil."],
        ]},
        { h: "5. Betaling", b: [
          ["p", "Betaling skjer via Stripe eller Vipps. Vi lagrer ikke fullstendige kortopplysninger. Beløpet belastes ved gjennomført betaling i henhold til valgt metode."],
        ]},
        { h: "6. Levering og henting", b: [
          ["p", "Levering eller utlevering skjer som beskrevet i kampanjen. FK Fyllingsdalen (org.nr. 997 748 689) kan bistå med distribusjon; nødvendige kontaktopplysninger deles i det øyeblikket som beskrevet i personvernerklæringen."],
          ["p", "Ved henting kan legitimasjon og kontroll av bestilling kreves."],
        ]},
        { h: "7. Reklamasjon og mangler", b: [
          ["p", "Ved mangler ved produktet, kontakt oss på ailogisticsas@gmail.com uten ugrunnet opphold. Vi følger kjøpslovens regler om reklamasjon der disse kommer til anvendelse."],
        ]},
        { h: "8. Angrerett", b: [
          ["p", "For forbrukerkjøp på nett gjelder i utgangspunktet angrerett etter angrefristloven (14 dager). For fortærbar vare som ikke kan returneres av hygieniske eller helsemessige årsaker, eller som har åpnet forsegling etter levering, kan angreretten være begrenset i tråd med loven. Ved tvil, kontakt oss før du bestiller."],
        ]},
        { h: "9. Force majeure", b: [
          ["p", "Vi er ikke ansvarlig for forsinkelse eller manglende oppfyllelse som skyldes forhold utenfor vår rimelige kontroll."],
        ]},
        { h: "10. Lovvalg og tvister", b: [
          ["p", "Avtalen reguleres av norsk rett. Klager kan rettes til oss eller til Forbrukertilsynet / EU sin klageportal for grensekryssende tvister der dette er aktuelt."],
        ]},
        { h: "11. Kontakt", b: [
          ["p", "Spørsmål om kjøp eller disse vilkårene: ailogisticsas@gmail.com"],
        ]},
      ],
    },
    en: {
      title: "Terms of purchase",
      sections: [
        { h: "1. The parties", b: [
          ["p", "Seller: AI Logistics AS, company no. 936 971 857 (“we”, “us”)."],
          ["p", "The buyer is the person who places an order in the online shop."],
        ]},
        { h: "2. Scope", b: [
          ["p", "These terms apply to purchases in this online shop in connection with advertised campaigns. By ordering, you confirm that you are of legal age or have consent from a guardian."],
        ]},
        { h: "3. Product and price", b: [
          ["p", "Prices are given in Norwegian kroner (NOK) incl. VAT unless otherwise stated. Descriptions of content and delivery follow from the campaign and product pages."],
        ]},
        { h: "4. Order and agreement", b: [
          ["p", "An agreement is considered concluded when you have completed your order and we have sent an order confirmation by email. We reserve the right to reject or cancel orders in the event of an obvious pricing error or technical fault."],
        ]},
        { h: "5. Payment", b: [
          ["p", "Payment is made via Stripe or Vipps. We do not store complete card details. The amount is charged on completed payment according to the chosen method."],
        ]},
        { h: "6. Delivery and pickup", b: [
          ["p", "Delivery or hand-out takes place as described in the campaign. FK Fyllingsdalen (company no. 997 748 689) may assist with distribution; necessary contact details are shared at that moment as described in the privacy policy."],
          ["p", "At pickup, identification and order verification may be required."],
        ]},
        { h: "7. Complaints and defects", b: [
          ["p", "In the event of a defect, contact us at ailogisticsas@gmail.com without undue delay. We follow the rules of the Norwegian Sale of Goods Act on complaints where these apply."],
        ]},
        { h: "8. Right of withdrawal", b: [
          ["p", "For consumer purchases online, a right of withdrawal generally applies under the Right of Withdrawal Act (14 days). For perishable goods that cannot be returned for hygiene or health reasons, or whose seal has been opened after delivery, the right of withdrawal may be limited in line with the law. If in doubt, contact us before ordering."],
        ]},
        { h: "9. Force majeure", b: [
          ["p", "We are not liable for delay or non-fulfilment caused by circumstances beyond our reasonable control."],
        ]},
        { h: "10. Governing law and disputes", b: [
          ["p", "The agreement is governed by Norwegian law. Complaints may be directed to us or to the Norwegian Consumer Authority / the EU dispute portal for cross-border disputes where relevant."],
        ]},
        { h: "11. Contact", b: [
          ["p", "Questions about purchases or these terms: ailogisticsas@gmail.com"],
        ]},
      ],
    },
  },
  privacy: {
    no: {
      title: "Personvernerklæring",
      sections: [
        { h: "1. Behandlingsansvarlig", b: [
          ["p", "AI Logistics AS (org.nr. 936 971 857) er behandlingsansvarlig for personopplysningene som samles inn ved kjøp i denne nettbutikken."],
          ["p", "Kontakt ved spørsmål om personvern: ailogisticsas@gmail.com"],
        ]},
        { h: "2. Hvilke opplysninger vi samler inn", b: [
          ["p", "Når du gjennomfører et kjøp samler vi inn:"],
          ["ul", ["Navn", "E-postadresse", "Telefonnummer", "Leveringsadresse (kun ved hjemlevering)", "Bestillings- og betalingsinformasjon"]],
          ["p", "Selve kortinformasjonen håndteres av Stripe og Vipps. Vi lagrer ikke kortnummeret ditt."],
        ]},
        { h: "3. Hvorfor vi behandler opplysningene", b: [
          ["p", "Vi behandler personopplysningene dine for å:"],
          ["ul", [
            "Gjennomføre kjøpet og levere produktene (rettslig grunnlag: avtale, GDPR art. 6 nr. 1 b)",
            "Sende ordrebekreftelse og leveringsinformasjon",
            "Verifisere identitet ved henting hos FK Fyllingsdalen",
            "Håndtere reklamasjoner og kundeservice",
            "Oppfylle lovpålagte krav, blant annet bokføringsloven (rettslig grunnlag: rettslig forpliktelse, GDPR art. 6 nr. 1 c)",
          ]],
        ]},
        { h: "4. Hvem vi deler opplysninger med", b: [
          ["p", "Vi deler nødvendige opplysninger med:"],
          ["ul", [
            "FK Fyllingsdalen (org.nr. 997 748 689) — som distribuerer produktene. De mottar navn, telefonnummer og leveringsadresse for å kunne levere, eller navn og telefonnummer for å verifisere identitet ved henting.",
            "Stripe og Vipps — for å gjennomføre betaling",
            "Offentlige myndigheter der vi er pålagt det ved lov",
          ]],
          ["p", "Vi selger ikke personopplysninger til tredjepart."],
        ]},
        { h: "5. Hvor lenge vi lagrer opplysningene", b: [
          ["ul", [
            "Bestillings- og kundedata slettes når formålet er oppfylt og det ikke lenger er nødvendig å lagre dem",
            "Regnskapsmateriale lagres i 5 år i tråd med bokføringsloven",
            "Data som deles med FK Fyllingsdalen for levering slettes etter at leveringen er gjennomført",
          ]],
        ]},
        { h: "6. Dine rettigheter", b: [
          ["p", "Du har rett til å:"],
          ["ul", [
            "Få innsyn i opplysningene vi har om deg",
            "Få rettet uriktige opplysninger",
            "Be om sletting av opplysninger (med unntak for opplysninger vi er lovpålagt å lagre)",
            "Be om begrensning av behandlingen",
            "Dataportabilitet — å få utlevert opplysningene i et maskinlesbart format",
            "Klage til Datatilsynet (datatilsynet.no) hvis du mener vi behandler opplysningene dine i strid med regelverket",
          ]],
          ["p", "For å bruke rettighetene dine, kontakt oss på ailogisticsas@gmail.com."],
        ]},
        { h: "7. Sikkerhet", b: [
          ["p", "Vi har tekniske og organisatoriske tiltak for å beskytte personopplysningene mot uautorisert tilgang, endring eller sletting."],
        ]},
        { h: "8. Endringer", b: [
          ["p", "Vi kan oppdatere denne personvernerklæringen ved behov. Den til enhver tid gjeldende versjonen finnes på https://reendugnad.no."],
        ]},
      ],
    },
    en: {
      title: "Privacy policy",
      sections: [
        { h: "1. Data controller", b: [
          ["p", "AI Logistics AS (company no. 936 971 857) is the data controller for the personal data collected when you purchase in this online shop."],
          ["p", "For privacy questions, contact: ailogisticsas@gmail.com"],
        ]},
        { h: "2. What information we collect", b: [
          ["p", "When you complete a purchase we collect:"],
          ["ul", ["Name", "Email address", "Phone number", "Delivery address (home delivery only)", "Order and payment information"]],
          ["p", "Card details themselves are handled by Stripe and Vipps. We do not store your card number."],
        ]},
        { h: "3. Why we process the information", b: [
          ["p", "We process your personal data in order to:"],
          ["ul", [
            "Complete the purchase and deliver the products (legal basis: contract, GDPR Art. 6(1)(b))",
            "Send order confirmation and delivery information",
            "Verify identity at pickup with FK Fyllingsdalen",
            "Handle complaints and customer service",
            "Meet statutory requirements, including the Bookkeeping Act (legal basis: legal obligation, GDPR Art. 6(1)(c))",
          ]],
        ]},
        { h: "4. Who we share information with", b: [
          ["p", "We share necessary information with:"],
          ["ul", [
            "FK Fyllingsdalen (company no. 997 748 689) — who distributes the products. They receive name, phone number and delivery address to deliver, or name and phone number to verify identity at pickup.",
            "Stripe and Vipps — to process payment",
            "Public authorities where required by law",
          ]],
          ["p", "We do not sell personal data to third parties."],
        ]},
        { h: "5. How long we keep the information", b: [
          ["ul", [
            "Order and customer data is deleted when the purpose is fulfilled and it is no longer necessary to keep it",
            "Accounting records are kept for 5 years in line with the Bookkeeping Act",
            "Data shared with FK Fyllingsdalen for delivery is deleted after delivery is completed",
          ]],
        ]},
        { h: "6. Your rights", b: [
          ["p", "You have the right to:"],
          ["ul", [
            "Access the information we hold about you",
            "Have incorrect information corrected",
            "Request deletion of information (except information we are legally required to keep)",
            "Request restriction of processing",
            "Data portability — to receive the information in a machine-readable format",
            "Complain to the Norwegian Data Protection Authority (datatilsynet.no) if you believe we process your data in breach of the rules",
          ]],
          ["p", "To exercise your rights, contact us at ailogisticsas@gmail.com."],
        ]},
        { h: "7. Security", b: [
          ["p", "We have technical and organisational measures to protect personal data against unauthorised access, alteration or deletion."],
        ]},
        { h: "8. Changes", b: [
          ["p", "We may update this privacy policy as needed. The version in force at any time is available at https://reendugnad.no."],
        ]},
      ],
    },
  },
};

const WLG_T = {
  no: { back: "Tilbake", terms: "Kjøpsvilkår", privacy: "Personvernerklæring", tag: "Dugnad, levert." },
  en: { back: "Back", terms: "Terms of purchase", privacy: "Privacy policy", tag: "Fundraising, delivered." },
};

function WLegalBlock(block, i) {
  const [kind, val] = block;
  if (kind === "ul") {
    return (
      <ul className="wlg-ul" key={i}>
        {val.map((it, k) => <li key={k}>{it}</li>)}
      </ul>
    );
  }
  return <p className="wlg-p" key={i}>{val}</p>;
}

function WLegalPage({ type, onBack }) {
  const [lang, setLang] = React.useState(wcgLang);
  const doc = WLEGAL[type][lang];
  const ui = WLG_T[lang];

  React.useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); }, [type]);
  // keep language in sync with the gate's choice for the session
  const pickLang = (v) => { wcgLang = v; setLang(v); };

  const go = (which) => { location.hash = which === "terms" ? "#/vilkar" : "#/personvern"; };

  return (
    <div className="wlg-body">
      <div className="wlg-accent"></div>

      <nav className="wlg-nav">
        <div className="wlg-nav-in">
          <button className="wlg-logo" type="button" onClick={onBack} aria-label="Reen Dugnad">
            <img src="website/assets/reen-logo-white.svg" alt="Reen" />
          </button>
          <div className="wlg-lang" role="tablist" aria-label="Språk / Language">
            <button role="tab" aria-selected={lang === "no"} onClick={() => pickLang("no")}>NO</button>
            <button role="tab" aria-selected={lang === "en"} onClick={() => pickLang("en")}>EN</button>
          </div>
        </div>
      </nav>

      <main className="wlg-main">
        <div className="wlg-wrap">
          <button className="wlg-crumb" type="button" onClick={onBack}>
            <WIcon name="chevL" size={16} stroke={2.4} />{ui.back}
          </button>

          <article className="wlg-card">
            <h1 className="wlg-title">{doc.title}</h1>
            <p className="wlg-updated">{WLG_UPDATED[lang]}</p>
            {doc.sections.map((s, i) => (
              <section className="wlg-sec" key={i}>
                <h2 className="wlg-h">{s.h}</h2>
                {s.b.map((blk, k) => WLegalBlock(blk, k))}
              </section>
            ))}
          </article>

          <footer className="wlg-foot">
            <div className="wlg-foot-brand">
              <img src="website/assets/reen-logo-white.svg" alt="Reen" />
            </div>
            <nav className="wlg-foot-links">
              <a className={type === "terms" ? "on" : ""} onClick={() => go("terms")}>{ui.terms}</a>
              <a className={type === "privacy" ? "on" : ""} onClick={() => go("privacy")}>{ui.privacy}</a>
            </nav>
            <a className="wlg-foot-site" href="https://reendugnad.no" target="_blank" rel="noopener noreferrer">reendugnad.no</a>
            <div className="wlg-foot-copy">© 2026 Reen Dugnad · et konsept av <b>Ærend</b></div>
          </footer>
        </div>
      </main>
    </div>
  );
}

Object.assign(window, { WLegalPage, WLEGAL });
