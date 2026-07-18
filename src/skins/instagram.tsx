import React from 'react'
import type { Message } from '../core/types'
import {
  Avatar,
  Hit,
  TypingDots,
  Waveform,
  fmtDuration,
  groupPos,
} from './shared'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// Instagram DM — fond blanc/noir pur, bulles "moi" en dégradé violet→rose,
// bulles "eux" grises avec avatar 24 sur la dernière du groupe, "Vu" sous le
// dernier message envoyé, heure uniquement en séparateur centré.
// ---------------------------------------------------------------------------

const GRADIENT = 'linear-gradient(135deg,#7A2BF5 0%,#BF32B8 55%,#E93B76 100%)'
const CAM_GRADIENT = 'linear-gradient(135deg,#4E60D3 0%,#913BAF 55%,#D52D88 100%)'
const IG_BLUE = '#0095F6'

function palette(dark: boolean) {
  return {
    bg: dark ? '#000000' : '#ffffff',
    text: dark ? '#F5F5F5' : '#000000',
    sub: dark ? '#A8A8A8' : '#737373',
    icon: dark ? '#F5F5F5' : '#000000',
    them: dark ? '#262626' : '#EFEFEF',
    themText: dark ? '#F5F5F5' : '#000000',
    line: dark ? '#262626' : '#DBDBDB',
    inputBorder: dark ? '#363636' : '#DBDBDB',
    reactBg: dark ? '#262626' : '#FFFFFF',
    reactBorder: dark ? '#000000' : '#FFFFFF',
  }
}

type Pal = ReturnType<typeof palette>

/** Coins : 22 par défaut, 4 côté groupe (côté droit pour moi, gauche pour eux). */
function corners(mine: boolean, g: { first: boolean; last: boolean }) {
  const r = 22
  const t = 4
  return {
    borderTopLeftRadius: mine ? r : g.first ? r : t,
    borderBottomLeftRadius: mine ? r : g.last ? r : t,
    borderTopRightRadius: mine ? (g.first ? r : t) : r,
    borderBottomRightRadius: mine ? (g.last ? r : t) : r,
  }
}

