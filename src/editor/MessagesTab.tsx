import React, { useEffect, useRef, useState } from 'react'
import { useProject, useUi } from '../core/store'
import type { Message, MsgKind, MsgStatus } from '../core/types'
import { parseScript, SCRIPT_HELP } from '../core/script'
import { readImageFile } from '../core/export'
import {
  IcClock,
  IcClose,
  IcGrip,
  IcPlus,
  IcReset,
  IcScript,
  IcSparkle,
  IcTrash,
} from './icons'

// ---------------------------------------------------------------------------
// Onglet Messages : composer type "chat", liste réordonnable au
// glisser-déposer, suppression visible sur chaque ligne, mode script,
// heures automatiques.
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
      className="mt-0.5 w-11 shrink-0 cursor-pointer rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition-colors"
      style={
        kind === 'bubble'
          ? mine
            ? { background: 'var(--primary)', color: '#fff' }
            : { background: '#f4f4f5', color: 'var(--text-2)' }
          : { background: '#fafafa', color: 'var(--text-3)', cursor: 'default' }
      }
      title={title}
      onClick={onClick}
    >
      {label}
    </button>
  )
}

/** Position de dépôt pendant un glisser-déposer. */
interface DropPos {
  targetId: string
  before: boolean
}

export function MessagesTab() {
  const messages = useProject((s) => s.messages)
  const reorder = useProject((s) => s.reorderMessage)
  const [scriptOpen, setScriptOpen] = useState(false)
  const autoTimes = useProject((s) => s.autoTimes)
  const loadDemo = useProject((s) => s.loadDemo)
  const clearMessages = useProject((s) => s.clearMessages)
  const select = useUi((s) => s.select)

  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dropPos, setDropPos] = useState<DropPos | null>(null)

  const endDrag = () => {
    setDraggingId(null)
    setDropPos(null)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Barre d'outils */}
      <div className="flex flex-wrap gap-1.5 px-3 pt-2.5 pb-1">
        <button className="btn !px-2.5 !py-1.5 !text-[12px]" onClick={() => setScriptOpen(true)}>
          <IcScript size={13} /> Script
        </button>
        <button
          className="btn !px-2.5 !py-1.5 !text-[12px]"
          title="Répartir automatiquement des heures plausibles"
          onClick={autoTimes}
        >
          <IcClock size={13} /> Heures auto
        </button>
        <button className="btn !px-2.5 !py-1.5 !text-[12px]" onClick={loadDemo}>
          <IcSparkle size={13} /> Démo
        </button>
        <button
          className="btn btn-danger !px-2.5 !py-1.5 !text-[12px]"
          onClick={() => {
            if (confirm('Vider toute la conversation ?')) {
              clearMessages()
              select(null)
            }
          }}
        >
          <IcReset size={13} /> Vider
        </button>
      </div>

      {/* Liste des messages */}
      <div
        className="min-h-0 flex-1 overflow-y-auto p-3"
        onDragEnd={endDrag}
        onDrop={endDrag}
      >
        {messages.length === 0 && (
          <div className="px-4 py-12 text-center text-[13px] leading-relaxed text-[var(--text-3)]">
            Conversation vide.
            <br />
            Écris un message ci-dessous, ou colle un dialogue entier avec{' '}
            <b className="text-[var(--text-2)]">Script</b>.
          </div>
        )}
        {messages.map((m) => (
          <Row
            key={m.id}
            m={m}
            dragging={draggingId === m.id}
            dropPos={dropPos?.targetId === m.id ? dropPos : null}
            onDragStart={() => setDraggingId(m.id)}
            onDragOverRow={(before) => {
              if (!draggingId || draggingId === m.id) return
              setDropPos({ targetId: m.id, before })
            }}
            onDropRow={(before) => {
              if (draggingId && draggingId !== m.id)
                reorder(draggingId, m.id, before)
              endDrag()
            }}
          />
        ))}
      </div>

      <Composer />
      {scriptOpen && <ScriptModal onClose={() => setScriptOpen(false)} />}
    </div>
  )
}

// ------------------------------- Ligne -------------------------------------

