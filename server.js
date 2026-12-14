const express = require('express');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, execFileSync } = require('child_process');
const { promisify } = require('util');
const { chromium } = require('playwright');
const {
  renderCoverSlide,
  renderProductSlide,
  renderAccessoriesGridSlide,
  renderCtaSlide
} = require('./templates');
const {
  renderReelBackground,
  renderReelHeroFrame,
  renderReelFrameOverlay,
  renderReelHookOverlay,
  renderReelPricesOverlay,
  renderReelCtaOverlay,
  renderReelCover
} = require('./reelTemplates');

const execFileAsync = promisify(execFile);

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

const AUDIO_DIR = path.join(__dirname, 'audio');
let lastAudioTrack = '';

function listAudioTracks() {
  if (!fs.existsSync(AUDIO_DIR)) return [];
  return fs
    .readdirSync(AUDIO_DIR)
    .filter((f) => /\.(mp3|wav|m4a|aac)$/i.test(f))
    .sort()
    .map((f) => path.join(AUDIO_DIR, f));
}

function pickAudioTrack() {
  const tracks = listAudioTracks();
  if (tracks.length === 0) return null;
  if (tracks.length === 1) return tracks[0];
  const candidates = tracks.filter((t) => t !== lastAudioTrack);
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] || tracks[0];
  lastAudioTrack = chosen;
  return chosen;
}

function checkFfmpegAvailable() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return true;
  } catch (_e) {
    return false;
  }
}

const FFMPEG_OK = checkFfmpegAvailable();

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

async function uploadToSupabase(storagePath, buffer, contentType = 'image/jpeg') {
  const endpoint = `${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${storagePath}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'apikey': SUPABASE_SERVICE_ROLE_KEY,
      'Content-Type': contentType,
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

function saveLocally(subDir, fileName, buffer, req) {
  const dir = path.join(CACHE_DIR, subDir);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, fileName), buffer);
  const base = PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`;
  return `${base}/renders/${subDir}/${fileName}?v=${Date.now()}`;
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

  const mainCandidates = normalized.filter((p) => MAIN_TYPES.has(p._tipo));
  const accCandidates = normalized.filter((p) => !MAIN_TYPES.has(p._tipo));

  const mainItems = mainCandidates.slice(0, 4);
  const overflowMain = mainCandidates.slice(4);
  const accItems = [...overflowMain, ...accCandidates];

  if (mainItems.length === 0 && normalized.length > 0) {
    return {
      mainItems: normalized.slice(0, 4),
      accItems: normalized.slice(4)
    };
  }

  return { mainItems, accItems };
}

function verifyToken(req, res) {
  const token = req.headers['x-render-token'] || req.body?.token || '';
  if (RENDER_SECRET && token !== RENDER_SECRET) {
    res.status(401).json({ ok: false, error: 'Token inválido' });
    return false;
  }
  return true;
}

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'buena-facha-reel-renderer',
    version: '2.0.0',
    supabase_configured: Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY),
    ffmpeg_available: FFMPEG_OK,
    audio_tracks_count: listAudioTracks().length
  });
});

/**
 * ENDPOINT PRINCIPAL: POST /render-reel
 * Genera un Reel vertical 9:16 (1080x1920, 7.5s, 30fps, H.264 + AAC) usando SOLO tu imagen principal (imagen_url)
 * + zoom suave + precios limpios en 3 tiempos + música libre de derechos rotativa + cover JPEG 9:16.
 */