function Bubble({
  m,
  g,
  c,
  dark,
}: {
  m: Message
  g: { first: boolean; last: boolean }
  c: Pal
  dark: boolean
}) {
  const mine = m.author === 'me'
  const style: React.CSSProperties = {
    position: 'relative',
    background: mine ? GRADIENT : c.them,
    color: mine ? '#fff' : c.themText,
    padding: m.kind === 'image' ? 0 : m.kind === 'audio' ? '9px 12px' : '10px 14px',
    fontSize: 15,
    lineHeight: '19px',
    wordBreak: 'break-word',
    overflow: m.kind === 'image' ? 'hidden' : undefined,
    ...corners(mine, g),
  }
  return (
    <div style={{ position: 'relative' }}>
      <div style={style}>
        {m.kind === 'image' && m.image ? (
          <img src={m.image} alt="" style={{ display: 'block', maxWidth: 210 }} />
        ) : m.kind === 'audio' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" style={{ display: 'block' }}>
              <circle
                cx="12"
                cy="12"
                r="11"
                fill={mine ? 'rgba(255,255,255,.25)' : dark ? '#3a3a3a' : '#dcdcdc'}
              />
              <path d="M9.6 7.5v9l7-4.5z" fill={mine ? '#fff' : c.themText} />
            </svg>
            <Waveform
              color={mine ? 'rgba(255,255,255,.92)' : c.sub}
              bars={26}
              height={17}
              seed={4}
            />
            <span
              style={{
                fontSize: 12,
                color: mine ? 'rgba(255,255,255,.85)' : c.sub,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {fmtDuration(m.audioSeconds ?? 12)}
            </span>
          </div>
        ) : m.deleted ? (
          <span style={{ fontStyle: 'italic', opacity: 0.75 }}>Message supprimé</span>
        ) : (
          m.text
        )}
      </div>
      {m.reaction && (
        <div
          style={{
            position: 'absolute',
            bottom: -14,
            left: 6,
            background: c.reactBg,
            border: `1.5px solid ${c.reactBorder}`,
            borderRadius: 999,
            padding: '2px 7px',
            fontSize: 12.5,
            lineHeight: '15px',
            boxShadow: dark ? '0 0 0 1px #363636 inset' : '0 1px 4px rgba(0,0,0,.18)',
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

  // Dernier message "moi" → étiquette "Vu" si lu.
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
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 16px 10px 10px',
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 4.5 7.5 12l7.5 7.5"
              stroke={c.icon}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={32} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                color: c.text,
                fontSize: 15,
                fontWeight: 600,
                lineHeight: '19px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {p.chat.contactName}
              </span>
              {p.chat.verified && (
                <svg width="13" height="13" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                  <path
                    d="M12 1.8 14.7 4l3.4-.5 1.1 3.3 3 1.7-1.2 3.2 1.2 3.2-3 1.7-1.1 3.3-3.4-.5L12 22l-2.7-2.2-3.4.5-1.1-3.3-3-1.7L3 12 1.8 8.8l3-1.7 1.1-3.3 3.4.5z"
                    fill={IG_BLUE}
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
            </div>
            {p.chat.contactSubtitle && (
              <div
                style={{
                  color: c.sub,
                  fontSize: 12,
                  lineHeight: '15px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {p.chat.contactSubtitle}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexShrink: 0 }}>
            {/* Téléphone */}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M6.4 3.7 8.6 6c.5.5.5 1.3.1 1.9L7.5 9.4a14.6 14.6 0 0 0 7.1 7.1l1.5-1.2c.6-.4 1.4-.4 1.9.1l2.3 2.2c.6.6.6 1.5.1 2.1l-1.2 1.2c-.8.8-2 1.2-3.1.8C9.9 19.6 4.4 14.1 2.3 7.9c-.4-1.1 0-2.3.8-3.1l1.2-1.2c.6-.5 1.5-.5 2.1.1z"
                stroke={c.icon}
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
            {/* Caméra vidéo */}
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <rect x="2.5" y="6" width="13.5" height="12" rx="3" stroke={c.icon} strokeWidth="1.7" />
              <path
                d="m16 10.5 4.4-2.9c.5-.3 1.1 0 1.1.6v7.6c0 .6-.6.9-1.1.6L16 13.5"
                stroke={c.icon}
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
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
          padding: '8px 14px 8px',
        }}
      >
        {msgs.map((m, i) => {
          const g = groupPos(msgs, i)
          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '16px 0 10px' }}>
                <div
                  style={{
                    color: c.sub,
                    fontSize: 11,
                    fontWeight: 500,
                    textAlign: 'center',
                  }}
                >
                  {m.text}
                  {m.time ? ` ${m.time}` : ''}
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '10px 0', maxWidth: '82%' }}>
                <div
                  style={{
                    color: c.sub,
                    fontSize: 11.5,
                    lineHeight: '15px',
                    textAlign: 'center',
                  }}
                >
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
                    marginBottom: m.reaction ? 16 : 0,
                  }}
                >
                  <Bubble m={m} g={g} c={c} dark={dark} />
                </Hit>
                {m.id === lastMineId && m.status === 'read' && (
                  <div
                    style={{
                      alignSelf: 'flex-end',
                      color: c.sub,
                      fontSize: 11,
                      marginTop: 4,
                      marginRight: 6,
                    }}
                  >
                    Vu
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
                marginBottom: m.reaction ? 16 : 0,
                display: 'flex',
                alignItems: 'flex-end',
                gap: 6,
              }}
            >
              {g.last ? (
                <Avatar
                  src={p.chat.contactAvatar}
                  name={p.chat.contactName}
                  size={24}
                  style={{ marginBottom: 1 }}
                />
              ) : (
                <div style={{ width: 24, flexShrink: 0 }} />
              )}
              <Bubble m={m} g={g} c={c} dark={dark} />
            </Hit>
          )
        })}
        {p.chat.showTyping && (
          <div
            style={{
              alignSelf: 'flex-start',
              display: 'flex',
              alignItems: 'flex-end',
              gap: 6,
              marginTop: 8,
            }}
          >
            <Avatar
              src={p.chat.contactAvatar}
              name={p.chat.contactName}
              size={24}
              style={{ marginBottom: 1 }}
            />
            <div
              style={{
                background: c.them,
                borderRadius: 22,
                padding: '13px 15px',
              }}
            >
              <TypingDots color={c.sub} size={6} />
            </div>
          </div>
        )}
      </div>

      {/* Saisie */}
      <div style={{ padding: '6px 12px', paddingBottom: 'calc(var(--safe-bottom) + 4px)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: `1px solid ${c.inputBorder}`,
            borderRadius: 22,
            padding: '5px 12px 5px 5px',
            background: c.bg,
          }}
        >
          {/* Caméra dégradée */}
          <div
            style={{
              width: 33,
              height: 33,
              borderRadius: '50%',
              background: CAM_GRADIENT,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 7.8A2.8 2.8 0 0 1 6.8 5h1l1-1.5c.3-.4.7-.6 1.2-.6h4c.5 0 .9.2 1.2.6l1 1.5h1A2.8 2.8 0 0 1 20 7.8v8.4a2.8 2.8 0 0 1-2.8 2.8H6.8A2.8 2.8 0 0 1 4 16.2z"
                fill="#fff"
              />
              <circle cx="12" cy="11.8" r="3.1" fill="none" stroke="#a83bb0" strokeWidth="1.6" />
            </svg>
          </div>
          <span style={{ flex: 1, color: c.sub, fontSize: 15 }}>Message…</span>
          {/* Micro */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <rect x="9" y="2.5" width="6" height="12" rx="3" stroke={c.icon} strokeWidth="1.6" />
            <path
              d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"
              stroke={c.icon}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          {/* Image */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="4.5" stroke={c.icon} strokeWidth="1.6" />
            <circle cx="9" cy="9" r="1.7" fill={c.icon} />
            <path
              d="m4.5 17.5 4.5-4.5c.8-.8 2-.8 2.8 0l7.2 7"
              stroke={c.icon}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          {/* Sticker */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M21 12a9 9 0 1 1-9-9c1 0 1.5.1 2.3.3A7 7 0 0 0 20.7 9.7c.2.8.3 1.3.3 2.3z"
              stroke={c.icon}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="8.6" cy="10.5" r="1.2" fill={c.icon} />
            <circle cx="14.5" cy="12.8" r="1.2" fill={c.icon} />
            <path d="M8.2 15.4a5 5 0 0 0 7 1.2" stroke={c.icon} strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          {/* Plus */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke={c.icon} strokeWidth="1.6" />
            <path d="M12 8.2v7.6M8.2 12h7.6" stroke={c.icon} strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  )
}

const instagram: SkinDefinition = {
  id: 'instagram',
  name: 'Instagram',
  category: 'chat',
  brandColor: '#E1306C',
  icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="#fff" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.4" stroke="#fff" strokeWidth="2" />
      <circle cx="17.4" cy="6.6" r="1.5" fill="#fff" />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#000000' : '#ffffff',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#000000' : '#ffffff',
  }),
}

export default instagram
