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
// Le studio : barre du haut (app, OS, zoom, export), panneau éditeur
// (Messages / Apparence / Export) et aperçu du téléphone.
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
    <header className="flex h-13 shrink-0 items-center gap-2 overflow-x-auto border-b border-[#232936] bg-[#0e1017] px-3">
      {/* Logo */}
      <div className="mr-1 flex shrink-0 items-center gap-2">
        <span
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[13px] font-black text-white"
          style={{ background: 'linear-gradient(135deg,#7c5cff,#4f8bff)' }}
        >
          M
        </span>
        <span className="hidden text-[14px] font-bold tracking-tight sm:block">
          Mockup&nbsp;Studio
        </span>
      </div>

      {/* Sélecteur d'app */}
      <button
        className="btn shrink-0 !gap-2"
        onClick={() => setSkinPickerOpen(true)}
        title="Changer d'app (le même projet s'adapte instantanément)"
      >
        <span
          className="flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-bold text-white"
          style={{ background: skin.brandColor }}
        >
          {skin.icon ?? skin.name[0]}
        </span>
        {skin.name}
        <IcChevronDown size={13} />
      </button>

      {/* OS */}
      <div className="flex shrink-0 overflow-hidden rounded-lg border border-[#232936]">
        {(['ios', 'android'] as const).map((o) => (
          <button
            key={o}
            className="cursor-pointer px-2.5 py-1.5 text-[12.5px] font-medium transition-colors"
            style={{
              background: os === o ? '#7c5cff' : '#171b24',
              color: os === o ? '#fff' : '#9aa4b6',
            }}
            onClick={() => patchDevice({ os: o })}
          >
            {o === 'ios' ? 'iPhone' : 'Android'}
          </button>
        ))}
      </div>

      {/* Mode sombre du chat */}
      <button
        className="btn shrink-0 !px-2"
        title="Mode sombre de l'app"
        style={dark ? { borderColor: '#7c5cff', color: '#b39fff' } : undefined}
        onClick={() => patchChat({ darkMode: !dark })}
      >
        <IcMoon size={15} />
      </button>

      <span className="flex-1" />

      {/* Zoom */}
      <div className="hidden shrink-0 items-center gap-1 md:flex">
        <button className="btn !px-2.5" onClick={() => setZoom(zoom - 0.15)}>
          −
        </button>
        <button className="btn !px-2" title="Ajuster à l'écran" onClick={() => setZoom(1)}>
          <IcFit size={14} />
        </button>
        <button className="btn !px-2.5" onClick={() => setZoom(zoom + 0.15)}>
          +
        </button>
      </div>

      <button className="btn btn-accent shrink-0" onClick={() => setTab('export')}>
        Exporter
      </button>
    </header>
  )
}

function Panel() {
  const tab = useUi((s) => s.tab)
  const setTab = useUi((s) => s.setTab)
  return (
    <aside className="order-2 flex h-[46%] w-full shrink-0 flex-col border-t border-[#232936] bg-[#12151c] lg:order-1 lg:h-auto lg:w-[380px] lg:border-t-0 lg:border-r">
      <nav className="flex shrink-0 border-b border-[#232936]">
        {TABS.map((t) => (
          <button
            key={t.id}
            className="flex-1 cursor-pointer border-b-2 px-2 py-2.5 text-[13px] font-medium transition-colors"
            style={{
              borderColor: tab === t.id ? '#7c5cff' : 'transparent',
              color: tab === t.id ? '#e6e9f0' : '#77809380',
            }}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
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
