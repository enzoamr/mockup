import React from 'react'
import { useProject, useUi, EditorTab } from './core/store'
import { getSkin } from './core/registry'
import { Preview } from './editor/Preview'
import { SkinPicker } from './editor/SkinPicker'
import { MessagesTab } from './editor/MessagesTab'
import { DesignTab } from './editor/DesignTab'
import { ExportTab } from './editor/ExportTab'
import { IcChevronDown, IcFit, IcMoon } from './editor/icons'

// ---------------------------------------------------------------------------
// Le studio — thème clair sobre (inspiration shadcn/Geist) : barre du haut,
// panneau éditeur (Messages / Apparence / Export), aperçu du téléphone.
// Responsive : panneau à gauche sur desktop, en bas sur mobile.
// ---------------------------------------------------------------------------

const TABS: { id: EditorTab; label: string }[] = [
  { id: 'messages', label: 'Messages' },
  { id: 'design', label: 'Apparence' },
  { id: 'export', label: 'Export' },
]

function TopBar() {
  const skinId = useProject((s) => s.skinId)
  const os = useProject((s) => s.device.os)
  const patchDevice = useProject((s) => s.patchDevice)
  const dark = useProject((s) => s.chat.darkMode)
  const patchChat = useProject((s) => s.patchChat)
  const setSkinPickerOpen = useUi((s) => s.setSkinPickerOpen)
  const zoom = useUi((s) => s.zoom)
  const setZoom = useUi((s) => s.setZoom)
  const setTab = useUi((s) => s.setTab)
  const skin = getSkin(skinId)

  return (
    <header className="flex h-14 shrink-0 items-center gap-2.5 border-b border-[var(--line)] bg-white px-3 sm:px-4">
      {/* Logo */}
      <div className="flex shrink-0 items-center gap-2.5 sm:mr-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-[var(--primary)] text-[13px] font-bold text-white">
          M
        </span>
        <span className="hidden text-[14px] font-semibold tracking-tight lg:block">
          Mockup&nbsp;Studio
        </span>
      </div>

      {/* Contrôles du milieu — scrollables sur petit écran */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto">
        {/* Sélecteur d'app */}
        <button
          className="btn shrink-0 !gap-2 !pl-2.5"
          onClick={() => setSkinPickerOpen(true)}
          title="Changer d'app — le même projet s'adapte instantanément"
        >
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: skin.brandColor }}
          />
          {skin.name}
          <span className="text-[var(--text-3)]">
            <IcChevronDown size={13} />
          </span>
        </button>

        {/* OS */}
        <div className="seg shrink-0">
          {(['ios', 'android'] as const).map((o) => (
            <button
              key={o}
              className="seg-item"
              data-active={os === o}
              onClick={() => patchDevice({ os: o })}
            >
              {o === 'ios' ? 'iPhone' : 'Android'}
            </button>
          ))}
        </div>

        {/* Mode sombre du chat */}
        <button
          className={`btn shrink-0 !px-2.5 ${dark ? '!bg-[var(--primary)] !text-white !border-[var(--primary)]' : ''}`}
          title="Mode sombre de l'app imitée"
          onClick={() => patchChat({ darkMode: !dark })}
        >
          <IcMoon size={15} />
        </button>

        <span className="flex-1" />

        {/* Zoom */}
        <div className="seg hidden shrink-0 md:inline-flex">
          <button className="seg-item" onClick={() => setZoom(zoom - 0.15)}>
            −
          </button>
          <button
            className="seg-item"
            title="Ajuster à l'écran"
            onClick={() => setZoom(1)}
          >
            <IcFit size={13} />
          </button>
          <button className="seg-item" onClick={() => setZoom(zoom + 0.15)}>
            +
          </button>
        </div>
      </div>

      <button className="btn btn-primary shrink-0" onClick={() => setTab('export')}>
        Exporter
      </button>
    </header>
  )
}

function Panel() {
  const tab = useUi((s) => s.tab)
  const setTab = useUi((s) => s.setTab)
  return (
    <aside className="order-2 flex h-[46%] w-full shrink-0 flex-col border-t border-[var(--line)] bg-white lg:order-1 lg:h-auto lg:w-[380px] lg:border-t-0 lg:border-r">
      <nav className="shrink-0 p-3 pb-0">
        <div className="seg flex w-full">
          {TABS.map((t) => (
            <button
              key={t.id}
              className="seg-item flex-1"
              data-active={tab === t.id}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>
      {tab === 'messages' && <MessagesTab />}
      {tab === 'design' && <DesignTab />}
      {tab === 'export' && <ExportTab />}
    </aside>
  )
}

export default function App() {
  return (
    <div className="flex h-full flex-col">
      <TopBar />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <Panel />
        <main className="relative order-1 min-h-0 flex-1 lg:order-2">
          <Preview />
        </main>
      </div>
      <SkinPicker />
    </div>
  )
}
