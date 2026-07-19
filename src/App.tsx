import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue } from 'motion/react'
import { Toaster } from 'sonner'
import {
  ChevronDown,
  Download,
  Maximize2,
  Minus,
  Moon,
  Plus,
} from 'lucide-react'
import { useProject, useUi, EditorTab } from './core/store'
import { getSkin } from './core/registry'
import { Preview } from './editor/Preview'
import { AppSwitcher } from './editor/AppSwitcher'
import { MessagesTab } from './editor/MessagesTab'
import { DesignTab } from './editor/DesignTab'
import { ExportTab } from './editor/ExportTab'
import { Button } from './ui/button'
import { Kbd, Seg, Tip, TooltipProvider } from './ui/controls'

// ---------------------------------------------------------------------------
// Le studio v2 : topbar en verre dépoli, panneau éditeur flottant (desktop),
// bottom sheet draggable (mobile), pilule de zoom façon Figma, palette ⌘K.
// ---------------------------------------------------------------------------

const TABS: { id: EditorTab; label: string }[] = [
  { id: 'messages', label: 'Messages' },
  { id: 'design', label: 'Apparence' },
  { id: 'export', label: 'Export' },
]

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(query)
    const cb = () => setMatches(mq.matches)
    mq.addEventListener('change', cb)
    return () => mq.removeEventListener('change', cb)
  }, [query])
  return matches
}

function TopBar() {
  const skinId = useProject((s) => s.skinId)
  const os = useProject((s) => s.device.os)
  const patchDevice = useProject((s) => s.patchDevice)
  const dark = useProject((s) => s.chat.darkMode)
  const patchChat = useProject((s) => s.patchChat)
  const setSkinPickerOpen = useUi((s) => s.setSkinPickerOpen)
  const setTab = useUi((s) => s.setTab)
  const skin = getSkin(skinId)

  return (
    <header className="z-30 flex h-14 shrink-0 items-center gap-2.5 border-b border-zinc-200/70 bg-white/85 px-3 backdrop-blur-md sm:px-4">
      <div className="flex shrink-0 items-center gap-2.5 sm:mr-1.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-zinc-900 text-[13px] font-bold text-white shadow-sm">
          M
        </span>
        <span className="hidden text-[14px] font-semibold tracking-tight lg:block">
          Mockup&nbsp;Studio
        </span>
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto py-2">
        {/* Sélecteur d'app (⌘K) */}
        <Button
          variant="outline"
          className="shrink-0 gap-2 pl-2.5"
          onClick={() => setSkinPickerOpen(true)}
        >
          <span
            className="h-2.5 w-2.5 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]"
            style={{ background: skin.brandColor }}
          />
          {skin.name}
          <span className="hidden sm:block">
            <Kbd>⌘K</Kbd>
          </span>
          <ChevronDown size={13} className="text-zinc-400" />
        </Button>

        <Seg
          id="os"
          value={os}
          onChange={(o) => patchDevice({ os: o })}
          options={[
            { v: 'ios' as const, label: 'iPhone' },
            { v: 'android' as const, label: 'Android' },
          ]}
          className="shrink-0"
        />

        <Tip label="Mode sombre de l'app imitée">
          <Button
            variant={dark ? 'primary' : 'outline'}
            size="icon"
            className="shrink-0"
            onClick={() => patchChat({ darkMode: !dark })}
          >
            <Moon size={15} />
          </Button>
        </Tip>

        <span className="flex-1" />
      </div>

      <Button variant="primary" className="shrink-0 gap-2" onClick={() => setTab('export')}>
        <Download size={14} />
        Exporter
      </Button>
    </header>
  )
}

