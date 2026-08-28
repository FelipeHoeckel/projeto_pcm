import React from 'react'
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface StatCardProps {
  label: string
  value: string | number
  unit?: string
  variation?: string
  variationDirection?: 'up' | 'down' | 'neutral'
  accentColor?: 'red' | 'amber' | 'green' | 'blue'
  caption?: string
  icon?: React.ReactNode
  delayIndex?: number
  className?: string
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  unit,
  variation,
  variationDirection = 'neutral',
  accentColor = 'red',
  caption,
  icon,
  delayIndex = 0,
  className,
}) => {
  const getAccentBarColor = () => {
    switch (accentColor) {
      case 'red':
        return 'bg-[#E63946]'
      case 'amber':
        return 'bg-[#FFB020]'
      case 'green':
        return 'bg-[#3DD68C]'
      case 'blue':
        return 'bg-[#4DA3FF]'
      default:
        return 'bg-[#E63946]'
    }
  }

  const getVariationColor = () => {
    if (variationDirection === 'up') return 'text-[#3DD68C]'
    if (variationDirection === 'down') return 'text-[#FF5A67]'
    return 'text-muted-foreground'
  }

  return (
    <div
      style={{ animationDelay: `${delayIndex * 50}ms` }}
      className={cn(
        'relative bg-card text-card-foreground border border-border rounded-[10px] p-4 sm:p-5 overflow-hidden transition-all duration-200 hover:border-border/90 hover:shadow-lg dark:hover:shadow-black/40 hover:-translate-y-0.5 animate-pcm-fade-up',
        className,
      )}
    >
      {/* 3px Top Accent Bar */}
      <div className={cn('absolute top-0 left-0 right-0 h-[3px]', getAccentBarColor())} />

      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="font-condensed text-[11px] font-bold tracking-[0.08em] uppercase text-muted-foreground">
          {label}
        </span>
        {icon && <div className="text-muted-foreground/70">{icon}</div>}
      </div>

      <div className="flex items-baseline gap-1.5 my-1">
        <span className="font-condensed text-3xl sm:text-4xl font-bold tracking-tight text-foreground leading-none">
          {value}
        </span>
        {unit && (
          <span className="text-sm font-semibold text-muted-foreground font-condensed">{unit}</span>
        )}
      </div>

      {(variation || caption) && (
        <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-border/40 text-[11px] font-sans">
          {variation && (
            <div className={cn('flex items-center gap-1 font-medium', getVariationColor())}>
              {variationDirection === 'up' && <ArrowUpRight size={13} />}
              {variationDirection === 'down' && <ArrowDownRight size={13} />}
              {variationDirection === 'neutral' && <Minus size={13} />}
              <span>{variation}</span>
            </div>
          )}
          {caption && (
            <span className="text-muted-foreground/75 truncate text-right text-[10px] uppercase font-condensed">
              {caption}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
