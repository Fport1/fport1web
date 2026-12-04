'use client'

// Sala de cine de la función: cada quien escoge su silla entre las que
// compramos y luego puede traspasarla, venderla o cambiarla con otro.
// El pago es entre ellos: aquí solo queda registrado quién se sienta dónde.
// Las reglas de Firestore (doomsday_seats) validan cada movimiento.

import { useEffect, useMemo, useState } from 'react'
import {
  collection, doc, getDocs, limit, onSnapshot, query, runTransaction,
  serverTimestamp, setDoc, updateDoc, writeBatch,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { SALA, FILAS, SILLAS_RUEDAS, NUESTRAS_SILLAS } from '@/lib/doomsdayData'
import {
  ArrowsRightLeftIcon, BanknotesIcon, GiftIcon, XMarkIcon, BellAlertIcon, UserIcon,
} from '@heroicons/react/24/outline'

// 'via' enlaza los dos lados de un movimiento doble (cambio o mudanza) para que las reglas lo validen.
const VACIA = { owner: null, ownerName: null, ownerPhoto: null, offer: null, request: null, via: null }

function nombreDe(profile, user) {
  return profile?.profileName || profile?.username?.replace(/^@/, '') || user?.displayName || 'Sin nombre'
}

export default function SalaCine({ user, profile, isAdmin, mine, rsvps = [] }) {
  const [sillas, setSillas] = useState({})   // id → doc
  const [sel, setSel] = useState(null)
  const [modo, setModo] = useState(null)      // 'traspaso' | 'venta' | 'cambio' | 'asignar'
  const [precio, setPrecio] = useState('')
  const [buscar, setBuscar] = useState('')
  const [usuarios, setUsuarios] = useState(null)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const yo = user?.uid
  const miNombre = nombreDe(profile, user)
  const miFoto = profile?.photoURL || user?.photoURL || null

  useEffect(() => {
    if (!db || !yo) return
    return onSnapshot(collection(db, 'doomsday_seats'),
      snap => setSillas(Object.fromEntries(snap.docs.map(d => [d.id, d.data()]))),
      e => console.warn('[sala]', e?.code))
  }, [yo])

  const estado = id => ({ ...VACIA, ...(sillas[id] || {}) })
  const mias = NUESTRAS_SILLAS.filter(id => estado(id).owner === yo)
  const cupo = Math.max(1, Number(mine?.tickets) || 0)
  const puedoTomar = isAdmin || (!!mine?.bought && mias.length < cupo)

  // Avisos: lo que otros me ofrecen y quién quiere comprar lo mío.
  const avisos = useMemo(() => NUESTRAS_SILLAS.flatMap(id => {
    const s = { ...VACIA, ...(sillas[id] || {}) }
    const out = []
    if (s.offer && s.offer.to === yo) out.push({ id, tipo: s.offer.type, s })
    if (s.owner === yo && s.request) out.push({ id, tipo: 'peticion', s })
    return out
  }), [sillas, yo])

  function abrir(id) { setSel(id); setModo(null); setError(''); setPrecio(''); setBuscar('') }

  async function correr(fn) {
    if (ocupado) return
    setOcupado(true); setError('')
    try { await fn() } catch (e) {
      console.error(e)
      setError(e?.code === 'permission-denied'
        ? 'No se pudo: alguien cambió esta silla o no tienes permiso. Vuelve a intentarlo.'
        : (e?.message || 'Algo falló.'))
    }
    setOcupado(false)
  }

  const ref = id => doc(db, 'doomsday_seats', id)

  // ── Acciones ──
  const tomar = id => correr(() => runTransaction(db, async tx => {
    const snap = await tx.get(ref(id))
    if (snap.exists() && snap.data().owner) throw new Error('Alguien ya tomó esa silla.')
    tx.set(ref(id), { ...VACIA, owner: yo, ownerName: miNombre, ownerPhoto: miFoto, updatedAt: serverTimestamp() })
  }))

  // Cambiar mi silla por una libre en un solo paso.
  const mover = (desde, hacia) => correr(() => runTransaction(db, async tx => {
    const snap = await tx.get(ref(hacia))
    if (snap.exists() && snap.data().owner) throw new Error('Esa silla ya no está libre.')
    tx.set(ref(hacia), { ...VACIA, owner: yo, ownerName: miNombre, ownerPhoto: miFoto, via: desde, updatedAt: serverTimestamp() })
    tx.update(ref(desde), { ...VACIA, updatedAt: serverTimestamp() })
  }))

  const liberar = id => correr(() => updateDoc(ref(id), { ...VACIA, updatedAt: serverTimestamp() }))

  const ofrecer = (id, offer) => correr(async () => {
    await updateDoc(ref(id), { offer, request: null, updatedAt: serverTimestamp() })
    setModo(null)
  })

  const cancelarOferta = id => correr(() => updateDoc(ref(id), { offer: null, request: null, updatedAt: serverTimestamp() }))

  // El destinatario acepta un traspaso.
  const aceptarTraspaso = id => correr(() => updateDoc(ref(id), {
    ...VACIA, owner: yo, ownerName: miNombre, ownerPhoto: miFoto, updatedAt: serverTimestamp(),
  }))

  // El dueño de la otra silla acepta el cambio: las dos cambian de dueño a la vez.
  const aceptarCambio = id => correr(async () => {
    const x = estado(id)
    const y = x.offer.withSeat
    const b = writeBatch(db)
    b.update(ref(id), { ...VACIA, owner: yo, ownerName: miNombre, ownerPhoto: miFoto, updatedAt: serverTimestamp() })
    b.update(ref(y), { ...VACIA, owner: x.owner, ownerName: x.ownerName, ownerPhoto: x.ownerPhoto, via: id, updatedAt: serverTimestamp() })
    await b.commit()
  })

  const rechazar = id => correr(() => updateDoc(ref(id), { offer: null, updatedAt: serverTimestamp() }))

  // Venta abierta: alguien la pide; el vendedor confirma cuando le pagan.
  const pedir = id => correr(() => updateDoc(ref(id), { request: { uid: yo, name: miNombre, photo: miFoto }, updatedAt: serverTimestamp() }))
  const retirarPedido = id => correr(() => updateDoc(ref(id), { request: null, updatedAt: serverTimestamp() }))
  const confirmarVenta = id => correr(() => {
    const r = estado(id).request
    return updateDoc(ref(id), { ...VACIA, owner: r.uid, ownerName: r.name, ownerPhoto: r.photo || null, updatedAt: serverTimestamp() })
  })
  const rechazarPedido = id => correr(() => updateDoc(ref(id), { request: null, updatedAt: serverTimestamp() }))

  // Admin: poner o quitar dueño a mano.
  const asignar = (id, p) => correr(async () => {
    await setDoc(ref(id), { ...VACIA, owner: p.uid, ownerName: p.name, ownerPhoto: p.photo || null, updatedAt: serverTimestamp() })
    setModo(null)
  })

  async function cargarUsuarios() {
    if (usuarios) return
    try {
      const snap = await getDocs(query(collection(db, 'users'), limit(300)))
      setUsuarios(snap.docs.map(d => ({
        uid: d.id,
        name: d.data().profileName || d.data().usernameSlug || 'Sin nombre',
        user: d.data().usernameSlug || '',
        photo: d.data().photoURL || null,
      })))
    } catch { setUsuarios([]) }
  }

  const t = buscar.trim().toLowerCase()
  const encontrados = !t ? [] : (usuarios || [])
    .filter(u => u.uid !== yo && `${u.name} ${u.user}`.toLowerCase().includes(t)).slice(0, 6)

  // ── Pintado ──
  function claseSilla(id) {
    const s = estado(id)
    if (s.owner === yo) return 'mia'
    if (s.offer?.type === 'venta') return 'venta'
    if (s.owner) return 'ocupada'
    return 'libre'
  }

  const s = sel ? estado(sel) : null
  const esMia = s?.owner === yo
  const otrasOcupadas = NUESTRAS_SILLAS.filter(id => id !== sel && estado(id).owner && estado(id).owner !== yo)
  const libres = NUESTRAS_SILLAS.filter(id => !estado(id).owner)

  // Fila Q en grande, en el mismo orden que en la sala (de izquierda a derecha).
  const filaQ = SALA.filter(x => x.fila === 'Q').sort((a, b) => a.x - b.x)

  return (
    <section className="dd-card">
      <h2 className="dd-section-title"><UserIcon className="ico" aria-hidden="true" /> Escoge tu silla</h2>
      <p className="dd-section-sub">
        Tenemos <strong>{NUESTRAS_SILLAS.length} sillas en la fila Q</strong>. Toca una libre para quedártela.
        Si es tuya, puedes traspasarla, ponerla en venta o cambiarla con otro. El pago es entre ustedes:
        la página solo lleva quién se sienta dónde.
      </p>

      {!isAdmin && !mine?.bought && (
        <p className="sala-aviso">Podrás escoger silla cuando <strong>@fport1</strong> marque tu boleta como pagada.
          Mientras tanto, alguien te la puede traspasar o vender.</p>
      )}
      {!isAdmin && mine?.bought && (
        <p className="sala-aviso">Pagaste {cupo} {cupo === 1 ? 'boleta' : 'boletas'} · tienes {mias.length} {mias.length === 1 ? 'silla' : 'sillas'}.</p>
      )}

      {/* Avisos para mí */}
      {avisos.length > 0 && (
        <div className="sala-avisos">
          {avisos.map(a => (
            <div key={a.id + a.tipo} className="sala-avisito">
              <BellAlertIcon className="ico" aria-hidden="true" />
              {a.tipo === 'traspaso' && <span><strong>{a.s.ownerName}</strong> te quiere pasar la silla <strong>{a.id}</strong>{a.s.offer.price ? <> por <strong>{a.s.offer.price}</strong></> : ''}.</span>}
              {a.tipo === 'cambio' && <span><strong>{a.s.ownerName}</strong> te propone cambiar su <strong>{a.id}</strong> por tu <strong>{a.s.offer.withSeat}</strong>.</span>}
              {a.tipo === 'peticion' && <span><strong>{a.s.request.name}</strong> quiere comprar tu <strong>{a.id}</strong>{a.s.offer?.price ? <> ({a.s.offer.price})</> : ''}. Confirma cuando te pague.</span>}
              <div className="sala-avisito-btns">
                {a.tipo === 'traspaso' && <button className="sala-btn" onClick={() => aceptarTraspaso(a.id)}>Aceptar</button>}
                {a.tipo === 'cambio' && <button className="sala-btn" onClick={() => aceptarCambio(a.id)}>Cambiar</button>}
                {a.tipo === 'peticion' && <button className="sala-btn" onClick={() => confirmarVenta(a.id)}>Ya me pagó</button>}
                <button className="sala-btn sala-btn-ghost" onClick={() => a.tipo === 'peticion' ? rechazarPedido(a.id) : rechazar(a.id)}>Rechazar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Plano completo */}
      <div className="sala-plano" role="img" aria-label="Plano de la sala con nuestras sillas en la fila Q">
        <svg viewBox="40 0 1060 820" className="sala-svg">
          <rect x="60" y="8" width="1020" height="38" rx="4" className="sala-pantalla" />
          <text x="570" y="32" textAnchor="middle" className="sala-pantalla-txt">PANTALLA</text>
          {FILAS.map(f => (
            <g key={f.fila}>
              <text x="70" y={f.y + 5} textAnchor="middle" className="sala-letra">{f.fila}</text>
              <text x="1070" y={f.y + 5} textAnchor="middle" className="sala-letra">{f.fila}</text>
            </g>
          ))}
          {SILLAS_RUEDAS.map((p, i) => (
            <rect key={i} x={p.x - 13} y={p.y - 13} width="26" height="26" rx="4" className="sala-ruedas" />
          ))}
          {SALA.map(x => x.nuestra ? (
            <g key={x.id} className={`sala-q ${claseSilla(x.id)} ${sel === x.id ? 'sel' : ''}`}
              onClick={() => abrir(x.id)} role="button" tabIndex={0}
              onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && abrir(x.id)}>
              <rect x={x.x - 14} y={x.y - 14} width="28" height="28" rx="6" />
              <text x={x.x} y={x.y + 4} textAnchor="middle">{x.numero}</text>
            </g>
          ) : (
            <rect key={x.id} x={x.x - 11} y={x.y - 11} width="22" height="22" rx="5" className="sala-otra" />
          ))}
        </svg>
      </div>

      {/* Fila Q en grande */}
      <div className="sala-filaq">
        <span className="sala-filaq-letra">Q</span>
        <div className="sala-filaq-sillas">
          {filaQ.map(x => x.nuestra ? (
            <button key={x.id} className={`sala-chip ${claseSilla(x.id)} ${sel === x.id ? 'sel' : ''}`} onClick={() => abrir(x.id)}
              title={estado(x.id).ownerName || 'Libre'}>
              <span className="sala-chip-num">{x.numero}</span>
              <span className="sala-chip-nombre">{estado(x.id).owner === yo ? 'Tú' : (estado(x.id).ownerName?.split(' ')[0] || 'Libre')}</span>
            </button>
          ) : (
            <span key={x.id} className="sala-chip otra" title="De otra persona"><span className="sala-chip-num">{x.numero}</span></span>
          ))}
        </div>
      </div>

      <div className="sala-leyenda">
        <span><i className="libre" /> Libre</span>
        <span><i className="mia" /> Tuya</span>
        <span><i className="ocupada" /> Ocupada</span>
        <span><i className="venta" /> En venta</span>
        <span><i className="otra" /> No es nuestra</span>
      </div>

      {/* Detalle de la silla escogida */}
      {sel && s && (
        <div className="sala-detalle">
          <div className="sala-detalle-head">
            <strong className="sala-detalle-id">{sel}</strong>
            <span className="sala-detalle-dueno">
              {s.owner ? (esMia ? 'Es tuya' : <>De <strong>{s.ownerName}</strong></>) : 'Libre'}
              {s.offer?.type === 'venta' && <> · en venta{s.offer.price ? ` (${s.offer.price})` : ''}</>}
              {s.offer?.type === 'traspaso' && <> · ofrecida a {s.offer.toName}</>}
              {s.offer?.type === 'cambio' && <> · cambio propuesto a {s.offer.toName} por {s.offer.withSeat}</>}
            </span>
            <button className="sala-x" onClick={() => setSel(null)} aria-label="Cerrar"><XMarkIcon className="ico" /></button>
          </div>

          <div className="sala-acciones">
            {/* Libre */}
            {!s.owner && (puedoTomar
              ? <>
                  <button className="sala-btn" disabled={ocupado} onClick={() => tomar(sel)}>Quedarme con la {sel}</button>
                  {mias.map(m => (
                    <button key={m} className="sala-btn sala-btn-ghost" disabled={ocupado} onClick={() => mover(m, sel)}>Cambiar mi {m} por esta</button>
                  ))}
                </>
              : mias.length > 0
                ? mias.map(m => <button key={m} className="sala-btn" disabled={ocupado} onClick={() => mover(m, sel)}>Cambiar mi {m} por esta</button>)
                : <span className="dd-muted">{mine?.bought ? 'Ya escogiste todas tus sillas.' : 'Aún no tienes boleta pagada.'}</span>
            )}

            {/* Mía */}
            {esMia && !s.offer && (
              <>
                <button className="sala-btn" onClick={() => { setModo('traspaso'); cargarUsuarios() }}><GiftIcon className="ico" aria-hidden="true" /> Traspasar</button>
                <button className="sala-btn" onClick={() => setModo('venta')}><BanknotesIcon className="ico" aria-hidden="true" /> Vender</button>
                {otrasOcupadas.length > 0 && <button className="sala-btn" onClick={() => setModo('cambio')}><ArrowsRightLeftIcon className="ico" aria-hidden="true" /> Cambiar con alguien</button>}
                <button className="sala-btn sala-btn-ghost" disabled={ocupado} onClick={() => liberar(sel)}>Dejarla libre</button>
              </>
            )}
            {esMia && s.offer && (
              <button className="sala-btn sala-btn-ghost" disabled={ocupado} onClick={() => cancelarOferta(sel)}>
                {s.offer.type === 'venta' ? 'Quitar de la venta' : 'Cancelar oferta'}
              </button>
            )}

            {/* De otro */}
            {s.owner && !esMia && s.offer?.type === 'venta' && (
              !s.request
                ? <button className="sala-btn" disabled={ocupado} onClick={() => pedir(sel)}>La quiero comprar</button>
                : s.request.uid === yo
                  ? <><span className="dd-muted">Se la pediste. Págale a {s.ownerName}; la silla pasa a ser tuya cuando confirme el pago.</span>
                      <button className="sala-btn sala-btn-ghost" onClick={() => retirarPedido(sel)}>Ya no la quiero</button></>
                  : <span className="dd-muted">{s.request.name} ya la pidió.</span>
            )}
            {s.owner && !esMia && !s.offer && mias.length > 0 && (
              <span className="dd-muted">Si quieres esta silla, abre una tuya y elige «Cambiar con alguien».</span>
            )}

            {isAdmin && (
              <button className="sala-btn sala-btn-admin" onClick={() => setModo(modo === 'asignar' ? null : 'asignar')}>Asignar (admin)</button>
            )}
          </div>

          {/* Formularios */}
          {modo === 'venta' && (
            <form className="sala-form" onSubmit={e => { e.preventDefault(); ofrecer(sel, { type: 'venta', to: null, toName: null, price: precio.trim().slice(0, 40) || null, withSeat: null }) }}>
              <input className="dd-search" placeholder="Precio (opcional), p. ej. $25.000" value={precio} maxLength={40} onChange={e => setPrecio(e.target.value)} />
              <button className="sala-btn" disabled={ocupado}>Poner en venta</button>
            </form>
          )}

          {modo === 'traspaso' && (
            <div className="sala-form sala-form-col">
              <input className="dd-search" placeholder="¿A quién? Busca por nombre o @usuario" value={buscar} onChange={e => setBuscar(e.target.value)} />
              <input className="dd-search" placeholder="Precio acordado (opcional)" value={precio} maxLength={40} onChange={e => setPrecio(e.target.value)} />
              {encontrados.map(u => (
                <button key={u.uid} className="sala-persona" disabled={ocupado}
                  onClick={() => ofrecer(sel, { type: 'traspaso', to: u.uid, toName: u.name, price: precio.trim().slice(0, 40) || null, withSeat: null })}>
                  {u.name} {u.user && <span className="dd-muted">@{u.user}</span>}
                </button>
              ))}
              <span className="dd-muted">La silla pasa a ser suya cuando la acepte.</span>
            </div>
          )}

          {modo === 'cambio' && (
            <div className="sala-form sala-form-col">
              <span className="dd-muted">¿Por cuál silla la quieres cambiar?</span>
              {otrasOcupadas.map(id => (
                <button key={id} className="sala-persona" disabled={ocupado}
                  onClick={() => ofrecer(sel, { type: 'cambio', to: estado(id).owner, toName: estado(id).ownerName, price: null, withSeat: id })}>
                  <strong>{id}</strong> · {estado(id).ownerName}
                </button>
              ))}
            </div>
          )}

          {modo === 'asignar' && isAdmin && (
            <div className="sala-form sala-form-col">
              {s.owner && <button className="sala-persona" disabled={ocupado} onClick={() => liberar(sel)}>Dejarla libre</button>}
              {rsvps.map(r => (
                <button key={r.uid} className="sala-persona" disabled={ocupado}
                  onClick={() => asignar(sel, { uid: r.uid, name: r.profileName, photo: r.photoURL })}>
                  {r.profileName} {r.bought ? <span className="dd-muted">· pagó {r.tickets || 1}</span> : <span className="dd-muted">· sin pagar</span>}
                </button>
              ))}
            </div>
          )}

          {error && <p className="sala-error">{error}</p>}
        </div>
      )}

      {libres.length === 0 && <p className="dd-muted" style={{ marginTop: 12 }}>Todas las sillas tienen dueño.</p>}

      <style>{`
        .sala-aviso { font-size: 13px; color: var(--sub); background: rgba(34,197,94,.06); border: 1px solid rgba(34,197,94,.2); border-radius: 10px; padding: 10px 14px; margin: 0 0 16px; }
        .sala-avisos { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
        .sala-avisito { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 13px; color: var(--text);
          background: rgba(250,204,21,.07); border: 1px solid rgba(250,204,21,.35); border-radius: 12px; padding: 10px 14px; }
        .sala-avisito > .ico { color: #facc15; }
        .sala-avisito > span { flex: 1; min-width: 180px; }
        .sala-avisito-btns { display: flex; gap: 8px; }

        .sala-plano { overflow-x: auto; border-radius: 14px; background: rgba(0,0,0,.35); border: 1px solid rgba(34,197,94,.15); padding: 8px; -webkit-overflow-scrolling: touch; }
        .sala-svg { display: block; width: 100%; min-width: 620px; height: auto; }
        .sala-pantalla { fill: #1f2937; }
        .sala-pantalla-txt { fill: #e5e7eb; font: 700 15px Inter, sans-serif; letter-spacing: 2px; }
        .sala-letra { fill: #9ca3af; font: 700 14px Inter, sans-serif; }
        .sala-otra { fill: #27272a; stroke: #3f3f46; }
        .sala-ruedas { fill: #1e3a5f; stroke: #3b82f6; }
        .sala-q { cursor: pointer; }
        .sala-q rect { stroke-width: 2; transition: filter .15s; }
        .sala-q text { font: 700 12px Inter, sans-serif; pointer-events: none; }
        .sala-q.libre rect { fill: rgba(34,197,94,.18); stroke: #22c55e; }
        .sala-q.libre text { fill: #bbf7d0; }
        .sala-q.ocupada rect { fill: #14532d; stroke: #166534; }
        .sala-q.ocupada text { fill: #86efac; }
        .sala-q.mia rect { fill: #22c55e; stroke: #bbf7d0; }
        .sala-q.mia text { fill: #052e16; }
        .sala-q.venta rect { fill: rgba(250,204,21,.25); stroke: #facc15; }
        .sala-q.venta text { fill: #fde68a; }
        .sala-q.sel rect { stroke: #fff; stroke-width: 3; filter: drop-shadow(0 0 8px rgba(34,197,94,.8)); }
        .sala-q:focus { outline: none; }
        .sala-q:focus-visible rect { stroke: #fff; stroke-width: 3; }

        .sala-filaq { display: flex; align-items: center; gap: 10px; margin-top: 14px; }
        .sala-filaq-letra { font: 700 18px Rajdhani, sans-serif; color: #86efac; width: 16px; }
        .sala-filaq-sillas { flex: 1; display: grid; grid-template-columns: repeat(16, minmax(0, 1fr)); gap: 4px; }
        .sala-chip { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 0; border-radius: 8px; border: 1.5px solid; cursor: pointer; min-width: 0; background: none; font: inherit; }
        .sala-chip-num { font-size: 12px; font-weight: 700; }
        .sala-chip-nombre { font-size: 9px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 2px; }
        .sala-chip.libre { border-color: #22c55e; color: #bbf7d0; background: rgba(34,197,94,.1); }
        .sala-chip.ocupada { border-color: #166534; color: #86efac; background: #14532d; }
        .sala-chip.mia { border-color: #bbf7d0; color: #052e16; background: #22c55e; }
        .sala-chip.venta { border-color: #facc15; color: #fde68a; background: rgba(250,204,21,.15); }
        .sala-chip.otra { border-color: #3f3f46; color: #52525b; background: #18181b; cursor: default; }
        .sala-chip.sel { box-shadow: 0 0 0 2px #fff, 0 0 14px rgba(34,197,94,.7); }

        .sala-leyenda { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 14px; font-size: 12px; color: var(--sub); }
        .sala-leyenda span { display: inline-flex; align-items: center; gap: 6px; }
        .sala-leyenda i { width: 14px; height: 14px; border-radius: 4px; border: 1.5px solid; display: inline-block; }
        .sala-leyenda i.libre { border-color: #22c55e; background: rgba(34,197,94,.18); }
        .sala-leyenda i.mia { border-color: #bbf7d0; background: #22c55e; }
        .sala-leyenda i.ocupada { border-color: #166534; background: #14532d; }
        .sala-leyenda i.venta { border-color: #facc15; background: rgba(250,204,21,.25); }
        .sala-leyenda i.otra { border-color: #3f3f46; background: #27272a; }

        .sala-detalle { margin-top: 18px; border: 1px solid rgba(34,197,94,.3); background: rgba(34,197,94,.05); border-radius: 14px; padding: 16px; }
        .sala-detalle-head { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
        .sala-detalle-id { font: 700 26px Rajdhani, sans-serif; color: #22c55e; }
        .sala-detalle-dueno { flex: 1; font-size: 14px; color: var(--sub); }
        .sala-x { background: none; border: none; color: var(--muted); padding: 4px; }
        .sala-acciones { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .sala-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 10px; border: 1px solid #22c55e;
          background: rgba(34,197,94,.15); color: #dcfce7; font-size: 13px; font-weight: 600; cursor: pointer; }
        .sala-btn:hover:not(:disabled) { background: rgba(34,197,94,.28); }
        .sala-btn:disabled { opacity: .5; cursor: not-allowed; }
        .sala-btn-ghost { border-color: var(--border); background: transparent; color: var(--sub); }
        .sala-btn-admin { border-color: rgba(250,204,21,.4); background: rgba(250,204,21,.08); color: #fde68a; }
        .sala-form { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
        .sala-form .dd-search { flex: 1; min-width: 200px; }
        .sala-form-col { flex-direction: column; }
        .sala-persona { text-align: left; padding: 9px 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg3); color: var(--text); font-size: 13px; cursor: pointer; }
        .sala-persona:hover:not(:disabled) { border-color: #22c55e; }
        .sala-error { margin-top: 10px; font-size: 13px; color: #f87171; }

        @media (max-width: 560px) {
          .sala-filaq-sillas { grid-template-columns: repeat(8, minmax(0, 1fr)); }
          .sala-chip-nombre { font-size: 10px; }
        }
      `}</style>
    </section>
  )
}
