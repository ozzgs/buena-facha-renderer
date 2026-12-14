const express = require('express');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, execFileSync } = require('child_process');
const { promisify } = require('util');
const { chromium } = require('playwright');
const {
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
} = require('./reelProTemplates');

const execFileAsync = promisify(execFile);

const app = express();
app.use(express.json({ limit: '12mb' }));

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

const EXCLUDED_TYPES = new Set(['calcetines', 'calcetin', 'calcetas', 'socks', 'medias']);

const TYPE_PRIORITY = {
  abrigo: 1, saco: 1, chamarra: 1, sobrecamisa: 1, chaleco: 2,
  sueter: 3, sudadera: 3, camisa: 3, polo: 3, playera: 4,
  pantalon: 5, jeans: 5, bermuda: 5,
  calzado: 6, botas: 6, tenis: 6,
  reloj: 7, cinturon: 8, bolso: 8, lentes: 9, gorro: 9, bufanda: 9, panuelo: 9, corbata: 9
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

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'buena-facha-reel-renderer',
    version: '3.0.1',
    supabase_configured: Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY),
    ffmpeg_available: FFMPEG_OK,
    audio_tracks_count: listAudioTracks().length,
    endpoints: ['/render-reel-pro', '/render-reel-top3', '/render-reel']
  });
});

