// Datos de WinterTales compartidos por la portada y /wintertales/trailer.

/**
 * Tráiler. null = próximamente. Puede ser:
 * - un video propio (.mp4 o .webm), ya sea un enlace completo o una ruta en /public;
 * - un enlace de YouTube (p. ej. https://youtu.be/XXXX).
 */
export const TRAILER_URL = 'https://pub-e3a318a883644f5db9adeb51528e4f7d.r2.dev/wintertales-trailer.mp4'

/** Manifiesto del modpack WinterTales(Cliente): lo que instala ModpackLauncher. */
export const MODPACK_MANIFEST = 'https://raw.githubusercontent.com/Fport1/wintertalescliente/main/modpack.json'

/**
 * Enlace que abre ModpackLauncher en la ventana de instalar WinterTales.
 * shortcut=1: al terminar, el launcher deja el acceso directo en el escritorio.
 */
export const ENLACE_INSTALAR = `modpacklauncher://install?url=${encodeURIComponent(MODPACK_MANIFEST)}&shortcut=1`

/** Portada del tráiler: el spawn del servidor. */
export const TRAILER_PORTADA = '/wintertales/spawn.jpg'
