import React, { useEffect } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Command } from 'cmdk'
import { motion } from 'motion/react'
import { Lock, Search } from 'lucide-react'
import { CATALOG } from '../core/registry'
import { useProject, useUi } from '../core/store'
import { Kbd } from '../ui/controls'

// ---------------------------------------------------------------------------
// Palette de commande (⌘K) pour changer d'app : recherche instantanée,
// navigation clavier, logos de marque. Le catalogue vient du registre
// (piloté par skins/config.ts côté admin).
// ---------------------------------------------------------------------------

export function AppSwitcher() {
  const open = useUi((s) => s.skinPickerOpen)
  const setOpen = useUi((s) => s.setSkinPickerOpen)
  const current = useProject((s) => s.skinId)
  const setSkin = useProject((s) => s.setSkin)

  // ⌘K / Ctrl+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(!open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  const groups = [
    { title: 'Messageries', items: CATALOG.filter((e) => e.skin.category === 'chat') },
    { title: 'Assistants IA', items: CATALOG.filter((e) => e.skin.category === 'ai') },
  ]

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-zinc-950/25 backdrop-blur-[2px] data-[state=open]:animate-[fade-in_.15s_ease]" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-[12vh] left-1/2 z-50 w-[min(600px,calc(100vw-2rem))] -translate-x-1/2 outline-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0.22, duration: 0.4 }}
            className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_24px_70px_-12px_rgba(0,0,0,.25)]"
          >
            <Dialog.Title className="sr-only">Changer d'application</Dialog.Title>
            <Command loop>
              <div className="flex items-center gap-2.5 border-b border-zinc-100 px-4">
                <Search size={15} className="shrink-0 text-zinc-400" />
                <Command.Input
                  autoFocus
                  placeholder="Chercher une app… (WhatsApp, iMessage, ChatGPT…)"
                  className="h-12 flex-1 bg-transparent text-[14px] outline-none placeholder:text-zinc-400"
                />
                <Kbd>Échap</Kbd>
              </div>
              <Command.List className="max-h-[54vh] overflow-y-auto p-2.5">
                <Command.Empty className="py-10 text-center text-[13px] text-zinc-400">
                  Aucune app ne correspond.
                </Command.Empty>
                {groups.map((g) => (
                  <Command.Group
                    key={g.title}
                    heading={g.title}
                    className="mb-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-zinc-400"
                  >
                    <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                      {g.items.map(({ skin, locked }) => (
                        <Command.Item
                          key={skin.id}
                          value={skin.name}
                          onSelect={() => {
                            setSkin(skin.id)
                            setOpen(false)
                          }}
                          className={`relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border p-3 transition-colors data-[selected=true]:bg-zinc-50 ${
                            current === skin.id
                              ? 'border-zinc-900 shadow-[0_0_0_3px_rgba(24,24,27,.06)]'
                              : 'border-zinc-150 border-zinc-200/80 data-[selected=true]:border-zinc-300'
                          }`}
                        >
                          <span
                            className="flex h-10 w-10 items-center justify-center rounded-[12px] text-sm font-bold text-white shadow-sm"
                            style={{ background: skin.brandColor }}
                          >
                            {skin.icon ?? skin.name[0]}
                          </span>
                          <span className="max-w-full truncate text-[12px] font-medium text-zinc-700">
                            {skin.name}
                          </span>
                          {locked && (
                            <span
                              className="absolute top-1.5 right-1.5 text-zinc-300"
                              title="Premium — verrouillable côté admin"
                            >
                              <Lock size={11} />
                            </span>
                          )}
                        </Command.Item>
                      ))}
                    </div>
                  </Command.Group>
                ))}
              </Command.List>
              <div className="flex items-center gap-3 border-t border-zinc-100 px-4 py-2.5 text-[11.5px] text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <Kbd>↑↓</Kbd> naviguer
                </span>
                <span className="flex items-center gap-1.5">
                  <Kbd>Entrée</Kbd> choisir
                </span>
                <span className="ml-auto flex items-center gap-1.5">
                  <Kbd>⌘K</Kbd> ouvrir
                </span>
              </div>
            </Command>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
