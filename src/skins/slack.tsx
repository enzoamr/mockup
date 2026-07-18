import React from 'react'
import type { Message } from '../core/types'
import { Avatar, Hit, fmtDuration, groupPos, Waveform } from './shared'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// Slack — DM mobile en style "lignes" : avatar carré arrondi + nom en gras +
// heure, messages suivants du groupe indentés sans avatar. Divider en pill
// bordée sur ligne fine, réactions en pill, composer bordé avec rangée de
// mise en forme et bouton d'envoi vert.
// ---------------------------------------------------------------------------

const GREEN = '#007A5A'
const PRESENCE = '#2BAC76'
const REACT_BLUE = '#1D9BD1'

function palette(dark: boolean) {
  return {
    bg: dark ? '#1A1D21' : '#FFFFFF',
    text: dark ? '#D1D2D3' : '#1D1C1D',
    sub: dark ? '#ABABAD' : '#616061',
    line: dark ? '#2E3238' : '#E2E2E2',
    icon: dark ? '#ABABAD' : '#616061',
    pillBg: dark ? '#222529' : '#EFF2F5',
    reactBg: dark ? 'rgba(29,155,209,0.18)' : '#E8F5FA',
    reactCount: dark ? '#4CB3E8' : '#1264A3',
    inputBorder: dark ? '#565759' : '#BBBABB',
    sysText: dark ? '#9A9A9B' : '#696969',
  }
}

type Pal = ReturnType<typeof palette>

/** Petite icône de mise en forme (B, I, S̶, lien) pour le composer. */
function FmtIcons({ c }: { c: Pal }) {
  const s: React.CSSProperties = {
    fontSize: 12,
    lineHeight: '14px',
    color: c.sub,
    fontWeight: 700,
    userSelect: 'none',
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '2px 4px 0' }}>
      <span style={s}>B</span>
      <span style={{ ...s, fontStyle: 'italic', fontWeight: 500, fontFamily: 'Georgia, serif' }}>I</span>
      <span style={{ ...s, fontWeight: 500, textDecoration: 'line-through' }}>S</span>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
        <path
          d="M10 14a4.5 4.5 0 0 0 6.4.4l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.7 1.7M14 10a4.5 4.5 0 0 0-6.4-.4l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.7-1.7"
          stroke={c.sub}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

/** Contenu d'un message selon son kind (texte, image, vocal…). */
function Body({ m, c }: { m: Message; c: Pal }) {
  if (m.kind === 'image' && m.image)
    return (
      <img
        src={m.image}
        alt=""
        style={{
          display: 'block',
          maxWidth: 240,
          maxHeight: 240,
          borderRadius: 8,
          border: `1px solid ${c.line}`,
          marginTop: 2,
        }}
      />
    )
  if (m.kind === 'audio')
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          background: c.pillBg,
          border: `1px solid ${c.line}`,
          borderRadius: 999,
          padding: '5px 12px 5px 6px',
          marginTop: 2,
        }}
      >
        <div
          style={{
            width: 26,
            height: 26,
            borderRadius: '50%',
            background: c.text,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24">
            <path d="M8 5.5v13l11-6.5z" fill={c.bg} />
          </svg>
        </div>
        <Waveform color={c.sub} bars={24} height={16} seed={5} />
        <span style={{ fontSize: 12, color: c.sub, fontVariantNumeric: 'tabular-nums' }}>
          {fmtDuration(m.audioSeconds ?? 12)}
        </span>
      </div>
    )
  if (m.deleted)
    return (
      <span style={{ fontStyle: 'italic', color: c.sub }}>Ce message a été supprimé.</span>
    )
  return (
    <>
      {m.text}
      {m.edited && (
        <span style={{ color: c.sub, fontSize: 12, marginLeft: 4 }}>(modifié)</span>
      )}
    </>
  )
}

