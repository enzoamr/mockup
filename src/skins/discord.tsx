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
// Discord — DM mobile. Style "lignes" (pas de bulles) : avatar 40 à gauche
// sur le premier message du groupe, nom coloré (rôle) + heure grise, texte
// aligné pour les suivants. Réactions en pill, divider avec étiquette de
// date, vocal en pilule lecteur, système en ligne grise avec flèche.
// ---------------------------------------------------------------------------

const BLURPLE = '#5865F2'
const GREEN = '#23A55A'

function palette(dark: boolean) {
  return {
    bg: dark ? '#313338' : '#FFFFFF',
    header: dark ? '#313338' : '#F2F3F5',
    headerLine: dark ? '#26282C' : '#E3E5E8',
    headerText: dark ? '#F2F3F5' : '#060607',
    text: dark ? '#DBDEE1' : '#313338',
    meta: dark ? '#949BA4' : '#5C5E66',
    icon: dark ? '#B5BAC1' : '#4E5058',
    nameMe: dark ? '#F2B36F' : '#AD6C13',
    nameThem: dark ? '#7AA5EC' : '#3E63B4',
    dividerLine: dark ? '#3F4147' : '#E1E2E4',
    pillBg: dark ? '#2B2D31' : '#E8E8E8',
    pillBorder: dark ? '#404249' : '#D5D6DA',
    audioBg: dark ? '#2B2D31' : '#F2F3F5',
    audioBorder: dark ? '#3F4147' : '#E1E2E4',
    input: dark ? '#383A40' : '#EBEDEF',
    inputBar: dark ? '#313338' : '#FFFFFF',
  }
}

type Pal = ReturnType<typeof palette>

/** Badge "officiel" blurple à coche blanche (contact vérifié). */
function VerifiedBadge() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path
        d="M12 1.6 14.9 4l3.7-.4 1 3.6 3.2 1.9-1.4 3.4 1.4 3.4-3.2 1.9-1 3.6-3.7-.4L12 22.9 9.1 21l-3.7.4-1-3.6-3.2-1.9 1.4-3.4L1.2 9l3.2-1.9 1-3.6L9.1 4z"
        fill={BLURPLE}
      />
      <path
        d="m7.6 12.2 2.9 2.9 5.6-5.9"
        stroke="#fff"
        strokeWidth="2.1"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Contenu d'un message (texte / image / vocal), sans le rail avatar. */
