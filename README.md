# Senet

**Senet**, brädspelet från det gamla Egypten — i serien *Världens spel* på skolappar.org. De riktiga reglerna
har inte bevarats; appen spelar en rekonstruktion efter Timothy Kendall (1978) och R. C. Bell, förenklad för
barn, och säger det. Lär dig steg för steg, spela mot Kotten (Snäll, Klurig, Mästare) eller två på samma skärm.

Adress när den publiceras: `https://senet.skolappar.org/`.

## Regler (så som appen spelar dem)

30 rutor i S-form (1–10 →, 11–20 ←, 21–30 →). Fem pjäser var, koner (du) och spolar (Kotten), varvat på 1–10.
Fyra kastpinnar: antal ljusa sidor 1–4, ingen ljus = 5. Kasten 1, 4 och 5 ger ett kast till. Flytta en pjäs
framåt; inte på egen pjäs. Landar du på en ensam motståndare byter ni plats; två i rad skyddar varandra, tre i
rad är en mur som inte kan passeras. Ruta 26 (det vackra huset, *nefer*) måste alla stanna på. Ruta 27 (vattnet)
skickar pjäsen till 15 (eller närmaste lediga före). 26, 28, 29, 30 är säkra. Ut med exakt kast (5 från 26,
3 från 28, 2 från 29, 1 från 30). Går inget drag står man över. Först med alla fem ute vinner.

Förenklingar mot Kendall: man flyttar aldrig bakåt, och den som inte kan flytta står över.

Kotten: Snäll = slumpvis tillåtet drag. Klurig = framsteg, byte, ut, undvik vattnet. Mästare = dessutom risken att
bli tillbakaskickad (sannolikhet per kast) och att bygga par och murar.

## Testkrok

```js
__sn.start(lage, niva)   // lage 'lar' | 'kotten' | 'tva', niva 0–2
__sn.state()             // pos (1–30, 31 = ute), tur, kast, fas, lagliga drag, slut, vinnare
__sn.kasta(n)            // kasta (n = 1–5 tvingar resultatet)
__sn.valj(fran)          // flytta pjäsen på ruta fran
__sn.snabb(true)         // utan animation
__sn.motor               // nytt, drag, gor, kottensVal, kastSlump, pass
```

## Filerna

- `index.html` — enda sidan (startskärm, spelskärm, kortet "Var kommer spelet ifrån?", slutkortet).
- `app.js` — motor, Kotten, brädet (SVG), övningen "Lär dig" och testkroken.
- `info.js` — seriens fakta för just det här spelet (karta, tidslinje, "Visste du?", ordet, släktträdet).
- `ram.js`, `bas.css` — seriens gemensamma ram (*Världens spel*), samma filer i alla spelen.
- `kotten.js`, `kotten/hej-utan.svg`, `sma-ljud.js`, `Dockerfile`, `deploy/nginx.conf` — som i de andra apparna.
- `larare.html` — lärarsidan: regler, vad eleverna tränar, Lgr22, historien med källor, AI.
- `sw.js`, `manifest.webmanifest`, `icon-180.png`, `icon-512.png`, `delningsbild.png` — offline, hemskärm och delning.

Inga beroenden, inget byggsteg, inga anrop utanför appen när den körs. Inga röstfiler: små ljud kommer från
`sma-ljud.js` (`__sma('plock' | 'plats' | 'stjarna' | 'knapp')`), ingen talsyntes.

## AI

Texten, reglerna och koden skrevs med AI när spelet byggdes och ligger färdiga i appen. Kotten är vanlig
programkod i webbläsaren, inte en AI-tjänst. Inget skickas till någon AI när barnet spelar, inget barns data
lämnar enheten och barnet kan därför aldrig få ett oväntat svar.
