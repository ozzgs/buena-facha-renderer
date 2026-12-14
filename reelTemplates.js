const escapeHtml = (str) =>
  String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatMxn = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return 'Ver en ML';
  return '$' + Math.round(num).toLocaleString('es-MX');
};

const formatTipoShort = (tipo) => {
  const map = {
    abrigo: 'ABRIGO',
    saco: 'SACO',
    chamarra: 'CHAMARRA',
    sobrecamisa: 'SOBRECAMISA',
    chaleco: 'CHALECO',
    sueter: 'SUÉTER',
    sudadera: 'SUDADERA',
    camisa: 'CAMISA',
    playera: 'PLAYERA',
    polo: 'POLO',
    pantalon: 'PANTALÓN',
    jeans: 'JEANS',
    bermuda: 'BERMUDA',
    calzado: 'CALZADO',
    cinturon: 'CINTURÓN',
    reloj: 'RELOJ',
    bufanda: 'BUFANDA',
    panuelo: 'PAÑUELO',
    gorro: 'GORRO',
    calcetines: 'CALCETINES',
    corbata: 'CORBATA',
    lentes: 'LENTES'
  };
  const key = String(tipo || '').trim().toLowerCase();
  return map[key] || key.toUpperCase() || 'PRENDA';
};

const shortPieceDesc = (item) => {
  const color = String(item.color_objetivo || '').trim();
  const base = String(item.pieza || item.nombre_producto || '').trim();
  if (color) {
    return color.charAt(0).toUpperCase() + color.slice(1);
  }
  return base.length > 26 ? base.slice(0, 25).trimEnd() + '…' : base;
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
 * 1. Fondo ambiental 9:16 (1080x1920) con la misma imagen difuminada para cero bordes negros
 */
function renderReelBackground({ coverImageSrc }) {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: #0e1015; position: relative; }
  .blur-bg {
    position: absolute;
    inset: -60px;
    width: calc(100% + 120px);
    height: calc(100% + 120px);
    object-fit: cover;
    filter: blur(44px) brightness(0.42) saturate(1.15);
  }
  .tint {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(10,12,17,0.75) 0%, rgba(10,12,17,0.35) 25%, rgba(10,12,17,0.35) 75%, rgba(10,12,17,0.88) 100%);
  }
</style></head>
<body>
  ${coverImageSrc ? `<img class="blur-bg" src="${coverImageSrc}" />` : ''}
  <div class="tint"></div>
</body>
</html>`;
}

/**
 * 2. Hero 4:5 (1620x2025, 1.5x supersampled) para zoompan fluido en ffmpeg sin cortar prendas
 */
function renderReelHeroFrame({ coverImageSrc }) {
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
 * 3. Marco editorial persistente (transparente 1080x1920):
 *    difumina suavemente las uniones superior/inferior del bloque 4:5 y agrega barra de marca en zona segura
 */
function renderReelFrameOverlay({ outfit }) {
  const idLabel = String(outfit.id_outfit || '').trim().toUpperCase();
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: transparent; position: relative; }
  .scrim-top {
    position: absolute;
    top: 0; left: 0; right: 0; height: 340px;
    background: linear-gradient(180deg, rgba(10,12,17,0.86) 0%, rgba(10,12,17,0.52) 55%, rgba(10,12,17,0) 100%);
  }
  .scrim-bottom {
    position: absolute;
    bottom: 0; left: 0; right: 0; height: 760px;
    background: linear-gradient(0deg, rgba(10,12,17,0.96) 0%, rgba(10,12,17,0.88) 42%, rgba(10,12,17,0.38) 74%, rgba(10,12,17,0) 100%);
  }
  .top-bar {
    position: absolute;
    top: 175px; left: 48px; right: 48px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .brand-pill {
    background: rgba(14,17,23,0.84);
    border: 1.5px solid rgba(255,255,255,0.22);
    color: #ffffff;
    font-size: 22px;
    font-weight: 900;
    letter-spacing: 3px;
    padding: 11px 24px;
    border-radius: 999px;
  }
  .ml-pill {
    background: rgba(212,168,83,0.18);
    border: 1.5px solid rgba(212,168,83,0.65);
    color: #f6d586;
    font-size: 19px;
    font-weight: 800;
    letter-spacing: 1px;
    padding: 10px 20px;
    border-radius: 999px;
  }
</style></head>
<body>
  <div class="scrim-top"></div>
  <div class="scrim-bottom"></div>
  <div class="top-bar">
    <div class="brand-pill">BUENA FACHA${idLabel ? ' • ' + escapeHtml(idLabel) : ''}</div>
    <div class="ml-pill">MERCADO LIBRE MX</div>
  </div>
</body>
</html>`;
}

/**
 * 4. Overlay Tiempo 1 (0.0s - 2.4s): Hook de alto impacto en zona segura de Reels
 */
