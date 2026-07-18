import React, { useEffect, useMemo, useState } from 'react'
import { CATALOG } from '../core/registry'
import { useProject, useUi } from '../core/store'
import { IcClose, IcLock, IcSearch } from './icons'

// ---------------------------------------------------------------------------
// Sélecteur d'apps : grille par catégorie, recherche, badge premium.
// Le catalogue vient du registre (piloté par skins/config.ts côté admin).
// ---------------------------------------------------------------------------

export function SkinPicker() {
  const open = useUi((s) => s.skinPickerOpen)
  const setOpen = useUi((s) => s.setSkinPickerOpen)
  const current = useProject((s) => s.skinId)
  const setSkin = useProject((s) => s.setSkin)
  const [q, setQ] = useState('')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  const groups = useMemo(() => {
    const f = CATALOG.filter((e) =>
      e.skin.name.toLowerCase().includes(q.trim().toLowerCase()),
    )
    return [
      { title: 'Messageries', items: f.filter((e) => e.skin.category === 'chat') },
      { title: 'IA', items: f.filter((e) => e.skin.category === 'ai') },
    ].filter((g) => g.items.length)
  }, [q])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 backdrop-blur-[2px]"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-[520px] overflow-hidden rounded-2xl border border-[#232936] bg-[#12151c] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-[#232936] p-3">
          <span className="text-slate-500">
            <IcSearch size={16} />
          </span>
          <input
            autoFocus
            className="flex-1 bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-600"
            placeholder="Chercher une app…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn !px-2 !py-1" onClick={() => setOpen(false)}>
            <IcClose size={14} />
          </button>
        </div>
        <div className="max-h-[62vh] overflow-y-auto p-3">
          {groups.map((g) => (
            <div key={g.title} className="mb-3">
              <div className="lbl px-1">{g.title}</div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {g.items.map(({ skin, locked }) => (
                  <button
                    key={skin.id}
                    onClick={() => {
                      setSkin(skin.id)
                      setOpen(false)
                    }}
                    className="relative flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-3 transition-colors"
                    style={{
                      borderColor: current === skin.id ? '#7c5cff' : '#232936',
                      background: current === skin.id ? '#7c5cff14' : '#171b24',
                    }}
                  >
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white"
                      style={{ background: skin.brandColor }}
                    >
                      {skin.icon ?? skin.name[0]}
                    </span>
                    <span className="max-w-full truncate text-[12px] text-slate-300">
                      {skin.name}
                    </span>
                    {locked && (
                      <span
                        className="absolute top-1.5 right-1.5 text-amber-400/90"
                        title="Premium — verrouillable côté admin"
                      >
                        <IcLock size={12} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!groups.length && (
            <div className="py-8 text-center text-sm text-slate-500">
              Aucune app ne correspond à « {q} »
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
