function buildPreviewStudioHtml() {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Buena Facha — Estudio de Vista Previa de Reels v4.0</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: #0d1016;
    color: #f1f5f9;
    display: flex;
    min-height: 100vh;
  }
  .sidebar {
    width: 390px;
    background: #141923;
    border-right: 1px solid #263042;
    padding: 20px;
    overflow-y: auto;
    flex-shrink: 0;
  }
  h1 { margin: 0 0 6px; font-size: 19px; color: #f2d593; }
  .subtitle { font-size: 12px; color: #94a3b8; margin-bottom: 16px; line-height: 1.45; }
  label { display: block; font-size: 12px; font-weight: 700; color: #cbd5e1; margin: 12px 0 5px; }
  input, select, textarea {
    width: 100%;
    background: #0b0f17;
    color: #fff;
    border: 1px solid #334155;
    border-radius: 8px;
    padding: 9px 11px;
    font-size: 13px;
    font-family: inherit;
  }
  textarea { height: 76px; resize: vertical; }
  .row { display: flex; gap: 8px; }
  .row > * { flex: 1; }
  .btn {
    width: 100%;
    padding: 11px 14px;
    border: none;
    border-radius: 9px;
    font-weight: 800;
    font-size: 13px;
    cursor: pointer;
    margin-top: 12px;
  }
  .btn-gold { background: linear-gradient(135deg, #d8b268, #f2d593); color: #0b0d11; }
  .btn-sec { background: #263246; color: #e2e8f0; }
  .btn-green { background: #10b981; color: #052e16; }
  .hint { font-size: 11px; color: #94a3b8; margin-top: 6px; line-height: 1.4; }
  .status { font-size: 12px; margin-top: 10px; color: #93c5fd; word-break: break-all; }

  .workspace {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px;
    gap: 14px;
  }
  .phone-shell {
    position: relative;
    width: 360px;
    height: 640px;
    border-radius: 26px;
    overflow: hidden;
    border: 3px solid #2c374b;
    box-shadow: 0 28px 70px rgba(0,0,0,0.65);
    background: #000;
  }
  .phone-shell iframe {
    width: 1080px;
    height: 1920px;
    border: none;
    transform: scale(0.3333333);
    transform-origin: top left;
    display: block;
    pointer-events: none;
  }
  .transport {
    width: 360px;
    background: #141923;
    border: 1px solid #263042;
    border-radius: 14px;
    padding: 12px 14px;
  }
  .transport-top {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }
  .t-btn {
    background: #263246;
    color: #fff;
    border: none;
    border-radius: 8px;
    padding: 7px 12px;
    font-weight: 700;
    font-size: 12px;
    cursor: pointer;
  }
  .t-btn.active { background: #d8b268; color: #0b0d11; }
  .time-readout { margin-left: auto; font-family: ui-monospace, monospace; font-size: 12px; color: #f2d593; }
  input[type="range"] { padding: 0; accent-color: #d8b268; cursor: pointer; }
  @media (max-width: 860px) {
    body { flex-direction: column; }
    .sidebar { width: 100%; border-right: none; border-bottom: 1px solid #263042; }
  }
</style>
</head>
<body>
  <div class="sidebar">
    <h1>🎬 Buena Facha — Preview v4.0</h1>
    <div class="subtitle">Prueba el motor animado real (cuadro por cuadro) en vivo. Pega cualquier <b>imagen_url</b> de Supabase para ver exactamente cómo saldrá el Reel antes de publicar.</div>

    <label>Modo de Reel</label>
    <select id="mode">
      <option value="pro">Reel Individual Pro (8.0s)</option>
      <option value="top3">Reel Top 3 Versus (10.5s)</option>
    </select>

    <div class="row">
      <div>
        <label>ID Outfit</label>
        <input id="idOutfit" value="BF03" />
      </div>
      <div>
        <label>Keyword DM</label>
        <input id="kwDm" value="FACHA03" />
      </div>
    </div>

    <label>Hook titular</label>
    <input id="hook" value="¿Concierto con frío? Arma este look completo" />

    <div class="row">
      <div>
        <label>Nombre del outfit</label>
        <input id="nombre" value="Concierto Invernal Casual" />
      </div>
      <div>
        <label>Ocasión</label>
        <input id="ocasion" value="Concierto al aire libre" />
      </div>
    </div>

    <label>Imagen principal (URL de Supabase o pública)</label>
    <input id="img1" value="https://byieyxrcfqgvxhgqpzic.supabase.co/storage/v1/object/public/buena-facha/outfits/bf02.jpg" />

    <div id="top3Extra" style="display:none;">
      <label>Imagen Look 2 (para Top 3)</label>
      <input id="img2" value="https://byieyxrcfqgvxhgqpzic.supabase.co/storage/v1/object/public/buena-facha/outfits/bf01.jpg" />
      <label>Imagen Look 3 (para Top 3)</label>
      <input id="img3" value="https://byieyxrcfqgvxhgqpzic.supabase.co/storage/v1/object/public/buena-facha/outfits/bf02.jpg" />
    </div>

    <div id="proPiecesBox">
      <label>Piezas visibles (tipo:color, separadas por coma)</label>
      <textarea id="pieces">chamarra:negro, sobrecamisa:gris oscuro, playera:negro, jeans:gris lavado, calzado:negro, reloj:negro, bolso:negro</textarea>
    </div>

    <button class="btn btn-gold" id="btnApply">✨ Actualizar vista previa</button>

    <label style="margin-top:18px;">Token secreto (solo si quieres renderizar MP4 real aquí)</label>
    <input id="renderToken" type="password" placeholder="RENDER_SECRET (ej. BUENA_FACHA_2026)" />
    <button class="btn btn-green" id="btnRenderMp4">🎥 Renderizar MP4 de prueba en Railway</button>
    <div class="hint">Puedes presionar <b>F12</b> en Edge para inspeccionar el HTML/CSS dentro del iframe y copiar tus ajustes a <code>sceneTemplates.js</code>.</div>
    <div id="status" class="status"></div>
  </div>

  <div class="workspace">
    <div class="phone-shell">
      <iframe id="frame"></iframe>
    </div>
    <div class="transport">
      <div class="transport-top">
        <button class="t-btn active" id="btnPlay">⏸ Pausa</button>
        <button class="t-btn" id="btnReset">↺ 0s</button>
        <button class="t-btn" id="btnSlow">0.5x</button>
        <div class="time-readout" id="timeLabel">0.00s / 8.00s</div>
      </div>
      <input type="range" id="scrubber" min="0" max="8" step="0.02" value="0" />
    </div>
  </div>

<script>
const frame = document.getElementById('frame');
const modeEl = document.getElementById('mode');
const scrubber = document.getElementById('scrubber');
const timeLabel = document.getElementById('timeLabel');
const btnPlay = document.getElementById('btnPlay');
const btnSlow = document.getElementById('btnSlow');
const statusEl = document.getElementById('status');

let playing = true;
let speed = 1.0;
let duration = 8.0;
let curTime = 0.0;
let lastTs = performance.now();

function parsePieces(str) {
  return String(str || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .map(pair => {
      const [tipo, color] = pair.split(':').map(x => (x || '').trim());
      return { tipo: tipo || 'prenda', color_objetivo: color || '' };
    });
}

function buildPayload() {
  const mode = modeEl.value;
  if (mode === 'top3') {
    return {
      mode: 'top3',
      hook_titulo: document.getElementById('hook').value.trim() || '¿Cuál usarías? 1, 2 o 3',
      outfits: [
        { id_outfit: 'BF01', nombre: 'Elegancia Navideña', keyword_dm: 'FACHA01', imagen_url: document.getElementById('img1').value.trim() },
        { id_outfit: 'BF02', nombre: 'Smart Casual Invierno', keyword_dm: 'FACHA02', imagen_url: document.getElementById('img2').value.trim() },
        { id_outfit: 'BF03', nombre: 'Urbano Editorial', keyword_dm: 'FACHA03', imagen_url: document.getElementById('img3').value.trim() }
      ]
    };
  }
  return {
    mode: 'pro',
    hook_portada: document.getElementById('hook').value.trim(),
    outfit: {
      id_outfit: document.getElementById('idOutfit').value.trim() || 'BF03',
      nombre: document.getElementById('nombre').value.trim(),
      ocasion: document.getElementById('ocasion').value.trim(),
      keyword_dm: document.getElementById('kwDm').value.trim() || 'FACHA03',
      imagen_url: document.getElementById('img1').value.trim()
    },
    prendas: parsePieces(document.getElementById('pieces').value)
  };
}

async function loadPreview() {
  const payload = buildPayload();
  duration = payload.mode === 'top3' ? 10.5 : 8.0;
  scrubber.max = String(duration);
  curTime = 0;
  statusEl.textContent = 'Cargando escena animada...';
  try {
    const res = await fetch('/preview/scene', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const html = await res.text();
    frame.srcdoc = html;
    statusEl.textContent = 'Escena lista. Usa el deslizador para inspeccionar cada instante.';
  } catch (e) {
    statusEl.textContent = 'Error cargando preview: ' + e.message;
  }
}

function sendSeek(t) {
  if (frame.contentWindow) {
    frame.contentWindow.postMessage({ seek: t }, '*');
  }
  scrubber.value = t.toFixed(2);
  timeLabel.textContent = t.toFixed(2) + 's / ' + duration.toFixed(2) + 's';
}

function tick(now) {
  const dt = Math.min(0.1, (now - lastTs) / 1000);
  lastTs = now;
  if (playing) {
    curTime += dt * speed;
    if (curTime > duration) curTime = 0;
    sendSeek(curTime);
  }
  requestAnimationFrame(tick);
}

modeEl.addEventListener('change', () => {
  const isTop3 = modeEl.value === 'top3';
  document.getElementById('top3Extra').style.display = isTop3 ? 'block' : 'none';
  document.getElementById('proPiecesBox').style.display = isTop3 ? 'none' : 'block';
  if (isTop3) document.getElementById('hook').value = '¿Cuál usarías? 1, 2 o 3';
  loadPreview();
});

document.getElementById('btnApply').addEventListener('click', loadPreview);

btnPlay.addEventListener('click', () => {
  playing = !playing;
  btnPlay.textContent = playing ? '⏸ Pausa' : '▶ Play';
  btnPlay.classList.toggle('active', playing);
});

document.getElementById('btnReset').addEventListener('click', () => {
  curTime = 0;
  sendSeek(0);
});

btnSlow.addEventListener('click', () => {
  speed = speed === 1.0 ? 0.5 : 1.0;
  btnSlow.classList.toggle('active', speed < 1.0);
});

scrubber.addEventListener('input', () => {
  playing = false;
  btnPlay.textContent = '▶ Play';
  btnPlay.classList.remove('active');
  curTime = parseFloat(scrubber.value) || 0;
  sendSeek(curTime);
});

document.getElementById('btnRenderMp4').addEventListener('click', async () => {
  const tok = document.getElementById('renderToken').value.trim();
  if (!tok) { statusEl.textContent = 'Ingresa tu RENDER_SECRET para renderizar un MP4 real.'; return; }
  const payload = buildPayload();
  const endpoint = payload.mode === 'top3' ? '/render-reel-top3' : '/render-reel-pro';
  statusEl.textContent = 'Renderizando MP4 cuadro por cuadro en Railway (~18-25s)...';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-render-token': tok },
      body: JSON.stringify(payload)
    });
    const d = await res.json();
    if (!d.ok) throw new Error(d.error || 'Error');
    statusEl.innerHTML = '✅ Listo (' + (d.render_ms / 1000).toFixed(1) + 's): <a style="color:#6ee7b7" target="_blank" href="' + d.video_url + '">Abrir MP4</a> · <a style="color:#f2d593" target="_blank" href="' + d.cover_url + '">Ver portada</a>';
  } catch (e) {
    statusEl.textContent = '❌ ' + e.message;
  }
});

loadPreview();
requestAnimationFrame(tick);
</script>
</body>
</html>`;
}

module.exports = { buildPreviewStudioHtml };
