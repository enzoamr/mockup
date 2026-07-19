import React, { useRef, useState } from 'react'
import { projectSnapshot, useProject, useUi } from '../core/store'
import {
  copyImageToClipboard,
  exportImage,
  exportProjectJson,
  readProjectFile,
} from '../core/export'
import { IcClipboard, IcDownload, IcReset, IcUpload } from './icons'

// ---------------------------------------------------------------------------
// Onglet Export : image (PNG/JPEG, échelle, transparence, presse-papier)
// et projet (.json, ré-importable).
// ---------------------------------------------------------------------------

function Seg<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { v: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="seg flex w-full">
      {options.map((o) => (
        <button
          key={String(o.v)}
          className="seg-item flex-1"
          data-active={value === o.v}
          onClick={() => onChange(o.v)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function ExportTab() {
  const store = useProject()
  const setExporting = useUi((s) => s.setExporting)
  const select = useUi((s) => s.select)
  const loadProject = useProject((s) => s.loadProject)
  const resetProject = useProject((s) => s.resetProject)

  const [format, setFormat] = useState<'png' | 'jpeg'>('png')
  const [scale, setScale] = useState<1 | 2 | 3>(2)
  const [transparent, setTransparent] = useState(true)
  const [filename, setFilename] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const name = filename.trim() || `mockup-${store.skinId}`

  const run = async (what: string, fn: () => Promise<void>) => {
    setBusy(what)
    setDone(null)
    select(null)
    setExporting(true)
    // Deux frames pour laisser l'aperçu se re-rendre sans anneau de sélection.
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    try {
      await fn()
      setDone(what)
      setTimeout(() => setDone(null), 2500)
    } catch (e) {
      alert(`Échec de l'export : ${e instanceof Error ? e.message : e}`)
    } finally {
      setExporting(false)
      setBusy(null)
    }
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3">
      <div className="lbl px-0.5">Image</div>
      <div className="card flex flex-col gap-3 p-3.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <span className="lbl">Format</span>
            <Seg
              options={[
                { v: 'png' as const, label: 'PNG' },
                { v: 'jpeg' as const, label: 'JPEG' },
              ]}
              value={format}
              onChange={setFormat}
            />
          </div>
          <div>
            <span className="lbl">Définition</span>
            <Seg
              options={[
                { v: 1 as const, label: '1×' },
                { v: 2 as const, label: '2×' },
                { v: 3 as const, label: '3×' },
              ]}
              value={scale}
              onChange={setScale}
            />
          </div>
        </div>
        {format === 'png' && (
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-[13px]">Fond transparent</span>
            <span
              className="switch"
              data-on={transparent}
              onClick={() => setTransparent(!transparent)}
            />
          </label>
        )}
        <div>
          <span className="lbl">Nom de fichier</span>
          <input
            className="field"
            placeholder={`mockup-${store.skinId}`}
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            className="btn btn-primary"
            disabled={!!busy}
            onClick={() =>
              run('download', () => exportImage({ format, scale, transparent }, name))
            }
          >
            <IcDownload size={14} />
            {busy === 'download' ? 'Export…' : done === 'download' ? 'Exporté ✓' : 'Télécharger'}
          </button>
          <button
            className="btn"
            disabled={!!busy}
            onClick={() =>
              run('copy', () => copyImageToClipboard({ format: 'png', scale, transparent }))
            }
          >
            <IcClipboard size={14} />
            {busy === 'copy' ? 'Copie…' : done === 'copy' ? 'Copié ✓' : 'Copier'}
          </button>
        </div>
        <div className="text-[11.5px] leading-relaxed text-[var(--text-3)]">
          L'image est capturée à la taille réelle de l'appareil × la
          définition choisie (2× ≈ qualité Retina).
        </div>
      </div>

      <div className="lbl mt-4 px-0.5">Projet</div>
      <div className="card flex flex-col gap-2 p-3.5">
        <div className="grid grid-cols-2 gap-2">
          <button
            className="btn"
            onClick={() => exportProjectJson(projectSnapshot(store), name)}
          >
            <IcDownload size={14} /> Sauvegarder .json
          </button>
          <button className="btn" onClick={() => fileInput.current?.click()}>
            <IcUpload size={14} /> Importer .json
          </button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            if (f) {
              try {
                loadProject(await readProjectFile(f))
              } catch (err) {
                alert(`Fichier invalide : ${err instanceof Error ? err.message : err}`)
              }
            }
            e.target.value = ''
          }}
        />
        <button
          className="btn btn-danger"
          onClick={() => {
            if (confirm('Réinitialiser tout le projet ?')) resetProject()
          }}
        >
          <IcReset size={14} /> Réinitialiser le projet
        </button>
        <div className="text-[11.5px] leading-relaxed text-[var(--text-3)]">
          Le projet est aussi sauvegardé automatiquement dans ce navigateur.
        </div>
      </div>
    </div>
  )
}
