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
// [id, personaje, nombre real, actor, imagen]. El id no cambia aunque se
// corrija el texto, porque es lo que guardan las predicciones.
// Imágenes del personaje de la wiki del MCU en Fandom (se cargan de su CDN,
// no se copian al repo): «carpeta/archivo» dentro de marvelcinematicuniverse/images.
export const PERSONAJES = [
  ['doom', 'Doctor Doom', 'Victor von Doom', 'Robert Downey Jr.', '0/07/Doctor_Doom_Infobox.png'],
  ['reed', 'Señor Fantástico', 'Reed Richards', 'Pedro Pascal', '9/9f/Mister_Fantastic_Infobox.png'],
  ['thor', 'Thor', 'Thor Odinson', 'Chris Hemsworth', '2/2b/Thor_Infobox.jpg'],
  ['sue', 'Mujer Invisible', 'Sue Storm', 'Vanessa Kirby', '6/69/Invisible_Woman_Infobox.png'],
  ['sam', 'Capitán América', 'Sam Wilson', 'Anthony Mackie', '9/9d/Captain_America_Infobox.jpg'],
  ['bucky', 'Soldado del Invierno', 'Bucky Barnes', 'Sebastian Stan', '2/21/Winter_Soldier_Infobox.jpg'],
  ['ben', 'La Mole', 'Ben Grimm', 'Ebon Moss-Bachrach', '2/2a/Thing_Infobox.png'],
  ['shangchi', 'Shang-Chi', 'Shang-Chi', 'Simu Liu', 'a/ad/Shang-Chi_Infobox.jpg'],
  ['yelena', 'Black Widow', 'Yelena Belova', 'Florence Pugh', '3/3f/Black_Widow_Infobox.jpg'],
  ['sentry', 'Sentry', 'Bob Reynolds', 'Lewis Pullman', '7/70/Sentry_Infobox.png'],
  ['mbaku', "M'Baku", "M'Baku", 'Winston Duke', 'e/e4/M%27Baku_Infobox.png'],
  ['loki', 'Loki', 'Loki Laufeyson', 'Tom Hiddleston', 'b/b5/Loki_Infobox.png'],
  ['xavier', 'Profesor X', 'Charles Xavier', 'Patrick Stewart', '0/06/Professor_X_Infobox.png'],
  ['mystique', 'Mística', 'Raven Darkhölme', 'Rebecca Romijn', 'f/f8/Mystique_Infobox.jpeg'],
  ['peggy', 'Peggy Carter', 'Margaret Carter', 'Hayley Atwell', '6/6b/Peggy_Carter_Infobox.png'],
  ['namora', 'Namora', 'Namora', 'Mabel Cadena', '2/23/Namora.png'],
  ['nightcrawler', 'Rondador Nocturno', 'Kurt Wagner', 'Alan Cumming', '5/53/Nightcrawler_Infobox.jpeg'],
  ['steve', 'Steve Rogers', 'Steve Rogers', 'Chris Evans', 'b/b7/Steve_Rogers_Infobox.jpg'],
  ['beast', 'Bestia', 'Hank McCoy', 'Kelsey Grammer', '8/86/Beast_Infobox.png'],
  ['redguardian', 'Guardián Rojo', 'Alexei Shostakov', 'David Harbour', 'a/a0/Red_Guardian_Infobox.jpg'],
  ['namor', 'Namor', 'Namor', 'Tenoch Huerta', 'b/bf/Namor_Infobox.png'],
  ['ghost', 'Ghost', 'Ava Starr', 'Hannah John-Kamen', '4/4f/Ghost_Infobox.jpg'],
  ['cyclops', 'Cíclope', 'Scott Summers', 'James Marsden', '3/3d/Cyclops_Infobox.png'],
  ['magneto', 'Magneto', 'Erik Lehnsherr', 'Ian McKellen', '4/41/Magneto_Infobox.png'],
  ['cassie', 'Cassie Lang', 'Cassie Lang', 'Kathryn Newton', '4/4b/Cassie_Lang_Infobox.jpg'],
  ['johnny', 'Antorcha Humana', 'Johnny Storm', 'Joseph Quinn', 'b/b8/Human_Torch_Infobox.png'],
  ['falcon', 'Falcon', 'Joaquín Torres', 'Danny Ramirez', '3/3d/Falcon_Infobox.png'],
  ['antman', 'Ant-Man', 'Scott Lang', 'Paul Rudd', '4/46/Ant-Man_Infobox.png'],
  ['usagent', 'U.S. Agent', 'John Walker', 'Wyatt Russell', 'b/ba/U.S._Agent_Infobox.png'],
  ['kate', 'Ojo de Halcón', 'Kate Bishop', 'Hailee Steinfeld', 'd/d9/Kate_Bishop_Infobox.jpg'],
  ['gambit', 'Gambito', 'Remy LeBeau', 'Channing Tatum', 'a/ab/Gambit_Infobox.png'],
  ['mobius', 'Mobius', 'Mobius M. Mobius', 'Owen Wilson', '2/2d/Mobius_M._Mobius.png'],
  ['shuri', 'Pantera Negra', 'Shuri', 'Letitia Wright', '9/93/Black_Panther_Infobox.jpg'],
].map(([id, personaje, real, actor, img]) => ({
  id, personaje, actor,
  // Solo se muestra el nombre real cuando no es el mismo que el del personaje.
  real: real === personaje ? null : real,
  foto: img ? `https://static.wikia.nocookie.net/marvelcinematicuniverse/images/${img}/revision/latest/scale-to-width-down/240` : null,
}))

// Se puede marcar a todos: hasta podría quedar vivo solo Doom.
export const MAX_MUERTES = PERSONAJES.length
