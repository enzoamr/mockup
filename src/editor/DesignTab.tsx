import React, { useRef } from 'react'
import { useProject } from '../core/store'
import { readImageFile } from '../core/export'
import { Avatar } from '../skins/shared'

// ---------------------------------------------------------------------------
// Onglet Apparence : contact, options de discussion, téléphone & status bar.
// ---------------------------------------------------------------------------

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="lbl px-0.5">{title}</div>
      <div className="card flex flex-col gap-3 p-3.5">{children}</div>
    </div>
  )
}

function SwitchRow({
  label,
  on,
  onChange,
}: {
  label: string
  on: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-2">
      <span className="text-[13px]">{label}</span>
      <span className="switch" data-on={on} onClick={() => onChange(!on)} />
    </label>
  )
}

export function DesignTab() {
  const chat = useProject((s) => s.chat)
  const device = useProject((s) => s.device)
  const patchChat = useProject((s) => s.patchChat)
  const patchDevice = useProject((s) => s.patchDevice)
  const avatarInput = useRef<HTMLInputElement>(null)

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3">
      <Section title="Contact">
        <div className="flex items-center gap-3">
          <Avatar src={chat.contactAvatar} name={chat.contactName} size={44} />
          <div className="flex gap-1.5">
            <button
              className="btn !px-2.5 !py-1.5 !text-[12px]"
              onClick={() => avatarInput.current?.click()}
            >
              Photo…
            </button>
            {chat.contactAvatar && (
              <button
                className="btn !px-2.5 !py-1.5 !text-[12px]"
                onClick={() => patchChat({ contactAvatar: null })}
              >
                Retirer
              </button>
            )}
          </div>
          <input
            ref={avatarInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (f) patchChat({ contactAvatar: await readImageFile(f) })
              e.target.value = ''
            }}
          />
        </div>
        <div>
          <span className="lbl">Nom</span>
          <input
            className="field"
            value={chat.contactName}
            onChange={(e) => patchChat({ contactName: e.target.value })}
          />
        </div>
        <div>
          <span className="lbl">Sous-titre (statut)</span>
          <input
            className="field"
            placeholder="en ligne, Actif il y a 2 h…"
            value={chat.contactSubtitle}
            onChange={(e) => patchChat({ contactSubtitle: e.target.value })}
          />
        </div>
        <SwitchRow
          label="Badge vérifié"
          on={chat.verified}
          onChange={(v) => patchChat({ verified: v })}
        />
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px]">Non-lus (flèche retour)</span>
          <input
            className="field !w-16 !py-1.5 text-center"
            type="number"
            min={0}
            value={chat.unreadBadge}
            onChange={(e) => patchChat({ unreadBadge: Number(e.target.value) || 0 })}
          />
        </div>
        <div>
          <span className="lbl">Mon nom (mode script)</span>
          <input
            className="field"
            value={chat.myName}
            onChange={(e) => patchChat({ myName: e.target.value })}
          />
        </div>
      </Section>

      <Section title="Discussion">
        <SwitchRow
          label="Mode sombre"
          on={chat.darkMode}
          onChange={(v) => patchChat({ darkMode: v })}
        />
        <SwitchRow
          label="« En train d'écrire… »"
          on={chat.showTyping}
          onChange={(v) => patchChat({ showTyping: v })}
        />
      </Section>

      <Section title="Téléphone">
        <SwitchRow
          label="Afficher la coque"
          on={device.showFrame}
          onChange={(v) => patchDevice({ showFrame: v })}
        />
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px]">Heure</span>
          <input
            className="field !w-20 !py-1.5 text-center"
            value={device.time}
            onChange={(e) => patchDevice({ time: e.target.value })}
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[13px]">Batterie</span>
            <span className="text-[12px] text-[var(--text-2)]">
              {device.batteryLevel} %
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={100}
            className="w-full accent-[var(--primary)]"
            value={device.batteryLevel}
            onChange={(e) => patchDevice({ batteryLevel: Number(e.target.value) })}
          />
        </div>
        <SwitchRow
          label="Afficher le % batterie"
          on={device.showBatteryPercent}
          onChange={(v) => patchDevice({ showBatteryPercent: v })}
        />
        <SwitchRow
          label="En charge"
          on={device.charging}
          onChange={(v) => patchDevice({ charging: v })}
        />
        <SwitchRow
          label="Wi-Fi"
          on={device.wifi}
          onChange={(v) => patchDevice({ wifi: v })}
        />
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[13px]">Signal cellulaire</span>
            <span className="text-[12px] text-[var(--text-2)]">
              {device.signalBars}/4
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={4}
            className="w-full accent-[var(--primary)]"
            value={device.signalBars}
            onChange={(e) => patchDevice({ signalBars: Number(e.target.value) })}
          />
        </div>
      </Section>
    </div>
  )
}
