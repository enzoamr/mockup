import React from 'react'
import type { Message } from '../core/types'
import { Avatar, Hit, PlayIcon, Waveform, fmtDuration, groupPos } from './shared'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// Gemini (app mobile Google) — messages utilisateur en bulle claire à
// droite, réponses de l'IA en texte pleine largeur précédé de l'étoile
// quadrilobe en dégradé. Saisie « Demander à Gemini ».
// ---------------------------------------------------------------------------

const GRADIENT = 'linear-gradient(90deg,#4796E3,#9177C7,#D6667D)'

function palette(dark: boolean) {
  return {
    bg: dark ? '#131314' : '#ffffff',
    text: dark ? '#E3E3E3' : '#1F1F1F',
    sub: dark ? '#9AA0A6' : '#5F6368',
    bubble: dark ? '#333537' : '#F0F4F9',
    input: dark ? '#282A2C' : '#F0F4F9',
    header: dark ? '#131314' : '#ffffff',
  }
}

/** Étoile Gemini à 4 branches en dégradé. */
function Spark({ size = 18, pulse }: { size?: number; pulse?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={pulse ? 'typing-dot' : undefined}
      style={{ display: 'block', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="gem-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4796E3" />
          <stop offset="0.55" stopColor="#9177C7" />
          <stop offset="1" stopColor="#D6667D" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.5c.9 5.6 4.9 9.6 10.5 10.5-5.6.9-9.6 4.9-10.5 10.5C11.1 16.9 7.1 12.9 1.5 12 7.1 11.1 11.1 7.1 12 1.5z"
        fill="url(#gem-g)"
      />
    </svg>
  )
}

function Content({ m, c }: { m: Message; c: ReturnType<typeof palette> }) {
  if (m.kind === 'image' && m.image)
    return (
      <img
        src={m.image}
        alt=""
        style={{ display: 'block', maxWidth: 230, borderRadius: 14 }}
      />
    )
  if (m.kind === 'audio')
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <PlayIcon color={c.sub} size={20} />
        <Waveform color={c.sub} bars={24} height={15} />
        <span style={{ fontSize: 12, color: c.sub }}>
          {fmtDuration(m.audioSeconds ?? 12)}
        </span>
      </div>
    )
  return <>{m.text}</>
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
      }}
    >
      {/* Header */}
      <div style={{ paddingTop: 'var(--safe-top)', background: c.header }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 16px 12px',
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke={c.sub}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
          <span
            style={{
              fontSize: 20,
              fontWeight: 500,
              background: GRADIENT,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              letterSpacing: 0.2,
            }}
          >
            Gemini
          </span>
          <span style={{ flex: 1 }} />
          <Avatar src={p.chat.myAvatar} name={p.chat.myName || 'Moi'} size={30} />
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
          padding: '8px 16px 12px',
        }}
      >
        {p.messages.map((m, i) => {
          const g = groupPos(p.messages, i)
          if (m.kind === 'divider' || m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '10px 0' }}>
                <div style={{ color: c.sub, fontSize: 11.5, textAlign: 'center' }}>
                  {m.text}
                </div>
              </Hit>
            )
          if (m.author === 'me')
            return (
              <Hit
                key={m.id}
                m={m}
                style={{
                  alignSelf: 'flex-end',
                  maxWidth: '80%',
                  marginTop: g.first ? 14 : 4,
                }}
              >
                <div
                  style={{
                    background: c.bubble,
                    color: c.text,
                    padding: m.kind === 'image' ? 4 : '10px 16px',
                    borderRadius: 20,
                    borderTopRightRadius: g.first ? 4 : 20,
                    fontSize: 15.5,
                    lineHeight: '22px',
                    wordBreak: 'break-word',
                  }}
                >
                  <Content m={m} c={c} />
                </div>
              </Hit>
            )
          // Réponse de l'IA : pleine largeur, étoile sur le premier du groupe.
          return (
            <Hit
              key={m.id}
              m={m}
              style={{ alignSelf: 'stretch', marginTop: g.first ? 16 : 6 }}
            >
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ width: 18 }}>{g.first && <Spark />}</div>
                <div
                  style={{
                    color: c.text,
                    fontSize: 15.5,
                    lineHeight: '23px',
                    wordBreak: 'break-word',
                    flex: 1,
                  }}
                >
                  <Content m={m} c={c} />
                </div>
              </div>
            </Hit>
          )
        })}
        {p.chat.showTyping && (
          <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
            <Spark pulse />
            <span style={{ color: c.sub, fontSize: 14 }}>
              Gemini réfléchit…
            </span>
          </div>
        )}
      </div>

      {/* Saisie */}
      <div style={{ padding: '4px 14px', paddingBottom: 'calc(var(--safe-bottom) + 6px)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: c.input,
            borderRadius: 28,
            padding: '13px 18px',
          }}
        >
          <span style={{ flex: 1, color: c.sub, fontSize: 15.5 }}>
            Demander à Gemini
          </span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="9" y="2.5" width="6" height="12" rx="3" stroke={c.sub} strokeWidth="1.7" />
            <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" stroke={c.sub} strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="4" stroke={c.sub} strokeWidth="1.7" />
            <circle cx="9" cy="9" r="1.8" fill={c.sub} />
            <path d="M3 17l5-5 4 4 3-3 6 6" stroke={c.sub} strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  )
}

const gemini: SkinDefinition = {
  id: 'gemini',
  name: 'Gemini',
  category: 'ai',
  brandColor: '#4796E3',
  icon: (
    <svg width="15" height="15" viewBox="0 0 24 24">
      <path
        d="M12 1.5c.9 5.6 4.9 9.6 10.5 10.5-5.6.9-9.6 4.9-10.5 10.5C11.1 16.9 7.1 12.9 1.5 12 7.1 11.1 11.1 7.1 12 1.5z"
        fill="#fff"
      />
    </svg>
  ),
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#131314' : '#ffffff',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#131314' : '#ffffff',
  }),
}

export default gemini
