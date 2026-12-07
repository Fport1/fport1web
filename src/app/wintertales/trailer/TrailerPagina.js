'use client'
// /wintertales/trailer: antes de la hora, solo la cuenta regresiva a pantalla
// completa; al llegar a cero, el tráiler con la portada del spawn.

import { Cuenta, useAhora, CUENTA_FIN } from '@/components/WinterTalesCuenta'
import ReproductorWT from '@/components/ReproductorWT'
import { TRAILER_URL, TRAILER_PORTADA } from '@/lib/wintertales'

export default function TrailerPagina() {
  const ahora = useAhora()

  // Hasta montar no se sabe la hora: fondo oscuro, sin nada que se adelante.
  if (ahora == null) return <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: '#02060c' }} />
  if (ahora < CUENTA_FIN.getTime()) return <Cuenta ahora={ahora} pantalla />

  return (
    <div className="wtp">
      <div className="wtp-marco">
        {TRAILER_URL
          ? <ReproductorWT src={TRAILER_URL} poster={TRAILER_PORTADA} autoFoco />
          : <img src={TRAILER_PORTADA} alt="El spawn de WinterTales" className="wtp-img" />}
      </div>
      <style>{`
        .wtp { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; background: #02060c; }
        .wtp-marco { width: min(100vw, calc(100vh * 16 / 9)); aspect-ratio: 16 / 9; }
        .wtp-img { width: 100%; height: 100%; object-fit: cover; display: block; }
      `}</style>
    </div>
  )
}
