import React from 'react'
import type { Message } from '../core/types'
import {
  Hit,
  PlayIcon,
  Waveform,
  fmtDuration,
  groupPos,
} from './shared'
import type { SkinDefinition, SkinProps } from './types'

// ---------------------------------------------------------------------------
// Claude (app mobile Anthropic) — fond crème, réponses IA en texte pleine
// largeur sans bulle (serif), messages utilisateur en bulle beige bordée à
// droite, étoile-soleil orange, grande boîte de saisie arrondie.
// ---------------------------------------------------------------------------

const ORANGE = '#D97757'
const SERIF = 'Georgia, "Times New Roman", Times, serif'
const SANS =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'

function palette(dark: boolean) {
  return {
    bg: dark ? '#262624' : '#F5F4EF',
    text: dark ? '#EEECE2' : '#29261B',
    sub: dark ? '#8C8A80' : '#8F8A7C',
    meBg: dark ? '#33322E' : '#EEEDE4',
    meBorder: dark ? '#45443E' : '#E0DED2',
    inputBg: dark ? '#30302E' : '#FFFFFF',
    inputBorder: dark ? '#45443E' : '#E3E1D5',
    icon: dark ? '#C4C1B6' : '#5E594E',
  }
}

/** Étoile-soleil Claude : rayons irréguliers autour d'un centre vide. */
function ClaudeStar({
  size,
  color = ORANGE,
  style,
}: {
  size: number
  color?: string
  style?: React.CSSProperties
}) {
  const rays: Array<[number, number]> = [
    [0, 10.6],
    [31, 8.1],
    [62, 9.9],
    [90, 8.5],
    [118, 10.3],
    [149, 8.1],
    [180, 10.5],
    [211, 8.4],
    [242, 9.8],
    [270, 8.3],
    [298, 10.2],
    [329, 8.2],
  ]
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', ...style }}>
      {rays.map(([a, len], i) => {
        const rad = (a * Math.PI) / 180
        return (
          <line
            key={i}
            x1={12 + Math.cos(rad) * 2.6}
            y1={12 + Math.sin(rad) * 2.6}
            x2={12 + Math.cos(rad) * len}
            y2={12 + Math.sin(rad) * len}
            stroke={color}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        )
      })}
    </svg>
  )
}

function AudioRow({
  m,
  c,
  mine,
}: {
  m: Message
  c: ReturnType<typeof palette>
  mine: boolean
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '2px 0' }}>
      <PlayIcon color={mine ? c.text : ORANGE} size={20} />
      <Waveform color={c.sub} bars={26} height={16} />
      <span style={{ fontSize: 12, color: c.sub, fontFamily: SANS }}>
        {fmtDuration(m.audioSeconds ?? 12)}
      </span>
    </div>
  )
}

