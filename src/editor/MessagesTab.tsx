import React, { useEffect, useRef, useState } from 'react'
import { useProject, useUi } from '../core/store'
import type { Message, MsgKind, MsgStatus } from '../core/types'
import { parseScript, SCRIPT_HELP } from '../core/script'
import { readImageFile } from '../core/export'
import {
  IcClock,
  IcClose,
  IcCopy,
  IcDown,
  IcPlus,
  IcReset,
  IcScript,
  IcSparkle,
  IcTrash,
  IcUp,
} from './icons'

// ---------------------------------------------------------------------------
// Onglet Messages : composer type "chat", liste éditable, détails du
// message sélectionné, mode script, heures automatiques.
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

const QUICK_REACTIONS = ['❤️', '😂', '👍', '😮', '😢', '🔥']

export function MessagesTab() {
  const messages = useProject((s) => s.messages)
  const [scriptOpen, setScriptOpen] = useState(false)
  const autoTimes = useProject((s) => s.autoTimes)
  const loadDemo = useProject((s) => s.loadDemo)
  const clearMessages = useProject((s) => s.clearMessages)
  const select = useUi((s) => s.select)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Barre d'outils */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#232936] p-2.5">
        <button className="btn !py-1 !text-[12px]" onClick={() => setScriptOpen(true)}>
          <IcScript size={13} /> Script
        </button>
        <button
          className="btn !py-1 !text-[12px]"
          title="Répartir automatiquement des heures plausibles"
          onClick={autoTimes}
        >
          <IcClock size={13} /> Heures auto
        </button>
        <button className="btn !py-1 !text-[12px]" onClick={loadDemo}>
          <IcSparkle size={13} /> Démo
        </button>
        <button
          className="btn !py-1 !text-[12px]"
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
      <div className="min-h-0 flex-1 overflow-y-auto p-2.5">
        {messages.length === 0 && (
          <div className="px-4 py-10 text-center text-[13px] leading-relaxed text-slate-500">
            Conversation vide.
            <br />
            Écris un message ci-dessous, ou colle un dialogue entier avec{' '}
            <b>Script</b>.
          </div>
        )}
        {messages.map((m) => (
          <Row key={m.id} m={m} />
        ))}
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
  const duplicate = useProject((s) => s.duplicateMessage)
  const move = useProject((s) => s.moveMessage)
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

  return (
    <div
      ref={ref}
      className="mb-1.5 rounded-xl border transition-colors"
      style={{
        borderColor: selected ? '#7c5cff' : '#232936',
        background: selected ? '#7c5cff0d' : '#171b24',
      }}
      onClick={() => select(m.id)}
    >
      <div className="flex items-start gap-2 p-2">
        {/* Côté */}
        {isBubble ? (
          <button
            className="mt-0.5 w-11 shrink-0 cursor-pointer rounded-md px-1.5 py-1 text-[11px] font-bold"
            style={{
              background: mine ? '#7c5cff2b' : '#2a3040',
              color: mine ? '#b39fff' : '#9aa4b6',
            }}
            title="Changer de côté"
            onClick={(e) => {
              e.stopPropagation()
              update(m.id, { author: mine ? 'them' : 'me' })
            }}
          >
            {mine ? 'Moi' : 'Eux'}
          </button>
        ) : (
          <span className="mt-0.5 w-11 shrink-0 rounded-md bg-[#2a3040] px-1.5 py-1 text-center text-[11px] font-bold text-slate-400">
            {m.kind === 'divider' ? 'Date' : 'Sys'}
          </span>
        )}

        {/* Contenu */}
        {m.kind === 'image' ? (
          <ImageCell m={m} />
        ) : m.kind === 'audio' ? (
          <div className="flex flex-1 items-center gap-2">
            <span className="text-[12px] text-slate-400">Vocal de</span>
            <input
              className="field !w-16 !py-1 text-center"
              type="number"
              min={1}
              value={m.audioSeconds ?? 12}
              onChange={(e) =>
                update(m.id, { audioSeconds: Number(e.target.value) || 1 })
              }
            />
            <span className="text-[12px] text-slate-400">sec</span>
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
      </div>

      {/* Détails du message sélectionné */}
      {selected && (
        <div className="border-t border-[#232936] p-2" onClick={(e) => e.stopPropagation()}>
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              className="field !w-auto !py-1"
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
                  className="field !w-[72px] !py-1 text-center"
                  placeholder="21:04"
                  value={m.time ?? ''}
                  onChange={(e) => update(m.id, { time: e.target.value })}
                />
                {mine && (
                  <select
                    className="field !w-auto !py-1"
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
            <span className="flex-1" />
            <button className="btn !p-1.5" title="Monter" onClick={() => move(m.id, -1)}>
              <IcUp size={13} />
            </button>
            <button className="btn !p-1.5" title="Descendre" onClick={() => move(m.id, 1)}>
              <IcDown size={13} />
            </button>
            <button className="btn !p-1.5" title="Dupliquer" onClick={() => duplicate(m.id)}>
              <IcCopy size={13} />
            </button>
            <button
              className="btn !p-1.5 hover:!bg-red-500/20"
              title="Supprimer"
              onClick={() => {
                remove(m.id)
                select(null)
              }}
            >
              <IcTrash size={13} />
            </button>
          </div>
          {isBubble && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              <span className="text-[11px] text-slate-500">Réaction :</span>
              {QUICK_REACTIONS.map((r) => (
                <button
                  key={r}
                  className="cursor-pointer rounded-md px-1.5 py-0.5 text-[14px] transition-colors hover:bg-[#2a3040]"
                  style={{
                    background: m.reaction === r ? '#7c5cff33' : 'transparent',
                  }}
                  onClick={() =>
                    update(m.id, { reaction: m.reaction === r ? '' : r })
                  }
                >
                  {r}
                </button>
              ))}
              <input
                className="field !w-14 !py-0.5 text-center"
                placeholder="🤖"
                value={
                  m.reaction && !QUICK_REACTIONS.includes(m.reaction)
                    ? m.reaction
                    : ''
                }
                onChange={(e) => update(m.id, { reaction: e.target.value })}
              />
            </div>
          )}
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
        <img
          src={m.image}
          alt=""
          className="h-10 w-10 rounded-md object-cover"
        />
      ) : (
        <span className="text-[12px] text-slate-500">Aucune image</span>
      )}
      <button className="btn !py-1 !text-[12px]" onClick={() => inputRef.current?.click()}>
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
    <div className="border-t border-[#232936] p-2.5">
      <div className="flex items-end gap-1.5">
        <button
          className="shrink-0 cursor-pointer rounded-lg px-2.5 py-2 text-[12px] font-bold transition-colors"
          style={{
            background: author === 'me' ? '#7c5cff2b' : '#2a3040',
            color: author === 'me' ? '#b39fff' : '#9aa4b6',
          }}
          title="Côté de l'expéditeur (Alt+Entrée pour envoyer de l'autre côté)"
          onClick={() => setAuthor(author === 'me' ? 'them' : 'me')}
        >
          {author === 'me' ? 'Moi' : 'Eux'}
        </button>
        <textarea
          className="field !min-h-0 flex-1 resize-none"
          rows={Math.min(4, Math.max(1, text.split('\n').length))}
          placeholder="Écrire un message… (Entrée pour ajouter)"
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
        <button className="btn btn-accent !p-2" title="Ajouter" onClick={() => send()}>
          <IcPlus size={16} />
        </button>
      </div>
      <div className="mt-1.5 text-[11px] text-slate-600">
        Entrée : ajouter · Maj+Entrée : retour ligne · Alt+Entrée : envoyer de
        l'autre côté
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] rounded-2xl border border-[#232936] bg-[#12151c] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#232936] p-3">
          <div className="text-sm font-semibold">Mode script — coller un dialogue</div>
          <button className="btn !px-2 !py-1" onClick={onClose}>
            <IcClose size={14} />
          </button>
        </div>
        <div className="p-3">
          <textarea
            autoFocus
            className="field h-48 resize-none font-mono !text-[12.5px]"
            placeholder={SCRIPT_HELP}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="mt-2 text-[11.5px] leading-relaxed text-slate-500">
            <b>&gt;</b> moi · <b>&lt;</b> l'autre · <b>Nom:</b> attribution par
            nom · <b>---</b> séparateur de date · <b>//</b> message système ·
            ligne nue : alternance automatique
          </div>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-[12.5px] text-slate-400">
            <input
              type="checkbox"
              checked={replace}
              onChange={(e) => setReplace(e.target.checked)}
            />
            Remplacer la conversation actuelle
          </label>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#232936] p-3">
          <button className="btn" onClick={onClose}>
            Annuler
          </button>
          <button
            className="btn btn-accent"
            onClick={() => {
              const parsed = parseScript(text, chat)
              if (!parsed.length) return
              setMessages(replace ? parsed : [...messages, ...parsed])
              onClose()
            }}
          >
            Générer {text.trim() ? `(${parseScript(text, chat).length})` : ''}
          </button>
        </div>
      </div>
    </div>
  )
}
