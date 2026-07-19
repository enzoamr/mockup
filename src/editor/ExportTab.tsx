import React, { useRef, useState } from 'react'
import { toast } from 'sonner'
import { ClipboardCopy, Download, RotateCcw, Upload } from 'lucide-react'
import { projectSnapshot, useProject, useUi } from '../core/store'
import {
  copyImageToClipboard,
  exportImage,
  exportProjectJson,
  readProjectFile,
} from '../core/export'
import { Button } from '../ui/button'
import { Input, Label } from '../ui/field'
import { Seg, Switch } from '../ui/controls'

// ---------------------------------------------------------------------------
// Onglet Export : image (PNG/JPEG, échelle, transparence, presse-papier)
// et projet (.json, ré-importable). Retours utilisateur en toasts.
// ---------------------------------------------------------------------------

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
  const fileInput = useRef<HTMLInputElement>(null)

  const name = filename.trim() || `mockup-${store.skinId}`

  const run = async (what: string, fn: () => Promise<void>, success: string) => {
    setBusy(what)
    select(null)
    setExporting(true)
    // Deux frames pour laisser l'aperçu se re-rendre sans anneau de sélection.
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    try {
      await fn()
      toast.success(success)
    } catch (e) {
      toast.error(`Échec de l'export : ${e instanceof Error ? e.message : e}`)
    } finally {
      setExporting(false)
      setBusy(null)
    }
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3">
      <Label className="px-0.5">Image</Label>
      <div className="flex flex-col gap-3.5 rounded-[14px] border border-zinc-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,.03)]">
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <Label>Format</Label>
            <Seg
              id="fmt"
              stretch
              options={[
                { v: 'png' as const, label: 'PNG' },
                { v: 'jpeg' as const, label: 'JPEG' },
              ]}
              value={format}
              onChange={setFormat}
            />
          </div>
          <div>
            <Label>Définition</Label>
            <Seg
              id="scale"
              stretch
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
            <Switch checked={transparent} onCheckedChange={setTransparent} />
          </label>
        )}
        <div>
          <Label>Nom de fichier</Label>
          <Input
            placeholder={`mockup-${store.skinId}`}
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="primary"
            disabled={!!busy}
            onClick={() =>
              run(
                'download',
                () => exportImage({ format, scale, transparent }, name),
                `${format.toUpperCase()} exporté en ${scale}× ✓`,
              )
            }
          >
            <Download size={14} />
            {busy === 'download' ? 'Export…' : 'Télécharger'}
          </Button>
          <Button
            disabled={!!busy}
            onClick={() =>
              run(
                'copy',
                () => copyImageToClipboard({ format: 'png', scale, transparent }),
                'Image copiée dans le presse-papier ✓',
              )
            }
          >
            <ClipboardCopy size={14} />
            {busy === 'copy' ? 'Copie…' : 'Copier'}
          </Button>
        </div>
        <div className="text-[11.5px] leading-relaxed text-zinc-400">
          L'image est capturée à la taille réelle de l'appareil × la
          définition choisie (2× ≈ qualité Retina).
        </div>
      </div>

      <Label className="mt-4 px-0.5">Projet</Label>
      <div className="flex flex-col gap-2 rounded-[14px] border border-zinc-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,.03)]">
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={() => {
              exportProjectJson(projectSnapshot(store), name)
              toast.success('Projet sauvegardé en .json ✓')
            }}
          >
            <Download size={14} /> Sauvegarder
          </Button>
          <Button onClick={() => fileInput.current?.click()}>
            <Upload size={14} /> Importer
          </Button>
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
                toast.success('Projet importé ✓')
              } catch (err) {
                toast.error(
                  `Fichier invalide : ${err instanceof Error ? err.message : err}`,
                )
              }
            }
            e.target.value = ''
          }}
        />
        <Button
          variant="danger"
          onClick={() => {
            if (confirm('Réinitialiser tout le projet ?')) {
              resetProject()
              toast('Projet réinitialisé')
            }
          }}
        >
          <RotateCcw size={14} /> Réinitialiser le projet
        </Button>
        <div className="text-[11.5px] leading-relaxed text-zinc-400">
          Le projet est aussi sauvegardé automatiquement dans ce navigateur.
        </div>
      </div>
    </div>
  )
}
