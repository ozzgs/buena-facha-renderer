const express = require('express');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');
const {
  buildAmbientBgHtml,
  buildReelProHtml,
  buildReelTop3Html,
  buildProCoverHtml
} = require('./sceneTemplates');
const { buildPreviewStudioHtml } = require('./previewUi');

const app = express();
app.use(express.json({ limit: '12mb' }));

const PORT = process.env.PORT || 3000;
const RENDER_SECRET = process.env.RENDER_SECRET || 'BUENA_FACHA_2026';
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || 'buena-facha';
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, '');
const REEL_FPS = Math.min(30, Math.max(24, parseInt(process.env.REEL_FPS || '24', 10) || 24));
const LOGO_WATERMARK_URL = (process.env.LOGO_WATERMARK_URL || 'https://byieyxrcfqgvxhgqpzic.supabase.co/storage/v1/object/public/buena-facha/assets/BuenaFacha_Logo.jpg').trim();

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

const EXCLUDED_TYPES = new Set(['calcetines', 'calcetin', 'calcetas', 'socks', 'medias']);

const TYPE_PRIORITY = {
  abrigo: 1, saco: 1, chamarra: 1, sobrecamisa: 1, chaleco: 2,
  sueter: 3, sudadera: 3, camisa: 3, polo: 3, playera: 4,
  pantalon: 5, jeans: 5, bermuda: 5,
  calzado: 6, botas: 6, tenis: 6,
  reloj: 7, cinturon: 8, bolso: 8, lentes: 9, gorro: 9, gorra: 9, bufanda: 9, panuelo: 9, corbata: 9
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

// Cola ligera para evitar 2 renders simultáneos que saturen la RAM de Railway
let renderQueue = Promise.resolve();
function enqueueRender(taskFn) {
  const next = renderQueue.then(taskFn, taskFn);
  renderQueue = next.catch(() => {});
  return next;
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

let cachedLogoDataUri = '';
let cachedLogoAt = 0;
async function getLogoDataUri() {
  if (!LOGO_WATERMARK_URL || !/^https?:\/\//i.test(LOGO_WATERMARK_URL)) return '';
  if (cachedLogoDataUri && Date.now() - cachedLogoAt < 3600000) return cachedLogoDataUri;
  const uri = await fetchAsDataUri(LOGO_WATERMARK_URL);
  if (uri && uri.startsWith('data:')) {
    cachedLogoDataUri = uri;
    cachedLogoAt = Date.now();
    return uri;
  }
  return LOGO_WATERMARK_URL;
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
  return `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/${storagePath}?v=${Date.now()}`;
}

function saveLocally(subDir, fileName, buffer, req) {
  const dir = path.join(CACHE_DIR, subDir);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, fileName), buffer);
  const base = PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`;
  return `${base}/renders/${subDir}/${fileName}?v=${Date.now()}`;
}

function filterVisibleItems(prendasRaw) {
  return (Array.isArray(prendasRaw) ? prendasRaw : [])
    .filter((p) => {
      const t = String(p.tipo || '').trim().toLowerCase();
      const name = String(p.pieza || p.nombre_producto || '').trim().toLowerCase();
      if (EXCLUDED_TYPES.has(t)) return false;
      if (/\bcalcet(in|ines|as?)\b/i.test(name)) return false;
      return true;
    })
    .map((p, idx) => ({
      ...p,
      _idx: idx,
      _tipo: String(p.tipo || '').trim().toLowerCase()
    }))
    .sort((a, b) => {
      const pa = TYPE_PRIORITY[a._tipo] || 50;
      const pb = TYPE_PRIORITY[b._tipo] || 50;
      return pa !== pb ? pa - pb : a._idx - b._idx;
    });
}

function verifyToken(req, res) {
  const token = req.headers['x-render-token'] || req.body?.token || '';
  if (RENDER_SECRET && token !== RENDER_SECRET) {
    res.status(401).json({ ok: false, error: 'Token inválido' });
    return false;
  }
  return true;
}

async function waitFontsSafe(page) {
  await page.evaluate(() => Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise((r) => setTimeout(r, 3000))
  ])).catch(() => {});
}

/**
 * Pre-hornea el fondo difuminado 1080x1920 una sola vez (evita recalcular blur en cada frame)
 */
async function bakeBlurredBg(page, imageSrc) {
  if (!imageSrc) return '';
  await page.setContent(buildAmbientBgHtml({ imageSrc }), { waitUntil: 'load', timeout: 20000 });
  const buf = await page.screenshot({ type: 'jpeg', quality: 82 });
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

/**
 * MOTOR PRINCIPAL (Opción 2):
 * Avanza window.__seek(t) cuadro por cuadro en Chromium y envía los JPEG directo a stdin de FFmpeg.
 */
async function renderAnimatedHtmlToMp4({ page, html, durationSec, fps, audioTrackPath, outMp4Path }) {
  await page.setContent(html, { waitUntil: 'load', timeout: 25000 });
  await waitFontsSafe(page);

  const totalFrames = Math.round(durationSec * fps);
  const fadeOutStart = Math.max(0.5, Number((durationSec - 0.85).toFixed(2)));

  const audioInputArgs = audioTrackPath
    ? ['-stream_loop', '-1', '-i', audioTrackPath]
    : ['-f', 'lavfi', '-i', `sine=frequency=220:duration=${durationSec}`];

  const audioFilter = audioTrackPath
    ? `[1:a]atrim=0:${durationSec},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.25,afade=t=out:st=${fadeOutStart}:d=0.85,volume=0.45[aout]`
    : `[1:a]atrim=0:${durationSec},volume=0.02[aout]`;

  const ffmpegArgs = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-framerate', String(fps),
    '-i', 'pipe:0',
    ...audioInputArgs,
    '-filter_complex', audioFilter,
    '-map', '0:v:0',
    '-map', '[aout]',
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '20',
    '-profile:v', 'high',
    '-level', '4.0',
    '-r', String(fps),
    '-g', String(fps * 2),
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '128k',
    '-ar', '44100',
    '-ac', '2',
    '-movflags', '+faststart',
    '-t', String(durationSec),
    outMp4Path
  ];

  const ff = spawn('ffmpeg', ffmpegArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let stderrLog = '';
  ff.stderr.on('data', (chunk) => {
    stderrLog += chunk.toString();
    if (stderrLog.length > 6000) stderrLog = stderrLog.slice(-6000);
  });
  ff.stdin.on('error', () => {});

  const exitPromise = new Promise((resolve, reject) => {
    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg salió con código ${code}: ${stderrLog.slice(-500)}`));
    });
  });

  try {
    for (let f = 0; f < totalFrames; f++) {
      const t = f / fps;
      await page.evaluate((sec) => window.__seek(sec), t);
      const frameBuf = await page.screenshot({ type: 'jpeg', quality: 88 });
      if (!ff.stdin.writable) break;
      const ok = ff.stdin.write(frameBuf);
      if (!ok) {
        await new Promise((r) => ff.stdin.once('drain', r));
      }
    }
  } finally {
    if (ff.stdin.writable) ff.stdin.end();
  }

  await exitPromise;
}

