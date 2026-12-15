/**
 * =============================================================================
 * BUENA FACHA — PLANTILLAS ANIMADAS URBAN LUXURY (v4.3 — Logo oficial PNG en DM + Sin precios ni tienda)
 * =============================================================================
 * Identidad alineada a BuenaFacha_Logo.jpg:
 *   - Tipografía urbana profesional: Barlow Condensed (titulares) + Montserrat (UI y wordmark)
 *   - Paleta dominante: Negro Obsidiana + Dorado Metálico exacto del logo + Blanco mínimo
 * Para previsualizar en vivo sin renderizar MP4, abre /preview en tu navegador.
 */

const DEFAULT_LOGO_URL = 'https://byieyxrcfqgvxhgqpzic.supabase.co/storage/v1/object/public/buena-facha/assets/BuenaFacha_Logo.jpg';


const THEME_CSS = `
  :root {
    --bg-black: #050507;
    --surface-black: rgba(7, 7, 10, 0.88);
    --surface-black-strong: rgba(5, 5, 8, 0.94);
    --gold-shadow: #92652C;
    --gold-mid: #D09D4C;
    --gold-bright: #F9D581;
    --gold-highlight: #FFEEB1;
    --gold-gradient: linear-gradient(135deg, #92652C 0%, #D09D4C 32%, #F9D581 68%, #FFEEB1 100%);
    --gold-gradient-h: linear-gradient(90deg, #92652C 0%, #D09D4C 35%, #F9D581 75%, #FFEEB1 100%);
    --gold-border: rgba(208, 157, 76, 0.45);
    --gold-border-strong: rgba(249, 213, 129, 0.68);
    --text-white-min: #ECE7DC;
    --text-champagne: #DFC798;
    --text-muted-gold: #A99268;
    --font-display: 'Barlow Condensed', 'Oswald', -apple-system, BlinkMacSystemFont, sans-serif;
    --font-sans: 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
`;

const FONTS_LINK = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet" />`;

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
 * Curvas de animación compartidas dentro del navegador (movimiento orgánico tipo motion graphics)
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
      img.data[i + 3] = 24;
    }
    ctx.putImageData(img, 0, 0);
    el.style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')';
  }
`;

/**
 * 1. Fondo ambiental negro profundo con sutil reflejo del look difuminado (1 sola captura)
 */
function buildAmbientBgHtml({ imageSrc }) {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: #050507; position: relative; }
  .blur-bg {
    position: absolute;
    inset: -80px;
    width: calc(100% + 160px);
    height: calc(100% + 160px);
    object-fit: cover;
    filter: blur(56px) brightness(0.26) contrast(1.08) saturate(0.85);
  }
  .tint {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 44%, rgba(5,5,7,0.16) 0%, rgba(5,5,7,0.82) 100%),
                linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(5,5,7,0.22) 25%, rgba(5,5,7,0.26) 72%, rgba(0,0,0,0.97) 100%);
  }
</style></head>
<body>
  ${imageSrc ? `<img class="blur-bg" src="${imageSrc}" />` : ''}
  <div class="tint"></div>
</body>
</html>`;
}

/**
 * 2. ESCENA ANIMADA REEL INDIVIDUAL PRO (8.0s, 1080x1920) — Urban Luxury Negro & Dorado
 */
