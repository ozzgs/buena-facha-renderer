/**
 * =============================================================================
 * BUENA FACHA — PLANTILLAS ANIMADAS EDITORIALES (v4.0)
 * =============================================================================
 * Edita los colores, tipografías y estilos en THEME_CSS justo abajo.
 * Para previsualizar tus cambios en vivo sin renderizar MP4, abre /preview en Edge.
 */

const THEME_CSS = `
  :root {
    --bg-dark: #0a0c10;
    --accent: #d8b268;
    --accent-bright: #f2d593;
    --accent-soft: rgba(216, 178, 104, 0.20);
    --text-main: #ffffff;
    --text-muted: rgba(241, 245, 249, 0.82);
    --glass-bg: rgba(12, 15, 22, 0.66);
    --glass-strong: rgba(14, 17, 25, 0.86);
    --glass-border: rgba(255, 255, 255, 0.16);
    --font-display: 'Playfair Display', Georgia, 'Times New Roman', serif;
    --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
`;

const FONTS_LINK = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />`;

const escapeHtml = (str) =>
  String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatTipoClean = (tipo) => {
  const map = {
    abrigo: 'Abrigo',
    saco: 'Saco / Blazer',
    chamarra: 'Chamarra',
    sobrecamisa: 'Sobrecamisa',
    chaleco: 'Chaleco',
    sueter: 'Suéter',
    sudadera: 'Sudadera',
    camisa: 'Camisa',
    playera: 'Playera',
    polo: 'Polo',
    pantalon: 'Pantalón',
    jeans: 'Jeans',
    bermuda: 'Bermuda',
    calzado: 'Calzado',
    botas: 'Botas',
    tenis: 'Tenis',
    cinturon: 'Cinturón',
    reloj: 'Reloj',
    bufanda: 'Bufanda',
    panuelo: 'Pañuelo',
    gorro: 'Gorro',
    gorra: 'Gorra',
    corbata: 'Corbata',
    lentes: 'Lentes',
    bolso: 'Bolso',
    mochila: 'Mochila',
    portafolio: 'Portafolio',
    pulsera: 'Pulsera'
  };
  const key = String(tipo || '').trim().toLowerCase();
  return map[key] || (key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Prenda');
};

/**
 * Curvas de animación compartidas dentro del navegador (reemplazan el movimiento lineal rígido)
 */
const EASING_RUNTIME_JS = `
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const normT = (t, start, end) => clamp((t - start) / Math.max(0.0001, end - start), 0, 1);
  const lerp = (a, b, p) => a + (b - a) * p;
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const easeOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x)));
  const easeInOutSine = (x) => -(Math.cos(Math.PI * clamp(x)) - 1) / 2;
  const easeInCubic = (x) => Math.pow(clamp(x), 3);
  const easeOutBack = (x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const p = clamp(x);
    return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
  };

  // Genera un mosaico ligero de grano de película 35mm (costo casi 0ms por cuadro)
  function initFilmGrain(el) {
    if (!el) return;
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(160, 160);
    let s = 1337;
    for (let i = 0; i < img.data.length; i += 4) {
      s = (s * 16807) % 2147483647;
      const v = (s & 255);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 28;
    }
    ctx.putImageData(img, 0, 0);
    el.style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')';
  }
`;

/**
 * 1. Pre-hornea el fondo ambiental difuminado 9:16 (1 sola captura antes del bucle de cuadros)
 */
function buildAmbientBgHtml({ imageSrc }) {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: #0a0c10; position: relative; }
  .blur-bg {
    position: absolute;
    inset: -80px;
    width: calc(100% + 160px);
    height: calc(100% + 160px);
    object-fit: cover;
    filter: blur(54px) brightness(0.36) saturate(1.12);
  }
  .tint {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 44%, rgba(10,12,16,0.12) 0%, rgba(10,12,16,0.72) 100%),
                linear-gradient(180deg, rgba(10,12,16,0.82) 0%, rgba(10,12,16,0.18) 26%, rgba(10,12,16,0.22) 72%, rgba(10,12,16,0.92) 100%);
  }
</style></head>
<body>
  ${imageSrc ? `<img class="blur-bg" src="${imageSrc}" />` : ''}
  <div class="tint"></div>
</body>
</html>`;
}

/**
 * 2. ESCENA ANIMADA REEL INDIVIDUAL PRO (8.0s, 1080x1920)
 *    - 0% deformación (object-fit: contain en lienzo 3:4 centrado)
 *    - Curvas ease-out y rebote spring reales
 *    - Tipografía editorial palabra por palabra + chips escalonados + notificación DM + pulso CTA
 *    - CERO precios, CERO calcetines, CERO etiquetas internas
 */