// =============================================================================
// RUTAS DE SALUD Y VISTA PREVIA INTERACTIVA
// =============================================================================

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'buena-facha-reel-renderer',
    version: '4.3.0',
    logo_configured: Boolean(LOGO_WATERMARK_URL),
    engine: 'html-animated-frame-pipe',
    fps: REEL_FPS,
    supabase_configured: Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY),
    ffmpeg_available: FFMPEG_OK,
    audio_tracks_count: listAudioTracks().length,
    preview_url: '/preview',
    endpoints: ['/preview', '/render-reel-pro', '/render-reel-top3', '/render-reel']
  });
});

app.get('/preview', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(buildPreviewStudioHtml());
});

app.post('/preview/scene', (req, res) => {
  const mode = String(req.body?.mode || 'pro').toLowerCase();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (mode === 'top3') {
    const outfits = (Array.isArray(req.body?.outfits) ? req.body.outfits : []).slice(0, 3).map((o) => ({
      ...o,
      _img: o.imagen_url || '',
      _bgBlur: ''
    }));
    return res.send(buildReelTop3Html({
      outfits,
      hookTitulo: String(req.body?.hook_titulo || '¿Cuál usarías? 1, 2 o 3'),
      logoSrc: LOGO_WATERMARK_URL,
      previewMode: true
    }));
  }
  const outfit = req.body?.outfit || {};
  const visibleItems = filterVisibleItems(req.body?.prendas || []);
  return res.send(buildReelProHtml({
    outfit,
    visibleItems,
    hookTitulo: String(req.body?.hook_portada || outfit.nombre || 'Cómo elevar tu estilo hoy'),
    imageSrc: outfit.imagen_url || '',
    bgBlurSrc: '',
    logoSrc: LOGO_WATERMARK_URL,
    previewMode: true
  }));
});

