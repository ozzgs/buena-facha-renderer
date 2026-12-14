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
    corbata: 'Corbata',
    lentes: 'Lentes',
    bolso: 'Bolso',
    mochila: 'Mochila'
  };
  const key = String(tipo || '').trim().toLowerCase();
  return map[key] || (key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Prenda');
};

const commonReset = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
`;

/**
 * Fondo ambiental difuminado 9:16 (1080x1920) para eliminar bordes negros
 */
function renderAmbientBg({ coverImageSrc }) {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: #0d0f14; position: relative; }
  .blur-bg {
    position: absolute;
    inset: -70px;
    width: calc(100% + 140px);
    height: calc(100% + 140px);
    object-fit: cover;
    filter: blur(48px) brightness(0.38) saturate(1.15);
  }
  .tint {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(10,12,17,0.78) 0%, rgba(10,12,17,0.30) 26%, rgba(10,12,17,0.34) 74%, rgba(10,12,17,0.90) 100%);
  }
</style></head>
<body>
  ${coverImageSrc ? `<img class="blur-bg" src="${coverImageSrc}" />` : ''}
  <div class="tint"></div>
</body>
</html>`;
}

/**
 * Hero supersampled 4:5 (1620x2025) para cortes multi-toma y zoom fluido sin pixelación
 */
function renderHeroSupersampled({ coverImageSrc }) {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1620px; height: 2025px; overflow: hidden; background: #14171d; }
  img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }
</style></head>
<body>
  ${coverImageSrc ? `<img src="${coverImageSrc}" />` : ''}
</body>
</html>`;
}

/**
 * Marco persistente minimalista (transparente 1080x1920)
 */
/**
 * Hero supersampled 3:4 (1620x2160, 1.5x de 1080x1440) para /render-reel-pro:
 * usa object-fit: contain sobre fondo ambiental difuminado para no cortar calzado
 * ni deformar imágenes 3:4 o 4:5.
 */
function renderHeroProSupersampled({ coverImageSrc }) {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1620px; height: 2160px; overflow: hidden; background: #14171d; position: relative; }
  .bg-blur {
    position: absolute;
    inset: -50px;
    width: calc(100% + 100px);
    height: calc(100% + 100px);
    object-fit: cover;
    filter: blur(42px) brightness(0.45) saturate(1.1);
  }
  .main-img {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center center;
    display: block;
  }
</style></head>
<body>
  ${coverImageSrc ? `<img class="bg-blur" src="${coverImageSrc}" />` : ''}
  ${coverImageSrc ? `<img class="main-img" src="${coverImageSrc}" />` : ''}
</body>
</html>`;
}

function renderProFrameOverlay({ labelLeft = 'BUENA FACHA', labelRight = 'LOOK COMPLETO' }) {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: transparent; position: relative; }
  .scrim-top {
    position: absolute;
    top: 0; left: 0; right: 0; height: 340px;
    background: linear-gradient(180deg, rgba(8,10,15,0.88) 0%, rgba(8,10,15,0.48) 55%, rgba(8,10,15,0) 100%);
  }
  .scrim-bottom {
    position: absolute;
    bottom: 0; left: 0; right: 0; height: 780px;
    background: linear-gradient(0deg, rgba(8,10,15,0.96) 0%, rgba(8,10,15,0.86) 44%, rgba(8,10,15,0.32) 76%, rgba(8,10,15,0) 100%);
  }
  .top-bar {
    position: absolute;
    top: 168px; left: 48px; right: 48px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .brand-pill {
    background: rgba(12,15,21,0.86);
    border: 1.5px solid rgba(255,255,255,0.22);
    color: #ffffff;
    font-size: 22px;
    font-weight: 900;
    letter-spacing: 3px;
    padding: 11px 24px;
    border-radius: 999px;
  }
  .tag-pill {
    background: rgba(212,168,83,0.18);
    border: 1.5px solid rgba(212,168,83,0.70);
    color: #f6d586;
    font-size: 19px;
    font-weight: 800;
    letter-spacing: 1.4px;
    padding: 10px 20px;
    border-radius: 999px;
  }
</style></head>
<body>
  <div class="scrim-top"></div>
  <div class="scrim-bottom"></div>
  <div class="top-bar">
    <div class="brand-pill">${escapeHtml(labelLeft)}</div>
    <div class="tag-pill">${escapeHtml(labelRight)}</div>
  </div>
</body>
</html>`;
}

/**
 * Tiempo 1 (0.0s - 1.9s): Hook editorial cinético SIN precios
 */
function renderProHookOverlay({ outfit, hookTitulo, visibleCount }) {
  const ocasion = String(outfit.ocasion || outfit.estilo || 'ESTILO MASCULINO')
    .split(':')[0]
    .trim()
    .toUpperCase()
    .slice(0, 28);

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: transparent; position: relative; }
  .safe-box {
    position: absolute;
    left: 48px;
    right: 170px;
    bottom: 390px;
  }
  .eyebrow {
    display: inline-block;
    background: #d4a853;
    color: #111318;
    font-size: 21px;
    font-weight: 900;
    letter-spacing: 1.5px;
    padding: 11px 22px;
    border-radius: 10px;
    margin-bottom: 20px;
    box-shadow: 0 12px 28px rgba(0,0,0,0.45);
  }
  .headline {
    font-size: 62px;
    line-height: 1.05;
    font-weight: 900;
    color: #ffffff;
    letter-spacing: -1.2px;
    text-shadow: 0 8px 28px rgba(0,0,0,0.78);
    margin-bottom: 18px;
  }
  .sub {
    font-size: 25px;
    font-weight: 700;
    color: #e2e8f0;
    text-shadow: 0 4px 16px rgba(0,0,0,0.75);
  }
  .sub span { color: #facc15; font-weight: 800; }
</style></head>
<body>
  <div class="safe-box">
    <div class="eyebrow">${escapeHtml(ocasion)} • ${visibleCount} PIEZAS</div>
    <div class="headline">${escapeHtml(hookTitulo)}</div>
    <div class="sub">Todo disponible en <span>Mercado Libre MX</span></div>
  </div>
</body>
</html>`;
}

