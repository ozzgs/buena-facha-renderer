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
  return '$' + Math.round(num).toLocaleString('es-MX') + ' MXN';
};

const formatTipo = (tipo) => {
  const map = {
    abrigo: 'ABRIGO',
    saco: 'SACO / BLAZER',
    chamarra: 'CHAMARRA',
    sobrecamisa: 'SOBRECAMISA',
    sueter: 'SUÉTER',
    camisa: 'CAMISA',
    playera: 'PLAYERA',
    polo: 'POLO',
    pantalon: 'PANTALÓN',
    jeans: 'JEANS',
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

const shortenTitle = (item, maxLen = 58) => {
  const raw = String(item.nombre_producto || item.pieza || '').trim();
  if (!raw) return 'Prenda seleccionada';
  if (raw.length <= maxLen) return raw;
  return raw.slice(0, maxLen - 1).trimEnd() + '…';
};

const baseStyles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 1350px;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .slide {
    width: 1080px;
    height: 1350px;
    position: relative;
    overflow: hidden;
  }
`;

/**
 * Slide 1: Portada editorial con Hook de alto contraste y badge de presupuesto
 */
function renderCoverSlide({ outfit, hookTitulo, minPrecioMxn, totalPiezas, totalSlides, coverImageSrc }) {
  const badgeTop = minPrecioMxn > 0
    ? `${totalPiezas} PRENDAS EN MERCADO LIBRE • DESDE ${formatMxn(minPrecioMxn)}`
    : `${totalPiezas} PRENDAS DISPONIBLES EN MERCADO LIBRE`;

  const ocasionTag = String(outfit.ocasion || outfit.estilo || 'OUTFIT DEL DÍA')
    .split(':')[0]
    .trim()
    .toUpperCase()
    .slice(0, 34);

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${baseStyles}
  .slide { background: #111318; color: #ffffff; }
  .bg-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
  }
  .scrim-top {
    position: absolute;
    top: 0; left: 0; right: 0; height: 240px;
    background: linear-gradient(180deg, rgba(10,12,16,0.82) 0%, rgba(10,12,16,0.35) 55%, rgba(10,12,16,0) 100%);
  }
  .scrim-bottom {
    position: absolute;
    bottom: 0; left: 0; right: 0; height: 640px;
    background: linear-gradient(0deg, rgba(10,12,16,0.95) 0%, rgba(10,12,16,0.82) 48%, rgba(10,12,16,0.28) 78%, rgba(10,12,16,0) 100%);
  }
  .top-bar {
    position: absolute;
    top: 46px; left: 54px; right: 54px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 2;
  }
  .brand-pill {
    background: rgba(17,19,24,0.82);
    border: 1px solid rgba(255,255,255,0.22);
    padding: 12px 24px;
    border-radius: 999px;
    font-size: 22px;
    font-weight: 800;
    letter-spacing: 3px;
    color: #f8fafc;
  }
  .counter-pill {
    background: rgba(17,19,24,0.82);
    border: 1px solid rgba(255,255,255,0.22);
    padding: 10px 22px;
    border-radius: 999px;
    font-size: 22px;
    font-weight: 700;
    color: #e2e8f0;
  }
  .bottom-content {
    position: absolute;
    bottom: 58px; left: 54px; right: 54px;
    z-index: 2;
  }
  .meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    margin-bottom: 24px;
    align-items: center;
  }
  .price-pill {
    background: #d4a853;
    color: #111318;
    font-size: 23px;
    font-weight: 900;
    padding: 12px 24px;
    border-radius: 10px;
    letter-spacing: 0.5px;
  }
  .occ-pill {
    background: rgba(255,255,255,0.14);
    border: 1px solid rgba(255,255,255,0.28);
    color: #f8fafc;
    font-size: 21px;
    font-weight: 700;
    padding: 11px 20px;
    border-radius: 10px;
    letter-spacing: 1px;
  }
  .hook {
    font-size: 62px;
    line-height: 1.08;
    font-weight: 900;
    letter-spacing: -1px;
    color: #ffffff;
    text-shadow: 0 4px 20px rgba(0,0,0,0.45);
    margin-bottom: 28px;
  }
  .swipe-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 22px;
    border-top: 1px solid rgba(255,255,255,0.22);
    font-size: 26px;
    font-weight: 700;
    color: #e2e8f0;
  }
  .swipe-cta {
    color: #facc15;
    font-weight: 800;
  }
</style></head>
<body>
  <div class="slide">
    ${coverImageSrc ? `<img class="bg-img" src="${coverImageSrc}" />` : ''}
    <div class="scrim-top"></div>
    <div class="scrim-bottom"></div>
    <div class="top-bar">
      <div class="brand-pill">BUENA FACHA</div>
      <div class="counter-pill">1 / ${totalSlides}</div>
    </div>
    <div class="bottom-content">
      <div class="meta-row">
        <div class="price-pill">${escapeHtml(badgeTop)}</div>
        <div class="occ-pill">${escapeHtml(ocasionTag)}</div>
      </div>
      <div class="hook">${escapeHtml(hookTitulo)}</div>
      <div class="swipe-bar">
        <span>${escapeHtml(outfit.nombre || outfit.id_outfit)}</span>
        <span class="swipe-cta">Desliza para ver precios →</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Slides 2..5: Tarjeta editorial individual de prenda principal
 */
function renderProductSlide({ item, slideNum, totalSlides, outfit, imageSrc }) {
  const tipoLabel = formatTipo(item.tipo);
  const titulo = shortenTitle(item, 68);
  const precioStr = formatMxn(item.precio);
  const color = String(item.color_objetivo || '').trim();
  const keyword = String(outfit.keyword_dm || 'LINK').trim();

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${baseStyles}
  .slide {
    background: #f5f3ef;
    color: #111318;
    display: flex;
    flex-direction: column;
    padding: 46px 54px 48px;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
  }
  .brand {
    font-size: 24px;
    font-weight: 900;
    letter-spacing: 3px;
    color: #111318;
  }
  .counter {
    background: #111318;
    color: #ffffff;
    font-size: 22px;
    font-weight: 800;
    padding: 10px 22px;
    border-radius: 999px;
  }
  .photo-card {
    flex: 1;
    background: #ffffff;
    border-radius: 32px;
    border: 1px solid #e5e0d8;
    box-shadow: 0 22px 50px rgba(17, 19, 24, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    padding: 42px;
    overflow: hidden;
  }
  .photo-card img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .type-badge {
    position: absolute;
    top: 28px; left: 28px;
    background: #111318;
    color: #d4a853;
    font-size: 22px;
    font-weight: 800;
    letter-spacing: 2px;
    padding: 12px 24px;
    border-radius: 12px;
  }
  .ml-badge {
    position: absolute;
    top: 28px; right: 28px;
    background: #fff4cc;
    color: #6b4e00;
    border: 1px solid #f0d77a;
    font-size: 20px;
    font-weight: 800;
    padding: 10px 20px;
    border-radius: 12px;
  }
  .info-card {
    margin-top: 30px;
    background: #111318;
    color: #ffffff;
    border-radius: 28px;
    padding: 34px 38px;
  }
  .info-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 24px;
    margin-bottom: 18px;
  }
  .title {
    font-size: 36px;
    line-height: 1.2;
    font-weight: 800;
    color: #ffffff;
    flex: 1;
  }
  .price-box {
    background: #d4a853;
    color: #111318;
    font-size: 38px;
    font-weight: 900;
    padding: 14px 26px;
    border-radius: 16px;
    white-space: nowrap;
  }
  .info-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 18px;
    border-top: 1px solid rgba(255,255,255,0.14);
    font-size: 22px;
    color: #cbd5e1;
  }
  .kw-hint { color: #facc15; font-weight: 800; }
</style></head>
<body>
  <div class="slide">
    <div class="header">
      <div class="brand">BUENA FACHA • ${escapeHtml(outfit.id_outfit)}</div>
      <div class="counter">${slideNum} / ${totalSlides}</div>
    </div>

    <div class="photo-card">
      <div class="type-badge">${escapeHtml(tipoLabel)}</div>
      <div class="ml-badge">Mercado Libre MX</div>
      ${imageSrc ? `<img src="${imageSrc}" />` : ''}
    </div>

    <div class="info-card">
      <div class="info-top">
        <div class="title">${escapeHtml(titulo)}</div>
        <div class="price-box">${escapeHtml(precioStr)}</div>
      </div>
      <div class="info-footer">
        <span>${color ? 'Color: ' + escapeHtml(color.charAt(0).toUpperCase() + color.slice(1)) : 'Prenda verificada'}</span>
        <span class="kw-hint">Comenta LINK o ${escapeHtml(keyword)} →</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Slide 6: Grid 2x2 de Accesorios y Detalles (reloj, cinturón, bufanda, calcetines...)
 */
function renderAccessoriesGridSlide({ items, slideNum, totalSlides, outfit }) {
  const cardsHtml = items.map((item) => `
    <div class="acc-card">
      <div class="acc-img-wrap">
        <div class="acc-type">${escapeHtml(formatTipo(item.tipo))}</div>
        ${item._imageSrc ? `<img src="${item._imageSrc}" />` : ''}
      </div>
      <div class="acc-meta">
        <div class="acc-title">${escapeHtml(shortenTitle(item, 44))}</div>
        <div class="acc-price">${escapeHtml(formatMxn(item.precio))}</div>
      </div>
    </div>
  `).join('');

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${baseStyles}
  .slide {
    background: #f5f3ef;
    color: #111318;
    display: flex;
    flex-direction: column;
    padding: 46px 50px 44px;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }
  .brand {
    font-size: 24px;
    font-weight: 900;
    letter-spacing: 3px;
    color: #111318;
  }
  .counter {
    background: #111318;
    color: #ffffff;
    font-size: 22px;
    font-weight: 800;
    padding: 10px 22px;
    border-radius: 999px;
  }
  .section-title {
    font-size: 44px;
    font-weight: 900;
    letter-spacing: -0.5px;
    margin-bottom: 6px;
  }
  .section-sub {
    font-size: 24px;
    color: #52525b;
    margin-bottom: 26px;
  }
  .grid {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: ${items.length <= 2 ? '1fr' : '1fr 1fr'};
    gap: 24px;
  }
  .acc-card {
    background: #ffffff;
    border-radius: 26px;
    border: 1px solid #e5e0d8;
    box-shadow: 0 14px 32px rgba(17,19,24,0.07);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .acc-img-wrap {
    flex: 1;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #ffffff;
    min-height: 0;
  }
  .acc-img-wrap img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .acc-type {
    position: absolute;
    top: 16px; left: 16px;
    background: #111318;
    color: #d4a853;
    font-size: 16px;
    font-weight: 800;
    letter-spacing: 1.5px;
    padding: 7px 14px;
    border-radius: 8px;
  }
  .acc-meta {
    background: #111318;
    color: #ffffff;
    padding: 20px 22px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .acc-title {
    font-size: 22px;
    line-height: 1.2;
    font-weight: 700;
    color: #f8fafc;
    min-height: 52px;
  }
  .acc-price {
    align-self: flex-start;
    background: #d4a853;
    color: #111318;
    font-size: 26px;
    font-weight: 900;
    padding: 8px 18px;
    border-radius: 10px;
  }
</style></head>
<body>
  <div class="slide">
    <div class="header">
      <div class="brand">BUENA FACHA • ${escapeHtml(outfit.id_outfit)}</div>
      <div class="counter">${slideNum} / ${totalSlides}</div>
    </div>
    <div class="section-title">Los detalles que elevan el look</div>
    <div class="section-sub">Accesorios y complementos incluidos en la misma colección</div>
    <div class="grid">${cardsHtml}</div>
  </div>
</body>
</html>`;
}

/**
 * Slide Final: Resumen de presupuesto + CTA masivo para disparar comentarios/DM
 */
function renderCtaSlide({ outfit, totalBaseMxn, totalCompletoMxn, countBase, totalPiezas, totalSlides, coverImageSrc }) {
  const keyword = String(outfit.keyword_dm || 'LINK').trim().toUpperCase();

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><style>
  ${baseStyles}
  .slide {
    background: linear-gradient(160deg, #111318 0%, #1b202b 100%);
    color: #ffffff;
    display: flex;
    flex-direction: column;
    padding: 52px 58px 54px;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 36px;
  }
  .brand {
    font-size: 24px;
    font-weight: 900;
    letter-spacing: 3px;
    color: #d4a853;
  }
  .counter {
    border: 1px solid rgba(255,255,255,0.24);
    color: #e2e8f0;
    font-size: 22px;
    font-weight: 700;
    padding: 10px 22px;
    border-radius: 999px;
  }
  .hero-row {
    display: flex;
    gap: 32px;
    align-items: center;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 28px;
    padding: 28px;
    margin-bottom: 36px;
  }
  .thumb {
    width: 240px;
    height: 300px;
    border-radius: 20px;
    object-fit: cover;
    object-position: center top;
    flex-shrink: 0;
    border: 2px solid rgba(212,168,83,0.45);
  }
  .summary {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .summary-label {
    font-size: 20px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #d4a853;
    text-transform: uppercase;
  }
  .summary-name {
    font-size: 38px;
    line-height: 1.15;
    font-weight: 900;
    color: #ffffff;
  }
  .price-list {
    margin-top: 8px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .price-item {
    display: flex;
    justify-content: space-between;
    font-size: 24px;
    color: #cbd5e1;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(255,255,255,0.1);
  }
  .price-item strong { color: #ffffff; font-weight: 800; }
  .cta-card {
    flex: 1;
    background: #d4a853;
    color: #111318;
    border-radius: 32px;
    padding: 44px 42px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
  }
  .cta-eyebrow {
    font-size: 24px;
    font-weight: 800;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 18px;
    color: #3f2e08;
  }
  .cta-headline {
    font-size: 52px;
    line-height: 1.12;
    font-weight: 900;
    margin-bottom: 26px;
  }
  .kw-pill-row {
    display: flex;
    gap: 18px;
    align-items: center;
    justify-content: center;
    margin-bottom: 26px;
  }
  .kw-pill {
    background: #111318;
    color: #ffffff;
    font-size: 46px;
    font-weight: 900;
    letter-spacing: 2px;
    padding: 18px 40px;
    border-radius: 18px;
  }
  .kw-or {
    font-size: 30px;
    font-weight: 800;
    color: #3f2e08;
  }
  .cta-sub {
    font-size: 27px;
    line-height: 1.35;
    font-weight: 700;
    color: #1f1909;
    max-width: 760px;
  }
  .footer-note {
    margin-top: 28px;
    text-align: center;
    font-size: 22px;
    color: #94a3b8;
    font-weight: 600;
  }
</style></head>
<body>
  <div class="slide">
    <div class="header">
      <div class="brand">BUENA FACHA</div>
      <div class="counter">${totalSlides} / ${totalSlides}</div>
    </div>

    <div class="hero-row">
      ${coverImageSrc ? `<img class="thumb" src="${coverImageSrc}" />` : ''}
      <div class="summary">
        <div class="summary-label">Resumen del Outfit</div>
        <div class="summary-name">${escapeHtml(outfit.nombre || outfit.id_outfit)}</div>
        <div class="price-list">
          ${totalBaseMxn > 0 ? `<div class="price-item"><span>${countBase} prendas principales</span><strong>${escapeHtml(formatMxn(totalBaseMxn))}</strong></div>` : ''}
          ${totalCompletoMxn > 0 ? `<div class="price-item"><span>Look completo (${totalPiezas} piezas)</span><strong>${escapeHtml(formatMxn(totalCompletoMxn))}</strong></div>` : ''}
        </div>
      </div>
    </div>

    <div class="cta-card">
      <div class="cta-eyebrow">¿Quieres los enlaces directos?</div>
      <div class="cta-headline">Comenta cualquiera de estas palabras:</div>
      <div class="kw-pill-row">
        <div class="kw-pill">LINK</div>
        <div class="kw-or">o</div>
        <div class="kw-pill">${escapeHtml(keyword)}</div>
      </div>
      <div class="cta-sub">Te mando automáticamente por mensaje privado la colección completa en Mercado Libre México 📩</div>
    </div>

    <div class="footer-note">Guarda este post para tu próxima compra • Precios sujetos a disponibilidad en Mercado Libre</div>
  </div>
</body>
</html>`;
}

module.exports = {
  renderCoverSlide,
  renderProductSlide,
  renderAccessoriesGridSlide,
  renderCtaSlide
};
