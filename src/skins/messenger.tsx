import React from 'react'
import type { Message, MsgStatus } from '../core/types'
import {
  Avatar,
  Hit,
  PlayIcon,
  TypingDots,
  Waveform,
  fmtDuration,
  groupPos,
} from './shared'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// Messenger — bulles "moi" en dégradé bleu→violet Meta (le dégradé progresse
// le long du fil comme dans l'app), bulles grises avec avatar 28, statut
// "vu" en mini-avatar, réactions en pilule ombrée, saisie Aa + pouce bleu.
// ---------------------------------------------------------------------------

const BLUE = '#0084FF'
const ACTIVE_GREEN = '#31CC46'

// Dégradé Meta approx : #0695FF (haut d'écran) → #4C32C8 (bas d'écran).
const G_TOP = [0x06, 0x95, 0xff]
const G_BOT = [0x4c, 0x32, 0xc8]
const lerp = (t: number) => {
  const k = Math.min(1, Math.max(0, t))
  const c = G_TOP.map((a, i) => Math.round(a + (G_BOT[i] - a) * k))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}
/** Dégradé de la bulle i selon sa place dans le fil (illusion plein écran). */
const bubbleGrad = (i: number, n: number) =>
  `linear-gradient(180deg, ${lerp(i / Math.max(1, n))}, ${lerp((i + 1.6) / Math.max(1, n))})`

function palette(dark: boolean) {
  return {
    bg: dark ? '#000000' : '#ffffff',
    text: dark ? '#ffffff' : '#050505',
    sub: dark ? '#8A8D91' : '#65676B',
    them: dark ? '#303030' : '#F0F0F0',
    themText: dark ? '#E4E6EB' : '#050505',
    line: dark ? '#222325' : '#EBECEF',
    input: dark ? '#2C2D2F' : '#F0F0F0',
    reactBg: dark ? '#3A3B3C' : '#ffffff',
  }
}

/** Coche Messenger : cercle bleu (contour = envoyé, plein = distribué). */
function SentTick({ status }: { status: MsgStatus }) {
  const filled = status !== 'sent'
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" style={{ display: 'block' }}>
      <circle
        cx="7"
        cy="7"
        r={filled ? 7 : 6.2}
        fill={filled ? BLUE : 'none'}
        stroke={filled ? 'none' : BLUE}
        strokeWidth="1.6"
      />
      <path
        d="m4 7.2 2.1 2.1L10 5.2"
        stroke={filled ? '#fff' : BLUE}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Bubble({
  m,
  g,
  c,
  grad,
}: {
  m: Message
  g: { first: boolean; last: boolean }
  c: ReturnType<typeof palette>
  grad: string
}) {
  const mine = m.author === 'me'
  const r = 18
  const tight = 4
  const style: React.CSSProperties = {
    position: 'relative',
    background: m.deleted ? 'transparent' : mine ? grad : c.them,
    border: m.deleted ? `1px solid ${c.sub}` : undefined,
    color: m.deleted ? c.sub : mine ? '#fff' : c.themText,
    padding: m.kind === 'image' ? 0 : '7px 12px 8px',
    fontSize: 15,
    lineHeight: '19.5px',
    letterSpacing: -0.1,
    wordBreak: 'break-word',
    borderTopLeftRadius: mine ? r : g.first ? r : tight,
    borderBottomLeftRadius: mine ? r : g.last ? r : tight,
    borderTopRightRadius: mine ? (g.first ? r : tight) : r,
    borderBottomRightRadius: mine ? (g.last ? r : tight) : r,
    overflow: m.kind === 'image' ? 'hidden' : undefined,
  }
  return (
    <div style={{ position: 'relative' }}>
      <div style={style}>
        {m.kind === 'image' && m.image ? (
          <img src={m.image} alt="" style={{ display: 'block', maxWidth: 224 }} />
        ) : m.kind === 'audio' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '3px 0' }}>
            <PlayIcon color={mine ? '#fff' : BLUE} size={20} />
            <Waveform color={mine ? 'rgba(255,255,255,.9)' : BLUE} bars={26} height={17} />
            <span style={{ fontSize: 12, color: mine ? 'rgba(255,255,255,.85)' : c.sub }}>
              {fmtDuration(m.audioSeconds ?? 12)}
            </span>
          </div>
        ) : m.deleted ? (
          <span style={{ fontStyle: 'italic', fontSize: 14 }}>Message retiré</span>
        ) : (
          m.text
        )}
      </div>
      {m.reaction && (
        <div
          style={{
            position: 'absolute',
            bottom: -13,
            [mine ? 'right' : 'left']: 2,
            background: c.reactBg,
            borderRadius: 999,
            padding: '2.5px 6px',
            fontSize: 12.5,
            lineHeight: '14px',
            boxShadow: '0 1px 4px rgba(0,0,0,.22)',
            zIndex: 2,
            whiteSpace: 'nowrap',
          }}
        >
          {m.reaction}
        </div>
      )}
    </div>
  )
}

