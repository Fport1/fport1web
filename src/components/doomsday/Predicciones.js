'use client'

// «¿Quién muere?»: cada quien marca los personajes que cree que mueren y lo
// compara con lo que votaron los demás. Después de la función, @fport1 marca
// quiénes murieron de verdad y sale la tabla de aciertos.

import { useEffect, useMemo, useState } from 'react'
import { collection, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { PERSONAJES, MAX_MUERTES, FUNCION } from '@/lib/doomsdayData'

// Las predicciones viejas pueden traer personajes que ya no están en la lista.
const IDS = new Set(PERSONAJES.map(p => p.id))
import { SparklesIcon, TrophyIcon, LockClosedIcon } from '@heroicons/react/24/outline'

function nombreDe(profile, user) {
  return profile?.profileName || profile?.username?.replace(/^@/, '') || user?.displayName || 'Sin nombre'
}

// Foto del actor; si IMDb no la sirve, quedan las iniciales del personaje.
function Foto({ p }) {
  const [fallo, setFallo] = useState(false)
  const ini = p.personaje.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()
  return (
    <span className="pr-ini" aria-hidden="true">
      {p.foto && !fallo
        ? <img src={p.foto} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFallo(true)} />
        : ini}
    </span>
  )
}

export default function Predicciones({ user, profile, isAdmin }) {
  const [todas, setTodas] = useState([])           // [{ uid, name, picks }]
  const [meta, setMeta] = useState({ locked: false, dead: [] })
  const [borrador, setBorrador] = useState(null)   // Set | null (null = sin cambios)
  const [vista, setVista] = useState('votar')      // 'votar' | 'todos'
  const [guardando, setGuardando] = useState(false)
  const [abierto, setAbierto] = useState(null)     // personaje para ver quién lo votó

  const yo = user?.uid

  useEffect(() => {
    if (!db || !yo) return
    const a = onSnapshot(collection(db, 'doomsday_predictions'),
      s => setTodas(s.docs.map(d => ({ uid: d.id, ...d.data() }))), () => {})
    const b = onSnapshot(doc(db, 'doomsday_meta', 'muertes'),
      s => setMeta({ locked: false, dead: [], ...(s.exists() ? s.data() : {}) }), () => {})
    return () => { a(); b() }
  }, [yo])

  const mia = todas.find(p => p.uid === yo)
  const guardadas = useMemo(() => new Set((mia?.picks || []).filter(id => IDS.has(id))), [mia])
  const marcadas = borrador ?? guardadas
  const cerrado = meta.locked || Date.now() >= FUNCION.getTime()
  const muertos = new Set(meta.dead || [])
  const revelado = muertos.size > 0

  // Cuántos votaron por cada personaje.
  const votos = useMemo(() => {
    const m = Object.fromEntries(PERSONAJES.map(p => [p.id, 0]))
    for (const p of todas) for (const id of p.picks || []) if (id in m) m[id]++
    return m
  }, [todas])
  const votantes = todas.filter(p => (p.picks || []).length > 0).length
  const ranking = [...PERSONAJES].sort((a, b) => votos[b.id] - votos[a.id] || a.personaje.localeCompare(b.personaje))

  const tabla = useMemo(() => todas
    .filter(p => (p.picks || []).length)
    .map(p => ({ ...p, aciertos: (p.picks || []).filter(id => muertos.has(id)).length }))
    .sort((a, b) => b.aciertos - a.aciertos || a.name.localeCompare(b.name)), [todas, muertos])

  function alternar(id) {
    if (cerrado) return
    const s = new Set(marcadas)
    if (s.has(id)) s.delete(id)
    else if (s.size < MAX_MUERTES) s.add(id)
    setBorrador(s)
  }

  async function guardar() {
    if (!borrador || cerrado) return
    setGuardando(true)
    try {
      await setDoc(doc(db, 'doomsday_predictions', yo), {
        name: nombreDe(profile, user),
        photo: profile?.photoURL || user?.photoURL || null,
        picks: [...borrador],
        updatedAt: serverTimestamp(),
      })
      setBorrador(null)
    } catch (e) { console.error(e) }
    setGuardando(false)
  }

  // Admin: marcar quién murió y cerrar las predicciones.
  async function adminMuerto(id) {
    const s = new Set(muertos)
    s.has(id) ? s.delete(id) : s.add(id)
    try { await setDoc(doc(db, 'doomsday_meta', 'muertes'), { dead: [...s] }, { merge: true }) } catch (e) { console.error(e) }
  }
  async function adminCerrar() {
    try { await setDoc(doc(db, 'doomsday_meta', 'muertes'), { locked: !meta.locked }, { merge: true }) } catch (e) { console.error(e) }
  }

  const cambios = borrador && (borrador.size !== guardadas.size || [...borrador].some(id => !guardadas.has(id)))

  return (
    <section className="dd-card">
      <h2 className="dd-section-title"><SparklesIcon className="ico" aria-hidden="true" /> ¿Quién muere?</h2>
      <p className="dd-section-sub">
        Marca <strong>todos los personajes</strong> que crees que mueren, sin límite, y compara con lo que piensan los demás.
        {cerrado ? ' Las predicciones ya están cerradas.' : ' Se cierran cuando empiece la función.'}
      </p>

      <div className="pr-tabs">
        <button className={vista === 'votar' ? 'on' : ''} onClick={() => setVista('votar')}>Mi predicción ({marcadas.size})</button>
        <button className={vista === 'todos' ? 'on' : ''} onClick={() => setVista('todos')}>Lo que votaron todos ({votantes})</button>
      </div>

      {vista === 'votar' && (
        <>
          <div className="pr-grid">
            {PERSONAJES.map(p => {
              const on = marcadas.has(p.id)
              const pct = votantes ? Math.round((votos[p.id] / votantes) * 100) : 0
              return (
                <button key={p.id} className={`pr-card ${on ? 'on' : ''} ${muertos.has(p.id) ? 'muerto' : ''}`}
                  onClick={() => alternar(p.id)} disabled={cerrado || (!on && marcadas.size >= MAX_MUERTES)}
                  aria-pressed={on}>
                  <Foto p={p} />
                  <span className="pr-txt">
                    <span className="pr-nombre">{p.personaje}</span>
                    {p.real && <span className="pr-real">{p.real}</span>}
                    <span className="pr-actor">{p.actor}</span>
                  </span>
                  {votantes > 0 && <span className="pr-pct">{pct}%</span>}
                </button>
              )
            })}
          </div>
          {!cerrado && (
            <div className="pr-pie">
              <button className="dd-btn dd-btn-main pr-guardar" disabled={!cambios || guardando} onClick={guardar}>
                {guardando ? 'Guardando…' : cambios ? 'Guardar mi predicción' : (mia ? 'Predicción guardada' : 'Marca tus personajes')}
              </button>
              {cambios && <button className="dd-btn-ghost" onClick={() => setBorrador(null)}>Deshacer</button>}
            </div>
          )}
          {cerrado && <p className="dd-muted"><LockClosedIcon className="ico" aria-hidden="true" /> Cerradas.</p>}
        </>
      )}

      {vista === 'todos' && (
        <>
          {votantes === 0 ? <p className="dd-muted">Nadie ha votado todavía.</p> : (
            <div className="pr-ranking">
              {ranking.map(p => {
                const n = votos[p.id]
                const pct = Math.round((n / votantes) * 100)
                const quienes = todas.filter(x => (x.picks || []).includes(p.id))
                return (
                  <div key={p.id} className={`pr-fila ${muertos.has(p.id) ? 'muerto' : ''}`}>
                    <button className="pr-fila-btn" onClick={() => setAbierto(abierto === p.id ? null : p.id)} disabled={!n}>
                      <span className="pr-fila-nombre">{p.personaje}{marcadas.has(p.id) && <span className="pr-tuyo"> · tú</span>}{muertos.has(p.id) && <span className="pr-murio"> · murió</span>}</span>
                      <span className="pr-barra"><span style={{ width: `${pct}%` }} /></span>
                      <span className="pr-fila-num">{n} · {pct}%</span>
                    </button>
                    {abierto === p.id && n > 0 && (
                      <p className="pr-quienes">{quienes.map(x => x.name).join(', ')}</p>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {revelado && tabla.length > 0 && (
            <>
              <h3 className="pr-sub"><TrophyIcon className="ico" aria-hidden="true" /> Aciertos</h3>
              <div className="pr-tabla">
                {tabla.map((p, i) => (
                  <div key={p.uid} className={`pr-tabla-fila ${p.uid === yo ? 'yo' : ''}`}>
                    <span className="pr-pos">{i + 1}</span>
                    <span className="pr-tabla-nombre">{p.name}</span>
                    <span className="pr-tabla-num">{p.aciertos} de {muertos.size}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {isAdmin && (
        <div className="pr-admin">
          <p className="dd-gold-sub" style={{ marginBottom: 10 }}>Admin: después de la función, marca quién murió de verdad. Aparece la tabla de aciertos.</p>
          <div className="pr-admin-chips">
            {PERSONAJES.map(p => (
              <button key={p.id} className={`pr-chip ${muertos.has(p.id) ? 'on' : ''}`} onClick={() => adminMuerto(p.id)}>{p.personaje}</button>
            ))}
          </div>
          <button className="dd-gold-btn" style={{ marginTop: 12 }} onClick={adminCerrar}>
            {meta.locked ? 'Reabrir predicciones' : 'Cerrar predicciones ya'}
          </button>
        </div>
      )}

      <style>{`
        .pr-tabs { display: flex; gap: 6px; margin-bottom: 16px; flex-wrap: wrap; }
        .pr-tabs button { padding: 8px 14px; border-radius: 99px; border: 1px solid var(--border); background: transparent; color: var(--sub); font-size: 13px; font-weight: 600; cursor: pointer; }
        .pr-tabs button.on { border-color: #22c55e; background: rgba(34,197,94,.15); color: #dcfce7; }
        .pr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; }
        .pr-card { display: flex; align-items: center; gap: 14px; padding: 12px 14px; border-radius: 14px; border: 1px solid var(--border);
          background: rgba(255,255,255,.02); color: var(--text); text-align: left; cursor: pointer; transition: border-color .15s, background .15s; font: inherit; }
        .pr-card:hover:not(:disabled) { border-color: #22c55e; }
        .pr-card:disabled { cursor: default; opacity: .55; }
        .pr-card.on { border-color: #ef4444; background: rgba(239,68,68,.12); opacity: 1; }
        .pr-card.muerto .pr-nombre { text-decoration: line-through; }
        .pr-ini { width: 64px; height: 64px; border-radius: 50%; flex-shrink: 0; display: grid; place-items: center; font: 700 20px Rajdhani, sans-serif; overflow: hidden;
          box-shadow: 0 0 0 2px rgba(255,255,255,.08); transition: box-shadow .15s, filter .15s;
          background: linear-gradient(135deg, #14532d, #166534); color: #dcfce7; }
        .pr-ini img { width: 100%; height: 100%; object-fit: cover; object-position: center 15%; display: block; }
        .pr-card.on .pr-ini { background: linear-gradient(135deg, #7f1d1d, #b91c1c); color: #fee2e2; box-shadow: 0 0 0 3px #ef4444; }
        .pr-card.on .pr-ini img { filter: grayscale(.6) sepia(.3) hue-rotate(-30deg); }
        .pr-card.muerto .pr-ini img { filter: grayscale(1); }
        .pr-txt { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .pr-nombre { font: 700 17px/1.2 Rajdhani, sans-serif; }
        .pr-real { font-size: 14px; color: var(--text); opacity: .85; margin-top: 2px; }
        .pr-actor { font-size: 12px; color: var(--muted); margin-top: 1px; }
        .pr-pct { font-size: 13px; font-weight: 600; color: var(--sub); font-variant-numeric: tabular-nums; }
        .pr-pie { display: flex; gap: 12px; align-items: center; margin-top: 16px; flex-wrap: wrap; }
        .pr-guardar { width: auto; padding-left: 28px; padding-right: 28px; }
        .pr-ranking { display: flex; flex-direction: column; gap: 4px; }
        .pr-fila-btn { width: 100%; display: grid; grid-template-columns: minmax(120px, 1.2fr) 2fr auto; gap: 12px; align-items: center;
          padding: 7px 8px; border-radius: 8px; background: none; border: none; color: var(--text); text-align: left; cursor: pointer; font: inherit; }
        .pr-fila-btn:hover:not(:disabled) { background: rgba(255,255,255,.04); }
        .pr-fila-btn:disabled { cursor: default; }
        .pr-fila-nombre { font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .pr-tuyo { color: #f87171; font-size: 11px; }
        .pr-murio { color: #facc15; font-size: 11px; }
        .pr-barra { height: 8px; border-radius: 99px; background: rgba(255,255,255,.06); overflow: hidden; }
        .pr-barra span { display: block; height: 100%; background: linear-gradient(90deg, #b91c1c, #ef4444); border-radius: 99px; }
        .pr-fila.muerto .pr-barra span { background: linear-gradient(90deg, #a16207, #facc15); }
        .pr-fila-num { font-size: 12px; color: var(--sub); font-variant-numeric: tabular-nums; min-width: 64px; text-align: right; }
        .pr-quienes { font-size: 12px; color: var(--muted); margin: 0 8px 8px; }
        .pr-sub { display: flex; align-items: center; gap: 8px; font: 700 18px Rajdhani, sans-serif; color: #facc15; margin: 22px 0 10px; }
        .pr-tabla { display: flex; flex-direction: column; gap: 4px; }
        .pr-tabla-fila { display: flex; align-items: center; gap: 12px; padding: 8px 12px; border-radius: 10px; background: rgba(255,255,255,.03); font-size: 14px; }
        .pr-tabla-fila.yo { border: 1px solid #22c55e; }
        .pr-pos { width: 22px; font-weight: 700; color: #facc15; }
        .pr-tabla-nombre { flex: 1; }
        .pr-tabla-num { color: var(--sub); font-variant-numeric: tabular-nums; }
        .pr-admin { margin-top: 22px; padding-top: 16px; border-top: 1px dashed rgba(250,204,21,.3); }
        .pr-admin-chips { display: flex; flex-wrap: wrap; gap: 6px; }
        .pr-chip { padding: 5px 10px; border-radius: 99px; border: 1px solid rgba(250,204,21,.3); background: transparent; color: #d6c8a0; font-size: 12px; cursor: pointer; }
        .pr-chip.on { background: rgba(250,204,21,.2); color: #fde68a; border-color: #facc15; }
        @media (max-width: 560px) {
          .pr-grid { grid-template-columns: 1fr; }
          .pr-ini { width: 54px; height: 54px; }
          .pr-fila-btn { grid-template-columns: 1fr auto; }
          .pr-barra { grid-column: 1 / -1; grid-row: 2; }
        }
      `}</style>
    </section>
  )
}
