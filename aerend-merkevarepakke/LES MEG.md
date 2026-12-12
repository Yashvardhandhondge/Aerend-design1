# Ærend – merkevarepakke

Laget 20. november 2026.

## Innhold

- **Ærend Merkevare og sosiale medier.html**: hele merkevaredokumentet i én fil som virker uten nett. Det har plattformen, det visuelle systemet, lanseringskampanjen, de faste malene, profilbilder og bannere, og favikon og appikon.
- **logo/**: Ærend-merket (klistremerket) som SVG og PNG, pluss ordmerket i lys og mørk utgave.
- **klistremerker/**: Ægil-klistremerkene.
- **favicon/**: alle favikoner og appikoner.

## Favikoner

| Fil | Størrelse | Brukes til |
|---|---|---|
| favicon.ico | 16, 32, 48 | Eldre nettlesere og Windows |
| favicon.svg | skalerbar | Moderne nettlesere |
| favicon-16/32/48.png | 16–48 px | Faner og bokmerker |
| apple-touch-icon.png | 180 px | iPhone og iPad, hjemskjerm |
| icon-192.png, icon-512.png | 192 og 512 px | Android og PWA |
| icon-maskable-512.png | 512 px | Android med runde eller formede ikoner |
| icon-1024.png | 1024 px | App Store og presentasjoner |
| lys/ | samme størrelser | Lys variant på ull, til lyse flater |
| _kilde/ | SVG | Kildefilene favikonene er laget fra |

Under 48 px er æ-en uten hvit kant, så den holder seg skarp. Fra 180 px brukes klistremerket.

### Lim inn i `<head>`

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#1E4F5C">
```

Legg filene fra `favicon/` i roten av nettstedet.

## Farger

- **Fjord** `#1E4F5C`: grunnfargen
- **Ull** `#F5F3EF`: lys flate
- **Glød** `#F26D3D`: fartsstrekene og handlinger
- **Mint** `#5CE0B8`: haker og aktiv tilstand