/**
 * Tiempo 2 (1.8s - 4.9s): Desglose visual de prendas y accesorios visibles (SIN PRECIOS, SIN CALCETINES)
 */
function renderProPiecesOverlay({ outfit, visibleItems }) {
  const pillsHtml = visibleItems.slice(0, 6).map((item) => {
    const label = formatTipoClean(item.tipo);
    const color = String(item.color_objetivo || '').trim();
    const colorText = color ? ` · ${color.charAt(0).toUpperCase() + color.slice(1)}` : '';
    return `<div class="chip"><span class="dot"></span><b>${escapeHtml(label)}</b>${escapeHtml(colorText)}</div>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: transparent; position: relative; }
  .panel {
    position: absolute;
    left: 48px;
    right: 170px;
    bottom: 375px;
    background: rgba(13, 16, 23, 0.88);
    border: 1.5px solid rgba(212, 168, 83, 0.55);
    border-radius: 26px;
    padding: 26px 28px;
    box-shadow: 0 22px 52px rgba(0,0,0,0.65);
  }
  .eyebrow {
    font-size: 19px;
    font-weight: 900;
    letter-spacing: 2px;
    color: #d4a853;
    text-transform: uppercase;
    margin-bottom: 10px;
  }
  .title {
    font-size: 34px;
    font-weight: 900;
    color: #ffffff;
    line-height: 1.15;
    margin-bottom: 18px;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 11px;
  }
  .chip {
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.16);
    border-radius: 12px;
    padding: 11px 16px;
    font-size: 21px;
    color: #e2e8f0;
    display: inline-flex;
    align-items: center;
    gap: 9px;
  }
  .chip b { color: #ffffff; font-weight: 800; }
  .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #d4a853;
    display: inline-block;
  }
</style></head>
<body>
  <div class="panel">
    <div class="eyebrow">CLAVES DE ESTE OUTFIT</div>
    <div class="title">${escapeHtml(outfit.nombre || 'Combinación editorial')}</div>
    <div class="chips">${pillsHtml}</div>
  </div>
</body>
</html>`;
}

/**
 * Tiempo 3 (4.9s - 8.0s): Notificación animada de DM (1080x230 PNG transparente que baja desde arriba)
 */
function renderDmNotificationBanner({ outfit, customText }) {
  const txt = customText || `¡Listo! Aquí tienes el enlace directo de "${outfit.nombre || 'este outfit'}" en Mercado Libre 👇`;
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 230px;
    overflow: hidden;
    background: transparent;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  }
  .wrap {
    padding: 18px 46px 0;
  }
  .notif {
    background: rgba(22, 26, 34, 0.95);
    border: 1.5px solid rgba(255,255,255,0.20);
    border-radius: 30px;
    padding: 22px 26px;
    display: flex;
    align-items: center;
    gap: 22px;
    box-shadow: 0 22px 48px rgba(0,0,0,0.68);
  }
  .avatar {
    width: 78px;
    height: 78px;
    border-radius: 22px;
    background: linear-gradient(135deg, #d4a853 0%, #f3cc7a 100%);
    color: #111318;
    font-size: 32px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    letter-spacing: -1px;
  }
  .body { flex: 1; min-width: 0; }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;
  }
  .sender {
    font-size: 24px;
    font-weight: 900;
    color: #ffffff;
  }
  .time {
    font-size: 20px;
    font-weight: 600;
    color: #94a3b8;
  }
  .msg {
    font-size: 23px;
    line-height: 1.25;
    font-weight: 600;
    color: #e2e8f0;
  }
</style></head>
<body>
  <div class="wrap">
    <div class="notif">
      <div class="avatar">BF</div>
      <div class="body">
        <div class="head">
          <div class="sender">Buena Facha • Mensaje directo</div>
          <div class="time">ahora</div>
        </div>
        <div class="msg">${escapeHtml(txt)}</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Tiempo 3 (4.9s - 8.0s): Tarjeta CTA inferior SIN precios
 */
function renderProCtaOverlay({ outfit }) {
  const kw = String(outfit.keyword_dm || 'LINK').trim().toUpperCase();
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: transparent; position: relative; }
  .cta {
    position: absolute;
    left: 48px;
    right: 170px;
    bottom: 368px;
    background: linear-gradient(135deg, #d4a853 0%, #ecc065 100%);
    color: #111318;
    border-radius: 28px;
    padding: 28px 30px;
    text-align: center;
    box-shadow: 0 24px 56px rgba(0,0,0,0.68);
  }
  .eyebrow {
    font-size: 20px;
    font-weight: 900;
    letter-spacing: 1.8px;
    color: #3f2d08;
    margin-bottom: 10px;
  }
  .title {
    font-size: 38px;
    font-weight: 900;
    line-height: 1.1;
    margin-bottom: 18px;
  }
  .pills {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 14px;
    margin-bottom: 14px;
  }
  .pill {
    background: #111318;
    color: #ffffff;
    font-size: 38px;
    font-weight: 900;
    letter-spacing: 2px;
    padding: 13px 32px;
    border-radius: 15px;
  }
  .or {
    font-size: 25px;
    font-weight: 900;
    color: #3f2d08;
  }
  .sub {
    font-size: 23px;
    font-weight: 800;
    color: #1f1706;
  }
</style></head>
<body>
  <div class="cta">
    <div class="eyebrow">¿QUIERES VER TODAS LAS PRENDAS?</div>
    <div class="title">Comenta aquí abajo:</div>
    <div class="pills">
      <div class="pill">LINK</div>
      <div class="or">o</div>
      <div class="pill">${escapeHtml(kw)}</div>
    </div>
    <div class="sub">Te mando el enlace directo a tu DM en segundos 📩</div>
  </div>
</body>
</html>`;
}

/**
 * Portada 9:16 limpia para Reel Pro (SIN precios)
 */
function renderProCover({ outfit, hookTitulo, visibleCount, coverImageSrc }) {
  const idLabel = String(outfit.id_outfit || '').trim().toUpperCase();
  const ocasion = String(outfit.ocasion || outfit.estilo || 'OUTFIT DEL DÍA')
    .split(':')[0]
    .trim()
    .toUpperCase()
    .slice(0, 28);

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: #0d0f14; position: relative; }
  .blur-bg {
    position: absolute;
    inset: -70px;
    width: calc(100% + 140px);
    height: calc(100% + 140px);
    object-fit: cover;
    filter: blur(48px) brightness(0.38) saturate(1.15);
  }
  .hero {
    position: absolute;
    top: 210px; left: 0;
    width: 1080px; height: 1440px;
    object-fit: contain;
    object-position: center center;
  }
  .scrim-top {
    position: absolute;
    top: 0; left: 0; right: 0; height: 340px;
    background: linear-gradient(180deg, rgba(8,10,15,0.88) 0%, rgba(8,10,15,0.48) 55%, rgba(8,10,15,0) 100%);
  }
  .scrim-bottom {
    position: absolute;
    bottom: 0; left: 0; right: 0; height: 760px;
    background: linear-gradient(0deg, rgba(8,10,15,0.96) 0%, rgba(8,10,15,0.86) 44%, rgba(8,10,15,0.32) 76%, rgba(8,10,15,0) 100%);
  }
  .top-bar {
    position: absolute;
    top: 168px; left: 48px; right: 48px;
    display: flex; justify-content: space-between; align-items: center;
  }
  .brand-pill {
    background: rgba(12,15,21,0.86);
    border: 1.5px solid rgba(255,255,255,0.22);
    color: #ffffff;
    font-size: 22px; font-weight: 900; letter-spacing: 3px;
    padding: 11px 24px; border-radius: 999px;
  }
  .tag-pill {
    background: rgba(212,168,83,0.18);
    border: 1.5px solid rgba(212,168,83,0.70);
    color: #f6d586;
    font-size: 19px; font-weight: 800; letter-spacing: 1.4px;
    padding: 10px 20px; border-radius: 999px;
  }
  .safe-box {
    position: absolute;
    left: 54px; right: 54px; bottom: 390px;
  }
  .eyebrow {
    display: inline-block;
    background: #d4a853;
    color: #111318;
    font-size: 22px; font-weight: 900; letter-spacing: 1.4px;
    padding: 11px 22px; border-radius: 10px; margin-bottom: 18px;
  }
  .headline {
    font-size: 58px; line-height: 1.07; font-weight: 900;
    color: #ffffff; letter-spacing: -1px;
    text-shadow: 0 8px 28px rgba(0,0,0,0.78);
  }
</style></head>
<body>
  ${coverImageSrc ? `<img class="blur-bg" src="${coverImageSrc}" />` : ''}
  ${coverImageSrc ? `<img class="hero" src="${coverImageSrc}" />` : ''}
  <div class="scrim-top"></div>
  <div class="scrim-bottom"></div>
  <div class="top-bar">
    <div class="brand-pill">BUENA FACHA${idLabel ? ' • ' + escapeHtml(idLabel) : ''}</div>
    <div class="tag-pill">${visibleCount} PIEZAS</div>
  </div>
  <div class="safe-box">
    <div class="eyebrow">${escapeHtml(ocasion)}</div>
    <div class="headline">${escapeHtml(hookTitulo)}</div>
  </div>
</body>
</html>`;
}

/* ============================================================================
 * PLANTILLAS TOP 3 VERSUS ("¿Cuál eliges? 1, 2 o 3") — SIN PRECIOS
 * ============================================================================ */

function renderTop3SlideOverlay({ indexNum, outfit, hookTop }) {
  const kw = String(outfit.keyword_dm || ('FACHA0' + indexNum)).trim().toUpperCase();
  const nombre = String(outfit.nombre || outfit.id_outfit || ('Look ' + indexNum)).trim();

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: transparent; position: relative; }
  .top-hook {
    position: absolute;
    top: 258px; left: 48px; right: 48px;
    text-align: center;
  }
  .hook-pill {
    display: inline-block;
    background: rgba(12,15,21,0.88);
    border: 1.5px solid rgba(212,168,83,0.65);
    color: #ffffff;
    font-size: 32px;
    font-weight: 900;
    padding: 14px 30px;
    border-radius: 16px;
    box-shadow: 0 12px 30px rgba(0,0,0,0.55);
  }
  .bottom-card {
    position: absolute;
    left: 48px;
    right: 170px;
    bottom: 370px;
    background: rgba(12,15,21,0.90);
    border: 1.5px solid rgba(255,255,255,0.18);
    border-radius: 26px;
    padding: 24px 28px;
    display: flex;
    align-items: center;
    gap: 22px;
    box-shadow: 0 20px 50px rgba(0,0,0,0.65);
  }
  .num-badge {
    width: 92px;
    height: 92px;
    border-radius: 22px;
    background: #d4a853;
    color: #111318;
    font-size: 56px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .info { flex: 1; min-width: 0; }
  .kw-tag {
    display: inline-block;
    background: rgba(212,168,83,0.18);
    color: #facc15;
    font-size: 20px;
    font-weight: 900;
    letter-spacing: 1.5px;
    padding: 6px 14px;
    border-radius: 8px;
    margin-bottom: 8px;
  }
  .name {
    font-size: 34px;
    font-weight: 900;
    line-height: 1.12;
    color: #ffffff;
  }
</style></head>
<body>
  ${hookTop ? `<div class="top-hook"><div class="hook-pill">${escapeHtml(hookTop)}</div></div>` : ''}
  <div class="bottom-card">
    <div class="num-badge">${indexNum}</div>
    <div class="info">
      <div class="kw-tag">COMENTA ${escapeHtml(kw)}</div>
      <div class="name">${escapeHtml(nombre)}</div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Pantalla final + Portada Top 3 (Split 3 columnas + CTA votación)
 */
function renderTop3Collage({ outfitsWithImg, hookTitulo, isCover = false }) {
  const cols = outfitsWithImg.slice(0, 3).map((o, idx) => {
    const kw = String(o.keyword_dm || ('FACHA0' + (idx + 1))).trim().toUpperCase();
    return `
      <div class="col">
        ${o._img ? `<img src="${o._img}" />` : ''}
        <div class="col-scrim"></div>
        <div class="col-num">${idx + 1}</div>
        <div class="col-kw">${escapeHtml(kw)}</div>
      </div>
    `;
  }).join('');

  const kws = outfitsWithImg.slice(0, 3).map((o, i) => String(o.keyword_dm || ('FACHA0' + (i + 1))).trim().toUpperCase());

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: #0d0f14; color: #ffffff; position: relative; }
  .cols {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 8px;
    background: #0d0f14;
  }
  .col {
    position: relative;
    overflow: hidden;
    background: #171b24;
  }
  .col img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 22%;
  }
  .col-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(8,10,15,0.75) 0%, rgba(8,10,15,0.12) 28%, rgba(8,10,15,0.18) 58%, rgba(8,10,15,0.94) 100%);
  }
  .col-num {
    position: absolute;
    top: ${isCover ? '380px' : '430px'};
    left: 50%;
    transform: translateX(-50%);
    width: 78px;
    height: 78px;
    border-radius: 50%;
    background: #d4a853;
    color: #111318;
    font-size: 44px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 10px 26px rgba(0,0,0,0.65);
  }
  .col-kw {
    position: absolute;
    top: ${isCover ? '474px' : '524px'};
    left: 50%;
    transform: translateX(-50%);
    background: rgba(12,15,21,0.90);
    border: 1px solid rgba(255,255,255,0.22);
    color: #f8fafc;
    font-size: 20px;
    font-weight: 900;
    letter-spacing: 1px;
    padding: 7px 14px;
    border-radius: 10px;
    white-space: nowrap;
  }
  .top-header {
    position: absolute;
    top: 170px; left: 48px; right: 48px;
    display: flex; justify-content: space-between; align-items: center;
  }
  .brand-pill {
    background: rgba(12,15,21,0.88);
    border: 1.5px solid rgba(255,255,255,0.22);
    color: #ffffff;
    font-size: 22px; font-weight: 900; letter-spacing: 3px;
    padding: 11px 24px; border-radius: 999px;
  }
  .tag-pill {
    background: #d4a853;
    color: #111318;
    font-size: 20px; font-weight: 900; letter-spacing: 1.2px;
    padding: 10px 22px; border-radius: 999px;
  }
  .cta-wrap {
    position: absolute;
    left: 48px;
    right: ${isCover ? '48px' : '170px'};
    bottom: 365px;
    background: linear-gradient(135deg, #d4a853 0%, #ecc065 100%);
    color: #111318;
    border-radius: 28px;
    padding: 28px 30px;
    text-align: center;
    box-shadow: 0 24px 56px rgba(0,0,0,0.72);
  }
  .cta-title {
    font-size: 42px;
    font-weight: 900;
    line-height: 1.08;
    margin-bottom: 16px;
  }
  .kw-row {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 14px;
  }
  .kw-chip {
    background: #111318;
    color: #ffffff;
    font-size: 28px;
    font-weight: 900;
    letter-spacing: 1.2px;
    padding: 12px 22px;
    border-radius: 14px;
  }
  .cta-sub {
    font-size: 23px;
    font-weight: 800;
    color: #1f1706;
  }
</style></head>
<body>
  <div class="cols">${cols}</div>
  <div class="top-header">
    <div class="brand-pill">BUENA FACHA</div>
    <div class="tag-pill">1, 2 O 3 • ELIGE TU FAVORITO</div>
  </div>
  <div class="cta-wrap">
    <div class="cta-title">${escapeHtml(hookTitulo || '¿Cuál usarías? 1, 2 o 3')}</div>
    <div class="kw-row">
      ${kws.map((k) => `<div class="kw-chip">${escapeHtml(k)}</div>`).join('')}
    </div>
    <div class="cta-sub">Comenta tu favorito y te paso el enlace directo por DM 📩</div>
  </div>
</body>
</html>`;
}

module.exports = {
  renderAmbientBg,
  renderHeroSupersampled,
  renderHeroProSupersampled,
  renderProFrameOverlay,
  renderProHookOverlay,
  renderProPiecesOverlay,
  renderDmNotificationBanner,
  renderProCtaOverlay,
  renderProCover,
  renderTop3SlideOverlay,
  renderTop3Collage
};
