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
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 p-4 pt-16 backdrop-blur-[2px]"
      onClick={() => setOpen(false)}
    >
      <div
        className="card w-full max-w-[520px] overflow-hidden !rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--line)] px-4 py-3">
          <span className="text-[var(--text-3)]">
            <IcSearch size={15} />
          </span>
          <input
            autoFocus
            className="flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-[var(--text-3)]"
            placeholder="Chercher une app…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn btn-ghost !p-1.5" onClick={() => setOpen(false)}>
            <IcClose size={14} />
          </button>
        </div>
        <div className="max-h-[62vh] overflow-y-auto p-4">
          {groups.map((g) => (
            <div key={g.title} className="mb-4 last:mb-0">
              <div className="lbl">{g.title}</div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {g.items.map(({ skin, locked }) => (
                  <button
                    key={skin.id}
                    onClick={() => {
                      setSkin(skin.id)
                      setOpen(false)
                    }}
                    className="relative flex cursor-pointer flex-col items-center gap-2 rounded-[14px] border bg-white p-3 transition-all hover:bg-[#fafafa]"
                    style={{
                      borderColor: current === skin.id ? 'var(--primary)' : 'var(--line)',
                      boxShadow:
                        current === skin.id ? '0 0 0 3px rgba(24,24,27,.06)' : undefined,
                    }}
                  >
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-[11px] text-sm font-bold text-white"
                      style={{ background: skin.brandColor }}
                    >
                      {skin.icon ?? skin.name[0]}
                    </span>
                    <span className="max-w-full truncate text-[12px] font-medium">
                      {skin.name}
                    </span>
                    {locked && (
                      <span
                        className="absolute top-1.5 right-1.5 text-[var(--text-3)]"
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
            <div className="py-10 text-center text-[13px] text-[var(--text-3)]">
              Aucune app ne correspond à « {q} »
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
