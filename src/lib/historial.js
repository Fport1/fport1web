// Historial: cosas que he hecho y que ya terminaron. Lo pinta /historial.
//
// `publicado: false` = borrador: solo se ve en local (npm run dev). En producción
// no aparece, y si no hay nada publicado la página entera da 404.
// Este archivo solo debe importarse desde componentes de servidor, para que los
// borradores no acaben en el JavaScript que recibe el navegador.

import wtIcono from '@/assets/historial/wintertales/icono.png'
import wtLogo from '@/assets/historial/wintertales/logo.png'
import wtSpawn from '@/assets/historial/wintertales/spawn.jpg'

const PROYECTOS = [
  {
    id: 'wintertales',
    publicado: false,
    titulo: 'WinterTales',
    tipo: 'Servidor de Minecraft',
    fecha: 'Diciembre de 2026',
    descripcion: 'Un servidor de Navidad medio hardcore con un objetivo claro: entre todos, salvar la Navidad antes de que el invierno lo congelara todo. Se jugaba con mods y se instalaba desde ModpackLauncher.',
    icono: wtIcono,
    logo: wtLogo,
    portada: wtSpawn,
    video: 'https://pub-e3a318a883644f5db9adeb51528e4f7d.r2.dev/wintertales-trailer.mp4',
  },
]

/** Lo que se puede enseñar: en producción solo lo publicado; en local, todo. */
export function proyectosVisibles() {
  return PROYECTOS.filter(p => p.publicado || process.env.NODE_ENV === 'development')
}
