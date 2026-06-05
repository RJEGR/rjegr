/* =========================================================================
   DNA field background — Ricardo Gómez-Reyes portfolio
   Renders the real genomic sequence as a faint monospace texture that
   starts scattered (chaos) and organizes into a stacked grid as you scroll
   through the page — and reveals/brightens under the cursor (or, on touch
   devices, under a light band that follows scrolling).
   Discreet by default; the data is "discovered" through interaction.
   ========================================================================= */
(function () {
  'use strict';

  // --- The sequence (φX174 / M13-like) ----------------------------------
  var SEQ = (
    'GAGTTTTATCGCTTCCATGACGCAGAAGTTAACACTTTCGGATATTTCTGATGAGTCGAAAAATTATCTTGATAAAGCAGGAATTACTACTGCTTGTTTACGAATTAAATCGAAGTGGACTGCTGGCGGAAAATGAGAAAATTCGACCTATCCTTGCGCAGCTCGAGAAGCTCTTACTTTGCGACCTTTCGCCATCAACTAACGATTCTGTCAAAAACTGACGCGTTGGATGAGGAGAAGTGGCTTAATATGCTTGGCACGTTCGTCAAGGACTGGTTTAGATATGAGTCACATTTTGTTCATGGTAGAGATTCTCTTGTTGACATTTTAAAAGAGCGTGGATTACTATCTGAGTCCGATGCTGTTCAACCACTAATAGGTAAGAAATCATGAGTCAAGTTACTGAACAATCCGTACGTTTCCAGACCGCTTTGGCCTCTATTAAGCTCATTCAGGCTTCTGCCGTTTTGGATTTAACCGAAGATGATTTCGATTTTCTGACGAGTAACAAAGTTTGGATTGCTACTGACCGCTCTCGTGCTCGTCGCTGCGTTGAGGCTTGCGTTTATGGTACGCTGGACTTTGTGGGATACCCTCGCTTTCCTGCTCCTGTTGAGTTTATTGCTGCCGTCATTGCTTATTATGTTCATCCCGTCAACATTCAAACGGCCTGTCTCATCATGGAAGGCGCTGAATTTACGGAAAACATTATTAATGGCGTCGAGCGTCCGGTTAAAGCCGCTGAATTGTTCGCGTTTACCTTGCGTGTACGCGCAGGAAACACTGACGTTCTTACTGACGCAGAAGAAAACGTGCGTCAAAAATTACGTGCGGAAGGAGTGATGTAATGTCTAAAGGTAAAAAACGTTCTGGCGCTCGCCCTGGTCGTCCGCAGCCGTTGCGAGGTACTAAAGGCAAGCGTAAAGGCGCTCGTCTTTGGTATGTAGGTGGTCAACAATTTTAATTGCAGGGGCTTCGGCCCCTTACTTGAGGATAAATTATGTCTAATATTCAAACTGGCGCCGAGCGTATGCCGCATGACCTTTCCCATCTTGGCTTCCTTGCTGGTCAGATTGGTCGTCTTATTACCATTTCAACTACTCCGGTTATCGCTGGCGACTCCTTCGAGATGGACGCCGTTGGCGCTCTCCGTCTTTCTCCATTGCGTCGTGGCCTTGCTATTGACTCTACTGTAGACATTTTTACTTTTTATGTCCCTCATCGTCACGTTTATGGTGAACAGTGGATTAAGTTCATGAAGGATGGTGTTAATGCCACTCCTCTCCCGACTGTTAACACTACTGGTTATATTGACCATGCCGCTTTTCTTGGCACGATTAACCCTGATACCAATAAAATCCCTAAGCATTTGTTTCAGGGTTATTTGAATATCTATAACAACTATTTTAAAGCGCCGTGGATGCCTGACCGTACCGAGGCTAACCCTAATGAGCTTAATCAAGATGATGCTCGTTATGGTTTCCGTTGCTGCCATCTCAAAAACATTTGGACTGCTCCGCTTCCTCCTGAGACTGAGCTTTCTCGCCAAATGACGACTTCTACCACATCTATTGACATTATGGGTCTGCAAGCTGCTTATGCTAATTTGCATACTGACCAAGAACGTGATTACTTCATGCAGCGTTACCATGATGTTATTTCTTCATTTGGAGGTAAAAC'
  );

  // --- Nucleotide colors (from custom.scss palette) ---------------------
  var COLOR = {
    A: '14,124,123',   // teal   #0E7C7B
    T: '27,73,101',    // navy   #1B4965
    G: '201,91,57',    // terracotta #C95B39
    C: '47,143,179'    // blue   #2F8FB3
  };

  // --- Tunable parameters (driven by the Tweaks panel) ------------------
  var CONFIG = {
    intensity: 1,        // base-alpha multiplier (overall presence)
    cellSize: 24,        // grid cell in px (smaller = denser)
    orderSpan: 0.7,      // fraction of the page over which chaos -> order
    spotRadius: 150,     // cursor reflector radius (px)
    spotStrength: 0.5,   // cursor reflector intensity
    drift: true,         // shimmer while scattered
    palette: null        // optional [A,T,G,C] hex array; null = brand colors
  };

  function hexToRgb(h) {
    h = ('' + h).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
  }
  function palette() {
    var p = CONFIG.palette;
    if (p && p.length >= 4) {
      return { A: hexToRgb(p[0]), T: hexToRgb(p[1]), G: hexToRgb(p[2]), C: hexToRgb(p[3]) };
    }
    return COLOR;
  }

  // --- Helpers ----------------------------------------------------------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function lerp(a, b, t) { return a + (b - a) * t; }

  var canvas = document.getElementById('dnaCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W = 0, H = 0, dpr = 1;
  var cell = 24, fontPx = 12;
  var cells = [];          // letter objects
  var order = reduce ? 1 : 0;   // 0 = chaos, 1 = organized
  var pointer = { x: -9999, y: -9999, s: 0 };  // s = strength (fades on leave)
  var scrollGlow = 0;
  var R = 150;             // spotlight radius (px)

  // --- Build the grid of letters for the current viewport ---------------
  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;

    // Keep total count reasonable for smooth animation.
    cell = Math.max(12, CONFIG.cellSize | 0);
    var cols = Math.ceil(W / cell) + 1;
    var rows = Math.ceil(H / cell) + 1;
    while (cols * rows > 3200) { cell += 2; cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1; }
    fontPx = Math.round(cell * 0.5);

    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '500 ' + fontPx + "px 'JetBrains Mono', ui-monospace, monospace";

    var rnd = mulberry32(0x9E3779B1);
    var pal = palette();
    cells = [];
    var i = 0;
    var spreadX = cell * 3.2, spreadY = cell * 2.6;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var ch = SEQ[i % SEQ.length];
        cells.push({
          ch: ch,
          col: pal[ch] || pal.A,
          gx: c * cell + cell * 0.5,
          gy: r * cell + cell * 0.5,
          dx: (rnd() * 2 - 1) * spreadX,   // chaos offset
          dy: (rnd() * 2 - 1) * spreadY,
          rot: (rnd() * 2 - 1) * 0.7,      // chaos rotation
          ph: rnd() * Math.PI * 2,         // drift phase
          sp: 0.5 + rnd() * 0.8,           // drift speed
          am: 0.6 + rnd() * 0.5            // base-alpha multiplier
        });
        i++;
      }
    }
  }

  // --- Scroll → order progress ------------------------------------------
  function updateOrder() {
    if (reduce) { order = 1; return; }
    var doc = document.documentElement;
    var max = (doc.scrollHeight - window.innerHeight) || 1;
    var p = Math.min(1, Math.max(0, (window.scrollY || doc.scrollTop) / max));
    // Organize over the first `orderSpan` of the page, then hold steady.
    order = Math.min(1, p / Math.max(0.15, CONFIG.orderSpan));
  }

  // --- Render loop ------------------------------------------------------
  var last = performance.now();
  function render(now) {
    var dt = now - last; last = now;
    if (dt > 100) dt = 100;

    // decay transient glows
    scrollGlow *= Math.pow(0.90, dt / 16);
    if (scrollGlow < 0.01) scrollGlow = 0;
    if (pointer.s > 0 && pointer.leaving) {
      pointer.s = Math.max(0, pointer.s - dt / 260);
    }

    ctx.clearRect(0, 0, W, H);

    var o = easeInOutCubic(order);
    var chaos = 1 - o;
    var t = now * 0.001;
    var baseA = lerp(0.05, 0.085, o) * CONFIG.intensity;

    var bandY = H * 0.46, bandH = H * 0.26;
    var px = pointer.x, py = pointer.y, ps = pointer.s;
    var R = CONFIG.spotRadius;
    var R2 = R * R;

    for (var k = 0; k < cells.length; k++) {
      var L = cells[k];

      var x = L.gx + L.dx * chaos;
      var y = L.gy + L.dy * chaos;
      var rot = L.rot * chaos;

      if (chaos > 0.001 && !reduce && CONFIG.drift) {
        x += Math.sin(t * L.sp + L.ph) * chaos * 5;
        y += Math.cos(t * L.sp * 0.9 + L.ph) * chaos * 5;
      }

      // alpha = faint base + cursor spotlight + scroll band
      var a = baseA * L.am;

      if (ps > 0.001) {
        var ddx = x - px, ddy = y - py;
        var d2 = ddx * ddx + ddy * ddy;
        if (d2 < R2) {
          var s = 1 - Math.sqrt(d2) / R;
          a += s * s * CONFIG.spotStrength * ps;
        }
      }
      if (scrollGlow > 0.001) {
        var band = 1 - Math.abs(y - bandY) / bandH;
        if (band > 0) a += band * scrollGlow * 0.32;
      }

      if (a < 0.012) continue;        // skip near-invisible letters
      if (a > 0.85) a = 0.85;

      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgb(' + L.col + ')';

      if (rot > 0.002 || rot < -0.002) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillText(L.ch, 0, 0);
        ctx.restore();
      } else {
        ctx.fillText(L.ch, x, y);
      }
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    render(now);
    requestAnimationFrame(loop);
  }

  // --- Events -----------------------------------------------------------
  function onMove(e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.s = 1;
    pointer.leaving = false;
  }
  function onLeave() { pointer.leaving = true; }
  function onTouch(e) {
    if (e.touches && e.touches.length) {
      pointer.x = e.touches[0].clientX;
      pointer.y = e.touches[0].clientY;
      pointer.s = 1;
      pointer.leaving = false;
    }
  }
  var rebuildTimer = null;
  function onResize() {
    clearTimeout(rebuildTimer);
    rebuildTimer = setTimeout(function () { build(); updateOrder(); }, 150);
  }
  function onScroll() {
    updateOrder();
    scrollGlow = Math.min(1, scrollGlow + 0.5);
    pointer.leaving = true;   // let cursor glow ease off while scrolling
  }

  window.addEventListener('mousemove', onMove, { passive: true });
  window.addEventListener('mouseleave', onLeave, { passive: true });
  window.addEventListener('touchstart', onTouch, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  build();
  updateOrder();
  render(performance.now());            // draw one static frame immediately
  requestAnimationFrame(loop);          // then animate while the page is visible

  // --- Public API for the Tweaks panel ----------------------------------
  window.DNAField = {
    config: CONFIG,
    setParams: function (p) {
      if (!p) return;
      var needBuild = (('cellSize' in p) && p.cellSize !== CONFIG.cellSize) || ('palette' in p);
      for (var k in p) { if (Object.prototype.hasOwnProperty.call(p, k)) CONFIG[k] = p[k]; }
      if (needBuild) build();
      updateOrder();
      render(performance.now());
    }
  };
})();
