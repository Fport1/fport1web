// Sección de WinterTales en la portada de ModpackLauncher.
// Para publicar el tráiler basta con poner aquí el enlace de YouTube; para la
// descarga, el enlace (o la ruta del modpack en el launcher).

import WinterTalesCuenta from './WinterTalesCuenta'
import { SparklesIcon, ServerStackIcon, CubeIcon, ArrowDownTrayIcon, FilmIcon } from '@heroicons/react/24/outline'

/**
 * Tráiler. null = próximamente. Puede ser:
 * - un video propio (.mp4 o .webm), ya sea un enlace completo o una ruta en /public;
 * - un enlace de YouTube (p. ej. https://youtu.be/XXXX).
 */
const TRAILER_URL = null
/** Enlace de descarga. null = próximamente. */
const DESCARGA_URL = null

const esVideoPropio = url => !!url && /\.(mp4|webm|m4v|mov)(\?|#|$)/i.test(url)

function idDeYouTube(url) {
  if (!url) return null
  const m = String(url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)
  return m ? m[1] : null
}

const puntos = [
  { icon: SparklesIcon, titulo: 'Salvar la Navidad', texto: 'Un servidor medio hardcore con un objetivo claro: entre todos, salvar la Navidad antes de que el invierno lo congele todo.' },
  { icon: CubeIcon, titulo: 'Lo nuevo de Minecraft', texto: 'Contenido de las últimas versiones, como las cuevas de hielo, traído a 1.21.1 para jugarlo con mods.' },
  { icon: ServerStackIcon, titulo: 'Con ModpackLauncher', texto: 'Se instala y se actualiza solo desde ModpackLauncher, con todo listo para entrar al servidor.' },
]

export default function WinterTales() {
  const propio = esVideoPropio(TRAILER_URL)
  const yt = propio ? null : idDeYouTube(TRAILER_URL)

  return (
    <section id="wintertales" className="wt">
      <WinterTalesCuenta />
      <div className="wt-cabecera">
        <img src="/wintertales/icono.png" alt="" width={88} height={88} className="wt-icono" />
        <div>
          <p className="wt-etiqueta">Llega a ModpackLauncher · Próximamente</p>
          <h2 className="wt-titulo">
            <img src="/wintertales/logo.png" alt="WinterTales" width={600} height={150} className="wt-logo" />
          </h2>
        </div>
      </div>

      <div className="wt-cuerpo">
        <div className="wt-trailer">
          {propio ? (
            <video src={TRAILER_URL} controls playsInline preload="metadata" poster="/wintertales/logo.png" />
          ) : yt ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${yt}`}
              title="Tráiler de WinterTales"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="wt-trailer-vacio">
              <FilmIcon width={40} height={40} aria-hidden="true" />
              <strong>Tráiler próximamente</strong>
              <span>Lo estamos grabando en el mundo del servidor.</span>
            </div>
          )}
        </div>

        <div className="wt-info">
          {puntos.map(p => (
            <div key={p.titulo} className="wt-punto">
              <p.icon width={22} height={22} aria-hidden="true" className="wt-punto-icono" />
              <div>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </div>
            </div>
          ))}

          {DESCARGA_URL ? (
            <a href={DESCARGA_URL} className="wt-descarga">
              <ArrowDownTrayIcon width={18} height={18} aria-hidden="true" /> Descargar WinterTales
            </a>
          ) : (
            <span className="wt-descarga off" aria-disabled="true">
              <ArrowDownTrayIcon width={18} height={18} aria-hidden="true" /> Descarga próximamente
            </span>
          )}
          <p className="wt-nota">Minecraft 1.21.1 · Fabric</p>
        </div>
      </div>

      <style>{`
        .wt { position: relative; z-index: 1; max-width: 1100px; margin: 0 auto 80px; padding: 40px 32px; border-radius: 24px;
          border: 1px solid var(--border); background:
            radial-gradient(ellipse 60% 70% at 0% 0%, rgba(96,165,250,.16), transparent 70%),
            radial-gradient(ellipse 50% 60% at 100% 100%, rgba(239,68,68,.10), transparent 70%),
            var(--bg2); overflow: hidden; }
        .wt-cabecera { display: flex; align-items: center; gap: 20px; margin-bottom: 28px; }
        .wt-icono { image-rendering: pixelated; width: 88px; height: 88px; flex-shrink: 0; filter: drop-shadow(0 6px 18px rgba(96,165,250,.35)); }
        .wt-etiqueta { font-size: 12px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: #3b82f6; margin-bottom: 6px; }
        .wt-titulo { margin: 0; line-height: 0; }
        .wt-logo { image-rendering: pixelated; width: min(420px, 100%); height: auto; }
        .wt-cuerpo { display: grid; grid-template-columns: 1.3fr 1fr; gap: 28px; align-items: start; }
        .wt-trailer { aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden; border: 1px solid var(--border); background: #0b1220; }
        .wt-trailer video { width: 100%; height: 100%; display: block; background: #000; object-fit: contain; }
        .wt-trailer iframe { width: 100%; height: 100%; border: 0; display: block; }
        .wt-trailer-vacio { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; padding: 16px;
          color: #bfdbfe; background:
            radial-gradient(circle at 20% 30%, rgba(255,255,255,.08) 1.5px, transparent 2px) 0 0 / 46px 46px,
            radial-gradient(circle at 70% 60%, rgba(255,255,255,.06) 1.5px, transparent 2px) 0 0 / 64px 64px,
            linear-gradient(160deg, #0b1a33, #0b1220); }
        .wt-trailer-vacio strong { font: 700 22px Rajdhani, sans-serif; color: #e0f2fe; }
        .wt-trailer-vacio span { font-size: 13px; color: #93c5fd; }
        .wt-info { display: flex; flex-direction: column; gap: 16px; }
        .wt-punto { display: flex; gap: 12px; }
        .wt-punto-icono { color: #3b82f6; flex-shrink: 0; margin-top: 2px; }
        .wt-punto h3 { font: 600 18px Rajdhani, sans-serif; margin: 0 0 2px; }
        .wt-punto p { font-size: 14px; color: var(--sub); line-height: 1.6; margin: 0; }
        .wt-descarga { display: inline-flex; align-items: center; justify-content: center; gap: 8px; margin-top: 4px; padding: 12px 20px; border-radius: 12px;
          background: #2563eb; color: #fff; font-weight: 600; font-size: 15px; text-decoration: none; }
        .wt-descarga.off { background: transparent; border: 1px dashed var(--border); color: var(--muted); cursor: not-allowed; }
        .wt-nota { font-size: 12px; color: var(--muted); margin: 0; }
        @media (max-width: 820px) {
          .wt { padding: 28px 16px; margin: 0 16px 60px; }
          .wt-cuerpo { grid-template-columns: 1fr; }
          .wt-cabecera { gap: 14px; }
          .wt-icono { width: 64px; height: 64px; }
        }
      `}</style>
    </section>
  )
}