/** Ligne de message Slack : avatar + nom sur la 1re du groupe, indentée sinon. */
function Row({
  m,
  g,
  c,
  p,
}: {
  m: Message
  g: { first: boolean; last: boolean }
  c: Pal
  p: SkinProps['p']
}) {
  const mine = m.author === 'me'
  const name = mine ? p.chat.myName || 'Moi' : p.chat.contactName
  const avatar = mine ? p.chat.myAvatar : p.chat.contactAvatar
  return (
    <div style={{ display: 'flex', gap: 10, padding: '0 14px' }}>
      {g.first ? (
        <Avatar src={avatar} name={name} size={36} style={{ borderRadius: 8, marginTop: 2 }} />
      ) : (
        <div style={{ width: 36, flexShrink: 0 }} />
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        {g.first && (
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
            <span
              style={{
                color: c.text,
                fontSize: 15,
                fontWeight: 800,
                lineHeight: '20px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {name}
            </span>
            {m.time && (
              <span style={{ color: c.sub, fontSize: 11, flexShrink: 0 }}>{m.time}</span>
            )}
          </div>
        )}
        <div style={{ color: c.text, fontSize: 15, lineHeight: '20px', wordBreak: 'break-word' }}>
          <Body m={m} c={c} />
        </div>
        {m.reaction && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              background: c.reactBg,
              border: `1px solid ${REACT_BLUE}`,
              borderRadius: 999,
              padding: '2px 8px',
              marginTop: 5,
              fontSize: 12,
              lineHeight: '15px',
            }}
          >
            <span>{m.reaction}</span>
            <span style={{ color: c.reactCount, fontWeight: 700, fontSize: 11.5 }}>1</span>
          </div>
        )}
      </div>
    </div>
  )
}

function View({ p }: SkinProps) {
  const c = palette(p.chat.darkMode)
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: c.bg,
        display: 'flex',
        flexDirection: 'column',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
      }}
    >
      {/* Header */}
      <div
        style={{
          paddingTop: 'var(--safe-top)',
          background: c.bg,
          borderBottom: `1px solid ${c.line}`,
          zIndex: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px 9px 8px' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 5l-7 7 7 7"
              stroke={c.icon}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div style={{ flex: 1, minWidth: 0, paddingLeft: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span
                style={{
                  color: c.text,
                  fontSize: 17,
                  fontWeight: 800,
                  lineHeight: '22px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {p.chat.contactName}
              </span>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: PRESENCE,
                  flexShrink: 0,
                }}
              />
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
          {/* Huddle (casque) */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path
              d="M4 14v-2a8 8 0 0 1 16 0v2"
              stroke={c.icon}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <rect x="2.5" y="13" width="4.5" height="7" rx="2" stroke={c.icon} strokeWidth="1.8" />
            <rect x="17" y="13" width="4.5" height="7" rx="2" stroke={c.icon} strokeWidth="1.8" />
          </svg>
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
          padding: '8px 0 10px',
        }}
      >
        {p.messages.map((m, i) => {
          const g = groupPos(p.messages, i)
          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'stretch', margin: '10px 0 8px' }}>
                <div style={{ position: 'relative', height: 26 }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: '50%',
                      borderTop: `1px solid ${c.line}`,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: 0,
                      transform: 'translateX(-50%)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      background: c.bg,
                      border: `1px solid ${c.line}`,
                      borderRadius: 999,
                      padding: '4px 12px',
                      color: c.text,
                      fontSize: 12.5,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {m.text}
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M6 9.5 12 15.5 18 9.5"
                        stroke={c.sub}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit
                key={m.id}
                m={m}
                style={{ alignSelf: 'center', margin: '6px 16px', maxWidth: '86%' }}
              >
                <div
                  style={{
                    color: c.sysText,
                    fontSize: 12.5,
                    fontStyle: 'italic',
                    textAlign: 'center',
                    lineHeight: '17px',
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
              style={{ alignSelf: 'stretch', marginTop: g.first ? 10 : 4 }}
            >
              <Row m={m} g={g} c={c} p={p} />
            </Hit>
          )
        })}
      </div>

      {/* Typing + composer */}
      <div
        style={{
          padding: '0 10px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
          background: c.bg,
        }}
      >
        {p.chat.showTyping && (
          <div
            style={{
              color: c.sub,
              fontSize: 11,
              fontStyle: 'italic',
              padding: '0 8px 4px',
            }}
          >
            {p.chat.contactName} est en train d’écrire…
          </div>
        )}
        <div
          style={{
            border: `1px solid ${c.inputBorder}`,
            borderRadius: 12,
            padding: '7px 10px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <FmtIcons c={c} />
          <div style={{ color: c.sub, fontSize: 15, lineHeight: '20px', padding: '2px 4px 4px' }}>
            Envoyer un message à {p.chat.contactName}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '0 4px' }}>
            {/* + */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9.2" stroke={c.icon} strokeWidth="1.7" />
              <path d="M12 8v8M8 12h8" stroke={c.icon} strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            {/* Aa */}
            <span
              style={{
                color: c.icon,
                fontSize: 14,
                fontWeight: 700,
                lineHeight: '20px',
                userSelect: 'none',
              }}
            >
              Aa
            </span>
            {/* Emoji */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9.2" stroke={c.icon} strokeWidth="1.7" />
              <circle cx="8.8" cy="10" r="1.25" fill={c.icon} />
              <circle cx="15.2" cy="10" r="1.25" fill={c.icon} />
              <path d="M8 14a4.6 4.6 0 0 0 8 0" stroke={c.icon} strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            {/* @ */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="4" stroke={c.icon} strokeWidth="1.7" />
              <path
                d="M16 8v5a2.3 2.3 0 0 0 4.6 0V12a8.6 8.6 0 1 0-3.4 6.8"
                stroke={c.icon}
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            <div style={{ flex: 1 }} />
            {/* Envoi */}
            <div
              style={{
                width: 30,
                height: 26,
                borderRadius: 5,
                background: GREEN,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3.5 11 20 3.8c.5-.2 1 .3.8.8L13.6 21c-.2.5-1 .5-1.1-.1l-1.6-6.3a1 1 0 0 0-.7-.7L3.6 12c-.6-.1-.6-.9-.1-1z"
                  fill="#fff"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const slack: SkinDefinition = {
  id: 'slack',
  name: 'Slack',
  category: 'chat',
  brandColor: '#611F69',
  icon: (
    <svg width="16" height="16" viewBox="0 0 127 127">
      <g fill="#fff">
        <path d="M27.2 80c0 7.3-5.9 13.2-13.2 13.2C6.7 93.2.8 87.3.8 80c0-7.3 5.9-13.2 13.2-13.2h13.2V80zM33.8 80c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2v33c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V80z" />
        <path d="M47 27.2c-7.3 0-13.2-5.9-13.2-13.2C33.8 6.7 39.7.8 47 .8c7.3 0 13.2 5.9 13.2 13.2v13.2H47zM47 33.8c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H14C6.7 60.2.8 54.3.8 47c0-7.3 5.9-13.2 13.2-13.2h33z" />
        <path d="M99.8 47c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H99.8V47zM93.2 47c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V14C66.8 6.7 72.7.8 80 .8c7.3 0 13.2 5.9 13.2 13.2v33z" />
        <path d="M80 99.8c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V99.8H80zM80 93.2c-7.3 0-13.2-5.9-13.2-13.2 0-7.3 5.9-13.2 13.2-13.2h33c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H80z" />
      </g>
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#1A1D21' : '#FFFFFF',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#1A1D21' : '#FFFFFF',
  }),
}

export default slack
