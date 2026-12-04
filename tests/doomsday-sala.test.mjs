// Pruebas de las reglas de la sala de Doomsday (doomsday_seats) y de las
// predicciones (doomsday_predictions) contra el emulador.
// Se ejecutan con:
//   firebase emulators:exec --only firestore "node tests/doomsday-sala.test.mjs"
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { doc, setDoc, updateDoc, writeBatch, serverTimestamp } from 'firebase/firestore'
import fs from 'node:fs'

const env = await initializeTestEnvironment({
  projectId: 'fport1-doomsday-test',
  firestore: { rules: fs.readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
})

const ADMIN = 'admin1', ANA = 'ana', BETO = 'beto', CARLA = 'carla', FUERA = 'fuera'
await env.withSecurityRulesDisabled(async ctx => {
  const f = ctx.firestore()
  await setDoc(doc(f, 'users', ADMIN), { usernameSlug: 'fport1' })
  for (const u of [ANA, BETO, CARLA]) await setDoc(doc(f, 'doomsday_access', u), { uid: u })
  await setDoc(doc(f, 'doomsday_rsvps', ANA), { bought: true, tickets: 2 })
  await setDoc(doc(f, 'doomsday_rsvps', BETO), { bought: true, tickets: 1 })
  await setDoc(doc(f, 'doomsday_rsvps', CARLA), { bought: false, tickets: 0 })
})

// Una instancia por usuario: un lote no admite referencias de instancias distintas.
const cache = {}
const db = uid => (cache[uid] ??= env.authenticatedContext(uid).firestore())
const S = (uid, id) => doc(db(uid), 'doomsday_seats', id)
const VACIA = { owner: null, ownerName: null, ownerPhoto: null, offer: null, request: null, via: null }
const de = (uid, extra = {}) => ({ ...VACIA, owner: uid, ownerName: uid, ownerPhoto: null, updatedAt: serverTimestamp(), ...extra })

let ok = 0
const mal = []
const t = async (nombre, esperado, fn) => {
  try {
    await (esperado === 'permitido' ? assertSucceeds(fn()) : assertFails(fn()))
    ok++; console.log(`OK    | ${esperado.padEnd(9)} | ${nombre}`)
  } catch (e) { mal.push(nombre); console.log(`FALLA | ${esperado.padEnd(9)} | ${nombre}`, e?.message || '') }
}

// ── Tomar ──
await t('sin acceso no toma silla', 'denegado', () => setDoc(S(FUERA, 'Q16'), de(FUERA)))
await t('sin pagar no toma silla', 'denegado', () => setDoc(S(CARLA, 'Q16'), de(CARLA)))
await t('silla que no es nuestra', 'denegado', () => setDoc(S(ANA, 'Q4'), de(ANA)))
await t('Ana (pagó) toma Q16', 'permitido', () => setDoc(S(ANA, 'Q16'), de(ANA)))
await t('Beto no toma la Q16 ocupada', 'denegado', () => updateDoc(S(BETO, 'Q16'), de(BETO)))
await t('no se toma a nombre de otro', 'denegado', () => setDoc(S(ANA, 'Q15'), de(BETO)))
await t('Beto toma Q14', 'permitido', () => setDoc(S(BETO, 'Q14'), de(BETO)))
await t('sin acceso no lee la sala', 'denegado', () => import('firebase/firestore').then(m => m.getDoc(S(FUERA, 'Q16'))))
await t('con acceso lee la sala', 'permitido', () => import('firebase/firestore').then(m => m.getDoc(S(CARLA, 'Q16'))))

// ── Traspaso ──
await t('Beto no ofrece la silla de Ana', 'denegado', () => updateDoc(S(BETO, 'Q16'), { offer: { type: 'traspaso', to: BETO, toName: 'b', price: null, withSeat: null } }))
await t('Ana ofrece Q16 a Carla', 'permitido', () => updateDoc(S(ANA, 'Q16'), { offer: { type: 'traspaso', to: CARLA, toName: 'c', price: '$10', withSeat: null }, updatedAt: serverTimestamp() }))
await t('Beto no acepta un traspaso que no es para él', 'denegado', () => updateDoc(S(BETO, 'Q16'), de(BETO)))
await t('Carla (sin pagar) acepta el traspaso', 'permitido', () => updateDoc(S(CARLA, 'Q16'), de(CARLA)))

// ── Mudanza a una libre ──
await t('Carla se muda de Q16 a Q13 (via)', 'permitido', async () => {
  const b = writeBatch(db(CARLA))
  b.set(S(CARLA, 'Q13'), de(CARLA, { via: 'Q16' }))
  b.update(S(CARLA, 'Q16'), { ...VACIA, updatedAt: serverTimestamp() })
  await b.commit()
})
await t('Carla no toma otra libre con via falsa', 'denegado', () => setDoc(S(CARLA, 'Q12'), de(CARLA, { via: 'Q14' })))

// ── Venta abierta ──
await t('Beto pone Q14 en venta', 'permitido', () => updateDoc(S(BETO, 'Q14'), { offer: { type: 'venta', to: null, toName: null, price: '$20', withSeat: null }, updatedAt: serverTimestamp() }))
await t('Ana pide Q14', 'permitido', () => updateDoc(S(ANA, 'Q14'), { request: { uid: ANA, name: 'a', photo: null }, updatedAt: serverTimestamp() }))
await t('Carla no pisa el pedido de Ana', 'denegado', () => updateDoc(S(CARLA, 'Q14'), { request: { uid: CARLA, name: 'c', photo: null }, updatedAt: serverTimestamp() }))
await t('Ana no se la queda sin que Beto confirme', 'denegado', () => updateDoc(S(ANA, 'Q14'), de(ANA)))
await t('Beto no la pasa a otro distinto del que pidió', 'denegado', () => updateDoc(S(BETO, 'Q14'), de(CARLA)))
await t('Beto confirma la venta a Ana', 'permitido', () => updateDoc(S(BETO, 'Q14'), de(ANA)))

// ── Cambio ──
// Ahora: Ana tiene Q14, Carla tiene Q13. Ana propone cambiar Q14 por Q13.
await t('Ana propone cambio Q14 ↔ Q13 a Carla', 'permitido', () => updateDoc(S(ANA, 'Q14'), { offer: { type: 'cambio', to: CARLA, toName: 'c', price: null, withSeat: 'Q13' }, updatedAt: serverTimestamp() }))
await t('Carla no acepta solo media parte del cambio', 'denegado', () => updateDoc(S(CARLA, 'Q14'), de(CARLA)))
await t('Carla acepta el cambio (las dos a la vez)', 'permitido', async () => {
  const b = writeBatch(db(CARLA))
  b.update(S(CARLA, 'Q14'), de(CARLA))
  b.update(S(CARLA, 'Q13'), de(ANA, { via: 'Q14' }))
  await b.commit()
})

// ── Soltar ──
await t('Beto no suelta la silla de Ana', 'denegado', () => updateDoc(S(BETO, 'Q13'), { ...VACIA, updatedAt: serverTimestamp() }))
await t('Ana suelta su Q13', 'permitido', () => updateDoc(S(ANA, 'Q13'), { ...VACIA, updatedAt: serverTimestamp() }))
await t('el admin asigna Q12 a Beto', 'permitido', () => setDoc(S(ADMIN, 'Q12'), de(BETO)))

// ── Predicciones ──
const P = (uid, id = uid) => doc(db(uid), 'doomsday_predictions', id)
await t('Ana guarda su predicción', 'permitido', () => setDoc(P(ANA), { name: 'a', photo: null, picks: ['thor', 'loki'], updatedAt: serverTimestamp() }))
await t('Ana no guarda la de Beto', 'denegado', () => setDoc(P(ANA, BETO), { name: 'a', photo: null, picks: [], updatedAt: serverTimestamp() }))
await t('se puede marcar a todos (33)', 'permitido', () => setDoc(P(ANA), { name: 'a', photo: null, picks: Array.from({ length: 33 }, (_, i) => `p${i}`), updatedAt: serverTimestamp() }))
await t('lista absurda (61)', 'denegado', () => setDoc(P(ANA), { name: 'a', photo: null, picks: Array.from({ length: 61 }, (_, i) => `p${i}`), updatedAt: serverTimestamp() }))
await t('sin acceso no vota', 'denegado', () => setDoc(P(FUERA), { name: 'x', photo: null, picks: [], updatedAt: serverTimestamp() }))
await t('Beto lee la de Ana', 'permitido', () => import('firebase/firestore').then(m => m.getDoc(P(BETO, ANA))))
await t('solo el admin escribe muertes', 'denegado', () => setDoc(doc(db(ANA), 'doomsday_meta', 'muertes'), { locked: true }))
await t('el admin cierra las predicciones', 'permitido', () => setDoc(doc(db(ADMIN), 'doomsday_meta', 'muertes'), { locked: true }))
await t('cerradas: Ana ya no cambia', 'denegado', () => setDoc(P(ANA), { name: 'a', photo: null, picks: ['thor'], updatedAt: serverTimestamp() }))

await env.cleanup()
console.log(`\n${ok} bien, ${mal.length} mal`)
if (mal.length) { console.log(mal.join('\n')); process.exit(1) }
