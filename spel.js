/* Kōnane – the Hawaiian jumping game.
   The board (papamū) starts full: black and white stones in a checkerboard pattern.
   Black removes one of its own stones from the middle or a corner; white then removes one of
   its own next to that hole. From then on every move is a jump: a stone jumps straight over an
   opponent's stone (up, down, left, right – never diagonally) into an empty hole, and the
   stone jumped over is taken. Several jumps in the same direction in one move are allowed,
   never turning. The player who cannot jump loses (there are no draws).
   Side 0 = black (begins), side 1 = white. Board: 0 empty, 1 black, 2 white. */
(function () {
  'use strict';
  var DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  function mk(n, o) {
    o = o || {};
    var b = [];
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) b.push(o.tom ? 0 : ((r + c) % 2 === 0 ? 1 : 2));
    (o.svart || []).forEach(function (i) { b[i] = 1; });
    (o.vit || []).forEach(function (i) { b[i] = 2; });
    (o.ta || []).forEach(function (i) { b[i] = 0; });
    return { n: n, b: b, tur: o.tur || 0, fas: o.fas === undefined ? 0 : o.fas };
  }

  function forstaVal(n) {
    var h = n / 2;
    return [(h - 1) * n + (h - 1), h * n + h, 0, n * n - 1];
  }

  function hopp(st, side) {
    var n = st.n, b = st.b, ut = [], me = side + 1, opp = 2 - side;
    for (var i = 0; i < n * n; i++) {
      if (b[i] !== me) continue;
      var r = (i / n) | 0, c = i % n;
      for (var k = 0; k < 4; k++) {
        var dr = DIRS[k][0], dc = DIRS[k][1], tag = [], rr = r, cc = c;
        for (;;) {
          var r1 = rr + dr, c1 = cc + dc, r2 = rr + 2 * dr, c2 = cc + 2 * dc;
          if (r2 < 0 || r2 >= n || c2 < 0 || c2 >= n) break;
          if (b[r1 * n + c1] !== opp || b[r2 * n + c2] !== 0) break;
          tag = tag.concat([r1 * n + c1]);
          ut.push({ sel: i, to: r2 * n + c2, tag: tag });
          rr = r2; cc = c2;
        }
      }
    }
    return ut;
  }

  function drag(st) {
    var n = st.n, b = st.b;
    if (st.fas === 0) return forstaVal(n).filter(function (i) { return b[i] === 1; }).map(function (i) { return { sel: null, to: i, ta: true }; });
    if (st.fas === 1) {
      var hal = b.indexOf(0), r = (hal / n) | 0, c = hal % n, ut = [];
      DIRS.forEach(function (d) {
        var r1 = r + d[0], c1 = c + d[1];
        if (r1 >= 0 && r1 < n && c1 >= 0 && c1 < n && b[r1 * n + c1] === 2) ut.push({ sel: null, to: r1 * n + c1, ta: true });
      });
      return ut;
    }
    return hopp(st, st.tur);
  }

  function gor(st, m) {
    var b = st.b.slice();
    if (m.ta) b[m.to] = 0;
    else { b[m.to] = b[m.sel]; b[m.sel] = 0; m.tag.forEach(function (c) { b[c] = 0; }); }
    return { n: st.n, b: b, tur: 1 - st.tur, fas: Math.min(2, st.fas + (m.ta ? 1 : 0)) };
  }

  function slut(st) {
    if (st.fas < 2) return null;
    if (!hopp(st, st.tur).length) {
      var vem = st.tur === 0 ? 'Svarta' : 'Vita';
      return { vinnare: 1 - st.tur, text: vem + ' kan inte hoppa längre. Den som inte kan hoppa förlorar.' };
    }
    return null;
  }

  function varde(st) {
    if (st.fas < 2) return 0;
    var mig = hopp(st, st.tur), dem = hopp(st, 1 - st.tur);
    var a = {}, d = {};
    mig.forEach(function (m) { a[m.sel] = 1; });
    dem.forEach(function (m) { d[m.sel] = 1; });
    return 10 * (mig.length - dem.length) + 6 * (Object.keys(a).length - Object.keys(d).length);
  }

  /* ---- drawing: a wooden papamū with holes, black lava and white coral stones ---- */
  function pos(st, c) { return [50 + (c % st.n) * 60, 50 + ((c / st.n) | 0) * 60]; }
  function ritaBrade(g, st, R) {
    var w = st.n * 60 + 40;
    R.svg('rect', { x: 2, y: 2, width: w - 4, height: w - 4, rx: 26, fill: '#7a4f2e' }, g);
    R.svg('rect', { x: 10, y: 10, width: w - 20, height: w - 20, rx: 20, fill: '#a8714a' }, g);
    for (var i = 0; i < st.n + 3; i++) {
      R.svg('path', { d: 'M14 ' + (24 + i * 57) + ' q' + (w / 2) + ' ' + (i % 2 ? 14 : -12) + ' ' + (w - 28) + ' 4', fill: 'none', stroke: '#996440', 'stroke-width': 3, opacity: .7 }, g);
    }
    for (var c = 0; c < st.n * st.n; c++) {
      var p = pos(st, c);
      R.svg('circle', { cx: p[0], cy: p[1], r: 15, fill: '#4e2f19' }, g);
      R.svg('circle', { cx: p[0], cy: p[1] + 2, r: 12, fill: '#3a2111' }, g);
    }
  }
  function sten(g, x, y, svart, R) {
    R.svg('circle', { cx: x, cy: y + 4, r: 23, fill: 'rgba(0,0,0,.25)' }, g);
    if (svart) {
      R.svg('circle', { cx: x, cy: y, r: 23, fill: '#2e2e33', stroke: '#141417', 'stroke-width': 2 }, g);
      R.svg('circle', { cx: x - 6, cy: y - 3, r: 2, fill: '#4a4a52' }, g);
      R.svg('circle', { cx: x + 7, cy: y + 6, r: 2.5, fill: '#45454d' }, g);
      R.svg('ellipse', { cx: x - 7, cy: y - 9, rx: 8, ry: 4, fill: 'rgba(255,255,255,.18)' }, g);
    } else {
      R.svg('circle', { cx: x, cy: y, r: 23, fill: '#f4efe4', stroke: '#b8ab92', 'stroke-width': 2 }, g);
      R.svg('circle', { cx: x - 7, cy: y + 2, r: 2, fill: '#ddd3bf' }, g);
      R.svg('circle', { cx: x + 6, cy: y - 5, r: 1.8, fill: '#ddd3bf' }, g);
      R.svg('circle', { cx: x + 3, cy: y + 9, r: 1.6, fill: '#ddd3bf' }, g);
      R.svg('ellipse', { cx: x - 7, cy: y - 9, rx: 8, ry: 4, fill: 'rgba(255,255,255,.7)' }, g);
    }
  }
  function ritaPjas(g, st, c, R) {
    var v = st.b[c]; if (!v) return false;
    var p = pos(st, c); sten(g, p[0], p[1], v === 1, R); return true;
  }
  function ikon(svart) {
    return '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="23" fill="' + (svart ? '#2e2e33' : '#f4efe4') + '" stroke="' + (svart ? '#141417' : '#b8ab92') + '" stroke-width="2"/><ellipse cx="23" cy="21" rx="8" ry="4" fill="rgba(255,255,255,' + (svart ? '.18' : '.7') + ')"/></svg>';
  }
  function info(st) {
    var s = 0, v = 0;
    st.b.forEach(function (x) { if (x === 1) s++; else if (x === 2) v++; });
    if (st.fas < 2) return [['Svarta stenar', s], ['Vita stenar', v]];
    return [['Svarta kan göra', hopp(st, 0).length + ' hopp'], ['Vita kan göra', hopp(st, 1).length + ' hopp']];
  }

  var N6 = function (r, c) { return r * 6 + c; };
  window.SPEL = {
    id: 'konane', kort: 'kn',
    titel: 'Kōnane', undertitel: 'Hoppspelet från Hawaiʻi – den som inte kan hoppa förlorar',
    sidor: [
      { namn: 'Svarta', text: 'Svarta börjar.', ikon: ikon(true) },
      { namn: 'Vita', text: 'Vita gör andra draget.', ikon: ikon(false) }
    ],
    alternativ: [{ id: 'n', namn: 'Hur stort bräde?', std: 6, val: [{ v: 6, namn: '6 × 6', text: 'Kortare spel' }, { v: 8, namn: '8 × 8', text: 'Längre spel' }] }],
    nivaer: { snall: { djup: 1, slump: 0.5 }, klurig: { djup: 3, slump: 0.05 }, mastare: { djup: 10, ms: 1300 } },
    nytt: function (alt) { return mk(alt && alt.n ? alt.n : 6); },
    drag: drag, gor: gor, slut: slut, varde: varde,
    ordna: function (st, ms) { return ms.slice().sort(function (a, b) { return (b.tag ? b.tag.length : 0) - (a.tag ? a.tag.length : 0); }); },
    geometri: function (st) { return { vb: [st.n * 60 + 40, st.n * 60 + 40], hit: 30 }; },
    pos: pos, celler: function (st) { return st.n * st.n; },
    ritaBrade: ritaBrade, ritaPjas: ritaPjas, info: info,
    turText: function (st) {
      if (st.fas === 0) return 'Svarta tar bort en sten.';
      if (st.fas === 1) return 'Vita tar bort en sten bredvid hålet.';
      return (st.tur === 0 ? 'Svartas' : 'Vitas') + ' tur att hoppa.';
    },
    varforInte: function (st, cell) {
      var v = st.b[cell];
      if (st.fas === 0) return 'Svarta tar bort en svart sten i mitten eller i ett hörn – en som lyser.';
      if (st.fas === 1) return 'Vita tar bort en vit sten precis bredvid hålet.';
      if (v && v !== st.tur + 1) return 'Det är ' + (st.tur === 0 ? 'svartas' : 'vitas') + ' tur.';
      if (v) return 'Den stenen kan inte hoppa. Den måste ha en motståndare bredvid sig och ett tomt hål bakom.';
      return '';
    },
    kottenSager: function (st, m) {
      if (m.ta) return st.fas === 1 ? 'Jag tog bort en sten. Nu tar du bort en bredvid hålet.' : 'Nu kan vi börja hoppa. Din tur!';
      if (m.tag && m.tag.length > 1) return 'Jag hoppade ' + m.tag.length + ' gånger! Din tur.';
      return 'Din tur!';
    },
    regler: [
      'Brädet är fullt av svarta och vita stenar, varannan av varje.',
      'Svarta börjar och tar bort en svart sten i mitten eller i ett hörn. Sedan tar vita bort en vit sten bredvid hålet.',
      'Sedan hoppar man. En sten hoppar rakt över en motståndares sten till ett tomt hål. Stenen man hoppar över är tagen.',
      'Man hoppar upp, ner, åt vänster eller höger – aldrig snett.',
      'Man får hoppa flera gånger i samma drag, men bara rakt fram i samma riktning.',
      'Den som inte kan hoppa förlorar. Det blir aldrig oavgjort.'
    ],
    lektioner: [
      { rubrik: 'Ta bort en sten', text: 'Brädet är fullt. Svarta börjar med att ta bort en egen sten, i mitten eller i ett hörn. Tryck på en av stenarna som lyser.',
        st: function () { return mk(6); }, mal: function (m) { return !!m.ta; },
        bra: 'Nu finns ett tomt hål. Där kan man hoppa in.' },
      { rubrik: 'Vita tar bort', text: 'Nu är du vita. Vita tar bort en vit sten precis bredvid hålet. Tryck på en som lyser.',
        st: function () { return mk(6, { ta: [N6(2, 2)], fas: 1, tur: 1 }); }, mal: function (m) { return !!m.ta; },
        bra: 'Nu finns två hål bredvid varandra. Nu kan spelet börja!' },
      { rubrik: 'Hoppa', text: 'Du är svarta. Hoppa över en vit sten in i ett tomt hål. Tryck på en svart sten som kan hoppa och sedan på hålet.',
        st: function () { return mk(6, { ta: [N6(2, 2), N6(2, 3)], fas: 2, tur: 0 }); }, mal: function (m) { return !!m.tag; },
        bra: 'Den vita stenen är tagen! Man hoppar alltid rakt – aldrig snett.' },
      { rubrik: 'Hoppa flera gånger', text: 'Ibland kan man hoppa igen, rakt fram åt samma håll. Hoppa ända till hålet som lyser!',
        st: function () { return mk(6, { tom: true, svart: [N6(2, 0), N6(4, 4), N6(0, 5)], vit: [N6(2, 1), N6(2, 3), N6(5, 2), N6(3, 5)], fas: 2, tur: 0 }); },
        visa: [N6(2, 4)], mal: function (m) { return m.to === N6(2, 4); },
        fel: 'Hoppa med stenen till vänster, ända bort till hålet som lyser.', bra: 'Två vita på ett drag! Men man får aldrig svänga mitt i ett hopp.' },
      { rubrik: 'Sista hoppet vinner', text: 'Den som inte kan hoppa förlorar. Gör ditt hopp – kan vita hoppa sedan?',
        st: function () { return mk(6, { tom: true, svart: [N6(3, 0)], vit: [N6(3, 1), N6(0, 5)], fas: 2, tur: 0 }); },
        mal: function (m) { return !!m.tag; },
        bra: 'Vita kan inte hoppa – svarta vinner! Tänk därför på vem som får göra det sista hoppet.' }
    ],
    lektionKlar: 'Ta bort, hoppa rakt, och försök göra det sista hoppet. Spela mot Kotten!',
    kultur: {
      plats: 'Hawaiʻi', kontinent: 'Oceanien, mitt i Stilla havet', avstand: 'ca 1 100 mil från Stockholm', lat: 20.8, lon: -157,
      oar: [[-155.5, 19.6, 2.2], [-156.3, 20.8, 1.3], [-157.9, 21.4, 1.2], [-159.5, 22.05, 1.1]],
      platsText: 'Hawaiʻi är en grupp öar mitt i Stilla havet. Kōnane hör till Kanaka Maoli, Hawaiʻis ursprungsfolk, och har spelats där i många generationer. I dag är Hawaiʻi en delstat i USA.',
      tid: { punkter: [{ ar: 2026 }], text: 'Kōnane är gammalt, men ingen vet hur gammalt. Den röda pricken är 2026: då ordnade Bishop Museum i Honolulu en turnering på ett av bara sex gamla träbräden som finns kvar.' },
      osaker: 'Ingen vet när kōnane började spelas. Spelet fanns redan när de första europeiska sjöfararna kom till öarna på 1770-talet, enligt deras berättelser – men det finns inga säkra årtal från tiden innan.',
      visste: [
        'Brädet heter <i>papamū</i>. Det kunde vara snidat i trä eller vara gropar som skrapats i lavasten.',
        'Stenarna var svarta och vita – till exempel svart lava och vit korall.',
        'Kōnane användes också för att lösa tvister och har kallats ett verktyg för att öva strategi.',
        '2026 hölls en turnering på ett av bara sex gamla träbräden som finns kvar.'
      ],
      ord: [
        { ord: 'kōnane', lang: 'haw', sprak: 'Hawaiiska', betyder: 'spelets namn', uttal: 'kåå-na-ne' },
        { ord: 'papamū', lang: 'haw', sprak: 'Hawaiiska', betyder: 'brädet man spelar på', uttal: 'pa-pa-muu' }
      ],
      slakt: '<b>Hoppspel</b>: man tar genom att hoppa över motståndarens pjäs. Samma idé finns i dam (Europa), alquerque (arabvärlden) och fanorona (Madagaskar).',
      material: '<h2>Två små tecken</h2><p>Strecket över ō och ū heter <i>kahakō</i> och betyder att ljudet är långt. Tecknet ʻ i Hawaiʻi heter <i>ʻokina</i> och är ett litet stopp i rösten. Därför skriver vi Kōnane och Hawaiʻi.</p>'
    },
    vuxen: '<p><b>Kōnane</b> är ett traditionellt brädspel från Hawaiʻi. Brädet är fullt av svarta och vita stenar; man tar genom att hoppa rakt över motståndarens stenar, och den som inte kan hoppa förlorar. Spelet tränar att se framåt och att tänka på vem som får göra det sista draget.</p><p>Barnet lär sig reglerna steg för steg, spelar mot Kotten (Snäll, Klurig, Mästare) på 6 × 6 eller 8 × 8, eller mot en kompis. Passar åk 4–9. Inga konton, inget lämnar enheten, fungerar utan nät.</p>'
  };
})();
