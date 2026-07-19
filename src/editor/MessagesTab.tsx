import React, { useEffect, useRef, useState } from 'react'
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import * as Dialog from '@radix-ui/react-dialog'
import { motion } from 'motion/react'
import {
  Clock,
  Eraser,
  FileText,
  GripVertical,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useProject, useUi } from '../core/store'
import type { Message, MsgKind, MsgStatus } from '../core/types'
import { parseScript, SCRIPT_HELP } from '../core/script'
import { readImageFile } from '../core/export'
import { Button } from '../ui/button'
import { Input, NativeSelect, Textarea } from '../ui/field'
import { cn } from '../lib/cn'

// ---------------------------------------------------------------------------
// Onglet Messages : composer type "chat", liste réordonnable au
// glisser-déposer animé (dnd-kit), suppression visible sur chaque ligne,
// mode script, heures automatiques.
// ---------------------------------------------------------------------------

const KIND_LABEL: Record<MsgKind, string> = {
  text: 'Texte',
  image: 'Image',
  audio: 'Vocal',
  divider: 'Date',
  system: 'Système',
}

const STATUS_LABEL: Record<MsgStatus, string> = {
  none: 'Aucun',
  sent: 'Envoyé ✓',
  delivered: 'Distribué ✓✓',
  read: 'Lu ✓✓',
}

/** Pastille de côté : Moi (noir) / Eux (gris) / Date / Sys. */
function SideChip({
  kind,
  mine,
  onClick,
  title,
}: {
  kind: 'bubble' | 'divider' | 'system'
  mine?: boolean
  onClick?: (e: React.MouseEvent) => void
  title?: string
}) {
  const label =
    kind === 'bubble' ? (mine ? 'Moi' : 'Eux') : kind === 'divider' ? 'Date' : 'Sys'
  return (
    <button
      className={cn(
        'mt-0.5 w-11 shrink-0 rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition-all',
        kind === 'bubble'
          ? mine
            ? 'cursor-pointer bg-zinc-900 text-white shadow-sm active:scale-95'
            : 'cursor-pointer bg-zinc-100 text-zinc-500 active:scale-95'
          : 'cursor-default bg-zinc-50 text-zinc-400',
      )}
      title={title}
      onClick={onClick}
    >
      {label}
    </button>
  )
}

export function MessagesTab() {
  const messages = useProject((s) => s.messages)
  const setMessages = useProject((s) => s.setMessages)
  const [scriptOpen, setScriptOpen] = useState(false)
  const autoTimes = useProject((s) => s.autoTimes)
  const loadDemo = useProject((s) => s.loadDemo)
  const clearMessages = useProject((s) => s.clearMessages)
  const select = useUi((s) => s.select)

  // Drag à la souris/tactile ; 4px de tolérance pour ne pas gêner les clics.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  )

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = messages.findIndex((m) => m.id === active.id)
    const to = messages.findIndex((m) => m.id === over.id)
    if (from >= 0 && to >= 0) setMessages(arrayMove(messages, from, to))
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Barre d'outils */}
      <div className="flex flex-wrap gap-1.5 px-3 pt-2.5 pb-1">
        <Button size="sm" onClick={() => setScriptOpen(true)}>
          <FileText size={13} /> Script
        </Button>
        <Button
          size="sm"
          title="Répartir automatiquement des heures plausibles"
          onClick={autoTimes}
        >
          <Clock size={13} /> Heures auto
        </Button>
        <Button size="sm" onClick={loadDemo}>
          <Sparkles size={13} /> Démo
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={() => {
            if (confirm('Vider toute la conversation ?')) {
              clearMessages()
              select(null)
            }
          }}
        >
          <Eraser size={13} /> Vider
        </Button>
      </div>

      {/* Liste des messages */}
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {messages.length === 0 && (
          <div className="px-4 py-12 text-center text-[13px] leading-relaxed text-zinc-400">
            Conversation vide.
            <br />
            Écris un message ci-dessous, ou colle un dialogue entier avec{' '}
            <b className="text-zinc-500">Script</b>.
          </div>
        )}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={onDragEnd}
        >
          <SortableContext
            items={messages.map((m) => m.id)}
            strategy={verticalListSortingStrategy}
          >
            {messages.map((m) => (
              <Row key={m.id} m={m} />
            ))}
          </SortableContext>
        </DndContext>
      </div>

      <Composer />
      {scriptOpen && <ScriptModal onClose={() => setScriptOpen(false)} />}
    </div>
  )
}