// =============================================================================
// ENDPOINT 1: POST /render-reel-pro (y alias /render-reel)
// =============================================================================

async function handleRenderReelPro(req, res) {
  if (!verifyToken(req, res)) return;
  if (!FFMPEG_OK) {
    return res.status(500).json({ ok: false, error: 'ffmpeg no está instalado en el contenedor' });
  }

  const outfit = req.body?.outfit || {};
  const prendasRaw = Array.isArray(req.body?.prendas) ? req.body.prendas : [];
  const hookTitulo = String(req.body?.hook_portada || outfit.nombre || 'Cómo elevar tu estilo hoy').trim();

  if (!outfit.id_outfit || !outfit.imagen_url) {
    return res.status(400).json({ ok: false, error: 'Falta outfit.id_outfit o outfit.imagen_url' });
  }

  const startedAt = Date.now();
  const outfitSlug = String(outfit.id_outfit).toLowerCase().replace(/[^a-z0-9_-]/g, '');

  try {
    const result = await enqueueRender(async () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bf-v4-pro-'));
      let context = null;
      try {
        const [imageSrc, logoSrc] = await Promise.all([fetchAsDataUri(outfit.imagen_url), getLogoDataUri()]);
        const visibleItems = filterVisibleItems(prendasRaw);
        const visibleCount = visibleItems.length || 6;

        const browser = await getBrowser();
        context = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
        const page = await context.newPage();

        // 1. Pre-hornear fondo difuminado una sola vez
        const bgBlurSrc = await bakeBlurredBg(page, imageSrc);

        // 2. Portada estática 9:16 editorial
        const coverPath = path.join(tmpDir, 'cover.jpg');
        await page.setContent(
          buildProCoverHtml({ outfit, hookTitulo, visibleCount, imageSrc, bgBlurSrc }),
          { waitUntil: 'load', timeout: 20000 }
        );
        await waitFontsSafe(page);
        await page.screenshot({ path: coverPath, type: 'jpeg', quality: 92 });

        // 3. Renderizar escena HTML animada cuadro por cuadro -> MP4
        const outMp4Path = path.join(tmpDir, 'reel.mp4');
        const audioTrackPath = pickAudioTrack();
        const audioTrackName = audioTrackPath ? path.basename(audioTrackPath) : 'synthetic_ambient';
        const sceneHtml = buildReelProHtml({
          outfit,
          visibleItems,
          hookTitulo,
          imageSrc,
          bgBlurSrc,
          logoSrc,
          previewMode: false
        });

        await renderAnimatedHtmlToMp4({
          page,
          html: sceneHtml,
          durationSec: 8.0,
          fps: REEL_FPS,
          audioTrackPath,
          outMp4Path
        });

        const mp4Buf = fs.readFileSync(outMp4Path);
        const coverBuf = fs.readFileSync(coverPath);
        const useSupabase = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

        const videoUrl = useSupabase
          ? await uploadToSupabase(`reels/${outfitSlug}/reel-pro.mp4`, mp4Buf, 'video/mp4')
          : saveLocally(`reels_${outfitSlug}`, 'reel-pro.mp4', mp4Buf, req);

        const coverUrl = useSupabase
          ? await uploadToSupabase(`reels/${outfitSlug}/cover-pro.jpg`, coverBuf, 'image/jpeg')
          : saveLocally(`reels_${outfitSlug}`, 'cover-pro.jpg', coverBuf, req);

        return {
          ok: true,
          mode: 'reel_pro',
          engine: 'v4-animated-html',
          fps: REEL_FPS,
          render_ms: Date.now() - startedAt,
          id_outfit: outfit.id_outfit,
          storage: useSupabase ? 'supabase' : 'local_railway',
          video_url: videoUrl,
          cover_url: coverUrl,
          duration_sec: 8.0,
          size_bytes: mp4Buf.length,
          audio_track: audioTrackName,
          visible_items_count: visibleCount
        };
      } finally {
        if (context) await context.close().catch(() => {});
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });

    return res.json(result);
  } catch (err) {
    console.error('Error render-reel-pro v4:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Error al renderizar reel pro v4' });
  }
}

