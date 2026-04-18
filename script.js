/* =========================================================
   MATRIX RAIN STUDIO
   By Fotios Mpouris · matrix.fotiosmpouris.com
   Pure HTML/Canvas/JS — no dependencies
   ========================================================= */

(() => {
  'use strict';

  // ---------- Config (defaults) ----------
  const DEFAULTS = {
    color: '#00ff41',
    charset: 'katakana',
    customText: 'WAKE UP NEO',
    speed: 50,        // ms between frames (lower = faster)
    density: 20,      // column width in px (lower = denser)
    glow: 8,          // text-shadow blur
    trail: 5,         // how long trails last (1-20)
    brightHead: true, // bright leading character
    randomBold: false
  };

  let state = { ...DEFAULTS };

  // ---------- Character sets ----------
  const CHARSETS = {
    katakana: () => String.fromCharCode(0x30A0 + Math.floor(Math.random() * 96)),
    ascii:    () => "01<>{}[]()/\\|=+-*&%$#@!?".charAt(Math.floor(Math.random() * 24)),
    greek:    () => String.fromCharCode(0x0391 + Math.floor(Math.random() * 49)),
    binary:   () => Math.random() < 0.5 ? '0' : '1',
    hex:      () => "0123456789ABCDEF".charAt(Math.floor(Math.random() * 16)),
    custom:   () => {
      const t = state.customText && state.customText.length > 0 ? state.customText : DEFAULTS.customText;
      return t.charAt(Math.floor(Math.random() * t.length));
    }
  };

  // ---------- Canvas / Rendering ----------
  const canvas = document.getElementById('rain-canvas');
  const ctx = canvas.getContext('2d');
  let columns = [];
  let columnCount = 0;
  let lastFrame = 0;
  let rafId = null;

  function setup() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    columnCount = Math.floor(window.innerWidth / state.density);
    columns = new Array(columnCount).fill(0).map(() => ({
      y: Math.random() * -window.innerHeight,
      bold: Math.random() < 0.05,
      lastChar: ''
    }));

    // Black initial wash
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  }

  function hexToRgba(hex, a) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${a})`;
  }

  function brighten(hex) {
    // For the leading head character — push toward white
    const h = hex.replace('#', '');
    let r = parseInt(h.substring(0, 2), 16);
    let g = parseInt(h.substring(2, 4), 16);
    let b = parseInt(h.substring(4, 6), 16);
    r = Math.min(255, r + 120);
    g = Math.min(255, g + 120);
    b = Math.min(255, b + 120);
    return `rgb(${r},${g},${b})`;
  }

  function draw() {
    const W = window.innerWidth;
    const H = window.innerHeight;

    // Trail fade — higher trail value = longer streaks
    const fadeAlpha = Math.max(0.02, 0.18 - (state.trail * 0.008));
    ctx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha})`;
    ctx.fillRect(0, 0, W, H);

    const fontSize = Math.max(12, state.density - 4);
    ctx.textBaseline = 'top';

    const charFn = CHARSETS[state.charset] || CHARSETS.katakana;

    for (let i = 0; i < columnCount; i++) {
      const col = columns[i];
      const x = i * state.density;
      const ch = charFn();
      col.lastChar = ch;

      const isBold = state.randomBold && col.bold;
      ctx.font = `${isBold ? 'bold ' : ''}${fontSize}px "Courier New", monospace`;

      // Bright head
      if (state.brightHead) {
        ctx.shadowBlur = state.glow * 2;
        ctx.shadowColor = state.color;
        ctx.fillStyle = brighten(state.color);
        ctx.fillText(ch, x, col.y);
      } else {
        ctx.shadowBlur = state.glow;
        ctx.shadowColor = state.color;
        ctx.fillStyle = state.color;
        ctx.fillText(ch, x, col.y);
      }

      // Move drop down
      col.y += fontSize;

      // Reset when it falls off — random chance for staggered effect
      if (col.y > H && Math.random() > 0.975) {
        col.y = Math.random() * -200;
        col.bold = Math.random() < 0.05;
      }
    }
    ctx.shadowBlur = 0;
  }

  function loop(ts) {
    if (!lastFrame) lastFrame = ts;
    if (ts - lastFrame >= state.speed) {
      draw();
      lastFrame = ts;
    }
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (rafId) cancelAnimationFrame(rafId);
    setup();
    lastFrame = 0;
    rafId = requestAnimationFrame(loop);
  }

  // ---------- UI Wiring ----------
  const studio = document.getElementById('studio');
  const toggleBtn = document.getElementById('studio-toggle');
  const closeBtn = document.getElementById('studio-close');
  const hint = document.getElementById('hint');
  const customTextInput = document.getElementById('custom-text');
  const customColorInput = document.getElementById('custom-color');

  function openStudio() { studio.classList.add('open'); }
  function closeStudio() { studio.classList.remove('open'); }
  function toggleStudio() { studio.classList.toggle('open'); }

  toggleBtn.addEventListener('click', toggleStudio);
  closeBtn.addEventListener('click', closeStudio);

  // Charset selection
  document.querySelectorAll('.cs-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cs-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.charset = btn.dataset.charset;
      if (state.charset === 'custom') {
        customTextInput.focus();
      }
      pushURL();
    });
  });

  // Custom text input
  customTextInput.value = DEFAULTS.customText;
  customTextInput.addEventListener('input', (e) => {
    state.customText = e.target.value;
    if (state.customText.length > 0) {
      // Auto-switch to custom mode when user starts typing
      const customBtn = document.querySelector('[data-charset="custom"]');
      document.querySelectorAll('.cs-btn').forEach(b => b.classList.remove('active'));
      customBtn.classList.add('active');
      state.charset = 'custom';
    }
    pushURL();
  });

  // Color presets
  document.querySelectorAll('.color-swatch').forEach(sw => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      state.color = sw.dataset.color;
      customColorInput.value = state.color;
      document.documentElement.style.setProperty('--accent', state.color);
      pushURL();
    });
  });

  // Custom color picker
  customColorInput.addEventListener('input', (e) => {
    state.color = e.target.value;
    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
    document.documentElement.style.setProperty('--accent', state.color);
    pushURL();
  });

  // Sliders
  function bindSlider(id, key) {
    const el = document.getElementById(id);
    const valEl = document.getElementById(id + '-value');
    el.value = state[key];
    valEl.textContent = state[key];
    el.addEventListener('input', (e) => {
      state[key] = parseInt(e.target.value, 10);
      valEl.textContent = state[key];
      if (key === 'density') start(); // density change requires re-init
      pushURL();
    });
  }
  bindSlider('speed', 'speed');
  bindSlider('density', 'density');
  bindSlider('glow', 'glow');
  bindSlider('trail', 'trail');

  // Toggles
  document.getElementById('bright-head').addEventListener('change', (e) => {
    state.brightHead = e.target.checked;
    pushURL();
  });
  document.getElementById('random-bold').addEventListener('change', (e) => {
    state.randomBold = e.target.checked;
    pushURL();
  });

  // ---------- Actions ----------
  document.getElementById('action-fullscreen').addEventListener('click', toggleFullscreen);
  document.getElementById('action-download').addEventListener('click', downloadPNG);
  document.getElementById('action-share').addEventListener('click', copyShareURL);
  document.getElementById('action-reset').addEventListener('click', resetAll);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  }

  function downloadPNG() {
    const link = document.createElement('a');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    link.download = `matrix-rain-${stamp}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast('Downloaded ' + link.download);
  }

  function copyShareURL() {
    const url = buildShareURL();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => toast('Share URL copied!'));
    } else {
      prompt('Copy this URL:', url);
    }
  }

  function resetAll() {
    state = { ...DEFAULTS };
    syncUIFromState();
    document.documentElement.style.setProperty('--accent', state.color);
    history.replaceState(null, '', location.pathname);
    start();
    toast('Reset to defaults');
  }

  // ---------- URL state encode/decode ----------
  function buildShareURL() {
    const params = new URLSearchParams();
    if (state.color !== DEFAULTS.color) params.set('c', state.color.replace('#', ''));
    if (state.charset !== DEFAULTS.charset) params.set('s', state.charset);
    if (state.customText !== DEFAULTS.customText) params.set('t', state.customText);
    if (state.speed !== DEFAULTS.speed) params.set('v', state.speed);
    if (state.density !== DEFAULTS.density) params.set('d', state.density);
    if (state.glow !== DEFAULTS.glow) params.set('g', state.glow);
    if (state.trail !== DEFAULTS.trail) params.set('r', state.trail);
    if (state.brightHead !== DEFAULTS.brightHead) params.set('h', state.brightHead ? '1' : '0');
    if (state.randomBold !== DEFAULTS.randomBold) params.set('b', state.randomBold ? '1' : '0');
    const qs = params.toString();
    return location.origin + location.pathname + (qs ? '?' + qs : '');
  }

  function pushURL() {
    history.replaceState(null, '', buildShareURL());
  }

  function loadFromURL() {
    const params = new URLSearchParams(location.search);
    if (params.has('c')) state.color = '#' + params.get('c');
    if (params.has('s')) state.charset = params.get('s');
    if (params.has('t')) state.customText = params.get('t');
    if (params.has('v')) state.speed = parseInt(params.get('v'), 10) || DEFAULTS.speed;
    if (params.has('d')) state.density = parseInt(params.get('d'), 10) || DEFAULTS.density;
    if (params.has('g')) state.glow = parseInt(params.get('g'), 10) || DEFAULTS.glow;
    if (params.has('r')) state.trail = parseInt(params.get('r'), 10) || DEFAULTS.trail;
    if (params.has('h')) state.brightHead = params.get('h') === '1';
    if (params.has('b')) state.randomBold = params.get('b') === '1';
  }

  function syncUIFromState() {
    // Charset
    document.querySelectorAll('.cs-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.charset === state.charset);
    });
    customTextInput.value = state.customText;

    // Color
    document.querySelectorAll('.color-swatch').forEach(s => {
      s.classList.toggle('active', s.dataset.color.toLowerCase() === state.color.toLowerCase());
    });
    customColorInput.value = state.color;

    // Sliders
    ['speed', 'density', 'glow', 'trail'].forEach(k => {
      const el = document.getElementById(k);
      const val = document.getElementById(k + '-value');
      if (el) el.value = state[k];
      if (val) val.textContent = state[k];
    });

    // Checkboxes
    document.getElementById('bright-head').checked = state.brightHead;
    document.getElementById('random-bold').checked = state.randomBold;
  }

  // ---------- Toast ----------
  let toastTimer = null;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- Keyboard shortcuts ----------
  document.addEventListener('keydown', (e) => {
    // Ignore when typing in inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === 's') { toggleStudio(); e.preventDefault(); }
    else if (k === 'f') { toggleFullscreen(); e.preventDefault(); }
    else if (k === 'd') { downloadPNG(); e.preventDefault(); }
    else if (k === 'r') { resetAll(); e.preventDefault(); }
    else if (k === 'escape') { closeStudio(); }
    else if (k === '?' || k === '/') {
      hint.classList.remove('fade');
      setTimeout(() => hint.classList.add('fade'), 4000);
    }
  });

  // ---------- Resize ----------
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => start(), 150);
  });

  // ---------- Click ripple (just for fun on canvas) ----------
  canvas.addEventListener('click', (e) => {
    // Brief flash burst at click point
    const W = window.innerWidth;
    const H = window.innerHeight;
    const x = e.clientX;
    const y = e.clientY;
    ctx.save();
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, 80);
    gradient.addColorStop(0, hexToRgba(state.color, 0.4));
    gradient.addColorStop(1, hexToRgba(state.color, 0));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  });

  // ---------- Hint auto-fade ----------
  setTimeout(() => hint.classList.add('fade'), 6000);

  // ---------- Boot ----------
  loadFromURL();
  syncUIFromState();
  document.documentElement.style.setProperty('--accent', state.color);
  start();

  // Mobile hint text adjustment
  if (window.matchMedia('(hover: none)').matches) {
    hint.querySelector('p').innerHTML = 'Tap <kbd>⚙</kbd> Studio to customize';
  }

})();