function Content({ m, c }: { m: Message; c: Pal }) {
  if (m.kind === 'image' && m.image)
    return (
      <img
        src={m.image}
        alt=""
        style={{
          display: 'block',
          maxWidth: 240,
          maxHeight: 300,
          borderRadius: 8,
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
          gap: 9,
          background: c.audioBg,
          border: `1px solid ${c.audioBorder}`,
          borderRadius: 999,
          padding: '5px 13px 5px 5px',
          marginTop: 3,
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: BLURPLE,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24">
            <path d="M7 4.5v15l13-7.5z" fill="#fff" />
          </svg>
        </div>
        <Waveform color={c.meta} bars={26} height={16} />
        <span style={{ fontSize: 12, color: c.meta, fontVariantNumeric: 'tabular-nums' }}>
          {fmtDuration(m.audioSeconds ?? 12)}
        </span>
      </div>
    )
  if (m.deleted)
    return (
      <div style={{ color: c.meta, fontSize: 15, lineHeight: '20px', fontStyle: 'italic' }}>
        Message supprimé
      </div>
    )
  return (
    <div
      style={{
        color: c.text,
        fontSize: 15,
        lineHeight: '20px',
        wordBreak: 'break-word',
        whiteSpace: 'pre-wrap',
      }}
    >
      {m.text}
      {m.edited && (
        <span style={{ color: c.meta, fontSize: 10.5, marginLeft: 4 }}>(modifié)</span>
      )}
    </div>
  )
}

function View({ p, os }: SkinProps) {
  const dark = p.chat.darkMode
  const c = palette(dark)
  const msgs = p.messages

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
      {/* ------------------------------------------------ Header */}
      <div
        style={{
          paddingTop: 'var(--safe-top)',
          background: c.header,
          borderBottom: `1px solid ${c.headerLine}`,
          zIndex: 5,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 14px 10px 8px',
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path
              d={os === 'ios' ? 'M15 5l-7 7 7 7' : 'M19 12H6m6-6-6 6 6 6'}
              stroke={c.icon}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <Avatar src={p.chat.contactAvatar} name={p.chat.contactName} size={28} />
            <div
              style={{
                position: 'absolute',
                right: -3,
                bottom: -3,
                width: 13,
                height: 13,
                borderRadius: '50%',
                background: GREEN,
                border: `3px solid ${c.header}`,
                boxSizing: 'border-box',
              }}
            />
          </div>
          <div style={{ flex: 1, minWidth: 0, marginLeft: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span
                style={{
                  color: c.headerText,
                  fontSize: 16.5,
                  fontWeight: 700,
                  lineHeight: '20px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {p.chat.contactName}
              </span>
              {p.chat.verified && <VerifiedBadge />}
              <svg width="9" height="14" viewBox="0 0 8 12" fill="none" style={{ flexShrink: 0 }}>
                <path
                  d="M2 2.2 6 6l-4 3.8"
                  stroke={c.meta}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            {p.chat.contactSubtitle && (
              <div
                style={{
                  color: c.meta,
                  fontSize: 11.5,
                  lineHeight: '14px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {p.chat.contactSubtitle}
              </div>
            )}
          </div>
          {/* Appel / vidéo / loupe */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 17, flexShrink: 0 }}>
            <svg width="21" height="21" viewBox="0 0 24 24">
              <path
                d="M6.6 3.2 9 5.6c.5.5.5 1.3.1 1.9L7.8 9.2a14.5 14.5 0 0 0 7 7l1.7-1.3c.6-.4 1.4-.4 1.9.1l2.4 2.4c.6.6.6 1.5 0 2.1l-1.5 1.4c-.9.8-2.2 1.1-3.3.6C10 19 5 14 2.5 8c-.5-1.1-.2-2.4.6-3.3l1.4-1.5c.6-.6 1.5-.6 2.1 0z"
                fill={c.icon}
              />
            </svg>
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="5.5" width="13.5" height="13" rx="3" fill={c.icon} />
              <path d="m16.5 10 5.5-3.2v10.4L16.5 14z" fill={c.icon} />
            </svg>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
              <circle cx="10.5" cy="10.5" r="6.7" stroke={c.icon} strokeWidth="2" />
              <path d="m15.6 15.6 5 5" stroke={c.icon} strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------ Fil */}
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          paddingBottom: 10,
        }}
      >
        {msgs.map((m, i) => {
          const g = groupPos(msgs, i)

          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'stretch', margin: '14px 0 2px' }}>
                <div style={{ display: 'flex', alignItems: 'center', padding: '0 14px' }}>
                  <div style={{ flex: 1, height: 1, background: c.dividerLine }} />
                  <span
                    style={{
                      margin: '0 4px',
                      fontSize: 11,
                      fontWeight: 600,
                      color: c.meta,
                      border: `1px solid ${c.dividerLine}`,
                      borderRadius: 8,
                      padding: '2px 9px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {m.text}
                  </span>
                  <div style={{ flex: 1, height: 1, background: c.dividerLine }} />
                </div>
              </Hit>
            )

          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'stretch', margin: '10px 0 2px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '0 24px',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                    <path
                      d="M4 12h14m0 0-5.5-5.5M18 12l-5.5 5.5"
                      stroke={GREEN}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    style={{
                      color: c.meta,
                      fontSize: 12.5,
                      lineHeight: '17px',
                      fontStyle: 'italic',
                      textAlign: 'center',
                    }}
                  >
                    {m.text}
                    {m.time ? (
                      <span style={{ fontStyle: 'normal', fontSize: 10.5, marginLeft: 5 }}>
                        {m.time}
                      </span>
                    ) : null}
                  </span>
                </div>
              </Hit>
            )

          const mine = m.author === 'me'
          const name = mine ? p.chat.myName || 'Moi' : p.chat.contactName
          const avatar = mine ? p.chat.myAvatar : p.chat.contactAvatar

          return (
            <Hit
              key={m.id}
              m={m}
              style={{ alignSelf: 'stretch', marginTop: g.first ? 13 : 3 }}
            >
              <div style={{ display: 'flex', gap: 12, padding: '0 14px' }}>
                {g.first ? (
                  <Avatar src={avatar} name={name} size={40} style={{ marginTop: 1 }} />
                ) : (
                  <div style={{ width: 40, flexShrink: 0 }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {g.first && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        marginBottom: 1,
                      }}
                    >
                      <span
                        style={{
                          color: mine ? c.nameMe : c.nameThem,
                          fontSize: 15,
                          fontWeight: 600,
                          lineHeight: '19px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {name}
                      </span>
                      {!mine && p.chat.verified && <VerifiedBadge />}
                      {m.time && (
                        <span
                          style={{
                            color: c.meta,
                            fontSize: 11,
                            fontWeight: 500,
                            flexShrink: 0,
                          }}
                        >
                          {m.time}
                        </span>
                      )}
                    </div>
                  )}
                  <Content m={m} c={c} />
                  {m.reaction && (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        background: c.pillBg,
                        border: `1px solid ${c.pillBorder}`,
                        borderRadius: 8,
                        padding: '2px 8px',
                        marginTop: 5,
                      }}
                    >
                      <span style={{ fontSize: 13, lineHeight: '17px' }}>{m.reaction}</span>
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: c.meta,
                          lineHeight: '17px',
                        }}
                      >
                        1
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </Hit>
          )
        })}

        {/* Typing — bandeau bas de fil */}
        {p.chat.showTyping && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 16px 0',
            }}
          >
            <TypingDots color={c.meta} size={4.5} />
            <span style={{ fontSize: 12, color: c.text, lineHeight: '15px' }}>
              <b style={{ fontWeight: 700 }}>{p.chat.contactName}</b> est en train
              d'écrire…
            </span>
          </div>
        )}
      </div>

      {/* ------------------------------------------------ Saisie */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '7px 10px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
          background: c.inputBar,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: c.input,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 5v14M5 12h14"
              stroke={c.icon}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: c.input,
            borderRadius: 19,
            padding: '9px 10px 9px 12px',
          }}
        >
          <span
            style={{
              flex: 1,
              minWidth: 0,
              color: c.meta,
              fontSize: 14,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              marginRight: 2,
            }}
          >
            Envoyer un message à @{p.chat.contactName}
          </span>
          {/* Cadeau */}
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <rect x="3.2" y="7.6" width="17.6" height="4.6" rx="1.2" stroke={c.icon} strokeWidth="1.8" />
            <path d="M5 12.2v7A1.8 1.8 0 0 0 6.8 21h10.4a1.8 1.8 0 0 0 1.8-1.8v-7" stroke={c.icon} strokeWidth="1.8" />
            <path d="M12 7.6V21" stroke={c.icon} strokeWidth="1.8" />
            <path
              d="M12 7.4c-4.2 0-5.4-4.6-2.6-4.6 2 0 2.6 2.8 2.6 4.6zm0 0c4.2 0 5.4-4.6 2.6-4.6-2 0-2.6 2.8-2.6 4.6z"
              stroke={c.icon}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </svg>
          {/* GIF */}
          <svg width="20" height="17" viewBox="0 0 26 24" fill="none" style={{ flexShrink: 0 }}>
            <rect x="1.5" y="4" width="23" height="16" rx="3.5" stroke={c.icon} strokeWidth="1.9" />
            <text
              x="13"
              y="15.7"
              textAnchor="middle"
              fontSize="8.4"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
              fill={c.icon}
            >
              GIF
            </text>
          </svg>
          {/* Emoji */}
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="8.8" stroke={c.icon} strokeWidth="1.8" />
            <circle cx="8.9" cy="10" r="1.4" fill={c.icon} />
            <circle cx="15.1" cy="10" r="1.4" fill={c.icon} />
            <path
              d="M7.6 14a5 5 0 0 0 8.8 0"
              stroke={c.icon}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

const discord: SkinDefinition = {
  id: 'discord',
  name: 'Discord',
  category: 'chat',
  brandColor: '#5865F2',
  icon: (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        fillRule="evenodd"
        d="M19.7 5.3A18.3 18.3 0 0 0 15.2 4l-.6 1.2a16.8 16.8 0 0 0-5.2 0L8.8 4a18.3 18.3 0 0 0-4.5 1.3C1.6 9.1.9 12.8 1.2 16.5A18.4 18.4 0 0 0 6.8 19c.4-.6.8-1.2 1.1-1.9-.6-.2-1.2-.5-1.8-.9l.4-.4a13.2 13.2 0 0 0 11 0l.4.4c-.6.4-1.2.7-1.8.9.3.7.7 1.3 1.1 1.9a18.4 18.4 0 0 0 5.6-2.5c.4-4.3-.7-8-3.1-11.2zM8.7 14.5c-1.1 0-2-1-2-2.1 0-1.2.9-2.2 2-2.2s2 1 2 2.2c0 1.1-.9 2.1-2 2.1zm6.6 0c-1.1 0-2-1-2-2.1 0-1.2.9-2.2 2-2.2s2 1 2 2.2c0 1.1-.9 2.1-2 2.1z"
        fill="#fff"
      />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#313338' : '#F2F3F5',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#313338' : '#FFFFFF',
  }),
}

export default discord