/**
 * ENDPOINT 1: POST /render-reel-pro (y alias /render-reel)
 * Reel dinámico 9:16 (8.0s, 30fps, H.264 + AAC) SIN PRECIOS ni calcetines:
 *  - Toma 1 (0.0 - 1.8s): Acercamiento al torso/capa superior + Hook cinético
 *  - Corte con flash sutil a 1.8s
 *  - Toma 2 (1.8 - 3.6s): Acercamiento a pantalón, calzado y accesorios visibles + chips de prendas (sin precios)
 *  - Corte con flash sutil a 3.6s
 *  - Toma 3 (3.6 - 8.0s): Revelación completa del look + barra de progreso dorada + notificación animada de DM bajando a los 5.0s + CTA LINK/FACHAXX
 */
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

  const outfitSlug = String(outfit.id_outfit).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bf-pro-'));
  let context = null;

  try {
    const coverImageSrc = await fetchAsDataUri(outfit.imagen_url);
    const visibleItems = filterVisibleItems(prendasRaw);
    const visibleCount = visibleItems.length || 6;

    const bgPath = path.join(tmpDir, 'bg.jpg');
    const heroPath = path.join(tmpDir, 'hero.jpg');
    const framePath = path.join(tmpDir, 'frame.png');
    const hookPath = path.join(tmpDir, 'hook.png');
    const piecesPath = path.join(tmpDir, 'pieces.png');
    const dmBannerPath = path.join(tmpDir, 'dm_banner.png');
    const ctaPath = path.join(tmpDir, 'cta.png');
    const coverPath = path.join(tmpDir, 'cover.jpg');
    const outMp4Path = path.join(tmpDir, 'reel.mp4');

    const browser = await getBrowser();
    context = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const page = await context.newPage();

    await page.setContent(renderAmbientBg({ coverImageSrc }), { waitUntil: 'load', timeout: 20000 });
    await page.screenshot({ path: bgPath, type: 'jpeg', quality: 90 });

    await page.setContent(
      renderProCover({ outfit, hookTitulo, visibleCount, coverImageSrc }),
      { waitUntil: 'load', timeout: 20000 }
    );
    await page.screenshot({ path: coverPath, type: 'jpeg', quality: 92 });

    const idLabel = String(outfit.id_outfit || '').trim().toUpperCase();
    await page.setContent(
      renderProFrameOverlay({ labelLeft: 'BUENA FACHA' + (idLabel ? ' • ' + idLabel : ''), labelRight: 'SIN PRECIOS • SOLO ESTILO' }),
      { waitUntil: 'load', timeout: 15000 }
    );
    await page.screenshot({ path: framePath, type: 'png', omitBackground: true });

    await page.setContent(
      renderProHookOverlay({ outfit, hookTitulo, visibleCount }),
      { waitUntil: 'load', timeout: 15000 }
    );
    await page.screenshot({ path: hookPath, type: 'png', omitBackground: true });

    await page.setContent(
      renderProPiecesOverlay({ outfit, visibleItems }),
      { waitUntil: 'load', timeout: 15000 }
    );
    await page.screenshot({ path: piecesPath, type: 'png', omitBackground: true });

    await page.setContent(renderProCtaOverlay({ outfit }), { waitUntil: 'load', timeout: 15000 });
    await page.screenshot({ path: ctaPath, type: 'png', omitBackground: true });

    // Banner animado de notificación DM (1080x230)
    await page.setViewportSize({ width: 1080, height: 230 });
    await page.setContent(renderDmNotificationBanner({ outfit }), { waitUntil: 'load', timeout: 15000 });
    await page.screenshot({ path: dmBannerPath, type: 'png', omitBackground: true });

    // Hero supersampled 3:4 (1620x2160) con object-fit: contain para cero recortes y cero deformación
    await page.setViewportSize({ width: 1620, height: 2160 });
    await page.setContent(renderHeroProSupersampled({ coverImageSrc }), { waitUntil: 'load', timeout: 20000 });
    await page.screenshot({ path: heroPath, type: 'jpeg', quality: 94 });

    await context.close();
    context = null;

    const audioTrackPath = pickAudioTrack();
    const audioTrackName = audioTrackPath ? path.basename(audioTrackPath) : 'synthetic_ambient';
    const audioInputArgs = audioTrackPath
      ? ['-stream_loop', '-1', '-i', audioTrackPath]
      : ['-f', 'lavfi', '-i', 'sine=frequency=220:duration=8.0'];

    const audioFilter = audioTrackPath
      ? `[7:a]atrim=0:8.0,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.25,afade=t=out:st=7.2:d=0.8,volume=0.45[aout]`
      : `[7:a]atrim=0:8.0,volume=0.02[aout]`;

    // 3 tomas dinámicas SIN deformación (input 1620x2160 -> salida 1080x1440, relación 3:4 exacta = 0% estiramiento)
    // Zoom máximo 1.09x para mostrar siempre el outfit y columnas completas (1.8s + 1.8s + 4.4s = 8.0s = 240 frames @30fps)
    const filterComplex = [
      `[1:v]split=3[h1][h2][h3]`,
      // Toma 1 (0.0-1.8s, 54f): Apertura suave (zoom-out 1.09x -> 1.00x) mostrando el look completo
      `[h1]zoompan=z='max(1.0,1.09-0.09*(on/54))':x='iw/2-(iw/zoom/2)':y='max(0,min(ih-ih/zoom,ih*0.47-(ih/zoom/2)))':d=54:s=1080x1440:fps=30,format=yuv420p,setsar=1[hero1]`,
      // Toma 2 (1.8-3.6s, 54f): Acercamiento sutil (zoom-in 1.00x -> 1.08x) sin cortar prendas ni accesorios
      `[h2]zoompan=z='1.00+0.08*(on/54)':x='iw/2-(iw/zoom/2)':y='max(0,min(ih-ih/zoom,ih*0.52-(ih/zoom/2)))':d=54:s=1080x1440:fps=30,format=yuv420p,setsar=1[hero2]`,
      // Toma 3 (3.6-8.0s, 132f): Plano completo estable con respiración cinematográfica (1.00x -> 1.04x)
      `[h3]zoompan=z='1.00+0.04*(on/132)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=132:s=1080x1440:fps=30,format=yuv420p,setsar=1[hero3]`,
      // Concatenar las 3 tomas 3:4 (8.0s totales) y montar sobre fondo ambiental 1080x1920
      `[hero1][hero2][hero3]concat=n=3:v=1:a=0[hero_all]`,
      `[0:v][hero_all]overlay=x=0:y=210:shortest=1,format=yuv420p,setsar=1[vid]`,
      // Marco superior/inferior persistente
      `[vid][2:v]overlay=0:0:shortest=1[base]`,
      // Flash sutil en los 2 cortes (1.76-1.86s y 3.56-3.66s)
      `color=c=white:s=1080x1920:r=30:d=8.0,format=rgba,colorchannelmixer=aa=0.38[flash]`,
      `[base][flash]overlay=0:0:enable='between(t,1.76,1.86)+between(t,3.56,3.66)'[fbase]`,
      // Barra de progreso dorada animada en zona segura superior (y=146)
      `color=c=0xd4a853:s=1080x7:r=30:d=8.0[pbar]`,
      `[fbase][pbar]overlay=x='-1080+1080*(t/8.0)':y=146[pbase]`,
      // Overlays con entrada deslizante suave (slide-up / slide-down)
      `[3:v]format=rgba,fade=t=in:st=0:d=0.22:alpha=1,fade=t=out:st=1.65:d=0.20:alpha=1[ov1]`,
      `[4:v]format=rgba,fade=t=in:st=1.82:d=0.22:alpha=1,fade=t=out:st=4.65:d=0.25:alpha=1[ov2]`,
      `[5:v]format=rgba,fade=t=in:st=4.95:d=0.22:alpha=1[ov3]`,
      `[6:v]format=rgba,fade=t=in:st=5.00:d=0.20:alpha=1[dm]`,
      `[pbase][ov1]overlay=x=0:y='if(lt(t,0.28),70-70*(t/0.28),0)':enable='between(t,0,1.90)'[s1]`,
      `[s1][ov2]overlay=x=0:y='if(lt(t,2.10),80-80*((t-1.82)/0.28),0)':enable='between(t,1.82,4.95)'[s2]`,
      `[s2][ov3]overlay=x=0:y='if(lt(t,5.25),90-90*((t-4.95)/0.30),0)':enable='between(t,4.95,8.00)'[s3]`,
      // Notificación de DM bajando desde arriba a los 5.0s
      `[s3][dm]overlay=x=0:y='if(lt(t,5.38),-230+475*((t-5.00)/0.38),245)':enable='between(t,5.00,8.00)',format=yuv420p[vout]`,
      audioFilter
    ].join(';');

    const ffmpegArgs = [
      '-y',
      '-loop', '1', '-framerate', '30', '-t', '8.0', '-i', bgPath,
      '-i', heroPath,
      '-loop', '1', '-framerate', '30', '-t', '8.0', '-i', framePath,
      '-loop', '1', '-framerate', '30', '-t', '8.0', '-i', hookPath,
      '-loop', '1', '-framerate', '30', '-t', '8.0', '-i', piecesPath,
      '-loop', '1', '-framerate', '30', '-t', '8.0', '-i', ctaPath,
      '-loop', '1', '-framerate', '30', '-t', '8.0', '-i', dmBannerPath,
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
      '-t', '8.0',
      outMp4Path
    ];

    await execFileAsync('ffmpeg', ffmpegArgs, { timeout: 150000, maxBuffer: 10 * 1024 * 1024 });

    const mp4Buf = fs.readFileSync(outMp4Path);
    const coverBuf = fs.readFileSync(coverPath);
    const useSupabase = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

    const videoUrl = useSupabase
      ? await uploadToSupabase(`reels/${outfitSlug}/reel-pro.mp4`, mp4Buf, 'video/mp4')
      : saveLocally(`reels_${outfitSlug}`, 'reel-pro.mp4', mp4Buf, req);

    const coverUrl = useSupabase
      ? await uploadToSupabase(`reels/${outfitSlug}/cover-pro.jpg`, coverBuf, 'image/jpeg')
      : saveLocally(`reels_${outfitSlug}`, 'cover-pro.jpg', coverBuf, req);

    return res.json({
      ok: true,
      mode: 'reel_pro',
      id_outfit: outfit.id_outfit,
      storage: useSupabase ? 'supabase' : 'local_railway',
      video_url: videoUrl,
      cover_url: coverUrl,
      duration_sec: 8.0,
      size_bytes: mp4Buf.length,
      audio_track: audioTrackName,
      visible_items_count: visibleCount
    });
  } catch (err) {
    console.error('Error render-reel-pro:', err);
    return res.status(500).json({ ok: false, error: err.stderr ? String(err.stderr).slice(-450) : (err.message || 'Error al renderizar reel pro') });
  } finally {
    if (context) await context.close().catch(() => {});
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

app.post('/render-reel-pro', handleRenderReelPro);
app.post('/render-reel', handleRenderReelPro);

/**
 * ENDPOINT 2: POST /render-reel-top3
 * Reel recopilatorio "¿Cuál eliges? 1, 2 o 3" (10.5s, 30fps, H.264 + AAC) SIN PRECIOS:
 *  - Look 1 (0.0 - 2.6s) → Flash → Look 2 (2.6 - 5.2s) → Flash → Look 3 (5.2 - 7.8s) → Flash
 *  - Cierre Split 3 columnas (7.8 - 10.5s) con notificación animada de DM y votación FACHA01/02/03.
 */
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

  const slug = outfitsRaw.map((o) => String(o.id_outfit || 'x').toLowerCase().replace(/[^a-z0-9]/g, '')).join('_');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bf-top3-'));
  let context = null;

  try {
    const outfitsWithImg = await Promise.all(
      outfitsRaw.map(async (o) => ({
        ...o,
        _img: await fetchAsDataUri(o.imagen_url)
      }))
    );

    const browser = await getBrowser();
    context = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const page = await context.newPage();

    const bgPaths = [];
    const heroPaths = [];
    const ovPaths = [];

    // Marco superior común
    const framePath = path.join(tmpDir, 'frame.png');
    await page.setContent(
      renderProFrameOverlay({ labelLeft: 'BUENA FACHA', labelRight: 'TOP 3 LOOKS' }),
      { waitUntil: 'load', timeout: 15000 }
    );
    await page.screenshot({ path: framePath, type: 'png', omitBackground: true });

    for (let i = 0; i < 3; i++) {
      const o = outfitsWithImg[i];
      const bgP = path.join(tmpDir, `bg_${i}.jpg`);
      const ovP = path.join(tmpDir, `ov_${i}.png`);
      await page.setViewportSize({ width: 1080, height: 1920 });
      await page.setContent(renderAmbientBg({ coverImageSrc: o._img }), { waitUntil: 'load', timeout: 20000 });
      await page.screenshot({ path: bgP, type: 'jpeg', quality: 90 });

      await page.setContent(
        renderTop3SlideOverlay({ indexNum: i + 1, outfit: o, hookTop: i === 0 ? hookTitulo : '' }),
        { waitUntil: 'load', timeout: 15000 }
      );
      await page.screenshot({ path: ovP, type: 'png', omitBackground: true });

      const heroP = path.join(tmpDir, `hero_${i}.jpg`);
      await page.setViewportSize({ width: 1620, height: 2025 });
      await page.setContent(renderHeroSupersampled({ coverImageSrc: o._img }), { waitUntil: 'load', timeout: 20000 });
      await page.screenshot({ path: heroP, type: 'jpeg', quality: 94 });

      bgPaths.push(bgP);
      heroPaths.push(heroP);
      ovPaths.push(ovP);
    }

    // Collage final (7.8 - 10.5s) y portada limpia 9:16
    await page.setViewportSize({ width: 1080, height: 1920 });
    const finalePath = path.join(tmpDir, 'finale.jpg');
    await page.setContent(renderTop3Collage({ outfitsWithImg, hookTitulo, isCover: false }), { waitUntil: 'load', timeout: 20000 });
    await page.screenshot({ path: finalePath, type: 'jpeg', quality: 92 });

    const coverPath = path.join(tmpDir, 'cover.jpg');
    await page.setContent(renderTop3Collage({ outfitsWithImg, hookTitulo, isCover: true }), { waitUntil: 'load', timeout: 20000 });
    await page.screenshot({ path: coverPath, type: 'jpeg', quality: 92 });

    // Notificación DM bajando en el cierre
    await page.setViewportSize({ width: 1080, height: 230 });
    const dmBannerPath = path.join(tmpDir, 'dm_banner.png');
    await page.setContent(
      renderDmNotificationBanner({
        outfit: outfitsWithImg[0],
        customText: '¡Listo! Aquí tienes el enlace directo del outfit que elegiste en Mercado Libre 👇'
      }),
      { waitUntil: 'load', timeout: 15000 }
    );
    await page.screenshot({ path: dmBannerPath, type: 'png', omitBackground: true });

    await context.close();
    context = null;

    const audioTrackPath = pickAudioTrack();
    const audioTrackName = audioTrackPath ? path.basename(audioTrackPath) : 'synthetic_ambient';
    const audioInputArgs = audioTrackPath
      ? ['-stream_loop', '-1', '-i', audioTrackPath]
      : ['-f', 'lavfi', '-i', 'sine=frequency=220:duration=10.5'];
        const audioFilterFixed = audioTrackPath
      ? `[12:a]atrim=0:10.5,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.25,afade=t=out:st=9.6:d=0.9,volume=0.45[aout]`
      : `[12:a]atrim=0:10.5,volume=0.02[aout]`;

    // 78f (2.6s) + 78f (2.6s) + 78f (2.6s) + 81f (2.7s) = 315f (10.5s)
    const filterComplex = [
      // Dividir marco común para los 3 segmentos
      `[9:v]split=3[fr0][fr1][fr2]`,
      // Look 1 (2.6s)
      `[1:v]zoompan=z='1.00+0.08*(on/78)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=78:s=1080x1350:fps=30,setsar=1[h0]`,
      `[0:v][h0]overlay=0:215:shortest=1[m0]`,
      `[m0][fr0]overlay=0:0:shortest=1[mf0]`,
      `[mf0][2:v]overlay=0:0:shortest=1,format=yuv420p,setsar=1[seg0]`,
      // Look 2 (2.6s)
      `[4:v]zoompan=z='1.08-0.07*(on/78)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=78:s=1080x1350:fps=30,setsar=1[h1]`,
      `[3:v][h1]overlay=0:215:shortest=1[m1]`,
      `[m1][fr1]overlay=0:0:shortest=1[mf1]`,
      `[mf1][5:v]overlay=0:0:shortest=1,format=yuv420p,setsar=1[seg1]`,
      // Look 3 (2.6s)
      `[7:v]zoompan=z='1.00+0.08*(on/78)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=78:s=1080x1350:fps=30,setsar=1[h2]`,
      `[6:v][h2]overlay=0:215:shortest=1[m2]`,
      `[m2][fr2]overlay=0:0:shortest=1[mf2]`,
      `[mf2][8:v]overlay=0:0:shortest=1,format=yuv420p,setsar=1[seg2]`,
      // Finale Collage (2.7s)
      `[10:v]trim=duration=2.7,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[seg3]`,
      // Concatenar todo (10.5s)
      `[seg0][seg1][seg2][seg3]concat=n=4:v=1:a=0[vid]`,
      // Flash sutil en los 3 cortes (2.56-2.65, 5.16-5.25, 7.76-7.85)
      `color=c=white:s=1080x1920:r=30:d=10.5,format=rgba,colorchannelmixer=aa=0.38[flash]`,
      `[vid][flash]overlay=0:0:enable='between(t,2.56,2.65)+between(t,5.16,5.25)+between(t,7.76,7.85)'[fvid]`,
      // Barra de progreso dorada
      `color=c=0xd4a853:s=1080x7:r=30:d=10.5[pbar]`,
      `[fvid][pbar]overlay=x='-1080+1080*(t/10.5)':y=146[pvid]`,
      // Notificación animada de DM bajando a los 8.0s
      `[11:v]format=rgba,fade=t=in:st=8.00:d=0.20:alpha=1[dm]`,
      `[pvid][dm]overlay=x=0:y='if(lt(t,8.38),-230+475*((t-8.00)/0.38),245)':enable='between(t,8.00,10.50)',format=yuv420p[vout]`,
      audioFilterFixed
    ].join(';');

    const outMp4Path = path.join(tmpDir, 'top3.mp4');
    const ffmpegArgs = [
      '-y',
      '-loop', '1', '-framerate', '30', '-t', '2.6', '-i', bgPaths[0],
      '-i', heroPaths[0],
      '-loop', '1', '-framerate', '30', '-t', '2.6', '-i', ovPaths[0],
      '-loop', '1', '-framerate', '30', '-t', '2.6', '-i', bgPaths[1],
      '-i', heroPaths[1],
      '-loop', '1', '-framerate', '30', '-t', '2.6', '-i', ovPaths[1],
      '-loop', '1', '-framerate', '30', '-t', '2.6', '-i', bgPaths[2],
      '-i', heroPaths[2],
      '-loop', '1', '-framerate', '30', '-t', '2.6', '-i', ovPaths[2],
      '-loop', '1', '-framerate', '30', '-t', '2.6', '-i', framePath,
      '-loop', '1', '-framerate', '30', '-t', '2.7', '-i', finalePath,
      '-loop', '1', '-framerate', '30', '-t', '10.5', '-i', dmBannerPath,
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
      '-t', '10.5',
      outMp4Path
    ];

    await execFileAsync('ffmpeg', ffmpegArgs, { timeout: 180000, maxBuffer: 10 * 1024 * 1024 });

    const mp4Buf = fs.readFileSync(outMp4Path);
    const coverBuf = fs.readFileSync(coverPath);
    const useSupabase = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

    const videoUrl = useSupabase
      ? await uploadToSupabase(`reels/top3_${slug}/reel.mp4`, mp4Buf, 'video/mp4')
      : saveLocally(`reels_top3_${slug}`, 'reel.mp4', mp4Buf, req);

    const coverUrl = useSupabase
      ? await uploadToSupabase(`reels/top3_${slug}/cover.jpg`, coverBuf, 'image/jpeg')
      : saveLocally(`reels_top3_${slug}`, 'cover.jpg', coverBuf, req);

    return res.json({
      ok: true,
      mode: 'reel_top3',
      outfits: outfitsRaw.map((o) => o.id_outfit),
      storage: useSupabase ? 'supabase' : 'local_railway',
      video_url: videoUrl,
      cover_url: coverUrl,
      duration_sec: 10.5,
      size_bytes: mp4Buf.length,
      audio_track: audioTrackName
    });
  } catch (err) {
    console.error('Error render-reel-top3:', err);
    return res.status(500).json({ ok: false, error: err.stderr ? String(err.stderr).slice(-450) : (err.message || 'Error al renderizar reel top3') });
  } finally {
    if (context) await context.close().catch(() => {});
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

app.listen(PORT, () => {
  console.log(`Buena Facha Reel Renderer v3.0.1 escuchando en puerto ${PORT} (ffmpeg=${FFMPEG_OK}, tracks=${listAudioTracks().length})`);
});
