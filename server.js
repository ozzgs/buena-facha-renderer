const express = require('express');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const {
  renderCoverSlide,
  renderProductSlide,
  renderAccessoriesGridSlide,
  renderCtaSlide
} = require('./templates');

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = process.env.PORT || 3000;
const RENDER_SECRET = process.env.RENDER_SECRET || 'BUENA_FACHA_2026';
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || 'buena-facha';
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, '');

const CACHE_DIR = path.join(__dirname, 'public_cache');
if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });
app.use('/renders', express.static(CACHE_DIR));

const MAIN_TYPES = new Set([
  'abrigo', 'saco', 'chamarra', 'sobrecamisa', 'chaleco',
  'sueter', 'sudadera', 'camisa', 'playera', 'polo',
  'pantalon', 'jeans', 'bermuda', 'calzado'
]);

const TYPE_PRIORITY = {
  abrigo: 1, saco: 1, chamarra: 1, sobrecamisa: 1, chaleco: 2,
  sueter: 3, sudadera: 3, camisa: 3, polo: 3, playera: 4,
  pantalon: 5, jeans: 5, bermuda: 5,
  calzado: 6,
  reloj: 7, cinturon: 8, bufanda: 9, panuelo: 9, gorro: 9, corbata: 9, lentes: 9, calcetines: 10
};

let browserInstance = null;
async function getBrowser() {
  if (browserInstance && browserInstance.isConnected()) return browserInstance;
  browserInstance = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  return browserInstance;
}

async function fetchAsDataUri(url) {
  if (!url || !/^https?:\/\//i.test(url)) return '';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8'
      }
    });
    clearTimeout(timer);
    if (!res.ok) return url;
    const ct = (res.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${ct};base64,${buf.toString('base64')}`;
  } catch (e) {
    console.warn('No se pudo pre-descargar imagen:', url, e.message);
    return url;
  }
}

async function uploadToSupabase(storagePath, buffer) {
  const endpoint = `${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${storagePath}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'apikey': SUPABASE_SERVICE_ROLE_KEY,
      'Content-Type': 'image/jpeg',
      'x-upsert': 'true'
    },
    body: buffer
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase Storage HTTP ${res.status}: ${errText}`);
  }
  const ts = Date.now();
  return `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/${storagePath}?v=${ts}`;
}

function saveLocally(outfitSlug, fileName, buffer, req) {
  const dir = path.join(CACHE_DIR, outfitSlug);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, fileName), buffer);
  const base = PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`;
  return `${base}/renders/${outfitSlug}/${fileName}?v=${Date.now()}`;
}

function parsePrice(val) {
  const cleaned = String(val == null ? '' : val).replace(/[^0-9.]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function splitMainAndAccessories(prendas) {
  const normalized = prendas.map((p, idx) => ({
    ...p,
    _idx: idx,
    _tipo: String(p.tipo || '').trim().toLowerCase(),
    _precio: parsePrice(p.precio)
  }));

  normalized.sort((a, b) => {
    const pa = TYPE_PRIORITY[a._tipo] || 50;
    const pb = TYPE_PRIORITY[b._tipo] || 50;
    return pa !== pb ? pa - pb : a._idx - b._idx;
  });

  const mainCandidates = normalized.filter(p => MAIN_TYPES.has(p._tipo));
  const accCandidates = normalized.filter(p => !MAIN_TYPES.has(p._tipo));

  // Hasta 4 prendas principales con tarjeta individual
  const mainItems = mainCandidates.slice(0, 4);
  const overflowMain = mainCandidates.slice(4);
  const accItems = [...overflowMain, ...accCandidates];

  // Si no hubo tipos conocidos, toma las primeras 4 como principales
  if (mainItems.length === 0 && normalized.length > 0) {
    return {
      mainItems: normalized.slice(0, 4),
      accItems: normalized.slice(4)
    };
  }

  return { mainItems, accItems };
}

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'buena-facha-carousel-renderer',
    supabase_configured: Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY)
  });
});

