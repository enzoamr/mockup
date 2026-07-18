import React from 'react'
import {
  Hit,
  PlayIcon,
  Waveform,
  fmtDuration,
  groupPos,
} from './shared'
import type { Message } from '../core/types'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// ChatGPT (app mobile) — fond uni blanc/#212121, messages utilisateur en
// bulle grise alignée à droite, réponses de l'IA en texte pleine largeur
// sans bulle, barre d'actions (copier, pouces, lecture, régénérer) sous
// chaque réponse, saisie en pilule « Poser une question ».
// ---------------------------------------------------------------------------

function palette(dark: boolean) {
  return {
    bg: dark ? '#212121' : '#FFFFFF',
    text: dark ? '#ECECEC' : '#0D0D0D',
    sub: dark ? '#9B9B9B' : '#8F8F8F',
    icon: dark ? '#ECECEC' : '#0D0D0D',
    chevron: dark ? '#8F8F8F' : '#A6A6A6',
    bubble: dark ? '#303030' : '#F4F4F4',
    bubbleText: dark ? '#ECECEC' : '#0D0D0D',
    inputBg: dark ? '#2F2F2F' : '#F7F7F7',
    inputBorder: dark ? '#4A4A4A' : '#E4E4E4',
    voiceBg: dark ? '#ECECEC' : '#0D0D0D',
    voiceFg: dark ? '#0D0D0D' : '#FFFFFF',
  }
}

type C = ReturnType<typeof palette>

/** Barre d'actions sous une réponse de l'IA : copier, pouces, voix, refaire. */
function ActionRow({ c }: { c: C }) {
  const s = {
    fill: 'none' as const,
    stroke: c.sub,
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 10 }}>
      {/* Copier */}
      <svg width="16" height="16" viewBox="0 0 24 24" {...s}>
        <rect x="9" y="9" width="11.5" height="11.5" rx="2.5" />
        <path d="M15.5 5.5v-1a2 2 0 0 0-2-2h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1" />
      </svg>
      {/* Pouce haut */}
      <svg width="16" height="16" viewBox="0 0 24 24" {...s}>
        <path d="M7.5 10.5v9.5M7.5 11.3l3.4-6.8c.3-.6.9-1 1.6-1 1 0 1.8.8 1.8 1.8v3.9h4.5c1.2 0 2.1 1.1 1.9 2.3l-1.1 6.2a2.3 2.3 0 0 1-2.3 1.9H4.8a1.8 1.8 0 0 1-1.8-1.8v-5.5c0-1 .8-1.8 1.8-1.8h2.7z" />
      </svg>
      {/* Pouce bas */}
      <svg width="16" height="16" viewBox="0 0 24 24" {...s}>
        <g transform="rotate(180 12 12)">
          <path d="M7.5 10.5v9.5M7.5 11.3l3.4-6.8c.3-.6.9-1 1.6-1 1 0 1.8.8 1.8 1.8v3.9h4.5c1.2 0 2.1 1.1 1.9 2.3l-1.1 6.2a2.3 2.3 0 0 1-2.3 1.9H4.8a1.8 1.8 0 0 1-1.8-1.8v-5.5c0-1 .8-1.8 1.8-1.8h2.7z" />
        </g>
      </svg>
      {/* Lecture vocale */}
      <svg width="17" height="17" viewBox="0 0 24 24" {...s}>
        <path d="M3.5 9.5v5H7l4.3 3.6V5.9L7 9.5H3.5z" />
        <path d="M14.8 9.2a4.3 4.3 0 0 1 0 5.6M17.6 6.7a8 8 0 0 1 0 10.6" />
      </svg>
      {/* Régénérer */}
      <svg width="16" height="16" viewBox="0 0 24 24" {...s}>
        <path d="M19 12a7 7 0 1 1-2.1-5" />
        <path d="M19.4 3.6v4.2h-4.2" />
      </svg>
    </div>
  )
}

function AudioRow({ m, mine, c }: { m: Message; mine: boolean; c: C }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '2px 0' }}>
      <PlayIcon color={mine ? c.bubbleText : c.text} size={20} />
      <Waveform color={c.sub} bars={26} height={16} />
      <span style={{ fontSize: 12, color: c.sub }}>{fmtDuration(m.audioSeconds ?? 12)}</span>
    </div>
  )
}

