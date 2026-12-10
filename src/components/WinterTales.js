'use client'
// Sección de WinterTales en la portada de ModpackLauncher.
// El tráiler está en src/lib/wintertales.js. La descarga sale de la última
// release de Fport1/wintertalescliente (instalador del launcher con el modpack).

import { useRelease, urlParaOS } from '@/lib/descargas'
import WinterTalesCuenta, { TrailerTrasCuenta } from './WinterTalesCuenta'
import { TRAILER_URL, TRAILER_PORTADA } from '@/lib/wintertales'
import { SparklesIcon, ServerStackIcon, CubeIcon, ArrowDownTrayIcon, FilmIcon } from '@heroicons/react/24/outline'

const DESCARGA_REPO = 'Fport1/wintertalescliente'
// Solo los instaladores: nunca files.zip (el modpack cifrado) ni los .blockmap.
const esInstalador = n => /^WinterTales/i.test(n) && /\.(exe|dmg|AppImage)$/.test(n)

const SISTEMAS = [
  { os: 'windows', clave: 'windows', nombre: 'Windows' },
  { os: 'mac-x64', clave: 'macX64', nombre: 'macOS Intel' },
  { os: 'mac-arm', clave: 'macArm', nombre: 'macOS Apple Silicon' },
  { os: 'linux', clave: 'linux', nombre: 'Linux' },
]

const esVideoPropio = url => !!url && /\.(mp4|webm|m4v|mov)(\?|#|$)/i.test(url)

function idDeYouTube(url) {
  if (!url) return null
  const m = String(url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)
  return m ? m[1] : null
}

const puntos = [
  { icon: SparklesIcon, titulo: 'Salvar la Navidad', texto: 'Un servidor medio hardcore con un objetivo claro: entre todos, salvar la Navidad antes de que el invierno lo congele todo.' },
  { icon: CubeIcon, titulo: 'Lo nuevo de Minecraft', texto: 'Contenido de las últimas versiones, como las cuevas de hielo, para jugarlo con mods.' },
  { icon: ServerStackIcon, titulo: 'Con ModpackLauncher', texto: 'Se instala y se actualiza solo desde ModpackLauncher, con todo listo para entrar al servidor.' },
]

export default function WinterTales() {
  const rel = useRelease(DESCARGA_REPO, esInstalador)
  const hay = rel.estado === 'ok' && SISTEMAS.some(s => rel.assets[s.clave])
  const miUrl = hay ? urlParaOS(rel.assets, rel.os) : null
  const miSistema = SISTEMAS.find(s => s.os === rel.os && rel.assets[s.clave])
  const propio = esVideoPropio(TRAILER_URL)
  const yt = propio ? null : idDeYouTube(TRAILER_URL)
  const vacio = (
    <div className="wt-trailer-vacio">
      <FilmIcon width={40} height={40} aria-hidden="true" />
      <strong>Tráiler próximamente</strong>
      <span>Lo estamos grabando en el mundo del servidor.</span>
    </div>
  )

  return (
    <section id="wintertales" className="wt">
      <WinterTalesCuenta />
      <div className="wt-cabecera">
        <img src="/wintertales/icono.png" alt="" width={88} height={88} className="wt-icono" />
        <div>
          <p className="wt-etiqueta">Llega a ModpackLauncher{hay ? '' : ' · Próximamente'}</p>
          <h2 className="wt-titulo">
            <img src="/wintertales/logo.png" alt="WinterTales" width={600} height={150} className="wt-logo" />
          </h2>
        </div>
      </div>

      <div className="wt-cuerpo">
        <div className="wt-trailer">
          {propio ? (
            <TrailerTrasCuenta src={TRAILER_URL} poster={TRAILER_PORTADA} antes={vacio} />
          ) : yt ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${yt}`}
              title="Tráiler de WinterTales"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : vacio}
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

          {hay ? (
            <div className="wt-descargas">
              <a href={miUrl || rel.pagina} className="wt-descarga" {...(miUrl ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                <ArrowDownTrayIcon width={18} height={18} aria-hidden="true" />
                {miSistema ? `Descargar WinterTales para ${miSistema.nombre}` : 'Descargar WinterTales'}
              </a>
              <p className="wt-ayuda">Instala ModpackLauncher con WinterTales ya preparado y deja un acceso directo en tu escritorio.</p>
              <p className="wt-otros">
                {rel.version && <>v{rel.version} · </>}
                {miSistema ? 'Otros sistemas: ' : 'Elige tu sistema: '}
                {[
                  ...SISTEMAS.filter(s => rel.assets[s.clave] && s !== miSistema)
                    .map(s => <a key={s.os} href={rel.assets[s.clave]}>{s.nombre}</a>),
                  rel.pagina && <a key="release" href={rel.pagina} target="_blank" rel="noopener noreferrer">Ver la release</a>,
                ].filter(Boolean).map((el, i) => <span key={i}>{i > 0 && ' · '}{el}</span>)}
              </p>
            </div>
          ) : (
            <span className="wt-descarga off" aria-disabled="true">
              <ArrowDownTrayIcon width={18} height={18} aria-hidden="true" /> Descarga próximamente
            </span>
          )}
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
        .wt-descargas { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
        .wt-descargas .wt-descarga { margin-top: 0; }
        .wt-descarga:not(.off):hover { background: #1d4ed8; }
        .wt-ayuda { font-size: 13px; color: var(--sub); line-height: 1.5; margin: 0; }
        .wt-otros { font-size: 12px; color: var(--muted); line-height: 1.7; margin: 0; }
        .wt-otros a { color: #3b82f6; text-decoration: none; white-space: nowrap; }
        .wt-otros a:hover { text-decoration: underline; }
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
