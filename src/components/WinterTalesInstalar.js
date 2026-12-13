'use client'
// Botón «Instalar WinterTales» y su asistente: si no tienes ModpackLauncher te guía
// para instalarlo y entrar con tu cuenta; luego abre el launcher (modpacklauncher://)
// directamente en la ventana de instalar el modpack.

import { useEffect, useState } from 'react'
import { ArrowDownTrayIcon, ArrowTopRightOnSquareIcon, XMarkIcon, ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline'
import { useRelease, urlParaOS } from '@/lib/descargas'
import { MODPACK_MANIFEST, ENLACE_INSTALAR } from '@/lib/wintertales'

const LAUNCHER_REPO = 'Fport1/modpacklauncher-updates'

const SISTEMAS = [
  { os: 'windows', clave: 'windows', nombre: 'Windows' },
  { os: 'mac-x64', clave: 'macX64', nombre: 'macOS Intel' },
  { os: 'mac-arm', clave: 'macArm', nombre: 'macOS Apple Silicon' },
  { os: 'linux', clave: 'linux', nombre: 'Linux' },
]

function pasosInstalar(os) {
  if (os === 'windows') return [
    <>Abre el archivo <strong>.exe</strong> que acabas de descargar y sigue el instalador.</>,
    <>Si sale <em>«Windows protegió tu PC»</em>, pulsa <em>«Más información»</em> → <em>«Ejecutar de todas formas»</em> (la app aún no está firmada).</>,
  ]
  if (os?.startsWith('mac')) return [
    <>Abre el <strong>.dmg</strong> y arrastra <strong>ModpackLauncher</strong> a la carpeta <em>Aplicaciones</em>.</>,
    <>Ábrelo desde Aplicaciones. Si macOS pregunta si quieres abrir una app descargada de internet, pulsa <em>Abrir</em>.</>,
  ]
  if (os === 'linux') return [
    <>Dale permiso de ejecución al <strong>.AppImage</strong> (clic derecho → Propiedades → «Permitir ejecutar», o <code>chmod +x</code>).</>,
    <>Ábrelo con doble clic.</>,
  ]
  return [<>Descarga el instalador de tu sistema y ábrelo.</>]
}

export default function WinterTalesInstalar() {
  const [paso, setPaso] = useState(null) // null | 'pregunta' | 'launcher' | 'abrir'
  const launcher = useRelease(LAUNCHER_REPO)
  const miUrl = urlParaOS(launcher.assets, launcher.os)
  const miSistema = SISTEMAS.find(s => s.os === launcher.os && launcher.assets[s.clave])
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    if (!paso) return
    const esc = e => e.key === 'Escape' && setPaso(null)
    document.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = '' }
  }, [paso])

  const copiar = () => {
    navigator.clipboard?.writeText(MODPACK_MANIFEST).then(() => {
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1800)
    }).catch(() => {})
  }

  return (
    <>
      <button type="button" className="wt-descarga" onClick={() => setPaso('pregunta')}>
        <ArrowDownTrayIcon width={18} height={18} aria-hidden="true" /> Instalar WinterTales
      </button>

      {paso && (
        <div className="wti-fondo" onClick={e => e.target === e.currentTarget && setPaso(null)}>
          <div className="wti" role="dialog" aria-modal="true" aria-labelledby="wti-titulo">
            <button type="button" className="wti-cerrar" onClick={() => setPaso(null)} aria-label="Cerrar">
              <XMarkIcon width={20} height={20} />
            </button>

            {paso === 'pregunta' && (
              <>
                <p className="wti-etapa">Instalar WinterTales</p>
                <h3 id="wti-titulo">¿Ya tienes ModpackLauncher instalado?</h3>
                <p className="wti-texto">WinterTales se juega desde ModpackLauncher, que lo descarga y lo mantiene al día.</p>
                <div className="wti-opciones">
                  <button type="button" className="wti-btn" onClick={() => setPaso('abrir')}>Sí, ya lo tengo</button>
                  <button type="button" className="wti-btn sec" onClick={() => setPaso('launcher')}>No, todavía no</button>
                </div>
              </>
            )}

            {paso === 'launcher' && (
              <>
                <p className="wti-etapa">Paso 1 de 2 · El launcher</p>
                <h3 id="wti-titulo">Instala ModpackLauncher</h3>

                {miUrl ? (
                  <a className="wti-btn" href={miUrl}>
                    <ArrowDownTrayIcon width={18} height={18} aria-hidden="true" /> Descargar para {miSistema?.nombre}
                  </a>
                ) : launcher.estado === 'cargando' ? (
                  <span className="wti-btn off">Buscando la última versión…</span>
                ) : null}
                <p className="wti-otros">
                  {launcher.version && <>v{launcher.version} · </>}
                  {miUrl ? 'Otros sistemas: ' : 'Elige tu sistema: '}
                  {[
                    ...SISTEMAS.filter(s => launcher.assets[s.clave] && s !== miSistema)
                      .map(s => <a key={s.os} href={launcher.assets[s.clave]}>{s.nombre}</a>),
                    <a key="todas" href="https://github.com/Fport1/modpacklauncher-updates/releases/latest" target="_blank" rel="noopener noreferrer">Todas las versiones</a>,
                  ].map((el, i) => <span key={i}>{i > 0 && ' · '}{el}</span>)}
                </p>

                <ol className="wti-pasos">
                  {pasosInstalar(launcher.os).map((p, i) => <li key={i}>{p}</li>)}
                  <li>Al abrirlo verás <em>«Comprobando actualizaciones…»</em>: espera a que termine.</li>
                  <li>Ve a <strong>Ajustes › Cuentas</strong> y entra con tu cuenta:
                    <ul>
                      <li><strong>Microsoft</strong> → <em>«Iniciar sesión con Microsoft»</em>, si tienes Minecraft comprado.</li>
                      <li><strong>Offline</strong> → escribe tu nombre de jugador.</li>
                    </ul>
                  </li>
                </ol>
                <p className="wti-nota">WinterTales queda ligado a la cuenta con la que lo instales; si es offline, no la borres o no podrás volver a entrar.</p>

                <div className="wti-opciones">
                  <button type="button" className="wti-btn" onClick={() => setPaso('abrir')}>Ya tengo el launcher y mi cuenta →</button>
                  <button type="button" className="wti-btn sec" onClick={() => setPaso('pregunta')}>Atrás</button>
                </div>
              </>
            )}

            {paso === 'abrir' && (
              <>
                <p className="wti-etapa">Paso 2 de 2 · El modpack</p>
                <h3 id="wti-titulo">Instala WinterTales en el launcher</h3>

                <a className="wti-btn grande" href={ENLACE_INSTALAR}>
                  <ArrowTopRightOnSquareIcon width={18} height={18} aria-hidden="true" /> Abrir en ModpackLauncher
                </a>

                <ol className="wti-pasos">
                  <li>El navegador preguntará si quieres <em>abrir ModpackLauncher</em>: pulsa <strong>Abrir</strong>.</li>
                  <li>El launcher se abre con la ventana de instalar <strong>WinterTales(Cliente)</strong>. Elige tu cuenta y pulsa <strong>Instalar</strong>.</li>
                  <li>Espera a que termine la descarga. Queda un acceso directo <strong>WinterTales(Cliente)</strong> en tu escritorio que abre el juego directamente.</li>
                </ol>

                <div className="wti-manual">
                  <p>¿No se abrió la ventana? En el launcher ve a <strong>Modpacks › Con un enlace</strong> y pega este enlace:</p>
                  <div className="wti-copiar">
                    <code>{MODPACK_MANIFEST}</code>
                    <button type="button" onClick={copiar} aria-label="Copiar enlace">
                      {copiado ? <CheckIcon width={16} height={16} /> : <ClipboardDocumentIcon width={16} height={16} />}
                      {copiado ? 'Copiado' : 'Copiar'}
                    </button>
                  </div>
                </div>

                <div className="wti-opciones">
                  <button type="button" className="wti-btn sec" onClick={() => setPaso('launcher')}>No tengo el launcher</button>
                  <button type="button" className="wti-btn sec" onClick={() => setPaso(null)}>Cerrar</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        button.wt-descarga { border: 0; cursor: pointer; font-family: inherit; }
        .wti-fondo { position: fixed; inset: 0; z-index: 900; display: grid; place-items: center; padding: 16px;
          background: rgba(2,6,14,.72); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); }
        .wti { position: relative; width: min(560px, 100%); max-height: calc(100vh - 32px); overflow-y: auto; padding: 28px 26px 24px;
          border-radius: 20px; border: 1px solid var(--border); background:
            radial-gradient(ellipse 70% 50% at 0% 0%, rgba(96,165,250,.14), transparent 70%), var(--bg2);
          box-shadow: 0 30px 80px rgba(0,0,0,.5); color: var(--text, inherit); }
        .wti h3 { font: 700 24px Rajdhani, sans-serif; margin: 0 0 10px; }
        .wti-etapa { font-size: 11px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: #3b82f6; margin: 0 0 6px; }
        .wti-texto { font-size: 14px; color: var(--sub); line-height: 1.6; margin: 0 0 18px; }
        .wti-cerrar { position: absolute; top: 14px; right: 14px; width: 34px; height: 34px; display: grid; place-items: center;
          border-radius: 10px; border: 0; background: transparent; color: var(--muted); cursor: pointer; }
        .wti-cerrar:hover { background: rgba(148,163,184,.12); color: var(--sub); }
        .wti-opciones { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
        .wti-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 18px; border-radius: 12px;
          border: 0; background: #2563eb; color: #fff; font: 600 14px inherit; font-family: inherit; text-decoration: none; cursor: pointer; transition: background .2s; }
        .wti-btn:hover { background: #1d4ed8; }
        .wti-btn.sec { background: transparent; border: 1px solid var(--border); color: var(--sub); }
        .wti-btn.sec:hover { background: rgba(148,163,184,.1); }
        .wti-btn.off { background: transparent; border: 1px dashed var(--border); color: var(--muted); cursor: default; }
        .wti-btn.grande { width: 100%; padding: 14px 20px; font-size: 15px; }
        .wti-otros { font-size: 12px; color: var(--muted); line-height: 1.7; margin: 8px 0 0; }
        .wti-otros a { color: #3b82f6; text-decoration: none; white-space: nowrap; }
        .wti-otros a:hover { text-decoration: underline; }
        .wti-pasos { margin: 18px 0 0; padding-left: 20px; display: flex; flex-direction: column; gap: 9px; font-size: 14px; color: var(--sub); line-height: 1.55; }
        .wti-pasos ul { margin: 6px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px; }
        .wti-pasos strong { color: var(--text, inherit); }
        .wti-pasos code { font-size: 12px; padding: 1px 5px; border-radius: 5px; background: rgba(148,163,184,.15); }
        .wti-nota { font-size: 12px; color: var(--muted); line-height: 1.5; margin: 12px 0 0; }
        .wti-manual { margin-top: 18px; padding: 14px; border-radius: 12px; border: 1px dashed var(--border); }
        .wti-manual p { font-size: 13px; color: var(--sub); line-height: 1.5; margin: 0 0 10px; }
        .wti-copiar { display: flex; gap: 8px; align-items: center; }
        .wti-copiar code { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px;
          padding: 8px 10px; border-radius: 8px; background: rgba(148,163,184,.12); color: var(--sub); }
        .wti-copiar button { display: inline-flex; align-items: center; gap: 5px; padding: 7px 12px; border-radius: 8px; border: 1px solid var(--border);
          background: transparent; color: var(--sub); font: 500 13px inherit; font-family: inherit; cursor: pointer; flex-shrink: 0; }
        .wti-copiar button:hover { background: rgba(148,163,184,.1); }
        @media (max-width: 520px) { .wti { padding: 24px 18px 20px; } .wti-opciones .wti-btn { flex: 1 1 100%; } }
      `}</style>
    </>
  )
}
