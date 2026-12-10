'use client'
// Descargas desde las releases de GitHub: detecta el sistema de quien visita
// y elige el instalador que le toca. La usan el launcher (portada) y WinterTales.

import { useEffect, useState } from 'react'

export const releaseApi = repo => `https://api.github.com/repos/${repo}/releases/latest`

/** 'windows' | 'mac-x64' | 'mac-arm' | 'mac-unknown' | 'linux' | 'unknown' */
export async function detectOS() {
  if (typeof navigator === 'undefined') return 'unknown'
  const ua = navigator.userAgent
  const platform = navigator.platform || ''
  if (/Win/i.test(platform) || /Windows/i.test(ua)) return 'windows'
  if (/Linux/i.test(platform) || /Linux/i.test(ua)) return 'linux'
  if (/Mac/i.test(platform) || /Macintosh/i.test(ua)) {
    // 1. API moderna (Chrome/Edge): reporta arquitectura real
    try {
      if (navigator.userAgentData?.getHighEntropyValues) {
        const d = await navigator.userAgentData.getHighEntropyValues(['architecture'])
        return d.architecture === 'arm' ? 'mac-arm' : 'mac-x64'
      }
    } catch {}
    // 2. WebGL renderer (funciona en Safari): Apple M-series tiene "Apple GPU" o "Apple Mx"
    try {
      const c = document.createElement('canvas')
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl')
      if (gl) {
        const ext = gl.getExtension('WEBGL_debug_renderer_info')
        if (ext) {
          const r = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
          if (/Apple M\d|Apple GPU/i.test(r)) return 'mac-arm'
          if (/Intel/i.test(r)) return 'mac-x64'
        }
      }
    } catch {}
    // 3. No se pudo detectar → mostrar ambas opciones
    return 'mac-unknown'
  }
  return 'unknown'
}

export const SIN_ASSETS = { windows: null, macX64: null, macArm: null, linux: null }

/**
 * Elige un instalador por sistema según la extensión y la arquitectura.
 * `filtro(nombre)` deja fuera lo que no sea instalador (p. ej. files.zip).
 */
export function findAssets(assets, filtro = () => true) {
  const found = { ...SIN_ASSETS }
  for (const a of assets) {
    const n = a.name
    if (!filtro(n)) continue
    if (n.endsWith('.exe')) found.windows = a.browser_download_url
    else if (n.endsWith('.dmg')) {
      if (/arm64|aarch64/i.test(n)) found.macArm = a.browser_download_url
      else found.macX64 = a.browser_download_url
    } else if (n.endsWith('.AppImage') && !/arm64|aarch64|armv7/i.test(n)) found.linux = a.browser_download_url
  }
  return found
}

/** Instalador que le toca al sistema detectado (null si no hay o no se sabe). */
export const urlParaOS = (assets, os) => ({
  windows: assets.windows, 'mac-x64': assets.macX64,
  'mac-arm': assets.macArm, linux: assets.linux,
})[os] ?? null

/**
 * Lee la última release de `repo` ("dueño/nombre") y detecta el sistema.
 * estado: 'cargando' | 'ok' | 'error'
 */
export function useRelease(repo, filtro) {
  const [r, setR] = useState({ estado: 'cargando', version: null, pagina: null, assets: SIN_ASSETS })
  const [os, setOs] = useState('unknown')

  useEffect(() => {
    let vivo = true
    detectOS().then(o => vivo && setOs(o))
    fetch(releaseApi(repo))
      .then(res => { if (!res.ok) throw new Error(res.status); return res.json() })
      .then(data => vivo && setR({
        estado: 'ok',
        version: data.tag_name?.replace(/^v/, '') ?? null,
        pagina: data.html_url ?? null,
        assets: findAssets(data.assets ?? [], filtro),
      }))
      .catch(() => vivo && setR(x => ({ ...x, estado: 'error' })))
    return () => { vivo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo])

  return { ...r, os }
}
