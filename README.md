# Buena Facha — Carousel Renderer (Railway)

Microservicio Node.js + Playwright que genera carruseles editoriales **4:5 (1080x1350 JPEG)** a partir de los datos de Google Sheets (`outfits` + `catalogo`) y los sube automáticamente a tu bucket público de **Supabase Storage** (`buena-facha/carruseles/<id_outfit>/slide-1.jpg` ... `slide-7.jpg`).

## Despliegue en Railway (2 minutos)

1. Crea un repositorio privado (o público) en GitHub, por ejemplo `buena-facha-renderer`, y sube estos archivos (`Dockerfile`, `package.json`, `server.js`, `templates.js`, `.gitignore`).
2. Entra a tu proyecto de **Railway** → **+ New** → **GitHub Repo** → selecciona `buena-facha-renderer`.
3. Railway detectará el `Dockerfile` automáticamente. En la pestaña **Variables** del servicio nuevo agrega:

| Variable | Valor |
| :--- | :--- |
| `RENDER_SECRET` | `BUENA_FACHA_2026` (o el token secreto que elijas; debe coincidir con `renderer_token` en Flujo 3) |
| `SUPABASE_URL` | `https://byieyxrcfqgvxhgqpzic.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Tu `service_role` secret key de Supabase (Project Settings → API) |
| `SUPABASE_BUCKET` | `buena-facha` |

4. En **Settings → Networking** genera un dominio público (ej. `https://buena-facha-renderer-production.up.railway.app`) o usa la red privada de Railway (`http://buena-facha-renderer.railway.internal:3000`) para comunicarte con n8n sin latencia.
5. Verifica que responda abriendo `https://tu-dominio.up.railway.app/health` → debe regresar `{"ok":true,"supabase_configured":true}`.