app.post('/render-reel-pro', handleRenderReelPro);
app.post('/render-reel', handleRenderReelPro);

// =============================================================================
// ENDPOINT 2: POST /render-reel-top3
// =============================================================================

app.post('/render-reel-top3', async (req, res) => {
  if (!verifyToken(req, res)) return;
  if (!FFMPEG_OK) {
    return res.status(500).json({ ok: false, error: 'ffmpeg no está instalado en el contenedor' });
  }

  const outfitsRaw = Array.isArray(req.body?.outfits) ? req.body.outfits.slice(0, 3) : [];
  const hookTitulo = String(req.body?.hook_titulo || '¿Cuál usarías? 1, 2 o 3').trim();

  if (outfitsRaw.length < 3 || outfitsRaw.some((o) => !o.imagen_url)) {
    return res.status(400).json({ ok: false, error: 'Se requieren 3 outfits con imagen_url válida' });
  }

  const startedAt = Date.now();
  const slug = outfitsRaw.map((o) => String(o.id_outfit || 'x').toLowerCase().replace(/[^a-z0-9]/g, '')).join('_');

  try {
    const result = await enqueueRender(async () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bf-v4-top3-'));
      let context = null;
      try {
        const outfitsData = await Promise.all(
          outfitsRaw.map(async (o) => ({
            ...o,
            _img: await fetchAsDataUri(o.imagen_url),
            _bgBlur: ''
          }))
        );

        const browser = await getBrowser();
        context = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
        const page = await context.newPage();

        // Pre-hornear los 3 fondos difuminados una sola vez
        for (let i = 0; i < outfitsData.length; i++) {
          outfitsData[i]._bgBlur = await bakeBlurredBg(page, outfitsData[i]._img);
        }

        const logoSrc = await getLogoDataUri();
        const sceneHtml = buildReelTop3Html({
          outfits: outfitsData,
          hookTitulo,
          logoSrc,
          previewMode: false
        });

        const outMp4Path = path.join(tmpDir, 'top3.mp4');
        const coverPath = path.join(tmpDir, 'cover.jpg');
        const audioTrackPath = pickAudioTrack();
        const audioTrackName = audioTrackPath ? path.basename(audioTrackPath) : 'synthetic_ambient';

        await renderAnimatedHtmlToMp4({
          page,
          html: sceneHtml,
          durationSec: 10.5,
          fps: REEL_FPS,
          audioTrackPath,
          outMp4Path
        });

        // Capturar portada limpia directamente en el cuadro del Split 3 columnas (t = 9.2s)
        await page.evaluate(() => window.__seek(9.2));
        await page.screenshot({ path: coverPath, type: 'jpeg', quality: 92 });

        const mp4Buf = fs.readFileSync(outMp4Path);
        const coverBuf = fs.readFileSync(coverPath);
        const useSupabase = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

        const videoUrl = useSupabase
          ? await uploadToSupabase(`reels/top3_${slug}/reel.mp4`, mp4Buf, 'video/mp4')
          : saveLocally(`reels_top3_${slug}`, 'reel.mp4', mp4Buf, req);

        const coverUrl = useSupabase
          ? await uploadToSupabase(`reels/top3_${slug}/cover.jpg`, coverBuf, 'image/jpeg')
          : saveLocally(`reels_top3_${slug}`, 'cover.jpg', coverBuf, req);

        return {
          ok: true,
          mode: 'reel_top3',
          engine: 'v4-animated-html',
          fps: REEL_FPS,
          render_ms: Date.now() - startedAt,
          outfits: outfitsRaw.map((o) => o.id_outfit),
          storage: useSupabase ? 'supabase' : 'local_railway',
          video_url: videoUrl,
          cover_url: coverUrl,
          duration_sec: 10.5,
          size_bytes: mp4Buf.length,
          audio_track: audioTrackName
        };
      } finally {
        if (context) await context.close().catch(() => {});
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });

    return res.json(result);
  } catch (err) {
    console.error('Error render-reel-top3 v4:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Error al renderizar reel top3 v4' });
  }
});

app.listen(PORT, () => {
  console.log(`Buena Facha Reel Renderer v4.3.0 escuchando en puerto ${PORT} (fps=${REEL_FPS}, ffmpeg=${FFMPEG_OK}, tracks=${listAudioTracks().length})`);
});
