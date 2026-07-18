import { toBlob, toJpeg, toPng } from 'html-to-image'
import type { ProjectState } from './types'

// ---------------------------------------------------------------------------
// Export : image (PNG/JPEG, 1x-3x, presse-papier) et projet (.json).
// ---------------------------------------------------------------------------

export interface ImageExportOptions {
  format: 'png' | 'jpeg'
  scale: 1 | 2 | 3
  transparent: boolean
}

const CAPTURE_ID = 'capture-node'

export function captureNode(): HTMLElement | null {
  return document.getElementById(CAPTURE_ID)
}

function baseOptions(o: ImageExportOptions) {
  return {
    pixelRatio: o.scale,
    backgroundColor:
      o.format === 'jpeg' ? '#ffffff' : o.transparent ? undefined : '#ffffff',
    // Les data-URLs locales n'ont pas besoin du cache réseau.
    cacheBust: false,
  }
}

export async function exportImage(o: ImageExportOptions, filename: string) {
  const node = captureNode()
  if (!node) throw new Error('Aperçu introuvable')
  const dataUrl =
    o.format === 'jpeg'
      ? await toJpeg(node, { ...baseOptions(o), quality: 0.95 })
      : await toPng(node, baseOptions(o))
  downloadDataUrl(dataUrl, `${filename}.${o.format === 'jpeg' ? 'jpg' : 'png'}`)
}

export async function copyImageToClipboard(o: ImageExportOptions) {
  const node = captureNode()
  if (!node) throw new Error('Aperçu introuvable')
  const blob = await toBlob(node, baseOptions({ ...o, format: 'png' }))
  if (!blob) throw new Error("Échec de génération de l'image")
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}

export function exportProjectJson(p: ProjectState, filename: string) {
  const blob = new Blob([JSON.stringify(p, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function readProjectFile(file: File): Promise<ProjectState> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => {
      try {
        const p = JSON.parse(String(r.result)) as ProjectState
        if (!p || !Array.isArray(p.messages) || !p.chat || !p.device)
          throw new Error('Format de projet invalide')
        resolve(p)
      } catch (e) {
        reject(e)
      }
    }
    r.onerror = () => reject(r.error)
    r.readAsText(file)
  })
}

export function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(r.error)
    r.readAsDataURL(file)
  })
}
