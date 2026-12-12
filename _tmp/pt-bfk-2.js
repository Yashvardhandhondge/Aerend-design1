// Del 2: Demo-panelets handlinger
const HAND = String.raw`      fellesBudDrar: () => { const o = this.O(FK), k = this.bpKrav(o, true); if (k) { this.si(k); return; } this.setState({ demo: false }); if (!this.bpDrar(FK)) this.si(this.bpNavn(o) + ' er alt på vei eller i butikken'); },
      fellesBudHer: () => { const o = this.O(FK), k = this.bpKrav(o, true); if (k) { this.si(k); return; } this.setState({ demo: false }); if (!this.bpErHer(FK)) this.si(this.bpNavn(o) + ' er i butikken · gi posen for ' + FK); },
      fellesBudAvbryter: () => { const o = this.O(FK), k = this.bpKrav(o, true); if (k) { this.si(k); return; } this.bpGiTilbake(FK); },
      utenBud5: () => { const k = this.bpKrav(this.O(FK), false); if (k) { this.si(k); return; } this.bpSok(FK, 5); },
      utenBud10: () => { const k = this.bpKrav(this.O(FK), false); if (k) { this.si(k); return; } this.bpSok(FK, 10); },
      utenBud12: () => { const k = this.bpKrav(this.O(FK), false); if (k) { this.si(k); return; } this.bpSok(FK, 12); },
      nyttBud: () => { const k = this.bpKrav(this.O(FK), false); if (k) { this.si(k); return; } this.setState({ demo: false }); this.bpNyttBud(FK, 'leah', 'en_route_pickup'); },
      kundenHenter: () => { const o = this.O(FK), k = this.bpKrav(o, false); if (k) { this.si(k); return; } if ((o.sokSteg || 0) < 12) { this.si('Krever «Uten bud · 12 min» først'); return; } this.bpHentSelv(FK); },`;
let n = F(/^      fellesIngenBud: \(\) => \{/); if (n) L[n - 1] = HAND;
n = F(/^      fellesBudHer: \(\) => \{ const k = this\.M\.server\.status\(\); if \(k === 'order_status_preparing'/); if (n) L[n - 1] = DEL;
n = F(/^      fellesBudAvbryter: \(\) => \{ const k = this\.M\.server\.status\(\);/); if (n) L[n - 1] = DEL;
n = F(/^      fellesBudMangler: \(\) => \{/);
rep(n, "const k = this.M.server.status(); if (k !== 'order_status_courier_at_store') { this.si('Krever at budet er her'); return; }", "const o0 = this.O(FK); if (!this.bpFor(o0) || this.bpCp(o0) !== 'at_pickup') { this.si('Krever at budet er her'); return; }");
rep(n, "tekst: this.M.ORDRE.bud.navn + ' fant ikke", "tekst: this.bpNavn(o0) + ' fant ikke");
n = F(/^      fellesReset: \(\) => \{/);
rep(n, "this.patch(FK, { stadium: 'ny', sett: false, usettSek: 0, bud: null, ekstra: 0, avvistGrunn: null, hylle: null });", "(this._sim || []).forEach(clearTimeout); this._sim = []; { const ny0 = this.bpInit(this._lag()).find(o => o.kode === FK); this.setState(s => ({ bpLogg: [{ kl: this.S.NOW.klokke, hva: 'hendelse COURIER_BOOKED' }], ordrer: s.ordrer.map(o => o.kode === FK ? { ...ny0 } : o) })); }");
n = F(/^      budAnkommer: \(\) => \{/); rep(n, "S.bud.noor.tekst = 'Noor · ved butikken'; this.forceUpdate(); this.si('Noor er ved butikken');", "S.bud.noor.tekst = 'Noor · er her'; this.forceUpdate(); this.si('Noor er her');");
n = F(/^      budVenter: \(\) => \{/); rep(n, "st.ordrer.find(x => x.budVenterMin !== undefined && x.stadium === 'klar')", "st.ordrer.find(x => x.budVenterMin && (x.stadium === 'klar' || x.stadium === 'prep'))");
n = F(/^      t240: \(\) => \{/); rep(n, "' kansellert og refundert');", "' avlyst · kunden er ikke belastet');");
// Krav for demo-radene om budet
n = F(/^  bump\(kode\) \{/);
foer(n, "  bpKrav(o, medBud) { const k = this.M.ORDRE.id; if (!o || (o.stadium !== 'prep' && o.stadium !== 'klar') || o.delivery_actor === 'partner' || o.hentSelv) return 'Krever at ' + k + ' ligger i Lages eller Klar'; const cp = this.bpCp(o); if (medBud && (!cp || cp === 'none')) return 'Krever at ' + k + ' har et bud'; if (!medBud && cp !== 'none') return 'Krever at ' + k + ' er uten bud'; return ''; }");