function View({ p }: SkinProps) {
  const dark = p.chat.darkMode
  const c = palette(dark)
  const title =
    p.chat.contactName && p.chat.contactName !== 'Emma'
      ? p.chat.contactName
      : 'ChatGPT'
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
      {/* Header */}
      <div style={{ paddingTop: 'var(--safe-top)', background: c.bg, zIndex: 5 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '8px 16px 10px',
          }}
        >
          {/* Menu latéral */}
          <div style={{ width: 60, display: 'flex', justifyContent: 'flex-start' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 8h16M4 16h16"
                stroke={c.icon}
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          {/* Titre + chevron modèle */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              minWidth: 0,
            }}
          >
            <span
              style={{
                color: c.text,
                fontSize: 17,
                fontWeight: 700,
                letterSpacing: -0.2,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {title}
            </span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ marginTop: 1, flexShrink: 0 }}>
              <path
                d="M9 5.5 15.5 12 9 18.5"
                stroke={c.chevron}
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          {/* Nouvelle discussion */}
          <div style={{ width: 60, display: 'flex', justifyContent: 'flex-end' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M12.5 4.8H7a3 3 0 0 0-3 3V17a3 3 0 0 0 3 3h9.2a3 3 0 0 0 3-3v-5.5"
                stroke={c.icon}
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <path
                d="M18.7 3.5a2 2 0 0 1 2.8 2.8l-7.6 7.6-3.8 1 1-3.8 7.6-7.6z"
                stroke={c.icon}
                strokeWidth="1.9"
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
          padding: '4px 16px 8px',
        }}
      >
        {msgs.map((m, i) => {
          const g = groupPos(msgs, i)
          if (m.kind === 'divider')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '12px 0 4px' }}>
                <div style={{ color: c.sub, fontSize: 11.5, textAlign: 'center' }}>
                  {m.text}
                </div>
              </Hit>
            )
          if (m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '10px 0', maxWidth: '84%' }}>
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
          const mine = m.author === 'me'

          if (!mine) {
            // Réponse de l'IA : texte pleine largeur, sans bulle.
            return (
              <Hit
                key={m.id}
                m={m}
                style={{
                  alignSelf: 'stretch',
                  marginTop: g.first ? 14 : 6,
                  marginBottom: g.last ? 14 : 0,
                }}
              >
                <div
                  style={{
                    color: c.text,
                    fontSize: 15.5,
                    lineHeight: '22px',
                    wordBreak: 'break-word',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {m.kind === 'image' && m.image ? (
                    <img
                      src={m.image}
                      alt=""
                      style={{ display: 'block', maxWidth: 250, borderRadius: 14 }}
                    />
                  ) : m.kind === 'audio' ? (
                    <AudioRow m={m} mine={false} c={c} />
                  ) : m.deleted ? (
                    <span style={{ fontStyle: 'italic', color: c.sub }}>Message supprimé</span>
                  ) : (
                    m.text
                  )}
                  {g.last && <ActionRow c={c} />}
                </div>
              </Hit>
            )
          }

          // Message utilisateur : bulle grise à droite.
          return (
            <Hit
              key={m.id}
              m={m}
              style={{
                alignSelf: 'flex-end',
                maxWidth: '78%',
                marginTop: g.first ? 14 : 4,
                marginBottom: g.last ? 2 : 0,
              }}
            >
              {m.kind === 'image' && m.image ? (
                <img
                  src={m.image}
                  alt=""
                  style={{ display: 'block', maxWidth: 220, borderRadius: 16 }}
                />
              ) : (
                <div
                  style={{
                    background: c.bubble,
                    color: c.bubbleText,
                    borderRadius: 20,
                    padding: m.kind === 'audio' ? '8px 14px' : '9px 16px',
                    fontSize: 15.5,
                    lineHeight: '22px',
                    wordBreak: 'break-word',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {m.kind === 'audio' ? (
                    <AudioRow m={m} mine c={c} />
                  ) : m.deleted ? (
                    <span style={{ fontStyle: 'italic', color: c.sub }}>Message supprimé</span>
                  ) : (
                    m.text
                  )}
                </div>
              )}
            </Hit>
          )
        })}
        {/* Génération en cours : rond qui pulse */}
        {p.chat.showTyping && (
          <div style={{ alignSelf: 'flex-start', margin: '14px 2px 12px' }}>
            <span
              className="typing-dot"
              style={{
                display: 'inline-block',
                width: 13,
                height: 13,
                borderRadius: '50%',
                background: c.text,
              }}
            />
          </div>
        )}
      </div>

      {/* Saisie */}
      <div
        style={{
          padding: '4px 12px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
          background: c.bg,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: c.inputBg,
            border: `1px solid ${c.inputBorder}`,
            borderRadius: 28,
            padding: '7px 8px 7px 14px',
          }}
        >
          {/* + */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <path d="M12 5v14M5 12h14" stroke={c.icon} strokeWidth="1.9" strokeLinecap="round" />
          </svg>
          <span style={{ flex: 1, color: c.sub, fontSize: 15.5, marginLeft: 4 }}>
            Poser une question
          </span>
          {/* Micro (dictée) */}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <rect x="9" y="2.5" width="6" height="11.5" rx="3" stroke={c.icon} strokeWidth="1.8" />
            <path
              d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"
              stroke={c.icon}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          {/* Mode vocal */}
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: c.voiceBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 9.5v5M9.7 5.5v13M14.3 8v8M19 10v4"
                stroke={c.voiceFg}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}

const chatgpt: SkinDefinition = {
  id: 'chatgpt',
  name: 'ChatGPT',
  category: 'ai',
  brandColor: '#10A37F',
  icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <g stroke="#fff" strokeWidth="1.6">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <rect
            key={a}
            x="9.8"
            y="1.6"
            width="4.4"
            height="12"
            rx="2.2"
            transform={`rotate(${a} 12 12)`}
          />
        ))}
      </g>
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#212121' : '#FFFFFF',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#212121' : '#FFFFFF',
  }),
}

export default chatgpt
