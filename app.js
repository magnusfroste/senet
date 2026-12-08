/* Senet – the board game of ancient Egypt, in a reconstruction after Timothy Kendall and R. C. Bell,
   simplified for children. Engine, Kotten (three levels), the board (SVG), the tutorial, test hook window.__sn.
   Squares 1–30 in an S (1–10 right, 11–20 left, 21–30 right); 31 = borne off. */
(function () {
  'use strict';
  var RAM = window.RAM;
  var T = 220;
  var UT = 31, SKONT = 26, VATTEN = 27, ATER = 15, SAKRA = [26, 28, 29, 30], EXTRA = [1, 4, 5];
  var SANNOLIK = { 1: 4 / 16, 2: 6 / 16, 3: 4 / 16, 4: 1 / 16, 5: 1 / 16 };

  /* ---------------- engine ---------------- */
  function nytt() { return { pos: [[1, 3, 5, 7, 9], [2, 4, 6, 8, 10]], tur: 0, slut: false, vinnare: null }; }
  function kopia(s) { return { pos: [s.pos[0].slice(), s.pos[1].slice()], tur: s.tur, slut: s.slut, vinnare: s.vinnare }; }
  function vem(s, q) { if (s.pos[0].indexOf(q) >= 0) return 0; if (s.pos[1].indexOf(q) >= 0) return 1; return -1; }
  /* why a piece on f may not go n squares – null when it may */
  function hinder(s, f, n) {
    var p = s.tur, t = f + n;
    if (f === UT) return 'ute';
    if (t > UT) return 'exakt';
    if (f < SKONT && t > SKONT) return 'skont';
    for (var q = f + 1; q + 2 < t; q++) {
      if (vem(s, q) === 1 - p && vem(s, q + 1) === 1 - p && vem(s, q + 2) === 1 - p) return 'mur';
    }
    if (t === UT) return null;
    var v = vem(s, t);
    if (v === p) return 'egen';
    if (v === 1 - p) {
      if (SAKRA.indexOf(t) >= 0) return 'saker';
      if (vem(s, t - 1) === 1 - p || vem(s, t + 1) === 1 - p) return 'skyddad';
    }
    return null;
  }
  var VARFOR = {
    ute: 'Den pjäsen är redan ute.',
    exakt: 'För långt – för att gå ut måste det bli exakt.',
    skont: 'Alla pjäser måste stanna på det vackra huset, ruta 26, innan de går vidare.',
    mur: 'Tre i rad är en mur. Den kan man inte gå förbi.',
    egen: 'Där står redan en av dina egna pjäser.',
    saker: 'Pjäser på de sista husen är säkra.',
    skyddad: 'Två i rad skyddar varandra. Den pjäsen kan du inte hoppa på.'
  };
  function drag(s, n) {
    if (!n || s.slut) return [];
    var p = s.tur, ut = [];
    s.pos[p].forEach(function (f) {
      if (hinder(s, f, n)) return;
      var t = f + n;
      ut.push({ fran: f, till: t, byt: t < UT && vem(s, t) === 1 - p, vatten: t === VATTEN });
    });
    return ut;
  }
  function gor(s, m) {
    var s2 = kopia(s), p = s.tur, mina = s2.pos[p], dina = s2.pos[1 - p];
    var t = m.till, land = t;
    if (m.byt) dina[dina.indexOf(t)] = m.fran;     /* swap places */
    if (t === VATTEN) {                              /* the water: back to the house of rebirth */
      land = ATER;
      while (land > 1 && vem(s2, land) !== -1) land--;
    }
    mina[mina.indexOf(m.fran)] = land;
    if (mina.every(function (x) { return x === UT; })) { s2.slut = true; s2.vinnare = p; }
    return { s: s2, land: land };
  }
  function nastaTur(s, n) { var s2 = kopia(s); if (EXTRA.indexOf(n) < 0) s2.tur = 1 - s.tur; return s2; }

  /* ---------------- Kotten ---------------- */
  function risk(s, p) {
    /* how far p's pieces can expect to be sent back next turn */
    var r = 0, o = 1 - p;
    s.pos[p].forEach(function (t) {
      if (t >= UT || SAKRA.indexOf(t) >= 0) return;
      if (vem(s, t - 1) === p || vem(s, t + 1) === p) return;
      var hot = {};
      s.pos[o].forEach(function (q) { var d = t - q; if (d >= 1 && d <= 5 && !(q < SKONT && t > SKONT)) hot[d] = 1; });
      for (var d in hot) r += SANNOLIK[d] * Number(d);
    });
    return r;
  }
  function poang(s, m, niva) {
    var p = s.tur, v = (m.till - m.fran);
    if (m.till === UT) v += 6;
    if (m.byt) v += (m.till - m.fran) * 1.3 + 3;
    if (m.till === SKONT) v += 2;
    if (m.vatten) v -= 16;
    if (niva >= 2) {
      var efter = gor(s, m).s;
      v -= (risk(efter, p) - risk(s, p)) * 1.2;
      var t = m.till;
      if (t < UT && (vem(efter, t - 1) === p || vem(efter, t + 1) === p)) v += 1.5;
      if (t < UT && vem(efter, t - 1) === p && vem(efter, t - 2) === p) v += 1.5;
      if (t < UT && vem(efter, t + 1) === p && vem(efter, t + 2) === p) v += 1.5;
    }
    return v;
  }
  function kottensVal(s, n, niva) {
    var ms = drag(s, n);
    if (!ms.length) return null;
    if (niva === 0) return ms[Math.floor(Math.random() * ms.length)];
    var bast = -Infinity, val = null;
    ms.forEach(function (m) { var v = poang(s, m, niva) + Math.random() * 0.01; if (v > bast) { bast = v; val = m; } });
    return val;
  }

  /* ---------------- board ---------------- */
  var CELL = 90, M = 16, W = M * 2 + CELL * 11, H = M * 2 + CELL * 3;
  function ruta(q) { var r = Math.floor((q - 1) / 10), k = (q - 1) % 10; return { c: r === 1 ? 9 - k : k, r: r }; }
  var namn = ['Du', 'Kotten'];
  var FARG = [{ fyll: '#f4e6c4', kant: '#6b4a22' }, { fyll: '#1f6f8b', kant: '#0d3946' }];
  function pjas(x, y, p, sk) {
    sk = sk || 1;
    var f = FARG[p];
    if (p === 0) {   /* cone */
      return '<ellipse cx="' + x + '" cy="' + (y + 26 * sk) + '" rx="' + 24 * sk + '" ry="' + 7 * sk + '" fill="rgba(0,0,0,.25)"/>' +
        '<path d="M' + (x - 22 * sk) + ' ' + (y + 24 * sk) + ' Q' + x + ' ' + (y + 32 * sk) + ' ' + (x + 22 * sk) + ' ' + (y + 24 * sk) + ' L' + (x + 7 * sk) + ' ' + (y - 24 * sk) + ' Q' + x + ' ' + (y - 32 * sk) + ' ' + (x - 7 * sk) + ' ' + (y - 24 * sk) + ' Z" fill="' + f.fyll + '" stroke="' + f.kant + '" stroke-width="3.5" stroke-linejoin="round"/>';
    }
    /* spool */
    return '<ellipse cx="' + x + '" cy="' + (y + 26 * sk) + '" rx="' + 22 * sk + '" ry="' + 7 * sk + '" fill="rgba(0,0,0,.25)"/>' +
      '<path d="M' + (x - 21 * sk) + ' ' + (y - 26 * sk) + ' L' + (x + 21 * sk) + ' ' + (y - 26 * sk) + ' L' + (x + 8 * sk) + ' ' + y + ' L' + (x + 21 * sk) + ' ' + (y + 26 * sk) + ' L' + (x - 21 * sk) + ' ' + (y + 26 * sk) + ' L' + (x - 8 * sk) + ' ' + y + ' Z" fill="' + f.fyll + '" stroke="' + f.kant + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M' + (x - 21 * sk) + ' ' + (y - 26 * sk) + ' L' + (x + 21 * sk) + ' ' + (y - 26 * sk) + '" stroke="#7fc3d4" stroke-width="4"/>';
  }
  function tecken(q, x, y) {
    var c = '#7a5a2e';
    if (q === SKONT) return '<path d="M' + x + ' ' + (y + 8) + ' m-14 0 a14 16 0 1 0 28 0 a14 16 0 1 0 -28 0 M' + x + ' ' + (y - 8) + ' L' + x + ' ' + (y - 30) + ' M' + (x - 9) + ' ' + (y - 20) + ' L' + (x + 9) + ' ' + (y - 20) + '" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/>';
    if (q === VATTEN) return '<path d="M' + (x - 30) + ' ' + (y - 10) + ' q7.5 -9 15 0 t15 0 t15 0 t15 0 M' + (x - 30) + ' ' + (y + 6) + ' q7.5 -9 15 0 t15 0 t15 0 t15 0 M' + (x - 30) + ' ' + (y + 22) + ' q7.5 -9 15 0 t15 0 t15 0 t15 0" fill="none" stroke="#2c7fa0" stroke-width="4" stroke-linecap="round"/>';
    if (q === 28 || q === 29) {
      var n = q === 28 ? 3 : 2, h = '';
      for (var i = 0; i < n; i++) { var xx = x + (i - (n - 1) / 2) * 16; h += '<path d="M' + xx + ' ' + (y - 20) + ' L' + xx + ' ' + (y + 20) + '" stroke="' + c + '" stroke-width="6" stroke-linecap="round"/>'; }
      return h;
    }
    if (q === 30) return '<circle cx="' + x + '" cy="' + y + '" r="17" fill="none" stroke="#c0841a" stroke-width="5"/><circle cx="' + x + '" cy="' + y + '" r="5" fill="#c0841a"/>';
    if (q === ATER) return '<circle cx="' + x + '" cy="' + y + '" r="20" fill="none" stroke="' + c + '" stroke-width="4" stroke-dasharray="6 5"/><path d="M' + (x + 20) + ' ' + (y - 6) + ' l6 10 l-12 0 z" fill="' + c + '"/>';
    return '';
  }
  function rita(o) {
    o = o || {};
    var s = o.s || S;
    var bord = document.getElementById('bord');
    var bw = bord.clientWidth || 800, bh = bord.clientHeight || 400;
    var staende = bh > bw * 1.1;
    function P(x, y) { return staende ? { x: H - y, y: x } : { x: x, y: y }; }
    function mitt(c, r) { return P(M + c * CELL + CELL / 2, M + r * CELL + CELL / 2); }
    var vb = staende ? '0 0 ' + H + ' ' + W : '0 0 ' + W + ' ' + H;
    var h = '<svg viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Brädet">';
    var a = P(M - 8, M - 8), z = P(M + CELL * 10 + 8, M + CELL * 3 + 8);
    h += '<rect x="' + Math.min(a.x, z.x) + '" y="' + Math.min(a.y, z.y) + '" width="' + Math.abs(z.x - a.x) + '" height="' + Math.abs(z.y - a.y) + '" rx="14" fill="#7a4e26"/>';
    for (var q = 1; q <= 30; q++) {
      var rr = ruta(q), c = mitt(rr.c, rr.r);
      h += '<rect x="' + (c.x - 42) + '" y="' + (c.y - 42) + '" width="84" height="84" rx="6" fill="' + (q >= 26 ? '#efe0b6' : '#e8d6a8') + '"/>' +
        '<text x="' + (c.x - 36) + '" y="' + (c.y - 26) + '" font-size="14" font-weight="700" fill="#a58a5c">' + q + '</text>' + tecken(q, c.x, c.y);
    }
    var mal = o.mal || [], malP = s.tur;
    /* the way out: column 10 */
    var ut0 = mitt(10, 2), ut1 = mitt(10, 1), lab = mitt(10, 0);
    h += '<text x="' + lab.x + '" y="' + (lab.y + 6) + '" text-anchor="middle" font-size="20" font-weight="800" fill="#6b5a44">ute</text>';
    for (var p = 0; p < 2; p++) {
      var ute = s.pos[p].filter(function (x) { return x === UT; }).length, qu = p === 0 ? ut0 : ut1;
      if (ute) h += pjas(qu.x, qu.y, p, 0.8) + '<circle cx="' + (qu.x + 26) + '" cy="' + (qu.y - 24) + '" r="15" fill="#c8442c" stroke="#fff" stroke-width="3"/><text x="' + (qu.x + 26) + '" y="' + (qu.y - 17) + '" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">' + ute + '</text>';
      s.pos[p].forEach(function (x) {
        if (x === UT) return;
        if (o.flytt && o.flytt.p === p && o.flytt.fran === x) return;
        var rr = ruta(x), qq = mitt(rr.c, rr.r);
        var arMal = malP === p && mal.some(function (m) { return m.fran === x; });
        h += '<g data-fran="' + x + '" data-p="' + p + '" style="cursor:pointer">' +
          (arMal ? '<circle class="mal" cx="' + qq.x + '" cy="' + qq.y + '" r="38" fill="rgba(255,212,71,.25)" stroke="#ffd447" stroke-width="6"/>' : '') +
          pjas(qq.x, qq.y, p) + '<rect x="' + (qq.x - 42) + '" y="' + (qq.y - 42) + '" width="84" height="84" fill="transparent"/></g>';
      });
    }
    /* destinations on top, so a tap on a piece that will be swapped still means the move */
    mal.forEach(function (m) {
      if (m.till === UT) return;
      var rr = ruta(m.till), qq = mitt(rr.c, rr.r);
      h += '<rect class="mal" data-fran="' + m.fran + '" x="' + (qq.x - 42) + '" y="' + (qq.y - 42) + '" width="84" height="84" rx="6" fill="rgba(255,212,71,.35)" stroke="#e0a800" stroke-width="6" stroke-dasharray="10 6"/>';
    });
    if (o.flytt) {
      var f = o.flytt;
      if (f.nu < UT) { var r2 = ruta(f.nu), q2 = mitt(r2.c, r2.r); h += pjas(q2.x, q2.y - 8, f.p); }
      if (f.byt) { var r3 = ruta(f.byt.nu), q3 = mitt(r3.c, r3.r); h += pjas(q3.x, q3.y, 1 - f.p); }
    }
    h += '</svg>';
    bord.innerHTML = h;
  }
  function pinnar(n, rullar) {
    /* four throwing sticks: light side up counts; no light side = 5 */
    var ljus = [];
    if (n != null) { var k = n === 5 ? 0 : n; for (var i = 0; i < 4; i++) ljus.push(i < k); ljus.sort(function () { return Math.random() - 0.5; }); }
    var h = '<svg viewBox="0 0 170 64" aria-hidden="true">';
    for (var j = 0; j < 4; j++) {
      var x = 8 + j * 40, l = n != null && ljus[j];
      h += '<rect x="' + x + '" y="4" width="30" height="56" rx="12" fill="' + (n == null ? '#b8a27c' : (l ? '#f2e3bd' : '#5b3b22')) + '" stroke="#3d2814" stroke-width="3"' + (rullar ? ' transform="rotate(' + (j * 17 % 30 - 15) + ' ' + (x + 15) + ' 32)"' : '') + '/>';
    }
    return h + '</svg>';
  }

  /* ---------------- game flow ---------------- */
  var S = nytt(), lage = 'kotten', niva = 1, kast = null, fas = 'kasta', upptagen = false, gen = 0, lar = null, rullar = false;
  function vanta(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function mansklig(p) { return lage !== 'kotten' || p === 0; }
  function prick(p) { return '<span class="prick" style="background:' + FARG[p].fyll + ';border:2px solid ' + FARG[p].kant + '"></span>'; }
  function lagliga() { return fas === 'valja' ? drag(S, kast) : []; }
  function slumpKast() { var t = 0; for (var i = 0; i < 4; i++) t += Math.random() < 0.5 ? 1 : 0; return t === 0 ? 5 : t; }
  function uppdatera() {
    if (S.slut) RAM.status('Slut!');
    else if (lage === 'lar') RAM.status('Lär dig senet');
    else if (lage === 'kotten') RAM.status(S.tur === 0 ? prick(0) + 'Din tur' : prick(1) + 'Kottens tur');
    else RAM.status(prick(S.tur) + namn[S.tur] + ' – din tur');
    var visaMal = !upptagen && fas === 'valja' && mansklig(S.tur);
    var mal = visaMal ? lagliga() : [];
    if (lar && lar.mal && visaMal) mal = mal.filter(function (m) { return lar.mal.indexOf(m.fran) >= 0; });
    rita({ mal: mal });
    var kanKasta = !S.slut && !upptagen && fas === 'kasta' && mansklig(S.tur) && !(lar && lar.vantar);
    document.getElementById('kontroll').innerHTML = '<div class="kastet">' + pinnar(kast, rullar) + '<span class="summa">' + (kast == null || rullar ? '' : kast) + '</span></div>' +
      '<button class="kast" type="button" id="kastknapp"' + (kanKasta ? '' : ' disabled') + '>Kasta</button>';
    document.getElementById('kastknapp').onclick = function () { kasta(); };
  }

  function kasta(rig) {
    if (S.slut || upptagen || fas !== 'kasta') return false;
    var min = gen;
    var n = rig != null ? rig : (lar && lar.rig != null ? lar.rig : slumpKast());
    upptagen = true; rullar = true; kast = n;
    if (window.__sma) window.__sma('plock');
    uppdatera();
    return vanta(T ? 450 : 0).then(function () {
      if (min !== gen) return;
      rullar = false; upptagen = false;
      if (window.__sma) window.__sma('plats');
      var ms = drag(S, n), mig = mansklig(S.tur);
      if (lar && lar.efterKast) RAM.coach({ steg: lar.k + 1, av: lar.av, text: lar.efterKast });
      if (!ms.length) {
        RAM.saga('Inget drag går med ' + n + '. Turen går över.');
        fas = 'paus'; uppdatera();
        return vanta(T ? 1300 : 0).then(function () {
          if (min !== gen) return;
          S.tur = 1 - S.tur; fas = 'kasta'; kast = null; nasta();
        });
      }
      fas = 'valja';
      if (mig && !lar) RAM.saga('Du fick ' + n + '.' + (EXTRA.indexOf(n) >= 0 ? ' Det ger ett kast till efteråt!' : '') + ' Välj en pjäs som lyser.');
      uppdatera();
      if (!mig) return vanta(T ? 650 : 0).then(function () { if (min === gen) utfor(kottensVal(S, n, niva)); });
    });
  }

  function valj(fran) {
    if (upptagen || fas !== 'valja' || !mansklig(S.tur)) return false;
    var ms = drag(S, kast).filter(function (m) { return m.fran === fran; });
    if (lar && lar.mal && lar.mal.indexOf(fran) < 0 && ms.length) { RAM.saga('Prova en pjäs som lyser.'); return false; }
    if (!ms.length) {
      var ag = vem(S, fran);
      RAM.saga(ag !== S.tur ? 'Det är inte din pjäs.' : VARFOR[hinder(S, fran, kast)] || 'Den pjäsen kan inte gå nu.');
      return false;
    }
    utfor(ms[0]);
    return true;
  }

  function utfor(m) {
    var min = gen, p = S.tur, fore = S, n = kast;
    upptagen = true; fas = 'flytt';
    RAM.saga('');
    var kedja = Promise.resolve();
    for (var t = m.fran + 1; t <= m.till; t++) {
      (function (t) {
        kedja = kedja.then(function () {
          if (min !== gen) return;
          rita({ s: fore, flytt: { p: p, fran: m.fran, nu: t, byt: m.byt && t === m.till ? { nu: m.fran } : null } });
          if (window.__sma) window.__sma('plats');
          return vanta(T);
        });
      })(t);
    }
    return kedja.then(function () {
      if (min !== gen) return;
      var r = gor(S, m);
      var jag = lage === 'kotten' && p === 1, ext = EXTRA.indexOf(n) >= 0;
      S = r.s;
      if (!S.slut) S = nastaTur(S, n);
      upptagen = false; kast = null; fas = 'kasta';
      var txt = '';
      if (m.vatten) txt = jag ? 'Plask! Min pjäs föll i vattnet och fick gå tillbaka.' : 'Plask! Vattnet – pjäsen fick gå tillbaka till ruta ' + r.land + '.';
      else if (m.byt) { txt = jag ? 'Vi byter plats!' : 'Ni bytte plats!'; if (window.__sma) window.__sma('stjarna'); }
      else if (m.till === UT) txt = jag ? 'En av mina pjäser är ute.' : 'Ute!';
      else if (m.till === SKONT) txt = jag ? 'Jag står på det vackra huset.' : 'Det vackra huset!';
      if (ext && !S.slut) txt += (txt ? ' ' : '') + (jag ? 'Jag kastar igen.' : 'Kasta igen!');
      RAM.saga(txt);
      if (S.slut) { uppdatera(); return slutet(); }
      if (lar) { uppdatera(); return lar.klar(); }
      nasta();
    });
  }

  function nasta() {
    uppdatera();
    if (S.slut) return;
    if (lage === 'kotten' && S.tur === 1 && fas === 'kasta') {
      var min = gen;
      setTimeout(function () { if (min === gen) kasta(); }, T ? 700 : 0);
    }
  }

  function slutet() {
    var rub, txt, v = S.vinnare, kvar = S.pos[1 - v].filter(function (x) { return x === UT; }).length;
    if (lage === 'kotten') {
      if (v === 0) { rub = 'Du vann!'; txt = 'Alla dina fem pjäser är ute. Kotten hade ' + kvar + ' ute.'; if (window.__sma) window.__sma('stjarna'); }
      else { rub = 'Kotten vann den här gången'; txt = 'Du hade ' + kvar + ' pjäser ute. Vill du försöka igen?'; }
    } else { rub = namn[v] + ' vann!'; txt = 'Alla fem pjäser är ute.'; }
    setTimeout(function () {
      RAM.slut({ rubrik: rub, text: txt, knappar: [{ text: 'Spela igen', huvud: true, pa: function () { RAM.starta(lage); } }] });
    }, T ? 900 : 0);
  }

  /* ---------------- tutorial ---------------- */
  var LAR = [
    { p0: [1, 3, 5, 7, 9], p1: [2, 4, 6, 8, 10], rig: 3, mal: [9],
      text: 'Tryck på Kasta. Fyra pinnar – räkna de ljusa sidorna. Är ingen ljus blir det 5.',
      efterKast: '3 ljusa sidor = 3 steg. Flytta pjäsen som lyser.',
      efter: 'Pjäserna går som en orm: åt höger, sedan tillbaka åt vänster, sedan åt höger igen.' },
    { p0: [10, 1, 2, 3, 4], p1: [12, 16, 18, 21, 23], rig: 2, mal: [10],
      text: 'Landar du på en ensam pjäs från Kotten, byter ni plats. Kasta och hoppa på Kottens pjäs!',
      efterKast: 'Du fick 2. Flytta pjäsen som lyser.',
      efter: 'Ni bytte plats! Kottens pjäs fick gå bakåt.' },
    { p0: [10, 1, 2, 3, 4], p1: [12, 13, 20, 22, 24], rig: 3, mal: [2, 3, 4],
      text: 'Två i rad skyddar varandra. Kottens två pjäser i rad kan du inte hoppa på. Kasta!',
      efterKast: 'Du fick 3. Pjäsen längst fram kan inte hoppa på Kottens par. Flytta en annan.',
      efter: 'Bra! Och tre i rad är en mur – den kan ingen gå förbi.' },
    { p0: [24, 1, 2, 3, 4], p1: [11, 13, 15, 17, 19], rig: 2, mal: [24],
      text: 'Ruta 26 är det vackra huset. Alla pjäser måste stanna där innan de går vidare. Kasta!',
      efterKast: 'Du fick 2. Flytta pjäsen till det vackra huset.',
      efter: 'Nästa ruta, 27, är vattnet. Hamnar man där åker pjäsen tillbaka till ruta 15.' },
    { p0: [26, 31, 31, 31, 2], p1: [11, 13, 15, 17, 19], rig: 5, mal: [26],
      text: 'Från det vackra huset kommer pjäsen ut med en femma. Kasta!',
      efterKast: 'Ingen ljus sida – det blir 5! Flytta ut pjäsen.',
      efter: 'Ute! En femma ger också ett kast till. Det gör 1 och 4 också.' },
    { sist: true, text: 'Först med alla fem pjäser ute vinner. Kom ihåg: 1, 4 och 5 ger ett kast till.' }
  ];
  function larVisa(k) {
    var st = LAR[k];
    lar = { k: k, av: LAR.length, rig: st.rig, mal: st.mal, efterKast: st.efterKast, klar: function () {
      RAM.coach({ steg: k + 1, av: LAR.length, text: st.efter, knapp: 'Nästa', pa: function () { larVisa(k + 1); } });
      lar.vantar = true; S.tur = 0; fas = 'kasta'; uppdatera();
    } };
    if (st.sist) {
      lar.vantar = true;
      RAM.coach({ steg: k + 1, av: LAR.length, text: st.text, knapp: 'Spela mot Kotten', pa: function () { RAM.starta('kotten'); } });
      RAM.saga('Nu kan du spela!');
      uppdatera();
      return;
    }
    S = nytt(); S.pos[0] = st.p0.slice(); S.pos[1] = st.p1.slice();
    kast = null; fas = 'kasta';
    RAM.coach({ steg: k + 1, av: LAR.length, text: st.text });
    RAM.saga('');
    uppdatera();
  }

  function start(l, nv) {
    gen++;
    lage = l; niva = nv; upptagen = false; lar = null; kast = null; fas = 'kasta'; rullar = false;
    S = nytt();
    namn = lage === 'tva' ? ['Koner', 'Spolar'] : ['Du', 'Kotten'];
    if (lage === 'lar') { larVisa(0); return; }
    RAM.saga(lage === 'kotten' ? 'Hej! Du har de ljusa konerna och börjar. Tryck på Kasta.' : 'Konerna börjar. Turas om att kasta.');
    nasta();
  }

  document.getElementById('bord').addEventListener('click', function (e) {
    var g = e.target.closest('[data-fran]');
    if (g) valj(Number(g.getAttribute('data-fran')));
  });
  window.addEventListener('resize', function () { if (!document.getElementById('spel').hidden && !upptagen) uppdatera(); });

  RAM.init({ id: 'senet', info: window.SPELINFO, val: [], start: start, avbryt: function () { gen++; upptagen = false; } });

  /* ---------------- test hook ---------------- */
  window.__sn = {
    start: function (l, nv) {
      RAM.visa('spel'); RAM.coach(null); document.getElementById('slut').hidden = true;
      start(l || 'kotten', nv == null ? 0 : nv);
      return this.state();
    },
    state: function () {
      return { lage: lage, niva: niva, pos: [S.pos[0].slice(), S.pos[1].slice()], tur: S.tur, kast: kast, fas: fas,
        slut: S.slut, vinnare: S.vinnare, lagliga: lagliga(), upptagen: upptagen,
        lar: lar ? { k: lar.k, mal: lar.mal, vantar: !!lar.vantar } : null, slutkort: !document.getElementById('slut').hidden,
        bubbla: document.getElementById('bubbla').textContent, errs: window.__errs.slice() };
    },
    kasta: function (n) { return kasta(n); },
    valj: function (fran) { return valj(fran); },
    snabb: function (on) { T = on ? 0 : 220; return T; },
    larNasta: function () { var b = document.querySelector('#coach button'); if (b && !b.hidden) b.click(); return this.state(); },
    motor: { nytt: nytt, drag: drag, kottensVal: kottensVal, kastSlump: slumpKast,
      gor: function (s, m) { var s2 = gor(s, m).s; return { s: s2.slut ? s2 : nastaTur(s2, m.till - m.fran) }; },
      pass: function (s) { var s2 = kopia(s); s2.tur = 1 - s.tur; return s2; } }
  };
})();