app.post('/render-reel', async (req, res) => {
  if (!verifyToken(req, res)) return;
  if (!FFMPEG_OK) {
    return res.status(500).json({ ok: false, error: 'ffmpeg no está instalado en el contenedor' });
  }

  const outfit = req.body?.outfit || {};
  const prendasRaw = Array.isArray(req.body?.prendas) ? req.body.prendas : [];
  const hookTitulo = String(req.body?.hook_portada || outfit.nombre || 'Outfit completo en Mercado Libre').trim();

  if (!outfit.id_outfit || !outfit.imagen_url) {
    return res.status(400).json({ ok: false, error: 'Falta outfit.id_outfit o outfit.imagen_url' });
  }

  const outfitSlug = String(outfit.id_outfit).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bf-reel-'));
  let context = null;

  try {
    // 1. Pre-descargar únicamente tu imagen principal del look (cero fotos recortadas de ML)
    const coverImageSrc = await fetchAsDataUri(outfit.imagen_url);
    const { mainItems, accItems } = splitMainAndAccessories(prendasRaw);

    const totalBaseMxn = mainItems.reduce((acc, p) => acc + p._precio, 0);
    const totalCompletoMxn = prendasRaw.reduce((acc, p) => acc + parsePrice(p.precio), 0);
    const preciosValidos = prendasRaw.map((p) => parsePrice(p.precio)).filter((v) => v > 0);
    const minPrecioMxn = preciosValidos.length > 0 ? Math.min(...preciosValidos) : 0;
    const accPrecios = accItems.map((p) => p._precio).filter((v) => v > 0);
    const minAccPrecio = accPrecios.length > 0 ? Math.min(...accPrecios) : 0;
    const totalPiezas = prendasRaw.length || mainItems.length || 8;

    const bgPath = path.join(tmpDir, 'bg.jpg');
    const heroPath = path.join(tmpDir, 'hero.jpg');
    const framePath = path.join(tmpDir, 'frame.png');
    const hookPath = path.join(tmpDir, 'hook.png');
    const pricesPath = path.join(tmpDir, 'prices.png');
    const ctaPath = path.join(tmpDir, 'cta.png');
    const coverPath = path.join(tmpDir, 'cover.jpg');
    const outMp4Path = path.join(tmpDir, 'reel.mp4');

    // 2. Renderizar capas nítidas con Playwright
    const browser = await getBrowser();
    context = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const page = await context.newPage();

    // 2a. Fondo ambiental 1080x1920
    await page.setContent(renderReelBackground({ coverImageSrc }), { waitUntil: 'load', timeout: 20000 });
    await page.screenshot({ path: bgPath, type: 'jpeg', quality: 90 });

    // 2b. Portada estática 1080x1920 para Instagram cover_url
    await page.setContent(
      renderReelCover({ outfit, hookTitulo, minPrecioMxn, totalPiezas, coverImageSrc }),
      { waitUntil: 'load', timeout: 20000 }
    );
    await page.screenshot({ path: coverPath, type: 'jpeg', quality: 92 });

    // 2c. Capas PNG transparentes (1080x1920)
    await page.setContent(renderReelFrameOverlay({ outfit }), { waitUntil: 'load', timeout: 15000 });
    await page.screenshot({ path: framePath, type: 'png', omitBackground: true });

    await page.setContent(
      renderReelHookOverlay({ outfit, hookTitulo, minPrecioMxn, totalPiezas }),
      { waitUntil: 'load', timeout: 15000 }
    );
    await page.screenshot({ path: hookPath, type: 'png', omitBackground: true });

    await page.setContent(
      renderReelPricesOverlay({ mainItems, accCount: accItems.length, minAccPrecio, totalBaseMxn }),
      { waitUntil: 'load', timeout: 15000 }
    );
    await page.screenshot({ path: pricesPath, type: 'png', omitBackground: true });

    await page.setContent(renderReelCtaOverlay({ outfit, totalPiezas }), { waitUntil: 'load', timeout: 15000 });
    await page.screenshot({ path: ctaPath, type: 'png', omitBackground: true });

    // 2d. Hero 4:5 supersampled (1620x2025) para zoom fluido sin perder nitidez
    await page.setViewportSize({ width: 1620, height: 2025 });
    await page.setContent(renderReelHeroFrame({ coverImageSrc }), { waitUntil: 'load', timeout: 20000 });
    await page.screenshot({ path: heroPath, type: 'jpeg', quality: 94 });

    await context.close();
    context = null;

    // 3. Seleccionar pista de audio libre de derechos (o sintetizar respaldo silencioso/ambiente si no hay carpeta)
    const audioTrackPath = pickAudioTrack();
    const audioTrackName = audioTrackPath ? path.basename(audioTrackPath) : 'synthetic_ambient';

    const audioInputArgs = audioTrackPath
      ? ['-stream_loop', '-1', '-i', audioTrackPath]
      : ['-f', 'lavfi', '-i', 'sine=frequency=220:duration=7.5'];

    const audioFilter = audioTrackPath
      ? `[6:a]atrim=0:7.5,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.35,afade=t=out:st=6.7:d=0.8,volume=0.42[aout]`
      : `[6:a]atrim=0:7.5,volume=0.02[aout]`;

    // 4. Ensamblar MP4 H.264 1080x1920 30fps (7.5s = 225 frames) con ffmpeg
    const filterComplex = [
      `[1:v]zoompan=z='1+0.07*(on/225)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=225:s=1080x1350:fps=30[hero]`,
      `[0:v][hero]overlay=x=0:y=215:shortest=1[v0]`,
      `[v0][2:v]overlay=0:0:shortest=1[base]`,
      `[3:v]format=rgba,fade=t=in:st=0:d=0.25:alpha=1,fade=t=out:st=2.15:d=0.3:alpha=1[ov1]`,
      `[4:v]format=rgba,fade=t=in:st=2.30:d=0.3:alpha=1,fade=t=out:st=5.10:d=0.3:alpha=1[ov2]`,
      `[5:v]format=rgba,fade=t=in:st=5.25:d=0.3:alpha=1[ov3]`,
      `[base][ov1]overlay=0:0:enable='between(t,0,2.50)'[s1]`,
      `[s1][ov2]overlay=0:0:enable='between(t,2.25,5.45)'[s2]`,
      `[s2][ov3]overlay=0:0:enable='between(t,5.20,7.50)',format=yuv420p[vout]`,
      audioFilter
    ].join(';');

    const ffmpegArgs = [
      '-y',
      '-loop', '1', '-framerate', '30', '-t', '7.5', '-i', bgPath,
      '-i', heroPath,
      '-loop', '1', '-framerate', '30', '-t', '7.5', '-i', framePath,
      '-loop', '1', '-framerate', '30', '-t', '7.5', '-i', hookPath,
      '-loop', '1', '-framerate', '30', '-t', '7.5', '-i', pricesPath,
      '-loop', '1', '-framerate', '30', '-t', '7.5', '-i', ctaPath,
      ...audioInputArgs,
      '-filter_complex', filterComplex,
      '-map', '[vout]',
      '-map', '[aout]',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '21',
      '-profile:v', 'high',
      '-level', '4.0',
      '-r', '30',
      '-g', '60',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-ar', '44100',
      '-ac', '2',
      '-movflags', '+faststart',
      '-t', '7.5',
      outMp4Path
    ];

    await execFileAsync('ffmpeg', ffmpegArgs, { timeout: 120000, maxBuffer: 10 * 1024 * 1024 });

    // 5. Subir MP4 + Cover JPEG a Supabase Storage (o caché local si no está configurado)
    const mp4Buf = fs.readFileSync(outMp4Path);
    const coverBuf = fs.readFileSync(coverPath);
    const useSupabase = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

    let videoUrl = '';
    let coverUrl = '';

    if (useSupabase) {
      videoUrl = await uploadToSupabase(`reels/${outfitSlug}/reel.mp4`, mp4Buf, 'video/mp4');
      coverUrl = await uploadToSupabase(`reels/${outfitSlug}/cover.jpg`, coverBuf, 'image/jpeg');
    } else {
      videoUrl = saveLocally(`reels_${outfitSlug}`, 'reel.mp4', mp4Buf, req);
      coverUrl = saveLocally(`reels_${outfitSlug}`, 'cover.jpg', coverBuf, req);
    }

    return res.json({
      ok: true,
      id_outfit: outfit.id_outfit,
      storage: useSupabase ? 'supabase' : 'local_railway',
      video_url: videoUrl,
      cover_url: coverUrl,
      duration_sec: 7.5,
      size_bytes: mp4Buf.length,
      audio_track: audioTrackName,
      total_base_mxn: Math.round(totalBaseMxn),
      total_completo_mxn: Math.round(totalCompletoMxn),
      min_precio_mxn: Math.round(minPrecioMxn)
    });
  } catch (err) {
    console.error('Error render-reel:', err);
    return res.status(500).json({ ok: false, error: err.stderr ? String(err.stderr).slice(-400) : (err.message || 'Error al renderizar reel') });
  } finally {
    if (context) await context.close().catch(() => {});
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

/**
 * ENDPOINT LEGADO CONSERVADO: POST /render-carousel
 */
app.post('/render-carousel', async (req, res) => {
  if (!verifyToken(req, res)) return;

  const outfit = req.body?.outfit || {};
  const prendasRaw = Array.isArray(req.body?.prendas) ? req.body.prendas : [];
  const hookTitulo = String(req.body?.hook_portada || outfit.nombre || 'Outfit completo en Mercado Libre').trim();

  if (!outfit.id_outfit || !outfit.imagen_url) {
    return res.status(400).json({ ok: false, error: 'Falta outfit.id_outfit o outfit.imagen_url' });
  }

  const outfitSlug = String(outfit.id_outfit).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  let context = null;
  try {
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
    const preciosValidos = prendasWithImg.map((p) => parsePrice(p.precio)).filter((v) => v > 0);
    const minPrecioMxn = preciosValidos.length > 0 ? Math.min(...preciosValidos) : 0;

    const accChunks = [];
    for (let i = 0; i < accItems.length; i += 4) accChunks.push(accItems.slice(i, i + 4));

    const totalSlides = Math.min(10, 1 + mainItems.length + accChunks.length + 1);
    const htmlSpecs = [];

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
      const publicUrl = useSupabase
        ? await uploadToSupabase(`carruseles/${outfitSlug}/${fileName}`, buffer, 'image/jpeg')
        : saveLocally(outfitSlug, fileName, buffer, req);

      slidesOut.push({ index: i + 1, tipo: spec.tipo, url: publicUrl });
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
  console.log(`Buena Facha Reel Renderer v2.0 escuchando en puerto ${PORT} (ffmpeg=${FFMPEG_OK}, tracks=${listAudioTracks().length})`);
});