function renderReelHookOverlay({ outfit, hookTitulo, minPrecioMxn, totalPiezas }) {
  const pillText = minPrecioMxn > 0
    ? `${totalPiezas || 8} PRENDAS • DESDE ${formatMxn(minPrecioMxn)} MXN`
    : `${totalPiezas || 8} PRENDAS EN MERCADO LIBRE`;

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: transparent; position: relative; }
  .safe-box {
    position: absolute;
    left: 48px;
    right: 175px;
    bottom: 375px;
  }
  .eyebrow {
    display: inline-block;
    background: #d4a853;
    color: #111318;
    font-size: 22px;
    font-weight: 900;
    letter-spacing: 0.8px;
    padding: 11px 22px;
    border-radius: 10px;
    margin-bottom: 20px;
    box-shadow: 0 10px 24px rgba(0,0,0,0.35);
  }
  .headline {
    font-size: 56px;
    line-height: 1.08;
    font-weight: 900;
    color: #ffffff;
    letter-spacing: -0.8px;
    text-shadow: 0 6px 26px rgba(0,0,0,0.72);
    margin-bottom: 18px;
  }
  .sub {
    font-size: 25px;
    font-weight: 700;
    color: #e2e8f0;
    text-shadow: 0 4px 16px rgba(0,0,0,0.7);
  }
  .sub span { color: #facc15; }
</style></head>
<body>
  <div class="safe-box">
    <div class="eyebrow">${escapeHtml(pillText)}</div>
    <div class="headline">${escapeHtml(hookTitulo)}</div>
    <div class="sub">${escapeHtml(outfit.nombre || '')} • <span>Ve los precios →</span></div>
  </div>
</body>
</html>`;
}

/**
 * 5. Overlay Tiempo 2 (2.3s - 5.4s): Tarjeta limpia de precios (4 prendas base + nota accesorios)
 */
function renderReelPricesOverlay({ mainItems, accCount, minAccPrecio, totalBaseMxn }) {
  const cards = mainItems.slice(0, 4).map((item) => `
    <div class="p-item">
      <div class="p-left">
        <div class="p-type">${escapeHtml(formatTipoShort(item.tipo))}</div>
        <div class="p-desc">${escapeHtml(shortPieceDesc(item))}</div>
      </div>
      <div class="p-price">${escapeHtml(formatMxn(item.precio))}</div>
    </div>
  `).join('');

  const accLine = accCount > 0
    ? `+ ${accCount} accesorios incluidos en la lista${minAccPrecio > 0 ? ' (desde ' + formatMxn(minAccPrecio) + ' MXN)' : ''}`
    : 'Todas las piezas disponibles con envío rápido en México';

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: transparent; position: relative; }
  .card {
    position: absolute;
    left: 48px;
    right: 175px;
    bottom: 365px;
    background: rgba(14, 17, 24, 0.90);
    border: 1.5px solid rgba(212, 168, 83, 0.50);
    border-radius: 26px;
    padding: 26px 28px;
    box-shadow: 0 20px 50px rgba(0,0,0,0.65);
  }
  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding-bottom: 14px;
    border-bottom: 1px solid rgba(255,255,255,0.14);
  }
  .card-title {
    font-size: 21px;
    font-weight: 900;
    letter-spacing: 1.8px;
    color: #d4a853;
    text-transform: uppercase;
  }
  .card-total {
    font-size: 21px;
    font-weight: 800;
    color: #f8fafc;
    background: rgba(255,255,255,0.10);
    padding: 6px 14px;
    border-radius: 8px;
  }
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }
  .p-item {
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.10);
    border-radius: 16px;
    padding: 15px 18px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .p-left { min-width: 0; }
  .p-type {
    font-size: 20px;
    font-weight: 900;
    color: #ffffff;
    letter-spacing: 0.6px;
  }
  .p-desc {
    font-size: 18px;
    font-weight: 600;
    color: #cbd5e1;
    margin-top: 3px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .p-price {
    font-size: 27px;
    font-weight: 900;
    color: #facc15;
    white-space: nowrap;
  }
  .footer {
    margin-top: 16px;
    font-size: 20px;
    font-weight: 700;
    color: #cbd5e1;
    text-align: center;
  }
</style></head>
<body>
  <div class="card">
    <div class="card-head">
      <div class="card-title">Desglose de precios</div>
      ${totalBaseMxn > 0 ? `<div class="card-total">4 base: ${escapeHtml(formatMxn(totalBaseMxn))} MXN</div>` : ''}
    </div>
    <div class="grid">${cards}</div>
    <div class="footer">${escapeHtml(accLine)}</div>
  </div>
</body>
</html>`;
}

/**
 * 6. Overlay Tiempo 3 (5.3s - 7.5s): Cierre CTA para comentarios / DM automático
 */
