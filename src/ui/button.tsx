import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn'

// Bouton du studio — variantes shadcn-style, focus visible, presse animée.

const button = cva(
  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:ring-2 focus-visible:ring-zinc-900/15 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'bg-zinc-900 text-white shadow-sm hover:bg-zinc-700',
        outline:
          'border border-zinc-200 bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,.04)] hover:bg-zinc-50',
        ghost: 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900',
        danger:
          'border border-transparent text-zinc-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600',
      },
      size: {
        sm: 'h-8 px-2.5 text-[12.5px]',
        md: 'h-9 px-3.5 text-[13px]',
        icon: 'h-9 w-9',
        iconSm: 'h-8 w-8',
      },
    },
    defaultVariants: { variant: 'outline', size: 'md' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(button({ variant, size }), className)} {...props} />
  ),
)
Button.displayName = 'Button'
