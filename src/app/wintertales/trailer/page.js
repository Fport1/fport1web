import TrailerPagina from './TrailerPagina'

export const metadata = {
  title: 'WinterTales · Tráiler',
  description: 'El tráiler de WinterTales, el servidor de Navidad de ModpackLauncher.',
  openGraph: {
    title: 'WinterTales · Tráiler',
    description: 'El tráiler de WinterTales, el servidor de Navidad de ModpackLauncher.',
    images: ['/wintertales/spawn.jpg'],
  },
}

export default function Page() {
  return <TrailerPagina />
}
