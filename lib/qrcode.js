/* Minimal QR-koder — byte-modus, versjon 1–10, feilrettingsnivå L/M/Q/H.
   Skrevet fordi prototypen ikke har noe QR-bibliotek, og det forrige mønsteret
   var dekorativt: riktige posisjonsmarkører, men ingen datakoding, ingen
   feilretting og ingen formatinformasjon — altså uleselig for en skanner.

   window.QRCode.matrix(tekst, nivå) → 2D-array av 0/1, uten stille sone.

   Implementasjonen følger ISO/IEC 18004: GF(256)-aritmetikk med primitivpolynom
   0x11D, Reed–Solomon-feilretting, blokkfletting, alle åtte maskene med
   straffeberegning, og BCH-kodet format-/versjonsinformasjon. */
(function () {
  /* ---- Galois-felt GF(256) ---- */
  var EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();
  function mul(a, b) { return (!a || !b) ? 0 : EXP[LOG[a] + LOG[b]]; }

  function genPoly(n) {
    var p = [1];
    for (var i = 0; i < n; i++) {
      var q = [1, EXP[i]], r = new Array(p.length + 1).fill(0);
      for (var a = 0; a < p.length; a++) for (var b = 0; b < 2; b++) r[a + b] ^= mul(p[a], q[b]);
      p = r;
    }
    return p;
  }
  function eccBytes(data, n) {
    var g = genPoly(n), res = data.slice().concat(new Array(n).fill(0));
    for (var i = 0; i < data.length; i++) {
      var c = res[i];
      if (c) for (var j = 0; j < g.length; j++) res[i + j] ^= mul(g[j], c);
    }
    return res.slice(data.length);
  }

  /* ---- Kapasitetstabeller (versjon 1–10) ---- */
  var TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
  /* [ecPerBlokk, antBlokkerG1, dataG1, antBlokkerG2, dataG2] */
  var BLOCKS = {
    L: [null, [7,1,19,0,0], [10,1,34,0,0], [15,1,55,0,0], [20,1,80,0,0], [26,1,108,0,0],
        [18,2,68,0,0], [20,2,78,0,0], [24,2,97,0,0], [30,2,116,0,0], [18,2,68,2,69]],
    M: [null, [10,1,16,0,0], [16,1,28,0,0], [26,1,44,0,0], [18,2,32,0,0], [24,2,43,0,0],
        [16,4,27,0,0], [18,4,31,0,0], [22,2,38,2,39], [22,3,36,2,37], [26,4,43,1,44]],
    Q: [null, [13,1,13,0,0], [22,1,22,0,0], [18,2,17,0,0], [26,2,24,0,0], [18,2,15,2,16],
        [24,4,19,0,0], [18,2,14,4,15], [22,4,18,2,19], [20,4,16,4,17], [24,6,19,2,20]],
    H: [null, [17,1,9,0,0], [28,1,16,0,0], [22,2,13,0,0], [16,4,9,0,0], [22,2,11,2,12],
        [28,4,15,0,0], [26,4,13,1,14], [26,4,14,2,15], [24,4,12,4,13], [28,6,15,2,16]],
  };
  var ALIGN = [null, [], [6,18], [6,22], [6,26], [6,30], [6,34], [6,22,38], [6,24,42], [6,26,46], [6,28,50]];
  var EC_BITS = { L: 1, M: 0, Q: 3, H: 2 };

  function dataCapacity(v, lvl) {
    var b = BLOCKS[lvl][v];
    return b[1] * b[2] + b[3] * b[4];
  }

  /* ---- Bitbuffer ---- */
  function Bits() { this.buf = []; }
  Bits.prototype.put = function (val, len) {
    for (var i = len - 1; i >= 0; i--) this.buf.push((val >>> i) & 1);
  };

  /* ---- Bygg kodeordstrøm ---- */
  function encode(text, lvl) {
    var bytes = [], utf8 = unescape(encodeURIComponent(text));
    for (var i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i) & 0xff);

    var v = 0;
    for (var vv = 1; vv <= 10; vv++) {
      /* 4 bit modus + 8 bit lengde (v1–9) eller 16 bit (v10+) + data */
      var lenBits = vv < 10 ? 8 : 16;
      if (4 + lenBits + bytes.length * 8 <= dataCapacity(vv, lvl) * 8) { v = vv; break; }
    }
    if (!v) throw new Error("QR: teksten er for lang for versjon 1–10");

    var bits = new Bits();
    bits.put(0b0100, 4);                       /* byte-modus */
    bits.put(bytes.length, v < 10 ? 8 : 16);   /* tegnantall */
    for (var b = 0; b < bytes.length; b++) bits.put(bytes[b], 8);

    var cap = dataCapacity(v, lvl) * 8;
    var term = Math.min(4, cap - bits.buf.length);
    bits.put(0, term);
    while (bits.buf.length % 8) bits.buf.push(0);

    var data = [];
    for (var k = 0; k < bits.buf.length; k += 8) {
      var byte = 0;
      for (var m = 0; m < 8; m++) byte = (byte << 1) | bits.buf[k + m];
      data.push(byte);
    }
    /* Fyllbyte 0xEC / 0x11 vekselvis til datakapasiteten er full */
    var pad = [0xec, 0x11], pi = 0;
    while (data.length < dataCapacity(v, lvl)) data.push(pad[pi++ % 2]);

    /* Del i blokker, regn feilretting, flett */
    var spec = BLOCKS[lvl][v], ecLen = spec[0];
    var dBlocks = [], eBlocks = [], off = 0, n;
    for (n = 0; n < spec[1]; n++) { dBlocks.push(data.slice(off, off + spec[2])); off += spec[2]; }
    for (n = 0; n < spec[3]; n++) { dBlocks.push(data.slice(off, off + spec[4])); off += spec[4]; }
    for (n = 0; n < dBlocks.length; n++) eBlocks.push(eccBytes(dBlocks[n], ecLen));

    var out = [], maxD = Math.max(spec[2], spec[4] || 0), c;
    for (c = 0; c < maxD; c++) for (n = 0; n < dBlocks.length; n++) if (c < dBlocks[n].length) out.push(dBlocks[n][c]);
    for (c = 0; c < ecLen; c++) for (n = 0; n < eBlocks.length; n++) out.push(eBlocks[n][c]);
    return { version: v, codewords: out };
  }

  /* ---- Modulplassering ---- */
  function build(version, lvl, codewords) {
    var N = version * 4 + 17;
    var g = [], res = [], r, c;
    for (r = 0; r < N; r++) { g.push(new Array(N).fill(0)); res.push(new Array(N).fill(false)); }

    function finder(or_, oc) {
      for (var y = -1; y <= 7; y++) for (var x = -1; x <= 7; x++) {
        var rr = or_ + y, cc = oc + x;
        if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
        var edge = (x === 0 || y === 0 || x === 6 || y === 6) && x >= 0 && y >= 0 && x <= 6 && y <= 6;
        var core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        g[rr][cc] = (edge || core) ? 1 : 0;
        res[rr][cc] = true;
      }
    }
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);

    /* Timinglinjer */
    for (var t = 8; t < N - 8; t++) {
      g[6][t] = t % 2 === 0 ? 1 : 0; res[6][t] = true;
      g[t][6] = t % 2 === 0 ? 1 : 0; res[t][6] = true;
    }

    /* Justeringsmønstre */
    var ac = ALIGN[version];
    for (var i = 0; i < ac.length; i++) for (var j = 0; j < ac.length; j++) {
      var ar = ac[i], acol = ac[j];
      if ((ar === 6 && acol === 6) || (ar === 6 && acol === N - 7) || (ar === N - 7 && acol === 6)) continue;
      for (var y2 = -2; y2 <= 2; y2++) for (var x2 = -2; x2 <= 2; x2++) {
        g[ar + y2][acol + x2] = (Math.max(Math.abs(x2), Math.abs(y2)) !== 1) ? 1 : 0;
        res[ar + y2][acol + x2] = true;
      }
    }

    /* Reservér formatområdene + mørk modul */
    for (var f = 0; f < 9; f++) { if (f !== 6) { res[8][f] = true; res[f][8] = true; } }
    res[8][6] = true; res[6][8] = true; res[8][8] = true;
    for (var f2 = 0; f2 < 8; f2++) { res[8][N - 1 - f2] = true; res[N - 1 - f2][8] = true; }
    g[N - 8][8] = 1; res[N - 8][8] = true;

    if (version >= 7) {
      for (var vb = 0; vb < 18; vb++) {
        var rr2 = Math.floor(vb / 3), cc2 = vb % 3;
        res[rr2][N - 11 + cc2] = true; res[N - 11 + cc2][rr2] = true;
      }
    }

    /* Data i sikksakk fra nederst til høyre */
    var bitIdx = 0, up = true;
    for (var col = N - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var s = 0; s < N; s++) {
        var row = up ? N - 1 - s : s;
        for (var dx = 0; dx < 2; dx++) {
          var cc3 = col - dx;
          if (res[row][cc3]) continue;
          var bit = 0;
          if (bitIdx < codewords.length * 8) {
            bit = (codewords[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1;
          }
          g[row][cc3] = bit;
          bitIdx++;
        }
      }
      up = !up;
    }
    return { grid: g, reserved: res, size: N };
  }

  var MASKS = [
    function (i, j) { return (i + j) % 2 === 0; },
    function (i) { return i % 2 === 0; },
    function (i, j) { return j % 3 === 0; },
    function (i, j) { return (i + j) % 3 === 0; },
    function (i, j) { return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0; },
    function (i, j) { return ((i * j) % 2) + ((i * j) % 3) === 0; },
    function (i, j) { return (((i * j) % 2) + ((i * j) % 3)) % 2 === 0; },
    function (i, j) { return (((i + j) % 2) + ((i * j) % 3)) % 2 === 0; },
  ];

  function penalty(g, N) {
    var p = 0, r, c, run, i;
    /* Regel 1 — like moduler på rad/kolonne */
    for (r = 0; r < N; r++) {
      run = 1;
      for (c = 1; c < N; c++) {
        if (g[r][c] === g[r][c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p += 1; }
        else run = 1;
      }
    }
    for (c = 0; c < N; c++) {
      run = 1;
      for (r = 1; r < N; r++) {
        if (g[r][c] === g[r - 1][c]) { run++; if (run === 5) p += 3; else if (run > 5) p += 1; }
        else run = 1;
      }
    }
    /* Regel 2 — 2×2-blokker */
    for (r = 0; r < N - 1; r++) for (c = 0; c < N - 1; c++) {
      var v = g[r][c];
      if (v === g[r][c + 1] && v === g[r + 1][c] && v === g[r + 1][c + 1]) p += 3;
    }
    /* Regel 3 — 1:1:3:1:1-mønster */
    var pat1 = [1,0,1,1,1,0,1,0,0,0,0], pat2 = [0,0,0,0,1,0,1,1,1,0,1];
    function match(arr, pat) {
      for (var k = 0; k < 11; k++) if (arr[k] !== pat[k]) return false;
      return true;
    }
    for (r = 0; r < N; r++) for (c = 0; c <= N - 11; c++) {
      var row = g[r].slice(c, c + 11);
      if (match(row, pat1) || match(row, pat2)) p += 40;
    }
    for (c = 0; c < N; c++) for (r = 0; r <= N - 11; r++) {
      var col = [];
      for (i = 0; i < 11; i++) col.push(g[r + i][c]);
      if (match(col, pat1) || match(col, pat2)) p += 40;
    }
    /* Regel 4 — balanse mellom mørkt og lyst */
    var dark = 0;
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (g[r][c]) dark++;
    var pct = (dark * 100) / (N * N);
    p += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return p;
  }

  function bch(data, gen, genBits) {
    var d = data << (genBits - 1);
    while (Math.floor(Math.log(d) / Math.LN2) + 1 >= genBits) {
      d ^= gen << (Math.floor(Math.log(d) / Math.LN2) + 1 - genBits);
    }
    return (data << (genBits - 1)) | d;
  }

  function applyFormat(g, N, lvl, mask) {
    var fmt = bch((EC_BITS[lvl] << 3) | mask, 0x537, 11) ^ 0x5412;
    for (var i = 0; i < 15; i++) {
      var bit = (fmt >> i) & 1;
      /* Kopi 1 — rundt øverste venstre markør */
      if (i < 6) g[8][i] = bit;
      else if (i < 8) g[8][i + 1] = bit;
      else if (i === 8) g[7][8] = bit;
      else g[14 - i][8] = bit;
      /* Kopi 2 — delt mellom nederst venstre og øverst høyre */
      if (i < 8) g[N - 1 - i][8] = bit;
      else g[8][N - 15 + i] = bit;
    }
    g[N - 8][8] = 1;
  }

  function applyVersion(g, N, version) {
    if (version < 7) return;
    var vi = bch(version, 0x1f25, 13);
    for (var i = 0; i < 18; i++) {
      var bit = (vi >> i) & 1, r = Math.floor(i / 3), c = i % 3;
      g[r][N - 11 + c] = bit;
      g[N - 11 + c][r] = bit;
    }
  }

  function matrix(text, lvl) {
    lvl = lvl || "M";
    var enc = encode(text, lvl);
    var built = build(enc.version, lvl, enc.codewords);
    var N = built.size, best = null, bestScore = Infinity;

    for (var m = 0; m < 8; m++) {
      var g = built.grid.map(function (row) { return row.slice(); });
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (!built.reserved[r][c] && MASKS[m](r, c)) g[r][c] ^= 1;
      }
      applyFormat(g, N, lvl, m);
      applyVersion(g, N, enc.version);
      var s = penalty(g, N);
      if (s < bestScore) { bestScore = s; best = g; }
    }
    return best;
  }

  /* SVG-sti for hele koden — én <path> i stedet for hundrevis av <rect> */
  function path(m) {
    var d = "";
    for (var r = 0; r < m.length; r++) for (var c = 0; c < m.length; c++) {
      if (m[r][c]) d += "M" + c + " " + r + "h1v1h-1z";
    }
    return d;
  }

  window.QRCode = { matrix: matrix, path: path };
})();