function View({ p }: SkinProps) {
  const dark = p.chat.darkMode
  const c = palette(dark)
  const msgs = p.messages
  const n = msgs.length

  // Dernière bulle "moi" → indicateur d'acheminement (coche / mini-avatar vu).
  let lastMineId: string | null = null
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i]
    if (m.author === 'me' && m.kind !== 'divider' && m.kind !== 'system') {
      lastMineId = m.id
      break
    }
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
          background: c.bg,
          borderBottom: `0.5px solid ${c.line}`,
          zIndex: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 14px 7px 4px' }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path
              d="M14.5 5 8 12l6.5 7"
              stroke={BLUE}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {/* Avatar + pastille active */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={36} />
            <span
              style={{
                position: 'absolute',
                right: -1,
                bottom: -1,
                width: 11,
                height: 11,
                borderRadius: '50%',
                background: ACTIVE_GREEN,
                border: `2px solid ${c.bg}`,
              }}
            />
          </div>
          <div style={{ flex: 1, minWidth: 0, marginLeft: 3 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                color: c.text,
                fontSize: 16,
                fontWeight: 700,
                lineHeight: '19px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {p.chat.contactName}
              </span>
              {p.chat.verified && (
                <svg width="14" height="14" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                  <path
                    d="M12 1.8 14.7 4l3.4-.5 1.1 3.3 3 1.7-1.2 3.2 1.2 3.2-3 1.7-1.1 3.3-3.4-.5L12 22l-2.7-2.2-3.4.5-1.1-3.3-3-1.7L3 12 1.8 8.8l3-1.7 1.1-3.3 3.4.5z"
                    fill={BLUE}
                  />
                  <path
                    d="m8 12 2.8 2.8L16.5 9"
                    stroke="#fff"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0 }}>
                <path d="m4 2.5 4 3.5-4 3.5" stroke={c.sub} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            {p.chat.contactSubtitle && (
              <div style={{ color: c.sub, fontSize: 12, lineHeight: '15px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {p.chat.contactSubtitle}
              </div>
            )}
          </div>
          {/* Téléphone + vidéo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, paddingLeft: 8 }}>
            <svg width="22" height="22" viewBox="0 0 24 24">
              <path
                d="M6.6 3.2 9 5.6c.5.5.5 1.3.1 1.9L7.8 9.2a14.5 14.5 0 0 0 7 7l1.7-1.3c.6-.4 1.4-.4 1.9.1l2.4 2.4c.6.6.6 1.5 0 2.1l-1.5 1.4c-.9.8-2.2 1.1-3.3.6C10 19 5 14 2.5 8c-.5-1.1-.2-2.4.6-3.3l1.4-1.5c.6-.6 1.5-.6 2.1 0z"
                fill={BLUE}
              />
            </svg>
            <svg width="24" height="24" viewBox="0 0 24 24">
              <rect x="2" y="5.5" width="14" height="13" rx="3.5" fill={BLUE} />
              <path d="m16.5 10 5.5-3.2v10.4L16.5 14v-4z" fill={BLUE} />
            </svg>
          </div>
        </div>
      </div>

      {/* Fil */}
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '8px 12px 6px',
        }}
      >
        {msgs.map((m, i) => {
          const g = groupPos(msgs, i)
          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '12px 0 8px' }}>
                <div
                  style={{
                    color: c.sub,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: 0.3,
                    textAlign: 'center',
                    textTransform: 'uppercase',
                  }}
                >
                  {m.text}
                  {m.time ? ` ${m.time}` : ''}
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '8px 0', maxWidth: '82%' }}>
                <div style={{ color: c.sub, fontSize: 11.5, lineHeight: '15px', textAlign: 'center' }}>
                  {m.text}
                </div>
              </Hit>
            )
          const mine = m.author === 'me'
          if (mine)
            return (
              <React.Fragment key={m.id}>
                <Hit
                  m={m}
                  style={{
                    alignSelf: 'flex-end',
                    maxWidth: '72%',
                    marginTop: g.first ? 8 : 2,
                    marginBottom: m.reaction ? 15 : 0,
                  }}
                >
                  <Bubble m={m} g={g} c={c} grad={bubbleGrad(i, n)} />
                </Hit>
                {m.id === lastMineId && m.status !== 'none' && (
                  <div style={{ alignSelf: 'flex-end', marginTop: 4, marginRight: 1 }}>
                    {m.status === 'read' ? (
                      <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={14} />
                    ) : (
                      <SentTick status={m.status} />
                    )}
                  </div>
                )}
              </React.Fragment>
            )
          return (
            <Hit
              key={m.id}
              m={m}
              style={{
                alignSelf: 'flex-start',
                maxWidth: '78%',
                marginTop: g.first ? 8 : 2,
                marginBottom: m.reaction ? 15 : 0,
                display: 'flex',
                alignItems: 'flex-end',
                gap: 6,
              }}
            >
              <div style={{ width: 28, flexShrink: 0 }}>
                {g.last && (
                  <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={28} />
                )}
              </div>
              <Bubble m={m} g={g} c={c} grad="" />
            </Hit>
          )
        })}
        {p.chat.showTyping && (
          <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'flex-end', gap: 6, marginTop: 8 }}>
            <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={28} />
            <div
              style={{
                background: c.them,
                borderRadius: 18,
                padding: '11px 14px',
              }}
            >
              <TypingDots color={c.sub} size={7} />
            </div>
          </div>
        )}
      </div>

      {/* Saisie */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 15,
          padding: '7px 12px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
          background: c.bg,
        }}
      >
        {/* + */}
        <svg width="24" height="24" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
          <circle cx="12" cy="12" r="11" fill={BLUE} />
          <path d="M12 7v10M7 12h10" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
        {/* Caméra */}
        <svg width="24" height="24" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
          <path
            d="M3 8.2A2.7 2.7 0 0 1 5.7 5.5H7l1-1.7c.3-.5.9-.8 1.5-.8h5c.6 0 1.2.3 1.5.8l1 1.7h1.3A2.7 2.7 0 0 1 21 8.2v8.6a2.7 2.7 0 0 1-2.7 2.7H5.7A2.7 2.7 0 0 1 3 16.8V8.2z"
            fill={BLUE}
          />
          <circle cx="12" cy="12.4" r="3.6" fill={c.bg} />
          <circle cx="12" cy="12.4" r="2.1" fill={BLUE} />
        </svg>
        {/* Photo */}
        <svg width="24" height="24" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
          <rect x="2.5" y="3.5" width="19" height="17" rx="4" fill={BLUE} />
          <circle cx="8.2" cy="9.1" r="2.1" fill={c.bg} />
          <path
            d="M4.2 20.5 9.6 13a1.3 1.3 0 0 1 2.1 0l3.1 4.3 1.5-2a1.3 1.3 0 0 1 2.1 0l3.9 5.2z"
            fill={c.bg}
          />
        </svg>
        {/* Micro */}
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
          <rect x="8.7" y="2.5" width="6.6" height="12.4" rx="3.3" fill={BLUE} />
          <path d="M5.2 11.6a6.8 6.8 0 0 0 13.6 0M12 18.6V22" stroke={BLUE} strokeWidth="2" strokeLinecap="round" />
        </svg>
        {/* Champ Aa */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            background: c.input,
            borderRadius: 20,
            padding: '7px 8px 7px 13px',
          }}
        >
          <span style={{ flex: 1, color: c.sub, fontSize: 15.5 }}>Aa</span>
          <svg width="21" height="21" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="10" fill={BLUE} />
            <circle cx="8.6" cy="10" r="1.4" fill={c.input} />
            <circle cx="15.4" cy="10" r="1.4" fill={c.input} />
            <path
              d="M7.5 13.6a4.8 4.8 0 0 0 9 0z"
              fill={c.input}
            />
          </svg>
        </div>
        {/* Pouce */}
        <svg width="24" height="24" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
          <path
            d="M7.2 10.6 11.4 3c1.2 0 2.1 1 2.1 2.1 0 .2 0 .5-.1.7L12.5 9h5.9c1.2 0 2.1.9 2.1 2.1 0 .3-.1.6-.2.9l-2.7 6.4c-.4 1-1.3 1.6-2.4 1.6H7.2V10.6z"
            fill={BLUE}
          />
          <rect x="2.4" y="10.4" width="3.2" height="9.6" rx="1.4" fill={BLUE} />
        </svg>
      </div>
    </div>
  )
}

const messenger: SkinDefinition = {
  id: 'messenger',
  name: 'Messenger',
  category: 'chat',
  brandColor: '#0084FF',
  icon: (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        fillRule="evenodd"
        d="M12 2C6.4 2 2 6.1 2 11.3c0 2.9 1.4 5.5 3.6 7.2l.1 2.9c0 .4.5.7.9.5l2.6-1.4c.9.3 1.8.4 2.8.4 5.6 0 10-4.1 10-9.3S17.6 2 12 2zM6.3 14.3l3.7-5.9c.2-.4.8-.5 1.1-.2l2.6 2.4 3.5-2.3c.5-.3 1 .3.7.7l-3.7 5.9c-.2.4-.8.5-1.1.2l-2.6-2.4-3.5 2.3c-.5.3-1-.3-.7-.7z"
        fill="#fff"
      />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#000000' : '#ffffff',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#000000' : '#ffffff',
  }),
}

export default messenger