function buildReelProHtml({ outfit, visibleItems, hookTitulo, imageSrc, bgBlurSrc, previewMode = false }) {
  const idLabel = String(outfit.id_outfit || '').trim().toUpperCase();
  const kw = String(outfit.keyword_dm || 'LINK').trim().toUpperCase();
  const nombre = String(outfit.nombre || 'Estilo Editorial').trim();
  const ocasionRaw = String(outfit.ocasion || outfit.estilo || 'LOOKBOOK').split(':')[0].trim();
  const ocasionUpper = ocasionRaw.toUpperCase().slice(0, 26);
  const items = Array.isArray(visibleItems) ? visibleItems.slice(0, 6) : [];
  const visibleCount = items.length || 6;

  // Dividir titular en palabras individuales para tipografía cinética
  const words = String(hookTitulo || nombre).trim().split(/\s+/).filter(Boolean);
  const wordsHtml = words.map((w, idx) => {
    const isItalicAccent = words.length >= 4 && (idx === words.length - 1 || idx === words.length - 2);
    return `<span class="word${isItalicAccent ? ' accent-word' : ''}" data-w="${idx}">${escapeHtml(w)}</span>`;
  }).join(' ');

  const chipsHtml = items.map((item, idx) => {
    const label = formatTipoClean(item.tipo);
    const color = String(item.color_objetivo || '').trim();
    const colorTxt = color ? ` · ${color.charAt(0).toUpperCase() + color.slice(1)}` : '';
    return `<div class="piece-chip" data-c="${idx}"><span class="chip-dot"></span><strong>${escapeHtml(label)}</strong><span>${escapeHtml(colorTxt)}</span></div>`;
  }).join('');

  const dmText = `¡Listo! Aquí tienes el enlace directo de "${nombre}" en Mercado Libre 👇`;
  const bgSrc = bgBlurSrc || imageSrc || '';
  const needsRuntimeBlur = !bgBlurSrc && Boolean(imageSrc);

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
${FONTS_LINK}
<style>
  ${THEME_CSS}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: var(--bg-dark);
    color: var(--text-main);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
  .stage {
    position: relative;
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: var(--bg-dark);
  }
  .ambient-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    ${needsRuntimeBlur ? 'filter: blur(46px) brightness(0.36) saturate(1.12); transform: scale(1.12);' : ''}
  }
  /* Lienzo 3:4 exacto (1080x1440) -> 0% deformación con imágenes 3:4 o 4:5 */
  .hero-viewport {
    position: absolute;
    top: 200px;
    left: 0;
    width: 1080px;
    height: 1440px;
    overflow: hidden;
    -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 5.5%, #000 94.5%, transparent 100%);
    mask-image: linear-gradient(180deg, transparent 0%, #000 5.5%, #000 94.5%, transparent 100%);
  }
  .hero-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center center;
    transform-origin: center 48%;
    will-change: transform;
    display: block;
  }
  .scrim-top {
    position: absolute;
    top: 0; left: 0; right: 0; height: 340px;
    background: linear-gradient(180deg, rgba(8,10,14,0.84) 0%, rgba(8,10,14,0.40) 56%, rgba(8,10,14,0) 100%);
    pointer-events: none;
  }
  .scrim-bottom {
    position: absolute;
    bottom: 0; left: 0; right: 0; height: 820px;
    background: linear-gradient(0deg, rgba(8,10,14,0.96) 0%, rgba(8,10,14,0.80) 42%, rgba(8,10,14,0.26) 76%, rgba(8,10,14,0) 100%);
    pointer-events: none;
  }
  .grain {
    position: absolute;
    inset: 0;
    opacity: 0.48;
    mix-blend-mode: overlay;
    pointer-events: none;
  }
  .light-sweep {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 42%, rgba(242,213,147,0.26) 0%, rgba(255,255,255,0.06) 46%, rgba(255,255,255,0) 78%);
    opacity: 0;
    pointer-events: none;
  }

  /* Barra de progreso editorial en zona segura superior */
  .progress-track {
    position: absolute;
    top: 144px; left: 48px; right: 48px;
    height: 4px;
    background: rgba(255,255,255,0.16);
    border-radius: 999px;
    overflow: hidden;
  }
  .progress-fill {
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, var(--accent) 0%, var(--accent-bright) 100%);
    transform-origin: left center;
    transform: scaleX(0);
  }

  /* Cabecera minimalista */
  .top-bar {
    position: absolute;
    top: 168px; left: 48px; right: 48px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .brand-mark {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    font-size: 20px;
    font-weight: 800;
    letter-spacing: 4.5px;
    color: #ffffff;
    text-shadow: 0 2px 14px rgba(0,0,0,0.65);
  }
  .brand-line {
    width: 24px;
    height: 2px;
    background: var(--accent);
    display: inline-block;
  }
  .look-tag {
    font-size: 17px;
    font-weight: 700;
    letter-spacing: 2.5px;
    color: var(--accent-bright);
    background: rgba(10,12,16,0.52);
    border: 1px solid rgba(216,178,104,0.42);
    padding: 8px 18px;
    border-radius: 999px;
  }

  /* TIEMPO 1: Hook editorial sin cajas pesadas */
  .hook-layer {
    position: absolute;
    left: 52px;
    right: 165px;
    bottom: 375px;
  }
  .hook-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    font-size: 19px;
    font-weight: 800;
    letter-spacing: 3px;
    color: var(--accent-bright);
    text-transform: uppercase;
    margin-bottom: 18px;
    text-shadow: 0 4px 16px rgba(0,0,0,0.75);
  }
  .hook-eyebrow::before {
    content: '';
    width: 34px;
    height: 2px;
    background: var(--accent);
    display: inline-block;
  }
  .hook-headline {
    font-family: var(--font-display);
    font-size: 70px;
    line-height: 1.04;
    font-weight: 700;
    letter-spacing: -0.6px;
    color: #ffffff;
    text-shadow: 0 10px 34px rgba(0,0,0,0.75);
    margin-bottom: 20px;
  }
  .word {
    display: inline-block;
    margin-right: 12px;
    opacity: 0;
    will-change: transform, opacity;
  }
  .accent-word {
    font-style: italic;
    color: var(--accent-bright);
  }
  .hook-sub {
    font-size: 24px;
    font-weight: 600;
    color: var(--text-muted);
    letter-spacing: 0.3px;
    text-shadow: 0 4px 18px rgba(0,0,0,0.8);
    opacity: 0;
  }
  .hook-sub span { color: #ffffff; font-weight: 800; }

  /* TIEMPO 2: Desglose de prendas con vidrio sutil + chips escalonados */
  .pieces-layer {
    position: absolute;
    left: 48px;
    right: 165px;
    bottom: 365px;
    opacity: 0;
  }
  .pieces-card {
    background: var(--glass-bg);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid var(--glass-border);
    border-top: 1px solid rgba(255,255,255,0.28);
    border-radius: 26px;
    padding: 26px 28px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.52);
  }
  .pieces-eyebrow {
    font-size: 17px;
    font-weight: 800;
    letter-spacing: 3px;
    color: var(--accent-bright);
    text-transform: uppercase;
    margin-bottom: 8px;
  }
  .pieces-title {
    font-family: var(--font-display);
    font-size: 38px;
    font-weight: 700;
    line-height: 1.12;
    color: #ffffff;
    margin-bottom: 18px;
  }
  .pieces-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .piece-chip {
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.14);
    border-radius: 999px;
    padding: 10px 18px;
    font-size: 20px;
    color: rgba(241,245,249,0.86);
    display: inline-flex;
    align-items: center;
    gap: 9px;
    opacity: 0;
    will-change: transform, opacity;
  }
  .piece-chip strong { color: #ffffff; font-weight: 700; }
  .chip-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--accent);
    display: inline-block;
  }

  /* TIEMPO 3A: Notificación animada de DM con rebote spring */
  .dm-wrap {
    position: absolute;
    top: 238px;
    left: 44px;
    right: 44px;
    opacity: 0;
    will-change: transform, opacity;
  }
  .dm-banner {
    background: rgba(18, 21, 29, 0.90);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(255,255,255,0.20);
    border-radius: 28px;
    padding: 20px 24px;
    display: flex;
    align-items: center;
    gap: 20px;
    box-shadow: 0 26px 58px rgba(0,0,0,0.62);
  }
  .dm-avatar {
    width: 72px;
    height: 72px;
    border-radius: 20px;
    background: linear-gradient(135deg, var(--accent) 0%, var(--accent-bright) 100%);
    color: #0d1016;
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .dm-body { flex: 1; min-width: 0; }
  .dm-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 5px;
  }
  .dm-sender { font-size: 22px; font-weight: 800; color: #ffffff; }
  .dm-time { font-size: 18px; font-weight: 600; color: rgba(203,213,225,0.75); }
  .dm-msg { font-size: 22px; line-height: 1.24; font-weight: 500; color: #e2e8f0; }

  /* TIEMPO 3B: Tarjeta CTA Editorial elegante (cristal oscuro + acento dorado) */
  .cta-layer {
    position: absolute;
    left: 48px;
    right: 165px;
    bottom: 362px;
    opacity: 0;
    will-change: transform, opacity;
  }
  .cta-card {
    background: var(--glass-strong);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(216,178,104,0.45);
    border-radius: 28px;
    padding: 28px 30px;
    text-align: center;
    box-shadow: 0 26px 64px rgba(0,0,0,0.65);
  }
  .cta-eyebrow {
    font-size: 17px;
    font-weight: 800;
    letter-spacing: 2.8px;
    color: var(--accent-bright);
    margin-bottom: 10px;
  }
  .cta-title {
    font-family: var(--font-display);
    font-size: 40px;
    font-weight: 700;
    line-height: 1.1;
    color: #ffffff;
    margin-bottom: 20px;
  }
  .cta-pills {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 14px;
    margin-bottom: 16px;
  }
  .cta-pill-primary {
    background: linear-gradient(135deg, var(--accent) 0%, var(--accent-bright) 100%);
    color: #0b0d11;
    font-size: 34px;
    font-weight: 800;
    letter-spacing: 2.5px;
    padding: 13px 34px;
    border-radius: 14px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 10px 28px rgba(216,178,104,0.32);
    will-change: transform;
  }
  .cta-sheen {
    position: absolute;
    top: -20%;
    left: -60%;
    width: 45%;
    height: 140%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent);
    transform: skewX(-22deg);
  }
  .cta-or {
    font-size: 22px;
    font-weight: 600;
    color: rgba(226,232,240,0.75);
  }
  .cta-pill-sec {
    background: rgba(255,255,255,0.10);
    border: 1.5px solid rgba(255,255,255,0.28);
    color: #ffffff;
    font-size: 32px;
    font-weight: 800;
    letter-spacing: 2px;
    padding: 12px 28px;
    border-radius: 14px;
  }
  .cta-sub {
    font-size: 21px;
    font-weight: 600;
    color: var(--text-muted);
  }
</style>
</head>
<body>
  <div class="stage">
    ${bgSrc ? `<img class="ambient-bg" src="${bgSrc}" />` : ''}
    <div class="hero-viewport">
      ${imageSrc ? `<img id="heroImg" class="hero-img" src="${imageSrc}" />` : ''}
    </div>
    <div class="scrim-top"></div>
    <div class="scrim-bottom"></div>
    <div id="lightSweep" class="light-sweep"></div>
    <div id="grain" class="grain"></div>

    <div class="progress-track"><div id="progressFill" class="progress-fill"></div></div>
    <div class="top-bar">
      <div class="brand-mark"><span class="brand-line"></span>BUENA FACHA${idLabel ? ' · ' + escapeHtml(idLabel) : ''}</div>
      <div class="look-tag">LOOKBOOK MX</div>
    </div>

    <!-- TIEMPO 1: HOOK -->
    <div id="hookLayer" class="hook-layer">
      <div id="hookEyebrow" class="hook-eyebrow">${escapeHtml(ocasionUpper)} · ${visibleCount} PIEZAS</div>
      <div class="hook-headline">${wordsHtml}</div>
      <div id="hookSub" class="hook-sub">Todo disponible en <span>Mercado Libre MX</span></div>
    </div>

    <!-- TIEMPO 2: PIEZAS VISIBLES -->
    <div id="piecesLayer" class="pieces-layer">
      <div class="pieces-card">
        <div class="pieces-eyebrow">CLAVES DEL OUTFIT</div>
        <div class="pieces-title">${escapeHtml(nombre)}</div>
        <div class="pieces-grid">${chipsHtml}</div>
      </div>
    </div>

    <!-- TIEMPO 3A: NOTIFICACIÓN DM -->
    <div id="dmWrap" class="dm-wrap">
      <div class="dm-banner">
        <div class="dm-avatar">BF</div>
        <div class="dm-body">
          <div class="dm-head">
            <div class="dm-sender">Buena Facha · DM</div>
            <div class="dm-time">ahora</div>
          </div>
          <div class="dm-msg">${escapeHtml(dmText)}</div>
        </div>
      </div>
    </div>

    <!-- TIEMPO 3B: CTA -->
    <div id="ctaLayer" class="cta-layer">
      <div class="cta-card">
        <div class="cta-eyebrow">¿QUIERES VER LAS PRENDAS?</div>
        <div class="cta-title">Comenta aquí abajo</div>
        <div class="cta-pills">
          <div id="ctaPrimary" class="cta-pill-primary">LINK<div id="ctaSheen" class="cta-sheen"></div></div>
          <div class="cta-or">o</div>
          <div class="cta-pill-sec">${escapeHtml(kw)}</div>
        </div>
        <div class="cta-sub">Te mando el enlace directo por mensaje privado 📩</div>
      </div>
    </div>
  </div>

<script>
${EASING_RUNTIME_JS}
const DURATION = 8.0;
const heroImg = document.getElementById('heroImg');
const progressFill = document.getElementById('progressFill');
const lightSweep = document.getElementById('lightSweep');
const grainEl = document.getElementById('grain');
const hookLayer = document.getElementById('hookLayer');
const hookEyebrow = document.getElementById('hookEyebrow');
const hookSub = document.getElementById('hookSub');
const wordEls = Array.from(document.querySelectorAll('.word'));
const piecesLayer = document.getElementById('piecesLayer');
const chipEls = Array.from(document.querySelectorAll('.piece-chip'));
const dmWrap = document.getElementById('dmWrap');
const ctaLayer = document.getElementById('ctaLayer');
const ctaPrimary = document.getElementById('ctaPrimary');
const ctaSheen = document.getElementById('ctaSheen');

initFilmGrain(grainEl);

window.__duration = DURATION;
window.__seek = function(tRaw) {
  const t = clamp(Number(tRaw) || 0, 0, DURATION);

  // 1. Barra de progreso
  progressFill.style.transform = 'scaleX(' + (t / DURATION).toFixed(4) + ')';

  // 2. Grano orgánico animado (cambia de posición en cada frame)
  const f = Math.floor(t * 24);
  grainEl.style.backgroundPosition = ((f * 37) % 160) + 'px ' + ((f * 61) % 160) + 'px';

  // 3. Movimiento cinematográfico del outfit (0% deformación, zoom suave <= 1.085x)
  if (heroImg) {
    let sc = 1.0;
    let ty = 0;
    if (t < 2.30) {
      const p = easeOutCubic(normT(t, 0, 2.30));
      sc = lerp(1.085, 1.01, p);
      ty = lerp(-14, 4, p);
    } else if (t < 5.05) {
      const p = easeInOutSine(normT(t, 2.30, 5.05));
      sc = lerp(1.01, 1.065, p);
      ty = lerp(4, -8, p);
    } else {
      const p = easeOutCubic(normT(t, 5.05, 8.0));
      sc = lerp(1.065, 1.00, p);
      ty = lerp(-8, 0, p);
    }
    heroImg.style.transform = 'translate3d(0,' + ty.toFixed(2) + 'px,0) scale(' + sc.toFixed(4) + ')';
  }

  // 4. Destello cálido muy suave en los cambios de ritmo (2.28s y 5.02s)
  const sw1 = Math.sin(normT(t, 2.18, 2.48) * Math.PI);
  const sw2 = Math.sin(normT(t, 4.92, 5.22) * Math.PI);
  lightSweep.style.opacity = Math.max(sw1, sw2).toFixed(3);

  // 5. TIEMPO 1 — Hook cinético palabra por palabra (0.0s - 2.38s)
  const hOut = easeInCubic(normT(t, 2.02, 2.38));
  const hVis = 1 - hOut;
  hookLayer.style.opacity = hVis.toFixed(3);
  hookLayer.style.transform = 'translate3d(0,' + (-26 * hOut).toFixed(2) + 'px,0)';

  const eyP = easeOutExpo(normT(t, 0.0, 0.42));
  hookEyebrow.style.opacity = eyP.toFixed(3);
  hookEyebrow.style.transform = 'translate3d(0,' + lerp(24, 0, eyP).toFixed(2) + 'px,0)';

  for (let i = 0; i < wordEls.length; i++) {
    const start = 0.08 + i * 0.075;
    const wp = easeOutExpo(normT(t, start, start + 0.44));
    wordEls[i].style.opacity = wp.toFixed(3);
    wordEls[i].style.transform = 'translate3d(0,' + lerp(42, 0, wp).toFixed(2) + 'px,0)';
  }

  const subP = easeOutCubic(normT(t, 0.48, 0.95));
  hookSub.style.opacity = subP.toFixed(3);
  hookSub.style.transform = 'translate3d(0,' + lerp(18, 0, subP).toFixed(2) + 'px,0)';

  // 6. TIEMPO 2 — Tarjeta de prendas con chips escalonados (2.28s - 5.12s)
  const pIn = easeOutExpo(normT(t, 2.28, 2.75));
  const pOut = easeInCubic(normT(t, 4.78, 5.12));
  const pOp = pIn * (1 - pOut);
  piecesLayer.style.opacity = pOp.toFixed(3);
  piecesLayer.style.transform = 'translate3d(0,' + (lerp(48, 0, pIn) - 24 * pOut).toFixed(2) + 'px,0)';

  for (let i = 0; i < chipEls.length; i++) {
    const cStart = 2.50 + i * 0.13;
    const cp = easeOutBack(normT(t, cStart, cStart + 0.42));
    const cOp = easeOutCubic(normT(t, cStart, cStart + 0.25));
    chipEls[i].style.opacity = cOp.toFixed(3);
    chipEls[i].style.transform = 'translate3d(0,' + lerp(22, 0, cp).toFixed(2) + 'px,0) scale(' + lerp(0.90, 1.0, cp).toFixed(3) + ')';
  }

  // 7. TIEMPO 3A — Notificación DM con rebote spring real (5.05s - 8.0s)
  const dmP = easeOutBack(normT(t, 5.05, 5.65));
  const dmOp = easeOutCubic(normT(t, 5.05, 5.32));
  dmWrap.style.opacity = dmOp.toFixed(3);
  dmWrap.style.transform = 'translate3d(0,' + lerp(-180, 0, dmP).toFixed(2) + 'px,0) scale(' + lerp(0.94, 1.0, dmP).toFixed(3) + ')';

  // 8. TIEMPO 3B — CTA Editorial + pulso y brillo en "LINK" (5.08s - 8.0s)
  const ctaP = easeOutExpo(normT(t, 5.08, 5.68));
  ctaLayer.style.opacity = ctaP.toFixed(3);
  ctaLayer.style.transform = 'translate3d(0,' + lerp(64, 0, ctaP).toFixed(2) + 'px,0)';

  const pulse = t > 5.75 ? (1 + 0.042 * Math.sin((t - 5.75) * Math.PI * 2.2)) : 1.0;
  ctaPrimary.style.transform = 'scale(' + pulse.toFixed(4) + ')';

  const sheenCycle = ((t - 5.6) % 1.4) / 1.4;
  if (t > 5.6 && sheenCycle >= 0 && sheenCycle <= 0.65) {
    const sp = easeInOutSine(sheenCycle / 0.65);
    ctaSheen.style.left = lerp(-65, 135, sp).toFixed(1) + '%';
  } else {
    ctaSheen.style.left = '-65%';
  }
};

window.__seek(0);
${previewMode ? `
window.addEventListener('message', (ev) => {
  if (ev.data && typeof ev.data.seek === 'number') window.__seek(ev.data.seek);
});
` : ''}
</script>
</body>
</html>`;
}

/**
 * 3. ESCENA ANIMADA REEL TOP 3 VERSUS (10.5s, 1080x1920)
 *    - Look 1 (0–2.6s) -> Look 2 (2.6–5.2s) -> Look 3 (5.2–7.8s) -> Split 3 columnas animado + DM + Votación (7.8–10.5s)
 *    - 0% deformación, transiciones fluidas con ease-out y chips de votación con pulso
 */
function buildReelTop3Html({ outfits, hookTitulo, previewMode = false }) {
  const list = Array.isArray(outfits) ? outfits.slice(0, 3) : [];
  const kws = list.map((o, i) => String(o.keyword_dm || ('FACHA0' + (i + 1))).trim().toUpperCase());

  const scenesHtml = list.map((o, i) => {
    const kw = kws[i];
    const nombre = String(o.nombre || o.id_outfit || ('Look ' + (i + 1))).trim();
    const bgSrc = o._bgBlur || o._img || '';
    const needsBlur = !o._bgBlur && Boolean(o._img);
    return `
      <div class="look-scene" id="scene_${i}">
        ${bgSrc ? `<img class="ambient-bg${needsBlur ? ' rt-blur' : ''}" src="${bgSrc}" />` : ''}
        <div class="hero-viewport">
          ${o._img ? `<img class="hero-img" id="hero_${i}" src="${o._img}" />` : ''}
        </div>
        <div class="scrim-top"></div>
        <div class="scrim-bottom"></div>
        <div class="look-card" id="card_${i}">
          <div class="num-pill">0${i + 1}</div>
          <div class="look-info">
            <div class="look-kw">COMENTA ${escapeHtml(kw)}</div>
            <div class="look-name">${escapeHtml(nombre)}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const colsHtml = list.map((o, i) => `
    <div class="split-col" id="col_${i}">
      ${o._img ? `<img src="${o._img}" />` : ''}
      <div class="col-scrim"></div>
      <div class="col-badge">
        <div class="col-num">${i + 1}</div>
        <div class="col-kw">${escapeHtml(kws[i])}</div>
      </div>
    </div>
  `).join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
${FONTS_LINK}
<style>
  ${THEME_CSS}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: var(--bg-dark);
    color: var(--text-main);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
  .stage { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: var(--bg-dark); }
  .look-scene { position: absolute; inset: 0; opacity: 0; }
  .ambient-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .rt-blur { filter: blur(46px) brightness(0.36) saturate(1.12); transform: scale(1.12); }
  .hero-viewport {
    position: absolute; top: 200px; left: 0; width: 1080px; height: 1440px; overflow: hidden;
    -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 5.5%, #000 94.5%, transparent 100%);
    mask-image: linear-gradient(180deg, transparent 0%, #000 5.5%, #000 94.5%, transparent 100%);
  }
  .hero-img { width: 100%; height: 100%; object-fit: contain; object-position: center center; display: block; will-change: transform; }
  .scrim-top {
    position: absolute; top: 0; left: 0; right: 0; height: 340px;
    background: linear-gradient(180deg, rgba(8,10,14,0.84) 0%, rgba(8,10,14,0.38) 55%, rgba(8,10,14,0) 100%);
  }
  .scrim-bottom {
    position: absolute; bottom: 0; left: 0; right: 0; height: 780px;
    background: linear-gradient(0deg, rgba(8,10,14,0.96) 0%, rgba(8,10,14,0.78) 44%, rgba(8,10,14,0.22) 76%, rgba(8,10,14,0) 100%);
  }
  .grain { position: absolute; inset: 0; opacity: 0.45; mix-blend-mode: overlay; pointer-events: none; z-index: 8; }
  .light-sweep {
    position: absolute; inset: 0; z-index: 7;
    background: radial-gradient(circle at 50% 44%, rgba(242,213,147,0.30) 0%, rgba(255,255,255,0.06) 48%, rgba(255,255,255,0) 78%);
    opacity: 0; pointer-events: none;
  }

  .progress-track {
    position: absolute; top: 144px; left: 48px; right: 48px; height: 4px;
    background: rgba(255,255,255,0.16); border-radius: 999px; overflow: hidden; z-index: 10;
  }
  .progress-fill {
    width: 100%; height: 100%;
    background: linear-gradient(90deg, var(--accent) 0%, var(--accent-bright) 100%);
    transform-origin: left center; transform: scaleX(0);
  }
  .top-bar {
    position: absolute; top: 168px; left: 48px; right: 48px; z-index: 10;
    display: flex; justify-content: space-between; align-items: center;
  }
  .brand-mark {
    display: inline-flex; align-items: center; gap: 12px;
    font-size: 20px; font-weight: 800; letter-spacing: 4.5px; color: #ffffff;
    text-shadow: 0 2px 14px rgba(0,0,0,0.65);
  }
  .brand-line { width: 24px; height: 2px; background: var(--accent); display: inline-block; }
  .look-tag {
    font-size: 17px; font-weight: 700; letter-spacing: 2.2px; color: var(--accent-bright);
    background: rgba(10,12,16,0.58); border: 1px solid rgba(216,178,104,0.45);
    padding: 8px 18px; border-radius: 999px;
  }

  .intro-hook {
    position: absolute; top: 248px; left: 48px; right: 48px; z-index: 9;
    text-align: center; opacity: 0;
  }
  .intro-pill {
    display: inline-block;
    background: rgba(12,15,22,0.78);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(216,178,104,0.50);
    color: #ffffff;
    font-family: var(--font-display);
    font-size: 38px; font-weight: 700;
    padding: 14px 34px; border-radius: 999px;
    box-shadow: 0 18px 40px rgba(0,0,0,0.55);
  }

  .look-card {
    position: absolute; left: 48px; right: 165px; bottom: 368px;
    background: var(--glass-bg);
    backdrop-filter: blur(14px);
    border: 1px solid var(--glass-border);
    border-radius: 26px;
    padding: 22px 26px;
    display: flex; align-items: center; gap: 22px;
    box-shadow: 0 24px 56px rgba(0,0,0,0.56);
    opacity: 0;
  }
  .num-pill {
    width: 86px; height: 86px; border-radius: 20px;
    background: linear-gradient(135deg, var(--accent) 0%, var(--accent-bright) 100%);
    color: #0b0d11;
    font-family: var(--font-display);
    font-size: 46px; font-weight: 800;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .look-info { flex: 1; min-width: 0; }
  .look-kw {
    display: inline-block;
    font-size: 18px; font-weight: 800; letter-spacing: 2px;
    color: var(--accent-bright); margin-bottom: 6px;
  }
  .look-name {
    font-family: var(--font-display);
    font-size: 36px; font-weight: 700; line-height: 1.12; color: #ffffff;
  }

  /* FINALE SPLIT 3 COLUMNAS */
  .finale-scene { position: absolute; inset: 0; z-index: 5; opacity: 0; }
  .split-grid {
    position: absolute; inset: 0;
    display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px;
    background: #0a0c10;
  }
  .split-col { position: relative; overflow: hidden; background: #141820; will-change: transform, opacity; }
  .split-col img { width: 100%; height: 100%; object-fit: cover; object-position: center 22%; }
  .col-scrim {
    position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(8,10,14,0.80) 0%, rgba(8,10,14,0.10) 28%, rgba(8,10,14,0.16) 56%, rgba(8,10,14,0.95) 100%);
  }
  .col-badge {
    position: absolute; top: 470px; left: 50%; transform: translateX(-50%);
    display: flex; flex-direction: column; align-items: center; gap: 10px;
  }
  .col-num {
    width: 74px; height: 74px; border-radius: 50%;
    background: linear-gradient(135deg, var(--accent) 0%, var(--accent-bright) 100%);
    color: #0b0d11;
    font-family: var(--font-display); font-size: 42px; font-weight: 800;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 12px 28px rgba(0,0,0,0.65);
  }
  .col-kw {
    background: rgba(10,12,16,0.86); border: 1px solid rgba(255,255,255,0.22);
    color: #ffffff; font-size: 19px; font-weight: 800; letter-spacing: 1.5px;
    padding: 7px 14px; border-radius: 10px; white-space: nowrap;
  }

  .dm-wrap { position: absolute; top: 238px; left: 44px; right: 44px; z-index: 12; opacity: 0; }
  .dm-banner {
    background: rgba(18,21,29,0.90); backdrop-filter: blur(18px);
    border: 1px solid rgba(255,255,255,0.20); border-radius: 28px;
    padding: 20px 24px; display: flex; align-items: center; gap: 20px;
    box-shadow: 0 26px 58px rgba(0,0,0,0.65);
  }
  .dm-avatar {
    width: 72px; height: 72px; border-radius: 20px;
    background: linear-gradient(135deg, var(--accent) 0%, var(--accent-bright) 100%);
    color: #0b0d11; font-family: var(--font-display); font-size: 32px; font-weight: 800;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .dm-body { flex: 1; }
  .dm-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; }
  .dm-sender { font-size: 22px; font-weight: 800; color: #ffffff; }
  .dm-time { font-size: 18px; color: rgba(203,213,225,0.75); }
  .dm-msg { font-size: 22px; line-height: 1.24; color: #e2e8f0; }

  .vote-cta {
    position: absolute; left: 48px; right: 165px; bottom: 362px; z-index: 11;
    background: var(--glass-strong); backdrop-filter: blur(16px);
    border: 1px solid rgba(216,178,104,0.48); border-radius: 28px;
    padding: 26px 28px; text-align: center;
    box-shadow: 0 26px 64px rgba(0,0,0,0.68); opacity: 0;
  }
  .vote-title {
    font-family: var(--font-display); font-size: 42px; font-weight: 700;
    color: #ffffff; margin-bottom: 16px;
  }
  .vote-row { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-bottom: 14px; }
  .vote-chip {
    background: linear-gradient(135deg, var(--accent) 0%, var(--accent-bright) 100%);
    color: #0b0d11; font-size: 26px; font-weight: 800; letter-spacing: 1.5px;
    padding: 11px 22px; border-radius: 13px;
  }
  .vote-sub { font-size: 21px; font-weight: 600; color: var(--text-muted); }
</style>
</head>
<body>
  <div class="stage">
    ${scenesHtml}

    <div id="finaleScene" class="finale-scene">
      <div class="split-grid">${colsHtml}</div>
    </div>

    <div id="lightSweep" class="light-sweep"></div>
    <div id="grain" class="grain"></div>
    <div class="progress-track"><div id="progressFill" class="progress-fill"></div></div>
    <div class="top-bar">
      <div class="brand-mark"><span class="brand-line"></span>BUENA FACHA</div>
      <div class="look-tag">1 · 2 · 3 VERSUS</div>
    </div>

    <div id="introHook" class="intro-hook">
      <div class="intro-pill">${escapeHtml(hookTitulo || '¿Cuál usarías? 1, 2 o 3')}</div>
    </div>

    <div id="dmWrap" class="dm-wrap">
      <div class="dm-banner">
        <div class="dm-avatar">BF</div>
        <div class="dm-body">
          <div class="dm-head">
            <div class="dm-sender">Buena Facha · DM</div>
            <div class="dm-time">ahora</div>
          </div>
          <div class="dm-msg">¡Listo! Aquí tienes el enlace directo del look que elegiste en Mercado Libre 👇</div>
        </div>
      </div>
    </div>

    <div id="voteCta" class="vote-cta">
      <div class="vote-title">${escapeHtml(hookTitulo || '¿Cuál usarías? 1, 2 o 3')}</div>
      <div class="vote-row">
        ${kws.map((k, idx) => `<div class="vote-chip" id="vchip_${idx}">${escapeHtml(k)}</div>`).join('')}
      </div>
      <div class="vote-sub">Comenta tu favorito y recibe el enlace directo por DM 📩</div>
    </div>
  </div>

<script>
${EASING_RUNTIME_JS}
const DURATION = 10.5;
const progressFill = document.getElementById('progressFill');
const lightSweep = document.getElementById('lightSweep');
const grainEl = document.getElementById('grain');
const introHook = document.getElementById('introHook');
const finaleScene = document.getElementById('finaleScene');
const dmWrap = document.getElementById('dmWrap');
const voteCta = document.getElementById('voteCta');

const scenes = [0, 1, 2].map(i => ({
  el: document.getElementById('scene_' + i),
  hero: document.getElementById('hero_' + i),
  card: document.getElementById('card_' + i),
  col: document.getElementById('col_' + i),
  vchip: document.getElementById('vchip_' + i),
  start: i * 2.6,
  end: (i + 1) * 2.6
}));

initFilmGrain(grainEl);

window.__duration = DURATION;
window.__seek = function(tRaw) {
  const t = clamp(Number(tRaw) || 0, 0, DURATION);
  progressFill.style.transform = 'scaleX(' + (t / DURATION).toFixed(4) + ')';

  const f = Math.floor(t * 24);
  grainEl.style.backgroundPosition = ((f * 37) % 160) + 'px ' + ((f * 61) % 160) + 'px';

  // Destello suave en cortes (2.6s, 5.2s, 7.8s)
  const s1 = Math.sin(normT(t, 2.48, 2.74) * Math.PI);
  const s2 = Math.sin(normT(t, 5.08, 5.34) * Math.PI);
  const s3 = Math.sin(normT(t, 7.68, 7.96) * Math.PI);
  lightSweep.style.opacity = Math.max(s1, s2, s3).toFixed(3);

  // Hook inicial flotante (0.0 - 2.45s)
  const ihIn = easeOutExpo(normT(t, 0.05, 0.55));
  const ihOut = easeInCubic(normT(t, 2.15, 2.50));
  introHook.style.opacity = (ihIn * (1 - ihOut)).toFixed(3);
  introHook.style.transform = 'translate3d(0,' + (lerp(-24, 0, ihIn) - 18 * ihOut).toFixed(2) + 'px,0)';

  // 3 looks individuales con crossfade suave y zoom sin deformación
  scenes.forEach((s, idx) => {
    const fadeIn = idx === 0 ? 1 : easeOutCubic(normT(t, s.start - 0.12, s.start + 0.18));
    const fadeOut = easeInCubic(normT(t, s.end - 0.14, s.end + 0.14));
    const op = clamp(fadeIn * (1 - fadeOut), 0, 1);
    s.el.style.opacity = op.toFixed(3);

    if (s.hero && op > 0.001) {
      const p = normT(t, s.start, s.end);
      const sc = idx % 2 === 0
        ? lerp(1.07, 1.00, easeOutCubic(p))
        : lerp(1.00, 1.07, easeInOutSine(p));
      s.hero.style.transform = 'scale(' + sc.toFixed(4) + ')';
    }
    if (s.card) {
      const cIn = easeOutExpo(normT(t, s.start + 0.08, s.start + 0.55));
      const cOut = easeInCubic(normT(t, s.end - 0.22, s.end));
      s.card.style.opacity = (cIn * (1 - cOut)).toFixed(3);
      s.card.style.transform = 'translate3d(0,' + (lerp(42, 0, cIn) - 16 * cOut).toFixed(2) + 'px,0)';
    }
  });

  // Finale Split 3 columnas (7.72s - 10.5s)
  const finIn = easeOutCubic(normT(t, 7.72, 8.05));
  finaleScene.style.opacity = finIn.toFixed(3);
  scenes.forEach((s, idx) => {
    if (!s.col) return;
    const cp = easeOutExpo(normT(t, 7.75 + idx * 0.09, 8.28 + idx * 0.09));
    s.col.style.opacity = cp.toFixed(3);
    s.col.style.transform = 'translate3d(0,' + lerp(65, 0, cp).toFixed(2) + 'px,0)';
  });

  // Notificación DM en el cierre (8.10s - 10.5s)
  const dmP = easeOutBack(normT(t, 8.10, 8.68));
  const dmOp = easeOutCubic(normT(t, 8.10, 8.35));
  dmWrap.style.opacity = dmOp.toFixed(3);
  dmWrap.style.transform = 'translate3d(0,' + lerp(-180, 0, dmP).toFixed(2) + 'px,0) scale(' + lerp(0.94, 1.0, dmP).toFixed(3) + ')';

  // CTA Votación (7.95s - 10.5s)
  const vIn = easeOutExpo(normT(t, 7.95, 8.50));
  voteCta.style.opacity = vIn.toFixed(3);
  voteCta.style.transform = 'translate3d(0,' + lerp(58, 0, vIn).toFixed(2) + 'px,0)';

  scenes.forEach((s, idx) => {
    if (!s.vchip) return;
    const chP = easeOutBack(normT(t, 8.15 + idx * 0.12, 8.55 + idx * 0.12));
    const pulse = t > 8.75 ? (1 + 0.035 * Math.sin((t - 8.75 - idx * 0.25) * Math.PI * 2.1)) : 1.0;
    s.vchip.style.transform = 'scale(' + (lerp(0.86, 1.0, chP) * pulse).toFixed(4) + ')';
  });
};

window.__seek(0);
${previewMode ? `
window.addEventListener('message', (ev) => {
  if (ev.data && typeof ev.data.seek === 'number') window.__seek(ev.data.seek);
});
` : ''}
</script>
</body>
</html>`;
}

/**
 * 4. Portada estática 9:16 editorial para Instagram Reels (cover_url)
 */
function buildProCoverHtml({ outfit, hookTitulo, visibleCount, imageSrc, bgBlurSrc }) {
  const idLabel = String(outfit.id_outfit || '').trim().toUpperCase();
  const ocasion = String(outfit.ocasion || outfit.estilo || 'LOOKBOOK').split(':')[0].trim().toUpperCase().slice(0, 26);
  const bgSrc = bgBlurSrc || imageSrc || '';
  const needsBlur = !bgBlurSrc && Boolean(imageSrc);

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
${FONTS_LINK}
<style>
  ${THEME_CSS}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: var(--bg-dark); color: #fff; font-family: var(--font-sans); }
  .stage { position: relative; width: 1080px; height: 1920px; overflow: hidden; }
  .ambient-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; ${needsBlur ? 'filter: blur(46px) brightness(0.36); transform: scale(1.12);' : ''} }
  .hero { position: absolute; top: 200px; left: 0; width: 1080px; height: 1440px; object-fit: contain; object-position: center center; }
  .scrim-top { position: absolute; top: 0; left: 0; right: 0; height: 340px; background: linear-gradient(180deg, rgba(8,10,14,0.84) 0%, rgba(8,10,14,0) 100%); }
  .scrim-bottom { position: absolute; bottom: 0; left: 0; right: 0; height: 780px; background: linear-gradient(0deg, rgba(8,10,14,0.96) 0%, rgba(8,10,14,0.78) 44%, rgba(8,10,14,0) 100%); }
  .top-bar { position: absolute; top: 168px; left: 48px; right: 48px; display: flex; justify-content: space-between; align-items: center; }
  .brand-mark { display: inline-flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 800; letter-spacing: 4.5px; }
  .brand-line { width: 24px; height: 2px; background: var(--accent); display: inline-block; }
  .look-tag { font-size: 17px; font-weight: 700; letter-spacing: 2.5px; color: var(--accent-bright); background: rgba(10,12,16,0.52); border: 1px solid rgba(216,178,104,0.42); padding: 8px 18px; border-radius: 999px; }
  .safe-box { position: absolute; left: 54px; right: 54px; bottom: 385px; }
  .eyebrow { display: inline-flex; align-items: center; gap: 12px; font-size: 19px; font-weight: 800; letter-spacing: 3px; color: var(--accent-bright); margin-bottom: 18px; }
  .eyebrow::before { content: ''; width: 34px; height: 2px; background: var(--accent); display: inline-block; }
  .headline { font-family: var(--font-display); font-size: 68px; line-height: 1.05; font-weight: 700; text-shadow: 0 10px 32px rgba(0,0,0,0.75); }
</style>
</head>
<body>
  <div class="stage">
    ${bgSrc ? `<img class="ambient-bg" src="${bgSrc}" />` : ''}
    ${imageSrc ? `<img class="hero" src="${imageSrc}" />` : ''}
    <div class="scrim-top"></div>
    <div class="scrim-bottom"></div>
    <div class="top-bar">
      <div class="brand-mark"><span class="brand-line"></span>BUENA FACHA${idLabel ? ' · ' + escapeHtml(idLabel) : ''}</div>
      <div class="look-tag">${visibleCount} PIEZAS</div>
    </div>
    <div class="safe-box">
      <div class="eyebrow">${escapeHtml(ocasion)}</div>
      <div class="headline">${escapeHtml(hookTitulo)}</div>
    </div>
  </div>
</body>
</html>`;
}

module.exports = {
  buildAmbientBgHtml,
  buildReelProHtml,
  buildReelTop3Html,
  buildProCoverHtml
};