app.post('/render-carousel', async (req, res) => {
  const token = req.headers['x-render-token'] || req.body?.token || '';
  if (RENDER_SECRET && token !== RENDER_SECRET) {
    return res.status(401).json({ ok: false, error: 'Token inválido' });
  }

  const outfit = req.body?.outfit || {};
  const prendasRaw = Array.isArray(req.body?.prendas) ? req.body.prendas : [];
  const hookTitulo = String(req.body?.hook_portada || outfit.nombre || 'Outfit completo en Mercado Libre').trim();

  if (!outfit.id_outfit || !outfit.imagen_url) {
    return res.status(400).json({ ok: false, error: 'Falta outfit.id_outfit o outfit.imagen_url' });
  }

  const outfitSlug = String(outfit.id_outfit).toLowerCase().replace(/[^a-z0-9_-]/g, '');

  let context = null;
  try {
    // 1. Pre-descargar portada y fotos de prendas en paralelo (soporta WebP nativamente)
    const coverImageSrc = await fetchAsDataUri(outfit.imagen_url);
    const prendasWithImg = await Promise.all(
      prendasRaw.map(async (p) => ({
        ...p,
        _imageSrc: await fetchAsDataUri(p.foto_url)
      }))
    );

    const { mainItems, accItems } = splitMainAndAccessories(prendasWithImg);

    const totalBaseMxn = mainItems.reduce((acc, p) => acc + p._precio, 0);
    const totalCompletoMxn = prendasWithImg.reduce((acc, p) => acc + parsePrice(p.precio), 0);
    const preciosValidos = prendasWithImg.map(p => parsePrice(p.precio)).filter(v => v > 0);
    const minPrecioMxn = preciosValidos.length > 0 ? Math.min(...preciosValidos) : 0;

    // Agrupar accesorios en bloques de hasta 4 (grid 2x2)
    const accChunks = [];
    for (let i = 0; i < accItems.length; i += 4) {
      accChunks.push(accItems.slice(i, i + 4));
    }

    // Límite seguro de 10 slides para Instagram/Facebook
    const totalSlides = Math.min(10, 1 + mainItems.length + accChunks.length + 1);
    const htmlSpecs = [];

    // Slide 1: Portada
    htmlSpecs.push({
      tipo: 'portada',
      html: renderCoverSlide({
        outfit,
        hookTitulo,
        minPrecioMxn,
        totalPiezas: prendasWithImg.length || mainItems.length,
        totalSlides,
        coverImageSrc
      })
    });

    // Slides 2..N: Prendas principales
    for (const item of mainItems) {
      if (htmlSpecs.length >= totalSlides - 1) break;
      htmlSpecs.push({
        tipo: 'prenda_' + (item._tipo || 'item'),
        html: renderProductSlide({
          item,
          slideNum: htmlSpecs.length + 1,
          totalSlides,
          outfit,
          imageSrc: item._imageSrc
        })
      });
    }

    // Slides de Accesorios (grid 2x2)
    for (const chunk of accChunks) {
      if (htmlSpecs.length >= totalSlides - 1) break;
      htmlSpecs.push({
        tipo: 'accesorios',
        html: renderAccessoriesGridSlide({
          items: chunk,
          slideNum: htmlSpecs.length + 1,
          totalSlides,
          outfit
        })
      });
    }

    // Slide final: CTA
    htmlSpecs.push({
      tipo: 'cta',
      html: renderCtaSlide({
        outfit,
        totalBaseMxn,
        totalCompletoMxn,
        countBase: mainItems.length,
        totalPiezas: prendasWithImg.length,
        totalSlides,
        coverImageSrc
      })
    });

    // 2. Renderizar cada HTML a JPEG 1080x1350 (formato exigido por Instagram Graph API)
    const browser = await getBrowser();
    context = await browser.newContext({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
    const page = await context.newPage();

    const slidesOut = [];
    const useSupabase = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

    for (let i = 0; i < htmlSpecs.length; i++) {
      const spec = htmlSpecs[i];
      await page.setContent(spec.html, { waitUntil: 'load', timeout: 20000 });
      const buffer = await page.screenshot({ type: 'jpeg', quality: 92 });

      const fileName = `slide-${i + 1}.jpg`;
      let publicUrl = '';
      if (useSupabase) {
        const storagePath = `carruseles/${outfitSlug}/${fileName}`;
        publicUrl = await uploadToSupabase(storagePath, buffer);
      } else {
        publicUrl = saveLocally(outfitSlug, fileName, buffer, req);
      }

      slidesOut.push({
        index: i + 1,
        tipo: spec.tipo,
        url: publicUrl
      });
    }

    return res.json({
      ok: true,
      id_outfit: outfit.id_outfit,
      storage: useSupabase ? 'supabase' : 'local_railway',
      total_base_mxn: Math.round(totalBaseMxn),
      total_completo_mxn: Math.round(totalCompletoMxn),
      min_precio_mxn: Math.round(minPrecioMxn),
      slides_count: slidesOut.length,
      slides: slidesOut
    });
  } catch (err) {
    console.error('Error render-carousel:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Error al renderizar carrusel' });
  } finally {
    if (context) await context.close().catch(() => {});
  }
});

app.listen(PORT, () => {
  console.log(`Buena Facha Carousel Renderer escuchando en puerto ${PORT}`);
});
