'use client'
// Cuenta regresiva que tapa toda la sección de WinterTales mientras dura la
// espera. Fuera de esa ventana no pinta nada y la sección se ve normal.

import { useEffect, useState } from 'react'
import ReproductorWT from './ReproductorWT'

// Hora de Colombia (UTC-5, sin horario de verano).
export const CUENTA_INICIO = new Date('2026-12-04T19:00:00-05:00') // viernes 4 dic, 7:00 PM
export const CUENTA_FIN = new Date('2026-12-07T14:00:00-05:00')    // lunes 7 dic, 2:00 PM: sale el tráiler

/** Hora actual que se refresca cada segundo; null hasta montar (igual que el servidor). */
export function useAhora() {
  const [ahora, setAhora] = useState(null)
  useEffect(() => {
    setAhora(Date.now())
    const t = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return ahora
}

/**
 * El tráiler solo aparece cuando termina la cuenta; antes se ve `antes`
 * (el aviso de «próximamente»), así el video no está en la página antes de tiempo.
 */
export function TrailerTrasCuenta({ src, poster, antes }) {
  const ahora = useAhora()
  if (ahora == null || ahora < CUENTA_FIN.getTime()) return antes
  return <ReproductorWT src={src} poster={poster} />
}

// Segmentos de un dígito de 7 segmentos, en una caja de 60×100.
const H = (x1, x2, y) => `${x1},${y + 5} ${x1 + 5},${y} ${x2 - 5},${y} ${x2},${y + 5} ${x2 - 5},${y + 10} ${x1 + 5},${y + 10}`
const V = (x, y1, y2) => `${x + 5},${y1} ${x + 10},${y1 + 5} ${x + 10},${y2 - 5} ${x + 5},${y2} ${x},${y2 - 5} ${x},${y1 + 5}`
const SEG = {
  a: H(6, 54, 0), g: H(6, 54, 45), d: H(6, 54, 90),
  f: V(0, 4, 50), b: V(50, 4, 50), e: V(0, 50, 96), c: V(50, 50, 96),
}
const DIGITOS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg']

function Digito({ n }) {
  const on = DIGITOS[n] || ''
  return (
    <svg viewBox="-4 -2 68 104" className="wtc-dig" aria-hidden="true">
      <g transform="skewX(-6) translate(6 0)">
        {Object.entries(SEG).map(([k, p]) => (
          <polygon key={k} points={p} className={on.includes(k) ? 'on' : 'off'} />
        ))}
      </g>
    </svg>
  )
}

function Grupo({ valor, etiqueta }) {
  const txt = String(valor).padStart(2, '0')
  return (
    <div className="wtc-grupo">
      <div className="wtc-par">{[...txt].map((c, i) => <Digito key={i} n={+c} />)}</div>
      <span className="wtc-et">{etiqueta}</span>
    </div>
  )
}

const DosPuntos = () => <span className="wtc-dp" aria-hidden="true"><i /><i /></span>

export default function WinterTalesCuenta() {
  const ahora = useAhora()
  if (ahora == null || ahora < CUENTA_INICIO.getTime() || ahora >= CUENTA_FIN.getTime()) return null
  return <Cuenta ahora={ahora} />
}

/** El panel LED. `pantalla` lo pone a pantalla completa (página del tráiler). */
export function Cuenta({ ahora, pantalla = false }) {
  const falta = Math.max(0, Math.floor((CUENTA_FIN.getTime() - ahora) / 1000))
  const dias = Math.floor(falta / 86400)
  const horas = Math.floor((falta % 86400) / 3600)
  const min = Math.floor((falta % 3600) / 60)
  const seg = falta % 60

  return (
    <div className={`wtc ${pantalla ? 'pantalla' : ''}`} role="timer" aria-label={`Faltan ${dias} días, ${horas} horas, ${min} minutos y ${seg} segundos`}>
      <div className="wtc-panel">
        <Grupo valor={dias} etiqueta="DÍAS" />
        <DosPuntos />
        <Grupo valor={horas} etiqueta="HRS." />
        <DosPuntos />
        <Grupo valor={min} etiqueta="MIN." />
        <DosPuntos />
        <Grupo valor={seg} etiqueta="SEG." />
      </div>

      <style>{`
        .wtc { --dig: clamp(20px, 6.4vw, 82px); position: absolute; inset: 0; z-index: 20; display: grid; place-items: center; padding: clamp(8px, 3vw, 24px);
          background: radial-gradient(ellipse 70% 60% at 50% 50%, #0b2540 0%, #050d18 70%); border-radius: inherit; }
        .wtc-panel { display: flex; align-items: flex-start; gap: clamp(4px, 1.6vw, 18px); padding: clamp(12px, 3vw, 32px) clamp(10px, 3.4vw, 40px);
          border-radius: 14px; background: #03070d; border: 1px solid rgba(125,211,252,.18);
          box-shadow: 0 0 0 6px #0a1420, 0 30px 80px rgba(0,0,0,.6), inset 0 0 40px rgba(56,189,248,.06); }
        .wtc-grupo { display: flex; flex-direction: column; align-items: center; gap: clamp(8px, 1.4vw, 16px); }
        .wtc-par { display: flex; gap: clamp(3px, .6vw, 8px); }
        .wtc-dig { width: var(--dig); height: auto; display: block; overflow: visible; }
        .wtc-dig .on { fill: #cdeeff; filter: drop-shadow(0 0 3px #7dd3fc) drop-shadow(0 0 10px rgba(56,189,248,.75)); }
        .wtc-dig .off { fill: rgba(125,211,252,.07); }
        .wtc-et { font: 800 clamp(11px, 2vw, 22px) Rajdhani, system-ui, sans-serif; letter-spacing: .06em; color: #f0f9ff; }
        .wtc-dp { display: flex; flex-direction: column; justify-content: center; gap: clamp(10px, 2.2vw, 26px);
          height: calc(var(--dig) * 1.53); }
        .wtc.pantalla { --dig: clamp(22px, 8vw, 130px); position: fixed; z-index: 1000; border-radius: 0; }
        .wtc-dp i { width: clamp(5px, 1vw, 11px); height: clamp(5px, 1vw, 11px); border-radius: 2px; background: #cdeeff;
          box-shadow: 0 0 6px #7dd3fc, 0 0 14px rgba(56,189,248,.7); animation: wtc-lat 1s steps(1) infinite; }
        @keyframes wtc-lat { 50% { opacity: .25; } }
        @media (prefers-reduced-motion: reduce) { .wtc-dp i { animation: none; } }
      `}</style>
    </div>
  )
}
