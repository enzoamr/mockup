import React from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Message, ProjectState } from '../core/types'
import { useUi } from '../core/store'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// Boîte à outils commune à tous les skins : regroupement de bulles, avatar,
// sélection dans l'aperçu, points "en train d'écrire", vocal, etc.
// ---------------------------------------------------------------------------

/** Position d'un message dans une suite de bulles du même auteur. */
export interface GroupPos {
  first: boolean
  last: boolean
}

/**
 * Calcule si le message i ouvre/ferme un groupe de bulles consécutives du
 * même auteur (les dividers/system coupent les groupes). Sert aux skins pour
 * les coins serrés, les queues de bulle et l'affichage unique de l'avatar.
 */
export function groupPos(messages: Message[], i: number): GroupPos {
  const cur = messages[i]
  const isBubble = (m?: Message) =>
    !!m && m.kind !== 'divider' && m.kind !== 'system'
  const prev = messages[i - 1]
  const next = messages[i + 1]
  return {
    first: !isBubble(prev) || prev!.author !== cur.author,
    last: !isBubble(next) || next!.author !== cur.author,
  }
}

/** Les bulles à afficher (tout sauf rien) — petite garde de commodité. */
export function visibleMessages(p: ProjectState): Message[] {
  return p.messages
}

const AVATAR_COLORS = [
  '#f97316', '#ef4444', '#ec4899', '#a855f7', '#6366f1',
  '#0ea5e9', '#14b8a6', '#22c55e', '#eab308', '#78716c',
]

export function nameColor(name: string): string {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length]
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
}

/** Avatar rond : photo si fournie, sinon initiales sur fond coloré. */
export function Avatar({
  src,
  name,
  size,
  style,
}: {
  src: string | null
  name: string
  size: number
  style?: CSSProperties
}) {
  const base: CSSProperties = {
    width: size,
    height: size,
    borderRadius: '50%',
    flexShrink: 0,
    ...style,
  }
  if (src)
    return <img src={src} alt="" style={{ ...base, objectFit: 'cover' }} />
  return (
    <div
      style={{
        ...base,
        background: `linear-gradient(180deg, ${nameColor(name)}cc, ${nameColor(name)})`,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.4,
        fontWeight: 600,
        userSelect: 'none',
      }}
    >
      {initials(name)}
    </div>
  )
}

/**
 * Enveloppe cliquable d'une bulle : synchronise l'aperçu avec l'éditeur.
 * Tous les skins doivent envelopper chaque message avec <Hit m={m}>.
 */
export function Hit({
  m,
  children,
  style,
}: {
  m: Message
  children: ReactNode
  style?: CSSProperties
}) {
  const selectedId = useUi((s) => s.selectedId)
  const select = useUi((s) => s.select)
  const setTab = useUi((s) => s.setTab)
  return (
    <div
      className="msg-hit"
      data-selected={selectedId === m.id}
      style={style}
      onClick={(e) => {
        e.stopPropagation()
        select(m.id)
        setTab('messages')
      }}
    >
      {children}
    </div>
  )
}

/** Trois points animés "en train d'écrire". */
export function TypingDots({
  color,
  size = 7,
}: {
  color: string
  size?: number
}) {
  return (
    <span style={{ display: 'inline-flex', gap: size * 0.55, alignItems: 'center' }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="typing-dot"
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: color,
            display: 'inline-block',
          }}
        />
      ))}
    </span>
  )
}

export function fmtDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Forme d'onde déterministe pour les messages vocaux. */
export function Waveform({
  color,
  bars = 28,
  height = 18,
  seed = 7,
}: {
  color: string
  bars?: number
  height?: number
  seed?: number
}) {
  const h = (i: number) => {
    const v = Math.abs(Math.sin(i * 12.9898 + seed) * 43758.5453) % 1
    return 0.25 + v * 0.75
  }
  return (
    <svg
      width={bars * 3.5}
      height={height}
      viewBox={`0 0 ${bars * 3.5} ${height}`}
      style={{ display: 'block' }}
    >
      {Array.from({ length: bars }, (_, i) => {
        const bh = h(i) * height
        return (
          <rect
            key={i}
            x={i * 3.5}
            y={(height - bh) / 2}
            width={2.2}
            height={bh}
            rx={1.1}
            fill={color}
          />
        )
      })}
    </svg>
  )
}

/** Triangle "lecture" pour les vocaux / vidéos. */
export function PlayIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>
      <path d="M8 5.5v13l11-6.5z" fill={color} />
    </svg>
  )
}

/** Réaction emoji flottante sur le coin d'une bulle. */
export function ReactionBadge({
  emoji,
  mine,
  bg,
  border,
}: {
  emoji: string
  mine: boolean
  bg: string
  border?: string
}) {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: -12,
        [mine ? 'left' : 'right']: -6,
        background: bg,
        border: border ? `1px solid ${border}` : undefined,
        borderRadius: 999,
        padding: '2px 6px',
        fontSize: 12,
        lineHeight: '14px',
        boxShadow: '0 1px 2px rgba(0,0,0,.18)',
        zIndex: 2,
        whiteSpace: 'nowrap',
      }}
    >
      {emoji}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Skin générique — sert de "Custom chat" et de secours pour tout skin
