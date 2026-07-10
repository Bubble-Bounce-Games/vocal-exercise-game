'use client'

import * as React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'ghost' | 'outline'
type Size = 'md' | 'lg'

interface MagicButtonProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: Variant
  size?: Size
  className?: string
  icon?: React.ReactNode
  ariaLabel?: string
}

const sizes: Record<Size, string> = {
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-7 text-base',
}

/**
 * Elite animated CTA — 3D press depth, shimmer sweep, glow halo, and a
 * magnetic hover tilt. Royal-blue themed.
 */
export function MagicButton({
  children,
  onClick,
  variant = 'primary',
  size = 'lg',
  className,
  icon,
  ariaLabel,
}: MagicButtonProps) {
  const reduce = useReducedMotion()

  const base =
    'group relative inline-flex items-center justify-center gap-2 rounded-full font-medium overflow-hidden select-none transition-transform will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

  const variantCls =
    variant === 'primary'
      ? 'text-white'
      : variant === 'outline'
        ? 'text-foreground border border-border/70 bg-card/40 hover:bg-card/70'
        : 'text-muted-foreground hover:text-foreground'

  // inner gradient layer for primary
  const gradient =
    variant === 'primary'
      ? 'absolute inset-0 bg-[linear-gradient(120deg,oklch(0.55_0.24_264),oklch(0.62_0.22_230)_45%,oklch(0.6_0.23_290))] bg-[length:200%_100%]'
      : ''

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      whileHover={reduce ? undefined : { y: -2 }}
      whileTap={reduce ? undefined : { scale: 0.97, y: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className={cn(base, sizes[size], variantCls, className)}
      style={
        variant === 'primary'
          ? {
              boxShadow:
                '0 10px 30px -8px oklch(0.6 0.23 264 / 0.6), 0 2px 6px -2px oklch(0.6 0.23 264 / 0.4)',
            }
          : undefined
      }
    >
      {/* animated gradient layer */}
      {variant === 'primary' && (
        <span
          className={cn(gradient, 'transition-[background-position] duration-700 group-hover:bg-[position:100%_0]')}
          aria-hidden
        />
      )}
      {/* shimmer sweep */}
      {variant === 'primary' && !reduce && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,0.35)_50%,transparent_70%)] group-hover:translate-x-full transition-transform duration-700 ease-out"
        />
      )}
      {/* top highlight (3D sheen) */}
      {variant === 'primary' && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full bg-gradient-to-b from-white/25 to-transparent"
        />
      )}
      {/* content */}
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
        {icon}
      </span>
    </motion.button>
  )
}
