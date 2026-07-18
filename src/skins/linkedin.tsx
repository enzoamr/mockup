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
// LinkedIn Messaging — style "lignes" : chaque groupe ouvre avec avatar 36 +
// nom en gras + heure, les messages suivants du groupe s'alignent dessous
// sans avatar. Pas d'accusés de lecture. Bouton pill « Envoyer » bleu.
// ---------------------------------------------------------------------------

const BLUE = '#0A66C2'

function palette(dark: boolean) {
  return {
    bg: dark ? '#1B1F23' : '#FFFFFF',
    text: dark ? '#E9E9EA' : '#191919',
    sub: dark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)',
    faint: dark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)',
    line: dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.1)',
    icon: dark ? '#AFB6BC' : '#666666',
    field: dark ? '#293138' : '#F3F2EF',
    accent: dark ? '#71B7FB' : BLUE,
    online: dark ? '#6DC392' : '#057642',
    sendBg: dark ? '#71B7FB' : BLUE,
    sendText: dark ? '#1B1F23' : '#FFFFFF',
    pillBg: dark ? '#252B30' : '#FFFFFF',
  }
}

type Pal = ReturnType<typeof palette>

/** Petit badge de vérification LinkedIn (écusson + coche). */
function VerifiedBadge({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path
        d="M12 2c2.4 1.8 5 2.6 7.5 2.8v7c0 4.6-3 8.1-7.5 10.2-4.5-2.1-7.5-5.6-7.5-10.2v-7C7 4.6 9.6 3.8 12 2z"
        fill={color}
      />
      <path
        d="m8.2 12.2 2.6 2.6 5-5.4"
        stroke="#fff"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Contenu d'un message (texte / image / vocal), sans le bloc nom+avatar. */
function Body({ m, c }: { m: Message; c: Pal }) {
  if (m.kind === 'image' && m.image)
    return (
      <img
        src={m.image}
        alt=""
        style={{
          display: 'block',
          maxWidth: 218,
          maxHeight: 260,
          borderRadius: 8,
          border: `1px solid ${c.line}`,
        }}
      />
    )
  if (m.kind === 'audio')
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          background: c.field,
          borderRadius: 999,
          padding: '8px 14px 8px 8px',
          marginTop: 1,
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: c.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24">
            <path d="M8 5.2v13.6l11-6.8z" fill={c.sendText} />
          </svg>
        </div>
        <Waveform color={c.accent} bars={26} height={16} seed={4} />
        <span style={{ fontSize: 12, color: c.sub, fontVariantNumeric: 'tabular-nums' }}>
          {fmtDuration(m.audioSeconds ?? 12)}
        </span>
      </div>
    )
  if (m.deleted)
    return (
      <span style={{ fontSize: 14, lineHeight: '19px', color: c.sub, fontStyle: 'italic' }}>
        Ce message a été supprimé.
      </span>
    )
  return (
    <span style={{ fontSize: 14, lineHeight: '19px', color: c.text, wordBreak: 'break-word' }}>
      {m.text}
      {m.edited && (
        <span style={{ fontSize: 12, color: c.faint }}> (modifié)</span>
      )}
    </span>
  )
}

function View({ p, os }: SkinProps) {
  const dark = p.chat.darkMode
  const c = palette(dark)
  const msgs = p.messages
  const authorName = (m: Message) =>
    m.author === 'me' ? p.chat.myName || 'Vous' : p.chat.contactName
  const authorAvatar = (m: Message) =>
    m.author === 'me' ? p.chat.myAvatar : p.chat.contactAvatar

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
      {/* ---------------------------------------------------------- Header */}
      <div
        style={{
          paddingTop: 'var(--safe-top)',
          background: c.bg,
          borderBottom: `1px solid ${c.line}`,
          zIndex: 5,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px 10px 8px',
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path
              d={os === 'ios' ? 'M15 5l-7 7 7 7' : 'M19 12H6m6-6-6 6 6 6'}
              stroke={c.icon}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div style={{ flex: 1, minWidth: 0, paddingLeft: 2 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                color: c.text,
                fontSize: 16,
                fontWeight: 700,
                lineHeight: '20px',
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {p.chat.contactName}
              </span>
              {p.chat.verified && <VerifiedBadge color={c.icon} />}
            </div>
            {p.chat.contactSubtitle && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  color: c.sub,
                  fontSize: 12,
                  lineHeight: '15px',
                  marginTop: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: c.online,
                    flexShrink: 0,
                  }}
                />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.chat.contactSubtitle}
                </span>
              </div>
            )}
          </div>
          {/* Vidéo */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ marginRight: 14 }}>
            <rect x="2.5" y="6" width="13" height="12" rx="2.5" stroke={c.icon} strokeWidth="1.7" />
            <path d="m15.5 10.2 5.5-3.2v10l-5.5-3.2" stroke={c.icon} strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
          {/* Étoile */}
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" style={{ marginRight: 14 }}>
            <path
              d="m12 3.4 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.6l5.9-.8z"
              stroke={c.icon}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </svg>
          {/* Menu ⋮ */}
          <svg width="19" height="19" viewBox="0 0 24 24" style={{ marginRight: 2 }}>
            <circle cx="12" cy="5" r="1.9" fill={c.icon} />
            <circle cx="12" cy="12" r="1.9" fill={c.icon} />
            <circle cx="12" cy="19" r="1.9" fill={c.icon} />
          </svg>
        </div>
      </div>

      {/* ------------------------------------------------------------- Fil */}
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '4px 16px 10px',
        }}
      >
        {msgs.map((m, i) => {
          const g = groupPos(msgs, i)
          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'stretch', margin: '14px 0 6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ flex: 1, height: 1, background: c.line }} />
                  <span
                    style={{
                      color: c.sub,
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: 0.3,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {m.text}
                  </span>
                  <div style={{ flex: 1, height: 1, background: c.line }} />
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '10px 0 4px', maxWidth: '88%' }}>
                <div
                  style={{
                    color: c.sub,
                    fontSize: 12,
                    lineHeight: '16px',
                    textAlign: 'center',
                  }}
                >
                  {m.text}
                </div>
              </Hit>
            )
          return (
            <Hit
              key={m.id}
              m={m}
              style={{
                alignSelf: 'stretch',
                marginTop: g.first ? 14 : 5,
              }}
            >
              <div style={{ display: 'flex', gap: 10 }}>
                {g.first ? (
                  <Avatar
                    src={authorAvatar(m)}
                    name={authorName(m)}
                    size={36}
                    style={{ marginTop: 1 }}
                  />
                ) : (
                  <div style={{ width: 36, flexShrink: 0 }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {g.first && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: 5,
                        marginBottom: 2,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span
                        style={{
                          color: c.text,
                          fontSize: 14,
                          fontWeight: 700,
                          lineHeight: '18px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {authorName(m)}
                      </span>
                      {m.time && (
                        <span style={{ color: c.faint, fontSize: 12, lineHeight: '16px' }}>
                          · {m.time}
                        </span>
                      )}
                    </div>
                  )}
                  <Body m={m} c={c} />
                  {m.reaction && (
                    <div
                      style={{
                        display: 'flex',
                        marginTop: 5,
                      }}
                    >
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          background: c.pillBg,
                          border: `1px solid ${c.line}`,
                          borderRadius: 999,
                          padding: '2px 8px',
                        }}
                      >
                        <span style={{ fontSize: 13, lineHeight: '17px' }}>{m.reaction}</span>
                        <span style={{ fontSize: 12, color: c.sub }}>1</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Hit>
          )
        })}
        {p.chat.showTyping && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
            <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={36} />
            <div
              style={{
                background: c.field,
                borderRadius: 16,
                padding: '11px 13px',
              }}
            >
              <TypingDots color={c.sub} size={6} />
            </div>
          </div>
        )}
      </div>

      {/* ---------------------------------------------------------- Saisie */}
      <div
        style={{
          background: c.bg,
          borderTop: `1px solid ${c.line}`,
          padding: '10px 12px 0',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
        }}
      >
        <div
          style={{
            background: c.field,
            borderRadius: 16,
            padding: '10px 14px 22px',
            color: c.sub,
            fontSize: 14,
            lineHeight: '18px',
          }}
        >
          Rédigez un message…
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            padding: '10px 4px 2px 6px',
          }}
        >
          {/* Image */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="4" width="18" height="16" rx="2.5" stroke={c.icon} strokeWidth="1.7" />
            <circle cx="8.6" cy="9.4" r="1.8" fill={c.icon} />
            <path d="m5.5 19 5.2-5.6c.6-.6 1.5-.6 2.1 0L20 20" stroke={c.icon} strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
          {/* Trombone */}
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
            <path
              d="M20 11.2 12.7 18.5a5 5 0 0 1-7.1-7.1L13 4a3.4 3.4 0 0 1 4.8 4.8l-7.4 7.4a1.8 1.8 0 0 1-2.6-2.6l6.9-6.8"
              stroke={c.icon}
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {/* Emoji */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="8.6" stroke={c.icon} strokeWidth="1.7" />
            <circle cx="9" cy="10" r="1.2" fill={c.icon} />
            <circle cx="15" cy="10" r="1.2" fill={c.icon} />
            <path d="M8.2 14a4.6 4.6 0 0 0 7.6 0" stroke={c.icon} strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <div style={{ flex: 1 }} />
          <div
            style={{
              background: c.sendBg,
              color: c.sendText,
              fontSize: 14,
              fontWeight: 600,
              lineHeight: '18px',
              borderRadius: 999,
              padding: '6px 16px',
            }}
          >
            Envoyer
          </div>
        </div>
      </div>
    </div>
  )
}

const linkedin: SkinDefinition = {
  id: 'linkedin',
  name: 'LinkedIn',
  category: 'chat',
  brandColor: BLUE,
  icon: (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        d="M6.94 8.6v11.9H3.24V8.6h3.7zM7.18 5a2.13 2.13 0 1 1-2.12-2.1A2.11 2.11 0 0 1 7.18 5zm13.6 8.7v6.8h-3.7v-6.4c0-1.6-.57-2.7-2-2.7a2.17 2.17 0 0 0-2.04 1.45 2.72 2.72 0 0 0-.13.97v6.68H9.2s.05-10.85 0-11.9h3.7v1.68a3.67 3.67 0 0 1 3.33-1.84c2.44 0 4.55 1.6 4.55 5.26z"
        fill="#fff"
      />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#1B1F23' : '#FFFFFF',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#1B1F23' : '#FFFFFF',
  }),
}

export default linkedin