// pas encore implémenté. Volontairement neutre mais soigné.
// ---------------------------------------------------------------------------

export interface GenericSkinOpts {
  id: string
  name: string
  category?: 'chat' | 'ai'
  brandColor: string
  /** Couleur des bulles "moi" (par défaut : brandColor). */
  bubbleMe?: string
  icon?: ReactNode
}

export function makeGenericSkin(opts: GenericSkinOpts): SkinDefinition {
  const accent = opts.bubbleMe ?? opts.brandColor

  function View({ p }: SkinProps) {
    const dark = p.chat.darkMode
    const c = {
      bg: dark ? '#0f1014' : '#ffffff',
      header: dark ? '#16171d' : '#f8f8fa',
      text: dark ? '#f2f3f7' : '#111318',
      sub: dark ? '#9aa0ae' : '#8a8f9c',
      themBubble: dark ? '#26282f' : '#e9eaee',
      themText: dark ? '#f2f3f7' : '#111318',
      line: dark ? '#26282f' : '#e5e6ea',
      input: dark ? '#1b1d24' : '#f1f2f5',
    }
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: c.bg,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          style={{
            paddingTop: 'var(--safe-top)',
            background: c.header,
            borderBottom: `1px solid ${c.line}`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 14px 10px',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M15 5l-7 7 7 7"
                stroke={accent}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={36} />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  color: c.text,
                  fontSize: 16,
                  fontWeight: 600,
                  lineHeight: '20px',
                  whiteSpace: 'nowrap',
                }}
              >
                {p.chat.contactName}
              </div>
              {p.chat.contactSubtitle && (
                <div style={{ color: c.sub, fontSize: 12 }}>
                  {p.chat.contactSubtitle}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: '12px 12px 8px',
            gap: 2,
          }}
        >
          {p.messages.map((m, i) => {
            const g = groupPos(p.messages, i)
            if (m.kind === 'divider' || m.kind === 'system')
              return (
                <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '8px 0' }}>
                  <div style={{ color: c.sub, fontSize: 11.5, textAlign: 'center' }}>
                    {m.text}
                  </div>
                </Hit>
              )
            const mine = m.author === 'me'
            return (
              <Hit
                key={m.id}
                m={m}
                style={{
                  alignSelf: mine ? 'flex-end' : 'flex-start',
                  maxWidth: '76%',
                  marginTop: g.first ? 8 : 0,
                  marginBottom: m.reaction ? 12 : 0,
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    background: mine ? accent : c.themBubble,
                    color: mine ? '#fff' : c.themText,
                    padding:
                      m.kind === 'image' ? 3 : '7px 12px',
                    borderRadius: 18,
                    [mine ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']:
                      g.last ? 6 : 18,
                    [mine ? 'borderTopRightRadius' : 'borderTopLeftRadius']:
                      g.first ? 18 : 6,
                    fontSize: 15.5,
                    lineHeight: '20px',
                    wordBreak: 'break-word',
                  }}
                >
                  {m.kind === 'image' && m.image ? (
                    <img
                      src={m.image}
                      alt=""
                      style={{ display: 'block', maxWidth: 220, borderRadius: 15 }}
                    />
                  ) : m.kind === 'audio' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '2px 0' }}>
                      <PlayIcon color={mine ? '#fff' : c.themText} />
                      <Waveform color={mine ? '#ffffffcc' : c.sub} />
                      <span style={{ fontSize: 12, opacity: 0.8 }}>
                        {fmtDuration(m.audioSeconds ?? 12)}
                      </span>
                    </div>
                  ) : (
                    m.text
                  )}
                  {m.reaction && (
                    <ReactionBadge
                      emoji={m.reaction}
                      mine={mine}
                      bg={dark ? '#33363f' : '#fff'}
                      border={dark ? '#41454f' : '#e3e4e8'}
                    />
                  )}
                </div>
              </Hit>
            )
          })}
          {p.chat.showTyping && (
            <div
              style={{
                alignSelf: 'flex-start',
                background: c.themBubble,
                borderRadius: 18,
                padding: '10px 14px',
                marginTop: 8,
              }}
            >
              <TypingDots color={c.sub} />
            </div>
          )}
        </div>

        {/* Barre de saisie */}
        <div style={{ padding: '6px 12px', paddingBottom: 'calc(var(--safe-bottom) + 6px)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: c.input,
              borderRadius: 22,
              padding: '9px 14px',
            }}
          >
            <span style={{ color: c.sub, fontSize: 15, flex: 1 }}>Message…</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 12l16-7-4.5 14L11 14l-7-2z"
                stroke={accent}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    )
  }

  return {
    id: opts.id,
    name: opts.name,
    category: opts.category ?? 'chat',
    brandColor: opts.brandColor,
    icon: opts.icon,
    View,
    chrome: (p) => {
      const dark = p.chat.darkMode
      return {
        statusBarBg: dark ? '#16171d' : '#f8f8fa',
        statusBarTheme: dark ? 'light' : 'dark',
        bottomBg: dark ? '#0f1014' : '#ffffff',
      }
    },
  }
}