function Row({
  m,
  dragging,
  dropPos,
  onDragStart,
  onDragOverRow,
  onDropRow,
}: {
  m: Message
  dragging: boolean
  dropPos: DropPos | null
  onDragStart: () => void
  onDragOverRow: (before: boolean) => void
  onDropRow: (before: boolean) => void
}) {
  const update = useProject((s) => s.updateMessage)
  const remove = useProject((s) => s.removeMessage)
  const selectedId = useUi((s) => s.selectedId)
  const select = useUi((s) => s.select)
  const selected = selectedId === m.id
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (selected)
      ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selected])

  const isBubble = m.kind !== 'divider' && m.kind !== 'system'
  const mine = m.author === 'me'

  const isBefore = (e: React.DragEvent) => {
    const r = ref.current!.getBoundingClientRect()
    return e.clientY < r.top + r.height / 2
  }

  return (
    <div
      ref={ref}
      className="card mb-2 transition-[box-shadow,opacity,border-color]"
      style={{
        borderColor: selected ? 'var(--primary)' : 'var(--line)',
        opacity: dragging ? 0.4 : 1,
        boxShadow: dropPos
          ? dropPos.before
            ? '0 -3px 0 0 var(--select)'
            : '0 3px 0 0 var(--select)'
          : selected
            ? '0 0 0 3px rgba(24,24,27,.06)'
            : undefined,
      }}
      onClick={() => select(m.id)}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        onDragOverRow(isBefore(e))
      }}
      onDrop={(e) => {
        e.preventDefault()
        onDropRow(isBefore(e))
      }}
    >
      <div className="flex items-start gap-1.5 p-2">
        {/* Poignée de drag */}
        <span
          draggable
          className="mt-1.5 shrink-0 cursor-grab rounded-md p-1 text-[var(--text-3)] transition-colors select-none hover:bg-[#f4f4f5] hover:text-[var(--text-2)] active:cursor-grabbing"
          title="Glisser pour déplacer"
          onDragStart={(e) => {
            e.dataTransfer.setData('text/plain', m.id)
            e.dataTransfer.effectAllowed = 'move'
            onDragStart()
          }}
        >
          <IcGrip size={14} />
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
            <span className="text-[12px] text-[var(--text-2)]">Vocal de</span>
            <input
              className="field !w-16 !py-1 text-center"
              type="number"
              min={1}
              value={m.audioSeconds ?? 12}
              onChange={(e) =>
                update(m.id, { audioSeconds: Number(e.target.value) || 1 })
              }
            />
            <span className="text-[12px] text-[var(--text-2)]">sec</span>
          </div>
        ) : (
          <textarea
            className="field !min-h-0 flex-1 resize-none !py-1.5"
            rows={Math.min(5, Math.max(1, Math.ceil(m.text.length / 38)))}
            value={m.text}
            placeholder={m.kind === 'divider' ? "Aujourd'hui" : 'Message…'}
            onChange={(e) => update(m.id, { text: e.target.value })}
          />
        )}

        {/* Suppression, toujours visible */}
        <button
          className="mt-0.5 shrink-0 cursor-pointer rounded-lg border border-transparent p-1.5 text-[var(--text-3)] transition-colors hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#dc2626]"
          title="Supprimer ce message"
          onClick={(e) => {
            e.stopPropagation()
            remove(m.id)
            if (selected) select(null)
          }}
        >
          <IcTrash size={14} />
        </button>
      </div>

      {/* Détails du message sélectionné */}
      {selected && (
        <div
          className="border-t border-[var(--line)] p-2"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              className="field !w-auto !py-1.5"
              value={m.kind}
              onChange={(e) => update(m.id, { kind: e.target.value as MsgKind })}
            >
              {(Object.keys(KIND_LABEL) as MsgKind[]).map((k) => (
                <option key={k} value={k}>
                  {KIND_LABEL[k]}
                </option>
              ))}
            </select>
            {isBubble && (
              <>
                <input
                  className="field !w-[70px] !py-1.5 text-center"
                  placeholder="21:04"
                  value={m.time ?? ''}
                  onChange={(e) => update(m.id, { time: e.target.value })}
                />
                {mine && (
                  <select
                    className="field !w-auto !py-1.5"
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
                  </select>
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
        <span className="text-[12px] text-[var(--text-3)]">Aucune image</span>
      )}
      <button
        className="btn !px-2.5 !py-1.5 !text-[12px]"
        onClick={() => inputRef.current?.click()}
      >
        Choisir…
      </button>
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
    <div className="border-t border-[var(--line)] p-3">
      <div className="flex items-end gap-1.5">
        <button
          className="shrink-0 cursor-pointer rounded-[10px] px-2.5 py-2 text-[12px] font-semibold transition-colors"
          style={
            author === 'me'
              ? { background: 'var(--primary)', color: '#fff' }
              : { background: '#f4f4f5', color: 'var(--text-2)' }
          }
          title="Côté de l'expéditeur — Alt+Entrée pour envoyer de l'autre côté"
          onClick={() => setAuthor(author === 'me' ? 'them' : 'me')}
        >
          {author === 'me' ? 'Moi' : 'Eux'}
        </button>
        <textarea
          className="field !min-h-0 flex-1 resize-none"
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
        <button className="btn btn-primary !p-2.5" title="Ajouter" onClick={() => send()}>
          <IcPlus size={15} />
        </button>
      </div>
      <div className="mt-1.5 text-[11px] text-[var(--text-3)]">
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-[540px] !rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] p-4 py-3">
          <div className="text-[14px] font-semibold">Mode script — coller un dialogue</div>
          <button className="btn btn-ghost !p-1.5" onClick={onClose}>
            <IcClose size={14} />
          </button>
        </div>
        <div className="p-4">
          <textarea
            autoFocus
            className="field h-48 resize-none font-mono !text-[12.5px]"
            placeholder={SCRIPT_HELP}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="mt-2.5 text-[12px] leading-relaxed text-[var(--text-2)]">
            <b>&gt;</b> moi · <b>&lt;</b> l'autre · <b>Nom:</b> attribution par
            nom · <b>---</b> séparateur de date · <b>//</b> message système ·
            ligne nue : alternance automatique
          </div>
          <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-[12.5px] text-[var(--text-2)]">
            <input
              type="checkbox"
              className="accent-[var(--primary)]"
              checked={replace}
              onChange={(e) => setReplace(e.target.checked)}
            />
            Remplacer la conversation actuelle
          </label>
        </div>
        <div className="flex justify-end gap-2 border-t border-[var(--line)] p-4 py-3">
          <button className="btn" onClick={onClose}>
            Annuler
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              const parsed = parseScript(text, chat)
              if (!parsed.length) return
              setMessages(replace ? parsed : [...messages, ...parsed])
              onClose()
            }}
          >
            Générer{text.trim() ? ` (${parseScript(text, chat).length})` : ''}
          </button>
        </div>
      </div>
    </div>
  )
}