function renderReelCtaOverlay({ outfit, totalPiezas }) {
  const kw = String(outfit.keyword_dm || 'LINK').trim().toUpperCase();
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: transparent; position: relative; }
  .cta {
    position: absolute;
    left: 48px;
    right: 175px;
    bottom: 365px;
    background: linear-gradient(135deg, #d4a853 0%, #eab95b 100%);
    color: #111318;
    border-radius: 28px;
    padding: 30px 30px;
    text-align: center;
    box-shadow: 0 22px 55px rgba(0,0,0,0.65);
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
    line-height: 1.12;
    margin-bottom: 18px;
  }
  .pills {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 14px;
    margin-bottom: 16px;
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
    font-size: 26px;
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
    <div class="eyebrow">¿QUIERES LOS ENLACES DIRECTOS?</div>
    <div class="title">Comenta cualquiera aquí abajo:</div>
    <div class="pills">
      <div class="pill">LINK</div>
      <div class="or">o</div>
      <div class="pill">${escapeHtml(kw)}</div>
    </div>
    <div class="sub">Te mando las ${totalPiezas || 8} prendas por DM en Mercado Libre 📩</div>
  </div>
</body>
</html>`;
}

/**
 * 7. Portada estática 9:16 (1080x1920 JPEG) para cover_url de Instagram Reels (grilla limpia)
 */
function renderReelCover({ outfit, hookTitulo, minPrecioMxn, totalPiezas, coverImageSrc }) {
  const idLabel = String(outfit.id_outfit || '').trim().toUpperCase();
  const pillText = minPrecioMxn > 0
    ? `${totalPiezas || 8} PRENDAS • DESDE ${formatMxn(minPrecioMxn)} MXN`
    : `${totalPiezas || 8} PRENDAS EN MERCADO LIBRE`;

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${commonReset}
  body { background: #0e1015; position: relative; }
  .blur-bg {
    position: absolute;
    inset: -60px;
    width: calc(100% + 120px);
    height: calc(100% + 120px);
    object-fit: cover;
    filter: blur(44px) brightness(0.42) saturate(1.15);
  }
  .hero {
    position: absolute;
    top: 215px;
    left: 0;
    width: 1080px;
    height: 1350px;
    object-fit: cover;
    object-position: center top;
  }
  .scrim-top {
    position: absolute;
    top: 0; left: 0; right: 0; height: 340px;
    background: linear-gradient(180deg, rgba(10,12,17,0.86) 0%, rgba(10,12,17,0.52) 55%, rgba(10,12,17,0) 100%);
  }
  .scrim-bottom {
    position: absolute;
    bottom: 0; left: 0; right: 0; height: 760px;
    background: linear-gradient(0deg, rgba(10,12,17,0.96) 0%, rgba(10,12,17,0.88) 42%, rgba(10,12,17,0.38) 74%, rgba(10,12,17,0) 100%);
  }
  .top-bar {
    position: absolute;
    top: 175px; left: 48px; right: 48px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .brand-pill {
    background: rgba(14,17,23,0.84);
    border: 1.5px solid rgba(255,255,255,0.22);
    color: #ffffff;
    font-size: 22px;
    font-weight: 900;
    letter-spacing: 3px;
    padding: 11px 24px;
    border-radius: 999px;
  }
  .ml-pill {
    background: rgba(212,168,83,0.18);
    border: 1.5px solid rgba(212,168,83,0.65);
    color: #f6d586;
    font-size: 19px;
    font-weight: 800;
    letter-spacing: 1px;
    padding: 10px 20px;
    border-radius: 999px;
  }
  .safe-box {
    position: absolute;
    left: 54px;
    right: 54px;
    bottom: 390px;
  }
  .eyebrow {
    display: inline-block;
    background: #d4a853;
    color: #111318;
    font-size: 23px;
    font-weight: 900;
    letter-spacing: 0.8px;
    padding: 12px 24px;
    border-radius: 10px;
    margin-bottom: 20px;
  }
  .headline {
    font-size: 58px;
    line-height: 1.08;
    font-weight: 900;
    color: #ffffff;
    letter-spacing: -0.8px;
    text-shadow: 0 6px 26px rgba(0,0,0,0.72);
  }
</style></head>
<body>
  ${coverImageSrc ? `<img class="blur-bg" src="${coverImageSrc}" />` : ''}
  ${coverImageSrc ? `<img class="hero" src="${coverImageSrc}" />` : ''}
  <div class="scrim-top"></div>
  <div class="scrim-bottom"></div>
  <div class="top-bar">
    <div class="brand-pill">BUENA FACHA${idLabel ? ' • ' + escapeHtml(idLabel) : ''}</div>
    <div class="ml-pill">MERCADO LIBRE MX</div>
  </div>
  <div class="safe-box">
    <div class="eyebrow">${escapeHtml(pillText)}</div>
    <div class="headline">${escapeHtml(hookTitulo)}</div>
  </div>
</body>
</html>`;
}

module.exports = {
  renderReelBackground,
  renderReelHeroFrame,
  renderReelFrameOverlay,
  renderReelHookOverlay,
  renderReelPricesOverlay,
  renderReelCtaOverlay,
  renderReelCover
};
