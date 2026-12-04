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
  ['doom', 'Doctor Doom', 'Robert Downey Jr.', 'MV5BNzg1MTUyNDYxOF5BMl5BanBnXkFtZTgwNTQ4MTE2MjE@._V1_QL75_UX280_CR0,25,280,280_'],
  ['reed', 'Mister Fantastic', 'Pedro Pascal', 'MV5BZWNlYmQ3MzctNTM4OC00Mjk5LTlmM2EtNTU4MjgxMjNiZGEyXkEyXkFqcGc@._V1_QL75_UX280_CR0,0,280,280_'],
  ['thor', 'Thor', 'Chris Hemsworth', 'MV5BOTU2MTI0NTIyNV5BMl5BanBnXkFtZTcwMTA4Nzc3OA@@._V1_QL75_UX280_CR0,24,280,280_'],
  ['sue', 'Invisible Woman', 'Vanessa Kirby', 'MV5BZTgyMDhmYWUtZWUzZS00ODBiLWIyMzctMTM3ODZlNmU0ZTg1XkEyXkFqcGc@._V1_QL75_UX280_CR0,19,280,280_'],
  ['sam', 'Captain America (Sam Wilson)', 'Anthony Mackie', 'MV5BMTk3NTM1MjE2M15BMl5BanBnXkFtZTcwNzc5OTI2Mg@@._V1_QL75_UX280_CR0,0,280,280_'],
  ['bucky', 'Winter Soldier', 'Sebastian Stan', 'MV5BMWEwYjgxMDQtYmRkOS00MGFiLThjMzMtZGQ2ZjBhMTcyOWNlXkEyXkFqcGc@._V1_QL75_UX280_CR0,0,280,280_'],
  ['ben', 'The Thing', 'Ebon Moss-Bachrach', 'MV5BZGQ2NzYzMzMtYjQxNy00MDI1LTkxODMtMDhkNjg0YjQ5MzIxXkEyXkFqcGc@._V1_QL75_UY280_CR70,0,280,280_'],
  ['shangchi', 'Shang-Chi', 'Simu Liu', 'MV5BNGEzMGI1YjItZDEwNy00MzY4LTg4MWEtNDNjMzlkZGJmNGQzXkEyXkFqcGc@._V1_QL75_UX280_CR0,33,280,280_'],
  ['yelena', 'Yelena Belova', 'Florence Pugh', 'MV5BZmIxMTFkZTctYzhkZi00MmQ4LThhYzEtMmQwMGZjNzA5MDg0XkEyXkFqcGc@._V1_QL75_UX280_CR0,2,280,280_'],
  ['sentry', 'Sentry', 'Lewis Pullman', 'MV5BYzRjZjg3MDktMDBiYi00OTFmLWJlNGEtOWZkYmZmYjIyYTU5XkEyXkFqcGc@._V1_QL75_UX280_CR0,1,280,280_'],
  ['mbaku', "M'Baku", 'Winston Duke', 'MV5BMGFhOTlhZDItM2M0MS00MGUwLTkwNWMtYTljYWVlNWIzOWM1XkEyXkFqcGc@._V1_QL75_UY280_CR24,0,280,280_'],
  ['loki', 'Loki', 'Tom Hiddleston', 'MV5BYTU0NjUyMjktNTBkNS00ZWFjLTgyZmUtZjVhMmU1YTVkOTM2XkEyXkFqcGc@._V1_QL75_UX280_CR0,4,280,280_'],
  ['xavier', 'Professor X', 'Patrick Stewart', 'MV5BMTc0MzU5ODQ5OF5BMl5BanBnXkFtZTYwODIwODk1._V1_QL75_UX280_CR0,13,280,280_'],
  ['mystique', 'Mystique', 'Rebecca Romijn', 'MV5BMTUyMjM3MDg3Nl5BMl5BanBnXkFtZTcwMTIwNTExMw@@._V1_QL75_UX280_CR0,0,280,280_'],
  ['peggy', 'Peggy Carter', 'Hayley Atwell', 'MV5BYjc1YmI2N2MtYTFkYS00NzcxLTlmN2QtOWQ1OWY0MTkxNTQzXkEyXkFqcGc@._V1_QL75_UX280_CR0,0,280,280_'],
  ['namora', 'Namora', 'Mabel Cadena', 'MV5BOTQyZTE5MzktMjc3My00YjdiLWJjMzgtOTQxZjBmMDk0NDNkXkEyXkFqcGc@._V1_CR412,977,1773,2659_QL75_UX280_CR0,24,280,280_'],
  ['nightcrawler', 'Nightcrawler', 'Alan Cumming', 'MV5BMTg4MjM0NDI5M15BMl5BanBnXkFtZTcwNDg1ODE0Mw@@._V1_QL75_UX280_CR0,2,280,280_'],
  ['steve', 'Steve Rogers', 'Chris Evans', 'MV5BNzQ0YWM1ODEtZDFkYy00MGJhLTkwZDUtMzVkZjljODU3ZTRmXkEyXkFqcGc@._V1_QL75_UX280_CR0,24,280,280_'],
  ['beast', 'Beast', 'Kelsey Grammer', 'MV5BMjEyNjkxODM5N15BMl5BanBnXkFtZTcwMTU3NDE1Mg@@._V1_QL75_UX280_CR0,5,280,280_'],
  ['redguardian', 'Red Guardian', 'David Harbour', 'MV5BODRhODJkZjQtNGY0OS00ZmY3LTlkZjYtNTk1M2Q4MmE0N2M3XkEyXkFqcGc@._V1_CR846,33,2283,3425_QL75_UX280_CR0,24,280,280_'],
  ['namor', 'Namor', 'Tenoch Huerta', 'MV5BYWEwY2I4MGItYzY0MC00ZjY4LWEyNjEtM2FlOWQyMTJiNDQzXkEyXkFqcGc@._V1_QL75_UX280_CR0,24,280,280_'],
  ['ghost', 'Ghost', 'Hannah John-Kamen', 'MV5BNWIyMzFhMjItMDc3Zi00ZGRiLWI2YjgtZGEyMTY2NjAyYjYwXkEyXkFqcGc@._V1_QL75_UX280_CR0,0,280,280_'],
  ['cyclops', 'Cyclops', 'James Marsden', 'MV5BMTQyOTUzNjc0MF5BMl5BanBnXkFtZTcwNTYyMDYzMw@@._V1_QL75_UX280_CR0,24,280,280_'],
  ['magneto', 'Magneto', 'Ian McKellen', 'MV5BMTQ2MjgyNjk3MV5BMl5BanBnXkFtZTcwNTA3NTY5Mg@@._V1_QL75_UX280_CR0,4,280,280_'],
  ['cassie', 'Cassie Lang', 'Kathryn Newton', 'MV5BMWEzNDY2ZTQtZjVlMC00ZjMxLTlhY2YtZDliZjUxYWE0OTQ5XkEyXkFqcGc@._V1_QL75_UX280_CR0,26,280,280_'],
  ['wanda', 'Scarlet Witch', 'Elizabeth Olsen', 'MV5BMjEzMjA0ODk1OF5BMl5BanBnXkFtZTcwMTA4ODM3OQ@@._V1_QL75_UX280_CR0,12,280,280_'],
  ['johnny', 'Human Torch', 'Joseph Quinn', 'MV5BYjdhOTU5MjctZjk1NS00YTFmLWIzODYtODExY2MyMmM1ZGVjXkEyXkFqcGc@._V1_QL75_UX280_CR0,24,280,280_'],
  ['falcon', 'Falcon (Joaquin Torres)', 'Danny Ramirez', 'MV5BYWY5MjFiNjUtZTU2ZC00MWY1LThlOTktMzk2Y2VjZGQ1ODdjXkEyXkFqcGc@._V1_QL75_UX280_CR0,24,280,280_'],
  ['antman', 'Ant-Man', 'Paul Rudd', 'MV5BMTY4NTEwNDg1MV5BMl5BanBnXkFtZTgwODMwMDA0ODE@._V1_QL75_UX280_CR0,0,280,280_'],
  ['usagent', 'U.S. Agent', 'Wyatt Russell', 'MV5BMGU1NzkzZGQtNWY2NC00NDZhLWE2YzgtMTU3MDE0MzkxNDg5XkEyXkFqcGc@._V1_QL75_UX280_CR0,24,280,280_'],
  ['kate', 'Hawkeye (Kate Bishop)', 'Hailee Steinfeld', 'MV5BYjg0MjA4OGEtMTc1ZS00ZmJhLTgyYjItMTY4YjI0NjVjNjllXkEyXkFqcGc@._V1_QL75_UX280_CR0,0,280,280_'],
  ['gambit', 'Gambit', 'Channing Tatum', 'MV5BNzdhYTlmNjMtZTQzZS00NzFjLWIwMDUtZjE5ZjZmM2M0ODJhXkEyXkFqcGc@._V1_QL75_UX280_CR0,24,280,280_'],
  ['mobius', 'Mobius', 'Owen Wilson', 'MV5BMTgwMzQ4ODYxMV5BMl5BanBnXkFtZTcwNDAwMTc2NQ@@._V1_QL75_UX280_CR0,38,280,280_'],
  ['shuri', 'Black Panther (Shuri)', 'Letitia Wright', 'MV5BNTA0NmNiZjktODFmMC00N2IwLTljYjItNzliMzg3MjNlNDc0XkEyXkFqcGc@._V1_QL75_UX280_CR0,2,280,280_'],
]
  // Fotos de IMDb: se cargan de su CDN, no se copian al repo.
  .map(([id, personaje, actor, foto]) => ({ id, personaje, actor, foto: foto ? `https://m.media-amazon.com/images/M/${foto}.jpg` : null }))

export const MAX_MUERTES = 10