/** Pilule de zoom flottante, façon Figma. */
function ZoomPill() {
  const zoom = useUi((s) => s.zoom)
  const setZoom = useUi((s) => s.setZoom)
  const fitScale = useUi((s) => s.fitScale)
  const pct = Math.round(fitScale * zoom * 100)

  return (
    <div className="absolute right-4 bottom-4 z-20 hidden items-center gap-0.5 rounded-full border border-zinc-200/80 bg-white/90 p-1 shadow-[0_8px_28px_-6px_rgba(0,0,0,.16)] backdrop-blur-md md:flex">
      <Button variant="ghost" size="iconSm" className="rounded-full" onClick={() => setZoom(zoom - 0.15)}>
        <Minus size={14} />
      </Button>
      <button
        className="w-12 cursor-pointer text-center text-[12px] font-medium text-zinc-600 tabular-nums hover:text-zinc-900"
        title="Revenir à 100 % de l'ajustement"
        onClick={() => setZoom(1)}
      >
        {pct} %
      </button>
      <Button variant="ghost" size="iconSm" className="rounded-full" onClick={() => setZoom(zoom + 0.15)}>
        <Plus size={14} />
      </Button>
      <span className="mx-0.5 h-4 w-px bg-zinc-200" />
      <Tip label="Ajuster à l'écran" side="top">
        <Button variant="ghost" size="iconSm" className="rounded-full" onClick={() => setZoom(1)}>
          <Maximize2 size={13} />
        </Button>
      </Tip>
    </div>
  )
}

function PanelContent() {
  const tab = useUi((s) => s.tab)
  const setTab = useUi((s) => s.setTab)
  return (
    <>
      <div className="shrink-0 p-3 pb-0">
        <Seg
          id="tabs"
          stretch
          value={tab}
          onChange={setTab}
          options={TABS.map((t) => ({ v: t.id, label: t.label }))}
        />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          className="flex min-h-0 flex-1 flex-col"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
        >
          {tab === 'messages' && <MessagesTab />}
          {tab === 'design' && <DesignTab />}
          {tab === 'export' && <ExportTab />}
        </motion.div>
      </AnimatePresence>
    </>
  )
}

/** Bottom sheet mobile : draggable entre trois hauteurs (peek/half/full). */
function MobileSheet({ onSnapPx }: { onSnapPx: (px: number) => void }) {
  const snaps = () => ({
    peek: 92,
    half: Math.round(window.innerHeight * 0.46),
    full: Math.round(window.innerHeight * 0.86),
  })
  const h = useMotionValue(snaps().half)
  const startH = useRef(0)

  const settle = (target: number) => {
    animate(h, target, { type: 'spring', bounce: 0.18, duration: 0.45 })
    onSnapPx(target)
  }

  return (
    <motion.div
      className="fixed inset-x-0 bottom-0 z-40 flex flex-col overflow-hidden rounded-t-2xl border-t border-zinc-200 bg-white shadow-[0_-12px_40px_-8px_rgba(0,0,0,.18)]"
      style={{ height: h }}
    >
      {/* Poignée draggable */}
      <motion.div
        className="shrink-0 cursor-grab touch-none py-2.5 active:cursor-grabbing"
        onPanStart={() => {
          startH.current = h.get()
        }}
        onPan={(_, info) => {
          const s = snaps()
          h.set(Math.min(s.full, Math.max(s.peek, startH.current - info.offset.y)))
        }}
        onPanEnd={() => {
          const s = snaps()
          const cur = h.get()
          const nearest = [s.peek, s.half, s.full].reduce((a, b) =>
            Math.abs(b - cur) < Math.abs(a - cur) ? b : a,
          )
          settle(nearest)
        }}
      >
        <div className="mx-auto h-1.5 w-10 rounded-full bg-zinc-300" />
      </motion.div>
      <PanelContent />
    </motion.div>
  )
}

export default function App() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [sheetPx, setSheetPx] = useState(() =>
    typeof window !== 'undefined' ? Math.round(window.innerHeight * 0.46) : 380,
  )

  return (
    <TooltipProvider>
      <div className="flex h-full flex-col">
        <TopBar />
        <div className="relative flex min-h-0 flex-1">
          {/* Panneau flottant desktop */}
          {isDesktop && (
            <aside className="z-10 w-[400px] shrink-0 p-3">
              <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_12px_40px_-12px_rgba(0,0,0,.12)]">
                <PanelContent />
              </div>
            </aside>
          )}

          {/* Canvas */}
          <main
            className="relative min-h-0 flex-1"
            style={{ paddingBottom: isDesktop ? 0 : sheetPx }}
          >
            <div className="relative h-full w-full">
              <Preview />
              <ZoomPill />
            </div>
          </main>

          {/* Bottom sheet mobile */}
          {!isDesktop && <MobileSheet onSnapPx={setSheetPx} />}
        </div>
        <AppSwitcher />
        <Toaster position="bottom-center" richColors closeButton />
      </div>
    </TooltipProvider>
  )
}
