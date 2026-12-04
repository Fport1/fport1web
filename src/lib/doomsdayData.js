// Datos fijos de la función de Avengers: Doomsday: la sala, nuestras sillas
// y el reparto para las predicciones.

/** Miércoles 16 de diciembre de 2026, 9:45 PM (hora de Colombia). */
export const FUNCION = new Date('2026-12-16T21:45:00-05:00')

/** Las sillas que compramos. Solo estas se pueden escoger en la página. */
export const NUESTRAS_SILLAS = ['Q16', 'Q15', 'Q14', 'Q13', 'Q12', 'Q11', 'Q10', 'Q9', 'Q8', 'Q7', 'Q6', 'Q5', 'Q3']

// ── Plano de la sala ────────────────────────────────────────
// Recreado a partir del plano del cine. Las coordenadas son las del dibujo
// original (1140 × 820), así el SVG queda con la misma forma.
const COL = k => 113 + k * 36.6
const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

const FILAS_Y = {
  A: 124, B: 164, C: 204, D: 244, E: 286, F: 342, G: 383, H: 424, I: 465,
  J: 507, K: 548, L: 589, M: 630, N: 671, O: 712, P: 753, Q: 794,
}

// Columnas ocupadas por cada fila (0 = la de más a la izquierda).
const COLUMNAS = {
  A: [...rango(0, 15), ...rango(18, 25)],
  B: [...rango(0, 15), ...rango(18, 25)],
  C: [...rango(0, 15), ...rango(18, 25)],
  D: [...rango(1, 15), ...rango(19, 25)],
  E: [...rango(1, 15), ...rango(19, 25)],
  F: [1, 2, 3, 4, 8, 9, 13, 14, 15, ...rango(19, 22)],
  G: [...rango(1, 15), ...rango(19, 22)],
  H: [...rango(1, 15), ...rango(19, 22)],
  I: [...rango(1, 15), ...rango(19, 22)],
  J: [...rango(6, 15), 20, 21],
  K: [...rango(6, 15), 20, 21],
  L: rango(1, 15),
  M: rango(1, 23),
}

/** Sillas para silla de ruedas (fila F). */
export const SILLAS_RUEDAS = [{ x: 332, y: FILAS_Y.F }, { x: 515, y: FILAS_Y.F }]

/**
 * Todas las sillas de la sala. Las filas N a Q van por parejas y se numeran
 * de derecha a izquierda (Q1 es la de la derecha del todo), como en el plano.
 */
export const SALA = (() => {
  const sillas = []
  for (const [fila, cols] of Object.entries(COLUMNAS)) {
    for (const k of cols) sillas.push({ id: `${fila}-${k}`, fila, x: COL(k), y: FILAS_Y[fila], nuestra: false })
  }
  for (const fila of ['N', 'O', 'P', 'Q']) {
    for (let p = 0; p < 8; p++) {
      const base = 155 + p * 109.7
      // pareja p (desde la izquierda): números 16-2p y 15-2p
      const izq = 16 - 2 * p
      for (const [n, x] of [[izq, base], [izq - 1, base + 30.5]]) {
        const id = `${fila}${n}`
        sillas.push({ id, fila, numero: n, x, y: FILAS_Y[fila], nuestra: NUESTRAS_SILLAS.includes(id) })
      }
    }
  }
  return sillas
})()

export const FILAS = Object.entries(FILAS_Y).map(([fila, y]) => ({ fila, y }))

// ── Reparto (IMDb, créditos completos) ──────────────────────
// Solo personajes con nombre. El id no cambia aunque se corrija el texto,
// porque es lo que guardan las predicciones.
export const PERSONAJES = [
  ['doom', 'Doctor Doom', 'Robert Downey Jr.'],
  ['reed', 'Mister Fantastic', 'Pedro Pascal'],
  ['thor', 'Thor', 'Chris Hemsworth'],
  ['sue', 'Invisible Woman', 'Vanessa Kirby'],
  ['sam', 'Captain America (Sam Wilson)', 'Anthony Mackie'],
  ['bucky', 'Winter Soldier', 'Sebastian Stan'],
  ['ben', 'The Thing', 'Ebon Moss-Bachrach'],
  ['shangchi', 'Shang-Chi', 'Simu Liu'],
  ['yelena', 'Yelena Belova', 'Florence Pugh'],
  ['sentry', 'Sentry', 'Lewis Pullman'],
  ['mbaku', "M'Baku", 'Winston Duke'],
  ['loki', 'Loki', 'Tom Hiddleston'],
  ['xavier', 'Professor X', 'Patrick Stewart'],
  ['mystique', 'Mystique', 'Rebecca Romijn'],
  ['peggy', 'Peggy Carter', 'Hayley Atwell'],
  ['namora', 'Namora', 'Mabel Cadena'],
  ['nightcrawler', 'Nightcrawler', 'Alan Cumming'],
  ['steve', 'Steve Rogers', 'Chris Evans'],
  ['beast', 'Beast', 'Kelsey Grammer'],
  ['redguardian', 'Red Guardian', 'David Harbour'],
  ['namor', 'Namor', 'Tenoch Huerta'],
  ['ghost', 'Ghost', 'Hannah John-Kamen'],
  ['cyclops', 'Cyclops', 'James Marsden'],
  ['magneto', 'Magneto', 'Ian McKellen'],
  ['cassie', 'Cassie Lang', 'Kathryn Newton'],
  ['wanda', 'Scarlet Witch', 'Elizabeth Olsen'],
  ['johnny', 'Human Torch', 'Joseph Quinn'],
  ['falcon', 'Falcon (Joaquin Torres)', 'Danny Ramirez'],
  ['antman', 'Ant-Man', 'Paul Rudd'],
  ['usagent', 'U.S. Agent', 'Wyatt Russell'],
  ['kate', 'Hawkeye (Kate Bishop)', 'Hailee Steinfeld'],
  ['gambit', 'Gambit', 'Channing Tatum'],
  ['mobius', 'Mobius', 'Owen Wilson'],
  ['shuri', 'Black Panther (Shuri)', 'Letitia Wright'],
].map(([id, personaje, actor]) => ({ id, personaje, actor }))

export const MAX_MUERTES = 10
