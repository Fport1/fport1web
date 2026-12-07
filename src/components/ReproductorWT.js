'use client'
// Reproductor del tráiler de WinterTales: portada del spawn con un botón de
// play grande; al pulsarlo arranca el video con los controles del navegador.

import { useRef, useState } from 'react'

export default function ReproductorWT({ src, poster, autoFoco = false }) {
  const video = useRef(null)
  const [jugando, setJugando] = useState(false)
  const [fallo, setFallo] = useState(false)

  const reproducir = () => {
    setJugando(true)
    // play() dentro del mismo clic, para que el navegador lo permita con sonido.
    video.current?.play().catch(() => {})
  }

  return (
    <div className={`rwt ${jugando ? 'jugando' : ''}`}>
      <video
        ref={video}
        src={src}
        poster={poster}
        controls={jugando}
        playsInline
        preload="metadata"
        onPlay={() => setJugando(true)}
        onError={() => setFallo(true)}
      />
      {fallo ? (
        <div className="rwt-aviso" role="status">
          <strong>El tráiler está por llegar</strong>
          <span>Recarga la página en un momento.</span>
        </div>
      ) : !jugando && (
        <button type="button" className="rwt-play" onClick={reproducir} autoFocus={autoFoco} aria-label="Reproducir el tráiler de WinterTales">
          <span className="rwt-circulo">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" /></svg>
          </span>
        </button>
      )}

      <style>{`
        .rwt { position: relative; width: 100%; height: 100%; background: #000; overflow: hidden; }
        .rwt video { width: 100%; height: 100%; display: block; object-fit: contain; background: #000; }
        .rwt-aviso { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center; padding: 16px;
          background: rgba(2,6,12,.72); color: #e0f2fe; }
        .rwt-aviso strong { font: 700 clamp(18px, 3vw, 28px) Rajdhani, sans-serif; }
        .rwt-aviso span { font-size: 14px; color: #93c5fd; }
        .rwt-play { position: absolute; inset: 0; display: grid; place-items: center; border: 0; padding: 0; cursor: pointer;
          background: radial-gradient(ellipse at center, rgba(3,10,20,.15) 0%, rgba(3,10,20,.55) 100%); transition: background .25s; }
        .rwt-circulo { width: clamp(72px, 12vw, 132px); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center;
          background: rgba(186,230,253,.16); border: 2px solid rgba(224,242,254,.85);
          backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
          box-shadow: 0 0 0 0 rgba(125,211,252,.55), 0 12px 40px rgba(0,0,0,.45);
          transition: transform .25s cubic-bezier(.2,.8,.2,1.2), background .25s, box-shadow .25s, border-color .25s;
          animation: rwt-latido 2.4s ease-out infinite; }
        .rwt-circulo svg { width: 42%; height: 42%; margin-left: 8%; fill: #f0f9ff; filter: drop-shadow(0 2px 6px rgba(0,0,0,.4)); transition: fill .25s; }
        .rwt-play:hover, .rwt-play:focus-visible { background: radial-gradient(ellipse at center, rgba(3,10,20,0) 0%, rgba(3,10,20,.4) 100%); outline: none; }
        .rwt-play:hover .rwt-circulo, .rwt-play:focus-visible .rwt-circulo { transform: scale(1.12); background: #e0f2fe; border-color: #fff;
          box-shadow: 0 0 0 10px rgba(125,211,252,.22), 0 0 50px rgba(56,189,248,.8), 0 12px 40px rgba(0,0,0,.45); animation: none; }
        .rwt-play:hover svg, .rwt-play:focus-visible svg { fill: #0369a1; }
        .rwt-play:active .rwt-circulo { transform: scale(1.04); }
        @keyframes rwt-latido { 0% { box-shadow: 0 0 0 0 rgba(125,211,252,.55), 0 12px 40px rgba(0,0,0,.45); }
          70%, 100% { box-shadow: 0 0 0 22px rgba(125,211,252,0), 0 12px 40px rgba(0,0,0,.45); } }
        @media (prefers-reduced-motion: reduce) { .rwt-circulo { animation: none; transition: none; } }
      `}</style>
    </div>
  )
}