// ------------------------------- Ligne -------------------------------------

function Row({ m }: { m: Message }) {
  const update = useProject((s) => s.updateMessage)
  const remove = useProject((s) => s.removeMessage)
  const selectedId = useUi((s) => s.selectedId)
  const select = useUi((s) => s.select)
  const selected = selectedId === m.id
  const scrollRef = useRef<HTMLDivElement | null>(null)

  // Tri animé : transform appliqué en continu pendant le drag, les autres
  // lignes glissent pour faire de la place (dnd-kit).
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: m.id })

  useEffect(() => {
    if (selected)
      scrollRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selected])

  const isBubble = m.kind !== 'divider' && m.kind !== 'system'
  const mine = m.author === 'me'

  return (
    <div
      ref={(el) => {
        setNodeRef(el)
        scrollRef.current = el
      }}
      className={cn(
        'relative mb-2 rounded-[14px] border bg-white',
        selected || isDragging ? 'border-zinc-900' : 'border-zinc-200',
      )}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : undefined,
        boxShadow: isDragging
          ? '0 12px 28px -8px rgba(24,24,27,.28)'
          : selected
            ? '0 0 0 3px rgba(24,24,27,.06)'
            : '0 1px 2px rgba(0,0,0,.03)',
      }}
      onClick={() => select(m.id)}
    >
      <div className="flex items-start gap-1.5 p-2">
        {/* Poignée de drag */}
        <span
          {...attributes}
          {...listeners}
          className="mt-1.5 shrink-0 cursor-grab touch-none rounded-md p-1 text-zinc-300 transition-colors outline-none select-none hover:bg-zinc-100 hover:text-zinc-500 active:cursor-grabbing"
          title="Glisser pour déplacer"
        >
          <GripVertical size={14} />
        </span>

        <SideChip
          kind={isBubble ? 'bubble' : m.kind === 'divider' ? 'divider' : 'system'}
          mine={mine}
          title={isBubble ? 'Changer de côté' : undefined}
          onClick={
            isBubble
              ? (e) => {
                  e.stopPropagation()
                  update(m.id, { author: mine ? 'them' : 'me' })
                }
              : undefined
          }
        />

        {/* Contenu */}
        {m.kind === 'image' ? (
          <ImageCell m={m} />
        ) : m.kind === 'audio' ? (
          <div className="flex flex-1 items-center gap-2">
            <span className="text-[12px] text-zinc-500">Vocal de</span>
            <Input
              className="!w-16 !py-1 text-center"
              type="number"
              min={1}
              value={m.audioSeconds ?? 12}
              onChange={(e) =>
                update(m.id, { audioSeconds: Number(e.target.value) || 1 })
              }
            />
            <span className="text-[12px] text-zinc-500">sec</span>
          </div>
        ) : (
          <Textarea
            className="min-h-0 flex-1 !py-1.5"
            rows={Math.min(5, Math.max(1, Math.ceil(m.text.length / 38)))}
            value={m.text}
            placeholder={m.kind === 'divider' ? "Aujourd'hui" : 'Message…'}
            onChange={(e) => update(m.id, { text: e.target.value })}
          />
        )}

        {/* Suppression, toujours visible */}
        <button
          className="mt-0.5 shrink-0 cursor-pointer rounded-lg border border-transparent p-1.5 text-zinc-300 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          title="Supprimer ce message"
          onClick={(e) => {
            e.stopPropagation()
            remove(m.id)
            if (selected) select(null)
          }}
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Détails du message sélectionné */}
      {selected && (
        <div
          className="border-t border-zinc-100 p-2"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <NativeSelect
              className="!w-auto !py-1.5"
              value={m.kind}
              onChange={(e) => update(m.id, { kind: e.target.value as MsgKind })}
            >
              {(Object.keys(KIND_LABEL) as MsgKind[]).map((k) => (
                <option key={k} value={k}>
                  {KIND_LABEL[k]}
                </option>
              ))}
            </NativeSelect>
            {isBubble && (
              <>
                <Input
                  className="!w-[70px] !py-1.5 text-center"
                  placeholder="21:04"
                  value={m.time ?? ''}
                  onChange={(e) => update(m.id, { time: e.target.value })}
                />
                {mine && (
                  <NativeSelect
                    className="!w-auto !py-1.5"
                    value={m.status}
                    onChange={(e) =>
                      update(m.id, { status: e.target.value as MsgStatus })
                    }
                  >
                    {(Object.keys(STATUS_LABEL) as MsgStatus[]).map((k) => (
                      <option key={k} value={k}>
                        {STATUS_LABEL[k]}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function ImageCell({ m }: { m: Message }) {
  const update = useProject((s) => s.updateMessage)
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div className="flex flex-1 items-center gap-2">
      {m.image ? (
        <img src={m.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
      ) : (
        <span className="text-[12px] text-zinc-400">Aucune image</span>
      )}
      <Button size="sm" onClick={() => inputRef.current?.click()}>
        Choisir…
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          if (f) update(m.id, { image: await readImageFile(f) })
          e.target.value = ''
        }}
      />
    </div>
  )
}

// ------------------------------ Composer -----------------------------------

function Composer() {
  const add = useProject((s) => s.addMessage)
  const select = useUi((s) => s.select)
  const [text, setText] = useState('')
  const [author, setAuthor] = useState<'me' | 'them'>('me')

  const send = (as: 'me' | 'them' = author) => {
    const t = text.trim()
    if (!t) return
    const id = add({ author: as, text: t })
    setText('')
    select(id)
  }

  return (
    <div className="border-t border-zinc-100 p-3">
      <div className="flex items-end gap-1.5">
        <button
          className={cn(
            'shrink-0 cursor-pointer rounded-[10px] px-2.5 py-2 text-[12px] font-semibold transition-all active:scale-95',
            author === 'me'
              ? 'bg-zinc-900 text-white shadow-sm'
              : 'bg-zinc-100 text-zinc-500',
          )}
          title="Côté de l'expéditeur — Alt+Entrée pour envoyer de l'autre côté"
          onClick={() => setAuthor(author === 'me' ? 'them' : 'me')}
        >
          {author === 'me' ? 'Moi' : 'Eux'}
        </button>
        <Textarea
          className="min-h-0 flex-1"
          rows={Math.min(4, Math.max(1, text.split('\n').length))}
          placeholder="Écrire un message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              if (e.altKey) {
                send(author === 'me' ? 'them' : 'me')
              } else {
                send()
              }
            }
          }}
        />
        <Button variant="primary" size="icon" title="Ajouter" onClick={() => send()}>
          <Plus size={15} />
        </Button>
      </div>
      <div className="mt-1.5 text-[11px] text-zinc-400">
        Entrée : ajouter · Maj+Entrée : retour ligne · Alt+Entrée : autre côté
      </div>
    </div>
  )
}

// ---------------------------- Modal script ---------------------------------

function ScriptModal({ onClose }: { onClose: () => void }) {
  const chat = useProject((s) => s.chat)
  const setMessages = useProject((s) => s.setMessages)
  const messages = useProject((s) => s.messages)
  const [text, setText] = useState('')
  const [replace, setReplace] = useState(true)

  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-zinc-950/25 backdrop-blur-[2px] data-[state=open]:animate-[fade-in_.15s_ease]" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 outline-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0.22, duration: 0.4 }}
            className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_24px_70px_-12px_rgba(0,0,0,.25)]"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
              <Dialog.Title className="text-[14px] font-semibold">
                Mode script — coller un dialogue
              </Dialog.Title>
              <Button variant="ghost" size="iconSm" onClick={onClose}>
                <X size={14} />
              </Button>
            </div>
            <div className="p-4">
              <Textarea
                autoFocus
                className="h-48 font-mono !text-[12.5px]"
                placeholder={SCRIPT_HELP}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <div className="mt-2.5 text-[12px] leading-relaxed text-zinc-500">
                <b>&gt;</b> moi · <b>&lt;</b> l'autre · <b>Nom:</b> attribution
                par nom · <b>---</b> séparateur de date · <b>//</b> message
                système · ligne nue : alternance automatique
              </div>
              <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-[12.5px] text-zinc-600">
                <input
                  type="checkbox"
                  className="accent-zinc-900"
                  checked={replace}
                  onChange={(e) => setReplace(e.target.checked)}
                />
                Remplacer la conversation actuelle
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-zinc-100 px-4 py-3">
              <Button onClick={onClose}>Annuler</Button>
              <Button
                variant="primary"
                onClick={() => {
                  const parsed = parseScript(text, chat)
                  if (!parsed.length) return
                  setMessages(replace ? parsed : [...messages, ...parsed])
                  onClose()
                }}
              >
                Générer{text.trim() ? ` (${parseScript(text, chat).length})` : ''}
              </Button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