function buildReelProHtml({ outfit, visibleItems, hookTitulo, imageSrc, bgBlurSrc, logoSrc = DEFAULT_LOGO_URL, previewMode = false }) {
  const idLabel = String(outfit.id_outfit || '').trim().toUpperCase();
  const kw = String(outfit.keyword_dm || 'LINK').trim().toUpperCase();
  const nombre = String(outfit.nombre || 'Estilo Editorial').trim();
  const ocasionRaw = String(outfit.ocasion || outfit.estilo || 'LOOKBOOK').split(':')[0].trim();
  const ocasionUpper = ocasionRaw.toUpperCase().slice(0, 26);
  const items = Array.isArray(visibleItems) ? visibleItems.slice(0, 6) : [];
  const visibleCount = items.length || 6;

  // Dividir titular en palabras individuales: palabras clave en dorado metálico, resto en blanco suave mínimo
  const words = String(hookTitulo || nombre).trim().split(/\s+/).filter(Boolean);
  const wordsHtml = words.map((w, idx) => {
    const isGoldAccent = words.length >= 4 && (idx === words.length - 1 || idx === words.length - 2);
    return `<span class="word${isGoldAccent ? ' gold-word' : ''}" data-w="${idx}">${escapeHtml(w)}</span>`;
  }).join(' ');

  const chipsHtml = items.map((item, idx) => {
    const label = formatTipoClean(item.tipo);
    const color = String(item.color_objetivo || '').trim();
    const colorTxt = color ? ` · ${color.charAt(0).toUpperCase() + color.slice(1)}` : '';
    return `<div class="piece-chip" data-c="${idx}"><span class="chip-dot"></span><strong>${escapeHtml(label)}</strong><span>${escapeHtml(colorTxt)}</span></div>`;
  }).join('');

  const dmText = `¡Listo! Aquí tienes los enlaces directos de "${nombre}" 👇`;
  const dmAvatarHtml = logoSrc
    ? `<img class="dm-logo-img" src="${logoSrc}" alt="Buena Facha" />`
    : '<span>BF</span>';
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
    background: var(--bg-black);
    color: var(--text-white-min);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
  .stage {
    position: relative;
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: var(--bg-black);
  }
  .ambient-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    ${needsRuntimeBlur ? 'filter: blur(48px) brightness(0.26) saturate(0.85); transform: scale(1.12);' : ''}
  }
  /* Lienzo 3:4 exacto (1080x1440) -> 0% deformación */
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
    background: linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(5,5,7,0.50) 56%, rgba(5,5,7,0) 100%);
    pointer-events: none;
  }
  .scrim-bottom {
    position: absolute;
    bottom: 0; left: 0; right: 0; height: 840px;
    background: linear-gradient(0deg, rgba(0,0,0,0.98) 0%, rgba(5,5,7,0.86) 44%, rgba(5,5,7,0.30) 76%, rgba(5,5,7,0) 100%);
    pointer-events: none;
  }
  .grain {
    position: absolute;
    inset: 0;
    opacity: 0.42;
    mix-blend-mode: overlay;
    pointer-events: none;
  }
  .light-sweep {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 44%, rgba(249,213,129,0.22) 0%, rgba(208,157,76,0.06) 46%, rgba(0,0,0,0) 78%);
    opacity: 0;
    pointer-events: none;
  }

  /* Barra de progreso dorada metálica */
  .progress-track {
    position: absolute;
    top: 144px; left: 48px; right: 48px;
    height: 3px;
    background: rgba(208, 157, 76, 0.22);
    border-radius: 999px;
    overflow: hidden;
  }
  .progress-fill {
    width: 100%;
    height: 100%;
    background: var(--gold-gradient-h);
    transform-origin: left center;
    transform: scaleX(0);
  }

  /* Cabecera fiel al wordmark del logo (BUENA FACHA en dorado con tracking abierto) */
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
    font-size: 19px;
    font-weight: 600;
    letter-spacing: 6px;
    color: var(--gold-bright);
    text-shadow: 0 2px 14px rgba(0,0,0,0.85);
  }
  .brand-bar {
    width: 24px;
    height: 2px;
    background: var(--gold-gradient-h);
    display: inline-block;
  }
  .look-tag {
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 3px;
    color: var(--gold-bright);
    background: rgba(5, 5, 7, 0.80);
    border: 1px solid var(--gold-border);
    padding: 8px 18px;
    border-radius: 6px;
  }

  /* TIEMPO 1: Hook urbano editorial (Barlow Condensed Uppercase + Dorado Metálico) */
  .hook-layer {
    position: absolute;
    left: 50px;
    right: 165px;
    bottom: 372px;
  }
  .hook-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: 3.5px;
    color: var(--gold-bright);
    text-transform: uppercase;
    margin-bottom: 16px;
    text-shadow: 0 4px 16px rgba(0,0,0,0.85);
  }
  .hook-eyebrow::before {
    content: '';
    width: 30px;
    height: 2px;
    background: var(--gold-gradient-h);
    display: inline-block;
  }
  .hook-headline {
    font-family: var(--font-display);
    font-size: 86px;
    line-height: 0.96;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-white-min);
    text-shadow: 0 10px 32px rgba(0,0,0,0.88);
    margin-bottom: 18px;
  }
  .word {
    display: inline-block;
    margin-right: 14px;
    opacity: 0;
    will-change: transform, opacity;
  }
  .gold-word {
    background: var(--gold-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 8px 22px rgba(0,0,0,0.85));
  }
  .hook-sub {
    font-size: 21px;
    font-weight: 500;
    color: var(--text-champagne);
    letter-spacing: 1px;
    text-shadow: 0 4px 18px rgba(0,0,0,0.9);
    opacity: 0;
  }
  .hook-sub span {
    color: var(--gold-bright);
    font-weight: 700;
  }

  /* TIEMPO 2: Tarjeta negro obsidiana + acentos dorados + chips escalonados */
  .pieces-layer {
    position: absolute;
    left: 48px;
    right: 165px;
    bottom: 365px;
    opacity: 0;
  }
  .pieces-card {
    background: var(--surface-black);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid var(--gold-border);
    border-top: 2px solid var(--gold-mid);
    border-radius: 18px;
    padding: 26px 28px;
    box-shadow: 0 26px 64px rgba(0,0,0,0.78);
  }
  .pieces-eyebrow {
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 3.5px;
    color: var(--gold-bright);
    text-transform: uppercase;
    margin-bottom: 8px;
  }
  .pieces-title {
    font-family: var(--font-display);
    font-size: 50px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    line-height: 1.02;
    color: var(--text-champagne);
    margin-bottom: 18px;
  }
  .pieces-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .piece-chip {
    background: rgba(208, 157, 76, 0.08);
    border: 1px solid rgba(208, 157, 76, 0.34);
    border-radius: 8px;
    padding: 10px 16px;
    font-size: 19px;
    color: var(--text-champagne);
    display: inline-flex;
    align-items: center;
    gap: 9px;
    opacity: 0;
    will-change: transform, opacity;
  }
  .piece-chip strong { color: var(--gold-bright); font-weight: 700; }
  .chip-dot {
    width: 6px;
    height: 6px;
    border-radius: 2px;
    transform: rotate(45deg);
    background: var(--gold-bright);
    display: inline-block;
  }

  /* TIEMPO 3A: Notificación DM negro obsidiana con emblema BF dorado */
  .dm-wrap {
    position: absolute;
    top: 238px;
    left: 44px;
    right: 44px;
    opacity: 0;
    will-change: transform, opacity;
  }
  .dm-banner {
    background: var(--surface-black-strong);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid var(--gold-border-strong);
    border-radius: 20px;
    padding: 20px 24px;
    display: flex;
    align-items: center;
    gap: 20px;
    box-shadow: 0 28px 64px rgba(0,0,0,0.82);
  }
  .dm-avatar {
    width: 76px;
    height: 76px;
    border-radius: 16px;
    background: #030305;
    border: 1.5px solid var(--gold-mid);
    padding: 7px;
    overflow: hidden;
    font-family: var(--font-display);
    font-size: 38px;
    font-weight: 800;
    letter-spacing: 1px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: inset 0 0 16px rgba(208, 157, 76, 0.16);
  }
  .dm-logo-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }
  .dm-avatar span {
    background: var(--gold-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    -webkit-text-fill-color: transparent;
  }
  .dm-body { flex: 1; min-width: 0; }
  .dm-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 5px;
  }
  .dm-sender { font-size: 19px; font-weight: 700; letter-spacing: 1.5px; color: var(--gold-bright); text-transform: uppercase; }
  .dm-time { font-size: 16px; font-weight: 600; color: var(--text-muted-gold); }
  .dm-msg { font-size: 20px; line-height: 1.28; font-weight: 500; color: var(--text-white-min); }

  /* TIEMPO 3B: Tarjeta CTA Negro + Dorado Metálico (sin blanco excesivo) */
  .cta-layer {
    position: absolute;
    left: 48px;
    right: 165px;
    bottom: 362px;
    opacity: 0;
    will-change: transform, opacity;
  }
  .cta-card {
    background: var(--surface-black-strong);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1.5px solid var(--gold-border-strong);
    border-radius: 20px;
    padding: 28px 30px;
    text-align: center;
    box-shadow: 0 28px 70px rgba(0,0,0,0.85);
  }
  .cta-eyebrow {
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 3.5px;
    color: var(--gold-bright);
    margin-bottom: 8px;
  }
  .cta-title {
    font-family: var(--font-display);
    font-size: 54px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1px;
    line-height: 1.02;
    color: var(--text-white-min);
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
    background: var(--gold-gradient);
    color: #050507;
    font-family: var(--font-display);
    font-size: 46px;
    font-weight: 800;
    letter-spacing: 3px;
    padding: 10px 38px;
    border-radius: 10px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 12px 30px rgba(208, 157, 76, 0.34);
    will-change: transform;
  }
  .cta-sheen {
    position: absolute;
    top: -20%;
    left: -60%;
    width: 45%;
    height: 140%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.72), transparent);
    transform: skewX(-22deg);
  }
  .cta-or {
    font-size: 19px;
    font-weight: 700;
    letter-spacing: 1px;
    color: var(--text-muted-gold);
    text-transform: uppercase;
  }
  .cta-pill-sec {
    background: #07070A;
    border: 1.5px solid var(--gold-mid);
    color: var(--gold-bright);
    font-family: var(--font-display);
    font-size: 44px;
    font-weight: 700;
    letter-spacing: 2.5px;
    padding: 9px 28px;
    border-radius: 10px;
  }
  .cta-sub {
    font-size: 19px;
    font-weight: 500;
    color: var(--text-champagne);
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
      <div class="brand-mark"><span class="brand-bar"></span>BUENA FACHA${idLabel ? ' · ' + escapeHtml(idLabel) : ''}</div>
      <div class="look-tag">LOOKBOOK MX</div>
    </div>

    <!-- TIEMPO 1: HOOK -->
    <div id="hookLayer" class="hook-layer">
      <div id="hookEyebrow" class="hook-eyebrow">${escapeHtml(ocasionUpper)} · ${visibleCount} PIEZAS</div>
      <div class="hook-headline">${wordsHtml}</div>
      <div id="hookSub" class="hook-sub">Curaduría editorial · <span>Enlace directo por DM</span></div>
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
        <div class="dm-avatar">${dmAvatarHtml}</div>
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
        <div class="cta-sub">Te mando el enlace directo por mensaje privado</div>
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

  progressFill.style.transform = 'scaleX(' + (t / DURATION).toFixed(4) + ')';

  const f = Math.floor(t * 24);
  grainEl.style.backgroundPosition = ((f * 37) % 160) + 'px ' + ((f * 61) % 160) + 'px';

  // Movimiento fluido del outfit (0% deformación, zoom <= 1.085x)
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

  // Destello dorado muy suave en los cambios de ritmo
  const sw1 = Math.sin(normT(t, 2.18, 2.48) * Math.PI);
  const sw2 = Math.sin(normT(t, 4.92, 5.22) * Math.PI);
  lightSweep.style.opacity = Math.max(sw1, sw2).toFixed(3);

  // TIEMPO 1 — Hook palabra por palabra (0.0s - 2.38s)
  const hOut = easeInCubic(normT(t, 2.02, 2.38));
  hookLayer.style.opacity = (1 - hOut).toFixed(3);
  hookLayer.style.transform = 'translate3d(0,' + (-26 * hOut).toFixed(2) + 'px,0)';

  const eyP = easeOutExpo(normT(t, 0.0, 0.42));
  hookEyebrow.style.opacity = eyP.toFixed(3);
  hookEyebrow.style.transform = 'translate3d(0,' + lerp(24, 0, eyP).toFixed(2) + 'px,0)';

  for (let i = 0; i < wordEls.length; i++) {
    const start = 0.08 + i * 0.075;
    const wp = easeOutExpo(normT(t, start, start + 0.44));
    wordEls[i].style.opacity = wp.toFixed(3);
    wordEls[i].style.transform = 'translate3d(0,' + lerp(44, 0, wp).toFixed(2) + 'px,0)';
  }

  const subP = easeOutCubic(normT(t, 0.48, 0.95));
  hookSub.style.opacity = subP.toFixed(3);
  hookSub.style.transform = 'translate3d(0,' + lerp(18, 0, subP).toFixed(2) + 'px,0)';

  // TIEMPO 2 — Tarjeta de prendas con chips escalonados (2.28s - 5.12s)
  const pIn = easeOutExpo(normT(t, 2.28, 2.75));
  const pOut = easeInCubic(normT(t, 4.78, 5.12));
  piecesLayer.style.opacity = (pIn * (1 - pOut)).toFixed(3);
  piecesLayer.style.transform = 'translate3d(0,' + (lerp(48, 0, pIn) - 24 * pOut).toFixed(2) + 'px,0)';

  for (let i = 0; i < chipEls.length; i++) {
    const cStart = 2.50 + i * 0.13;
    const cp = easeOutBack(normT(t, cStart, cStart + 0.42));
    const cOp = easeOutCubic(normT(t, cStart, cStart + 0.25));
    chipEls[i].style.opacity = cOp.toFixed(3);
    chipEls[i].style.transform = 'translate3d(0,' + lerp(22, 0, cp).toFixed(2) + 'px,0) scale(' + lerp(0.90, 1.0, cp).toFixed(3) + ')';
  }

  // TIEMPO 3A — Notificación DM con rebote spring (5.05s - 8.0s)
  const dmP = easeOutBack(normT(t, 5.05, 5.65));
  const dmOp = easeOutCubic(normT(t, 5.05, 5.32));
  dmWrap.style.opacity = dmOp.toFixed(3);
  dmWrap.style.transform = 'translate3d(0,' + lerp(-180, 0, dmP).toFixed(2) + 'px,0) scale(' + lerp(0.94, 1.0, dmP).toFixed(3) + ')';

  // TIEMPO 3B — CTA + pulso y brillo metálico en "LINK" (5.08s - 8.0s)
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
 * 3. ESCENA ANIMADA REEL TOP 3 VERSUS (10.5s, 1080x1920) — Urban Luxury Negro & Dorado
 */
function buildReelTop3Html({ outfits, hookTitulo, logoSrc = DEFAULT_LOGO_URL, previewMode = false }) {
  const list = Array.isArray(outfits) ? outfits.slice(0, 3) : [];
  const dmAvatarHtml = logoSrc
    ? `<img class="dm-logo-img" src="${logoSrc}" alt="Buena Facha" />`
    : '<span>BF</span>';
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
    background: var(--bg-black);
    color: var(--text-white-min);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
  .stage { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: var(--bg-black); }
  .look-scene { position: absolute; inset: 0; opacity: 0; }
  .ambient-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .rt-blur { filter: blur(48px) brightness(0.26) saturate(0.85); transform: scale(1.12); }
  .hero-viewport {
    position: absolute; top: 200px; left: 0; width: 1080px; height: 1440px; overflow: hidden;
    -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 5.5%, #000 94.5%, transparent 100%);
    mask-image: linear-gradient(180deg, transparent 0%, #000 5.5%, #000 94.5%, transparent 100%);
  }
  .hero-img { width: 100%; height: 100%; object-fit: contain; object-position: center center; display: block; will-change: transform; }
  .scrim-top {
    position: absolute; top: 0; left: 0; right: 0; height: 340px;
    background: linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(5,5,7,0.48) 55%, rgba(5,5,7,0) 100%);
  }
  .scrim-bottom {
    position: absolute; bottom: 0; left: 0; right: 0; height: 800px;
    background: linear-gradient(0deg, rgba(0,0,0,0.98) 0%, rgba(5,5,7,0.84) 44%, rgba(5,5,7,0.24) 76%, rgba(5,5,7,0) 100%);
  }
  .grain { position: absolute; inset: 0; opacity: 0.40; mix-blend-mode: overlay; pointer-events: none; z-index: 8; }
  .light-sweep {
    position: absolute; inset: 0; z-index: 7;
    background: radial-gradient(circle at 50% 44%, rgba(249,213,129,0.26) 0%, rgba(208,157,76,0.06) 48%, rgba(0,0,0,0) 78%);
    opacity: 0; pointer-events: none;
  }

  .progress-track {
    position: absolute; top: 144px; left: 48px; right: 48px; height: 3px;
    background: rgba(208,157,76,0.22); border-radius: 999px; overflow: hidden; z-index: 10;
  }
  .progress-fill {
    width: 100%; height: 100%;
    background: var(--gold-gradient-h);
    transform-origin: left center; transform: scaleX(0);
  }
  .top-bar {
    position: absolute; top: 168px; left: 48px; right: 48px; z-index: 10;
    display: flex; justify-content: space-between; align-items: center;
  }
  .brand-mark {
    display: inline-flex; align-items: center; gap: 12px;
    font-size: 19px; font-weight: 600; letter-spacing: 6px; color: var(--gold-bright);
    text-shadow: 0 2px 14px rgba(0,0,0,0.85);
  }
  .brand-bar { width: 24px; height: 2px; background: var(--gold-gradient-h); display: inline-block; }
  .look-tag {
    font-size: 15px; font-weight: 700; letter-spacing: 3px; color: var(--gold-bright);
    background: rgba(5,5,7,0.82); border: 1px solid var(--gold-border);
    padding: 8px 18px; border-radius: 6px;
  }

  .intro-hook {
    position: absolute; top: 248px; left: 48px; right: 48px; z-index: 9;
    text-align: center; opacity: 0;
  }
  .intro-pill {
    display: inline-block;
    background: var(--surface-black-strong);
    backdrop-filter: blur(12px);
    border: 1px solid var(--gold-border-strong);
    color: var(--gold-bright);
    font-family: var(--font-display);
    font-size: 46px; font-weight: 800;
    text-transform: uppercase; letter-spacing: 1.5px;
    padding: 12px 34px; border-radius: 10px;
    box-shadow: 0 18px 44px rgba(0,0,0,0.75);
  }

  .look-card {
    position: absolute; left: 48px; right: 165px; bottom: 368px;
    background: var(--surface-black);
    backdrop-filter: blur(14px);
    border: 1px solid var(--gold-border);
    border-left: 4px solid var(--gold-mid);
    border-radius: 16px;
    padding: 20px 24px;
    display: flex; align-items: center; gap: 22px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.78);
    opacity: 0;
  }
  .num-pill {
    width: 84px; height: 84px; border-radius: 12px;
    background: var(--gold-gradient);
    color: #050507;
    font-family: var(--font-display);
    font-size: 54px; font-weight: 800;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .look-info { flex: 1; min-width: 0; }
  .look-kw {
    display: inline-block;
    font-size: 16px; font-weight: 700; letter-spacing: 2.8px;
    color: var(--gold-bright); margin-bottom: 5px;
  }
  .look-name {
    font-family: var(--font-display);
    font-size: 46px; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.6px; line-height: 1.04; color: var(--text-white-min);
  }

  /* FINALE SPLIT 3 COLUMNAS */
  .finale-scene { position: absolute; inset: 0; z-index: 5; opacity: 0; }
  .split-grid {
    position: absolute; inset: 0;
    display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 5px;
    background: #050507;
  }
  .split-col { position: relative; overflow: hidden; background: #0b0b0f; will-change: transform, opacity; }
  .split-col img { width: 100%; height: 100%; object-fit: cover; object-position: center 22%; }
  .col-scrim {
    position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(0,0,0,0.86) 0%, rgba(5,5,7,0.12) 28%, rgba(5,5,7,0.18) 56%, rgba(0,0,0,0.97) 100%);
  }
  .col-badge {
    position: absolute; top: 470px; left: 50%; transform: translateX(-50%);
    display: flex; flex-direction: column; align-items: center; gap: 10px;
  }
  .col-num {
    width: 72px; height: 72px; border-radius: 12px;
    background: var(--gold-gradient);
    color: #050507;
    font-family: var(--font-display); font-size: 48px; font-weight: 800;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 12px 28px rgba(0,0,0,0.75);
  }
  .col-kw {
    background: rgba(5,5,7,0.92); border: 1px solid var(--gold-border-strong);
    color: var(--gold-bright); font-family: var(--font-display);
    font-size: 26px; font-weight: 700; letter-spacing: 2px;
    padding: 5px 14px; border-radius: 7px; white-space: nowrap;
  }

  .dm-wrap { position: absolute; top: 238px; left: 44px; right: 44px; z-index: 12; opacity: 0; }
  .dm-banner {
    background: var(--surface-black-strong); backdrop-filter: blur(18px);
    border: 1px solid var(--gold-border-strong); border-radius: 20px;
    padding: 20px 24px; display: flex; align-items: center; gap: 20px;
    box-shadow: 0 28px 64px rgba(0,0,0,0.82);
  }
  .dm-avatar {
    width: 76px; height: 76px; border-radius: 16px;
    background: #030305; border: 1.5px solid var(--gold-mid);
    padding: 7px; overflow: hidden;
    font-family: var(--font-display); font-size: 38px; font-weight: 800;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    box-shadow: inset 0 0 16px rgba(208, 157, 76, 0.16);
  }
  .dm-logo-img { width: 100%; height: 100%; object-fit: contain; display: block; }
  .dm-avatar span {
    background: var(--gold-gradient);
    -webkit-background-clip: text; background-clip: text;
    color: transparent; -webkit-text-fill-color: transparent;
  }
  .dm-body { flex: 1; }
  .dm-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; }
  .dm-sender { font-size: 19px; font-weight: 700; letter-spacing: 1.5px; color: var(--gold-bright); text-transform: uppercase; }
  .dm-time { font-size: 16px; color: var(--text-muted-gold); }
  .dm-msg { font-size: 20px; line-height: 1.28; color: var(--text-white-min); }

  .vote-cta {
    position: absolute; left: 48px; right: 165px; bottom: 362px; z-index: 11;
    background: var(--surface-black-strong); backdrop-filter: blur(16px);
    border: 1.5px solid var(--gold-border-strong); border-radius: 20px;
    padding: 26px 28px; text-align: center;
    box-shadow: 0 28px 70px rgba(0,0,0,0.85); opacity: 0;
  }
  .vote-title {
    font-family: var(--font-display); font-size: 52px; font-weight: 800;
    text-transform: uppercase; letter-spacing: 1px;
    color: var(--text-white-min); margin-bottom: 16px;
  }
  .vote-row { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-bottom: 14px; }
  .vote-chip {
    background: var(--gold-gradient);
    color: #050507; font-family: var(--font-display);
    font-size: 36px; font-weight: 800; letter-spacing: 2px;
    padding: 9px 24px; border-radius: 9px;
  }
  .vote-sub { font-size: 19px; font-weight: 500; color: var(--text-champagne); }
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
      <div class="brand-mark"><span class="brand-bar"></span>BUENA FACHA</div>
      <div class="look-tag">1 · 2 · 3 VERSUS</div>
    </div>

    <div id="introHook" class="intro-hook">
      <div class="intro-pill">${escapeHtml(hookTitulo || '¿Cuál usarías? 1, 2 o 3')}</div>
    </div>

    <div id="dmWrap" class="dm-wrap">
      <div class="dm-banner">
        <div class="dm-avatar">${dmAvatarHtml}</div>
        <div class="dm-body">
          <div class="dm-head">
            <div class="dm-sender">Buena Facha · DM</div>
            <div class="dm-time">ahora</div>
          </div>
          <div class="dm-msg">¡Listo! Aquí tienes los enlaces directos del look que elegiste 👇</div>
        </div>
      </div>
    </div>

    <div id="voteCta" class="vote-cta">
      <div class="vote-title">${escapeHtml(hookTitulo || '¿Cuál usarías? 1, 2 o 3')}</div>
      <div class="vote-row">
        ${kws.map((k, idx) => `<div class="vote-chip" id="vchip_${idx}">${escapeHtml(k)}</div>`).join('')}
      </div>
      <div class="vote-sub">Comenta tu favorito y recibe el enlace directo por DM</div>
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

  const s1 = Math.sin(normT(t, 2.48, 2.74) * Math.PI);
  const s2 = Math.sin(normT(t, 5.08, 5.34) * Math.PI);
  const s3 = Math.sin(normT(t, 7.68, 7.96) * Math.PI);
  lightSweep.style.opacity = Math.max(s1, s2, s3).toFixed(3);

  const ihIn = easeOutExpo(normT(t, 0.05, 0.55));
  const ihOut = easeInCubic(normT(t, 2.15, 2.50));
  introHook.style.opacity = (ihIn * (1 - ihOut)).toFixed(3);
  introHook.style.transform = 'translate3d(0,' + (lerp(-24, 0, ihIn) - 18 * ihOut).toFixed(2) + 'px,0)';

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

  const finIn = easeOutCubic(normT(t, 7.72, 8.05));
  finaleScene.style.opacity = finIn.toFixed(3);
  scenes.forEach((s, idx) => {
    if (!s.col) return;
    const cp = easeOutExpo(normT(t, 7.75 + idx * 0.09, 8.28 + idx * 0.09));
    s.col.style.opacity = cp.toFixed(3);
    s.col.style.transform = 'translate3d(0,' + lerp(65, 0, cp).toFixed(2) + 'px,0)';
  });

  const dmP = easeOutBack(normT(t, 8.10, 8.68));
  const dmOp = easeOutCubic(normT(t, 8.10, 8.35));
  dmWrap.style.opacity = dmOp.toFixed(3);
  dmWrap.style.transform = 'translate3d(0,' + lerp(-180, 0, dmP).toFixed(2) + 'px,0) scale(' + lerp(0.94, 1.0, dmP).toFixed(3) + ')';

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
 * 4. Portada estática 9:16 Urban Luxury Negro & Dorado para Instagram Reels (cover_url)
 */
function buildProCoverHtml({ outfit, hookTitulo, visibleCount, imageSrc, bgBlurSrc }) {
  const idLabel = String(outfit.id_outfit || '').trim().toUpperCase();
  const ocasion = String(outfit.ocasion || outfit.estilo || 'LOOKBOOK').split(':')[0].trim().toUpperCase().slice(0, 26);
  const bgSrc = bgBlurSrc || imageSrc || '';
  const needsBlur = !bgBlurSrc && Boolean(imageSrc);

  const words = String(hookTitulo || outfit.nombre || '').trim().split(/\s+/).filter(Boolean);
  const titleHtml = words.map((w, idx) => {
    const isGold = words.length >= 4 && (idx === words.length - 1 || idx === words.length - 2);
    return isGold ? `<span class="gold-word">${escapeHtml(w)}</span>` : escapeHtml(w);
  }).join(' ');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
${FONTS_LINK}
<style>
  ${THEME_CSS}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: var(--bg-black); color: var(--text-white-min); font-family: var(--font-sans); }
  .stage { position: relative; width: 1080px; height: 1920px; overflow: hidden; }
  .ambient-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; ${needsBlur ? 'filter: blur(48px) brightness(0.26) saturate(0.85); transform: scale(1.12);' : ''} }
  .hero { position: absolute; top: 200px; left: 0; width: 1080px; height: 1440px; object-fit: contain; object-position: center center; }
  .scrim-top { position: absolute; top: 0; left: 0; right: 0; height: 340px; background: linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(5,5,7,0) 100%); }
  .scrim-bottom { position: absolute; bottom: 0; left: 0; right: 0; height: 800px; background: linear-gradient(0deg, rgba(0,0,0,0.98) 0%, rgba(5,5,7,0.84) 44%, rgba(5,5,7,0) 100%); }
  .top-bar { position: absolute; top: 168px; left: 48px; right: 48px; display: flex; justify-content: space-between; align-items: center; }
  .brand-mark { display: inline-flex; align-items: center; gap: 12px; font-size: 19px; font-weight: 600; letter-spacing: 6px; color: var(--gold-bright); }
  .brand-bar { width: 24px; height: 2px; background: var(--gold-gradient-h); display: inline-block; }
  .look-tag { font-size: 15px; font-weight: 700; letter-spacing: 3px; color: var(--gold-bright); background: rgba(5,5,7,0.80); border: 1px solid var(--gold-border); padding: 8px 18px; border-radius: 6px; }
  .safe-box { position: absolute; left: 52px; right: 52px; bottom: 382px; }
  .eyebrow { display: inline-flex; align-items: center; gap: 12px; font-size: 17px; font-weight: 700; letter-spacing: 3.5px; color: var(--gold-bright); margin-bottom: 16px; }
  .eyebrow::before { content: ''; width: 30px; height: 2px; background: var(--gold-gradient-h); display: inline-block; }
  .headline { font-family: var(--font-display); font-size: 86px; line-height: 0.96; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; text-shadow: 0 10px 32px rgba(0,0,0,0.88); }
  .gold-word {
    background: var(--gold-gradient);
    -webkit-background-clip: text; background-clip: text;
    color: transparent; -webkit-text-fill-color: transparent;
  }
</style>
</head>
<body>
  <div class="stage">
    ${bgSrc ? `<img class="ambient-bg" src="${bgSrc}" />` : ''}
    ${imageSrc ? `<img class="hero" src="${imageSrc}" />` : ''}
    <div class="scrim-top"></div>
    <div class="scrim-bottom"></div>
    <div class="top-bar">
      <div class="brand-mark"><span class="brand-bar"></span>BUENA FACHA${idLabel ? ' · ' + escapeHtml(idLabel) : ''}</div>
      <div class="look-tag">${visibleCount} PIEZAS</div>
    </div>
    <div class="safe-box">
      <div class="eyebrow">${escapeHtml(ocasion)}</div>
      <div class="headline">${titleHtml}</div>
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
