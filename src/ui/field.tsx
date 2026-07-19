import React from 'react'
import { cn } from '../lib/cn'

// Champs texte / textarea / select natifs, stylés au niveau du kit.

const base =
  'w-full rounded-[10px] border border-zinc-200 bg-white px-3 py-2 text-[13.5px] text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,.03)] outline-none transition-shadow placeholder:text-zinc-400 focus:border-zinc-300 focus:ring-[3px] focus:ring-zinc-900/[.07]'

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(base, className)} {...props} />
))
Input.displayName = 'Input'

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn(base, 'resize-none', className)} {...props} />
))
Textarea.displayName = 'Textarea'

export const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select ref={ref} className={cn(base, 'cursor-pointer', className)} {...props} />
))
NativeSelect.displayName = 'NativeSelect'

export function Label({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'mb-1.5 block text-[11px] font-medium tracking-wide text-zinc-500',
        className,
      )}
      {...props}
    />
  )
}
