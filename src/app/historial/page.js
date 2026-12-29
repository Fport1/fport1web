import { notFound } from 'next/navigation'
import { proyectosVisibles } from '@/lib/historial'

export const metadata = {
  title: 'Historial · Fport1',
  description: 'Cosas que he hecho.',
}

export default function HistorialPage() {
  const proyectos = proyectosVisibles()
  if (proyectos.length === 0) notFound()

  return (
    <main className="hi-pagina">
      <h1 className="hi-titulo">Historial</h1>
      <p className="hi-subtitulo">Cosas que he hecho.</p>

      {proyectos.map(p => (
        <article key={p.id} className="hi-proyecto">
          <video className="hi-video" src={p.video} poster={p.portada.src} controls preload="none" playsInline aria-label={`Tráiler de ${p.titulo}`} />
          <div className="hi-info">
            <div className="hi-marca">
              <img src={p.icono.src} alt="" width={48} height={48} />
              <h2><img src={p.logo.src} alt={p.titulo} width={p.logo.width} height={p.logo.height} /></h2>
            </div>
            <p className="hi-meta">
              {p.tipo} · {p.fecha}
              {!p.publicado && <span className="hi-borrador">Borrador</span>}
            </p>
            <p className="hi-texto">{p.descripcion}</p>
          </div>
        </article>
      ))}

      <style>{`
        .hi-pagina { min-height: 100vh; max-width: 1100px; margin: 0 auto; padding: 100px 20px 60px; position: relative; z-index: 1; }
        .hi-titulo { font-family: Rajdhani, sans-serif; font-size: clamp(32px, 5vw, 48px); font-weight: 700; line-height: 1.1; }
        .hi-subtitulo { color: var(--sub); margin: 6px 0 32px; }
        .hi-proyecto { display: grid; grid-template-columns: 1.2fr 1fr; gap: 28px; align-items: center; background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 24px; margin-bottom: 20px; }
        .hi-video { width: 100%; aspect-ratio: 16 / 9; border-radius: 12px; background: #000; object-fit: cover; display: block; }
        .hi-info { min-width: 0; }
        .hi-marca { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
        .hi-marca img { image-rendering: pixelated; flex-shrink: 0; }
        .hi-marca h2 { margin: 0; line-height: 0; min-width: 0; }
        .hi-marca h2 img { width: min(280px, 100%); height: auto; }
        .hi-meta { font-size: 13px; color: var(--muted); margin-bottom: 10px; }
        .hi-borrador { margin-left: 10px; padding: 2px 8px; border: 1px solid var(--border); border-radius: 6px; color: var(--warn); }
        .hi-texto { color: var(--sub); line-height: 1.6; font-size: 15px; }
        @media (max-width: 760px) { .hi-proyecto { grid-template-columns: 1fr; padding: 16px; } }
      `}</style>
    </main>
  )
}