function View({ p }: SkinProps) {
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
      {/* Header : ☰ | ✳ Claude | + */}
      <div style={{ paddingTop: 'var(--safe-top)', background: c.bg }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '10px 16px 8px',
          }}
        >
          <div style={{ width: 52, display: 'flex', justifyContent: 'flex-start' }}>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
              <path
                d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"
                stroke={c.icon}
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
            }}
          >
            <ClaudeStar size={19} />
            <span
              style={{
                fontFamily: SERIF,
                fontSize: 19.5,
                fontWeight: 600,
                letterSpacing: -0.2,
                color: c.text,
                lineHeight: '24px',
              }}
            >
              Claude
            </span>
          </div>
          <div style={{ width: 52, display: 'flex', justifyContent: 'flex-end' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 4.5v15M4.5 12h15"
                stroke={c.icon}
                strokeWidth="1.9"
                strokeLinecap="round"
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
          padding: '4px 18px 10px',
        }}
      >
        {msgs.map((m, i) => {
          const g = groupPos(msgs, i)
          if (m.kind === 'divider' || m.kind === 'system')
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'center', margin: '14px 0 4px', maxWidth: '82%' }}>
                <div
                  style={{
                    color: c.sub,
                    fontSize: 11.5,
                    lineHeight: '15px',
                    textAlign: 'center',
                    fontFamily: SANS,
                  }}
                >
                  {m.text}
                </div>
              </Hit>
            )
          const mine = m.author === 'me'
          if (!mine) {
            // Réponse Claude : pleine largeur, sans bulle.
            return (
              <Hit key={m.id} m={m} style={{ alignSelf: 'stretch', marginTop: g.first ? 20 : 10 }}>
                {g.first && <ClaudeStar size={14} style={{ marginBottom: 9 }} />}
                {m.kind === 'image' && m.image ? (
                  <img
                    src={m.image}
                    alt=""
                    style={{ display: 'block', maxWidth: 256, borderRadius: 12 }}
                  />
                ) : m.kind === 'audio' ? (
                  <AudioRow m={m} c={c} mine={false} />
                ) : (
                  <div
                    style={{
                      color: c.text,
                      fontFamily: SERIF,
                      fontSize: 15.5,
                      lineHeight: '23px',
                      wordBreak: 'break-word',
                      fontStyle: m.deleted ? 'italic' : undefined,
                      opacity: m.deleted ? 0.6 : 1,
                    }}
                  >
                    {m.deleted ? 'Message supprimé' : m.text}
                  </div>
                )}
              </Hit>
            )
          }
          // Message utilisateur : bulle beige bordée à droite.
          return (
            <Hit
              key={m.id}
              m={m}
              style={{
                alignSelf: 'flex-end',
                maxWidth: '85%',
                marginTop: g.first ? 18 : 5,
              }}
            >
              <div
                style={{
                  background: c.meBg,
                  border: `1px solid ${c.meBorder}`,
                  color: c.text,
                  borderRadius: 16,
                  padding: m.kind === 'image' ? 4 : '9px 14px',
                  fontFamily: SERIF,
                  fontSize: 15.5,
                  lineHeight: '21px',
                  wordBreak: 'break-word',
                }}
              >
                {m.kind === 'image' && m.image ? (
                  <img
                    src={m.image}
                    alt=""
                    style={{ display: 'block', maxWidth: 216, borderRadius: 12 }}
                  />
                ) : m.kind === 'audio' ? (
                  <AudioRow m={m} c={c} mine />
                ) : m.deleted ? (
                  <span style={{ fontStyle: 'italic', opacity: 0.6 }}>Message supprimé</span>
                ) : (
                  m.text
                )}
              </div>
            </Hit>
          )
        })}
        {p.chat.showTyping && (
          <div style={{ alignSelf: 'flex-start', marginTop: 20 }}>
            <span className="typing-dot" style={{ display: 'inline-block' }}>
              <ClaudeStar size={17} />
            </span>
          </div>
        )}
      </div>

      {/* Saisie : grande boîte arrondie, + à gauche, envoi orange à droite */}
      <div
        style={{
          padding: '4px 12px',
          paddingBottom: 'calc(var(--safe-bottom) + 4px)',
          background: c.bg,
        }}
      >
        <div
          style={{
            background: c.inputBg,
            border: `1px solid ${c.inputBorder}`,
            borderRadius: 24,
            padding: '12px 12px 10px 16px',
            boxShadow: dark ? 'none' : '0 1px 4px rgba(41,38,27,0.05)',
          }}
        >
          <div
            style={{
              color: c.sub,
              fontFamily: SERIF,
              fontSize: 15.5,
              lineHeight: '20px',
              marginBottom: 14,
            }}
          >
            Répondre à Claude…
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 5v14M5 12h14"
                stroke={c.icon}
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
            <div style={{ flex: 1 }} />
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: ORANGE,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 18.5v-13M6.5 10.5 12 5l5.5 5.5"
                  stroke="#fff"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const claude: SkinDefinition = {
  id: 'claude',
  name: 'Claude',
  category: 'ai',
  brandColor: ORANGE,
  icon: <ClaudeStar size={16} color="#fff" />,
  View,
  chrome: (p) => ({
    statusBarBg: p.chat.darkMode ? '#262624' : '#F5F4EF',
    statusBarTheme: p.chat.darkMode ? 'light' : 'dark',
    bottomBg: p.chat.darkMode ? '#262624' : '#F5F4EF',
  }),
}

export default claude
