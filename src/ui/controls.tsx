import React from 'react'
import * as RSwitch from '@radix-ui/react-switch'
import * as RSlider from '@radix-ui/react-slider'
import * as RTooltip from '@radix-ui/react-tooltip'
import { motion } from 'motion/react'
import { cn } from '../lib/cn'

// Contrôles Radix stylés : switch, slider, tooltip, segmented control animé.

export function Switch({
  checked,
  onCheckedChange,
}: {
  checked: boolean
  onCheckedChange: (v: boolean) => void
}) {
  return (
    <RSwitch.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      className={cn(
        'relative h-[22px] w-[38px] shrink-0 cursor-pointer rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-900/15',
        checked ? 'bg-zinc-900' : 'bg-zinc-300',
      )}
    >
      <RSwitch.Thumb className="block h-[18px] w-[18px] translate-x-[2px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,.2)] transition-transform will-change-transform data-[state=checked]:translate-x-[18px]" />
    </RSwitch.Root>
  )
}

export function Slider({
  value,
  min,
  max,
  step = 1,
  onValueChange,
}: {
  value: number
  min: number
  max: number
  step?: number
  onValueChange: (v: number) => void
}) {
  return (
    <RSlider.Root
      className="relative flex h-5 w-full cursor-pointer touch-none items-center select-none"
      value={[value]}
      min={min}
      max={max}
      step={step}
      onValueChange={([v]) => onValueChange(v)}
    >
      <RSlider.Track className="relative h-[5px] grow rounded-full bg-zinc-200">
        <RSlider.Range className="absolute h-full rounded-full bg-zinc-900" />
      </RSlider.Track>
      <RSlider.Thumb className="block h-4 w-4 rounded-full border border-zinc-300 bg-white shadow-md outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-zinc-900/20" />
    </RSlider.Root>
  )
}

export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return <RTooltip.Provider delayDuration={350}>{children}</RTooltip.Provider>
}

export function Tip({
  label,
  side = 'bottom',
  children,
}: {
  label: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  children: React.ReactNode
}) {
  return (
    <RTooltip.Root>
      <RTooltip.Trigger asChild>{children}</RTooltip.Trigger>
      <RTooltip.Portal>
        <RTooltip.Content
          side={side}
          sideOffset={6}
          className="z-[70] rounded-lg bg-zinc-900 px-2.5 py-1.5 text-[11.5px] font-medium text-white shadow-lg"
        >
          {label}
        </RTooltip.Content>
      </RTooltip.Portal>
    </RTooltip.Root>
  )
}

/** Contrôle segmenté avec surlignage animé (motion layoutId). */
export function Seg<T extends string | number>({
  options,
  value,
  onChange,
  id,
  className,
  stretch,
}: {
  options: { v: T; label: React.ReactNode; title?: string }[]
  value: T
  onChange: (v: T) => void
  /** Identifiant unique du groupe pour l'animation partagée. */
  id: string
  className?: string
  stretch?: boolean
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-0.5 rounded-[11px] bg-zinc-100 p-0.5',
        stretch && 'flex w-full',
        className,
      )}
    >
      {options.map((o) => {
        const active = value === o.v
        return (
          <button
            key={String(o.v)}
            title={o.title}
            className={cn(
              'relative cursor-pointer rounded-[9px] px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/15',
              stretch && 'flex-1 text-center',
              active ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-700',
            )}
            onClick={() => onChange(o.v)}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-[9px] bg-white shadow-[0_1px_3px_rgba(0,0,0,.08),0_0_0_1px_rgba(0,0,0,.03)]"
                transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
              />
            )}
            <span className="relative z-10">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-sans text-[10.5px] font-medium text-zinc-500 shadow-[0_1px_0_rgba(0,0,0,.04)]">
      {children}
    </kbd>
  )
}
