import React from 'react'
import { cn } from '@/lib/utils'

interface ChipProps {
  children: React.ReactNode
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'info' | 'outline'
  size?: 'sm' | 'md'
  icon?: React.ReactNode
  pulse?: boolean
  className?: string
  onClick?: () => void
}

export const Chip: React.FC<ChipProps> = ({
  children,
  variant = 'default',
  size = 'md',
  icon,
  pulse = false,
  className,
  onClick,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'accent':
        return 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/30 hover:bg-[#E63946]/25'
      case 'success':
        return 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30'
      case 'warning':
        return 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/30'
      case 'info':
        return 'bg-[#4DA3FF]/15 text-[#4DA3FF] border-[#4DA3FF]/30'
      case 'outline':
        return 'bg-transparent text-foreground border-border hover:bg-muted/50'
      default:
        return 'bg-secondary text-secondary-foreground border-border/60 hover:bg-muted'
    }
  }

  const sizeStyles = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'

  return (
    <span
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium border transition-colors select-none font-sans',
        getVariantStyles(),
        sizeStyles,
        onClick && 'cursor-pointer active:scale-95',
        className,
      )}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3DD68C] opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3DD68C]" />
        </span>
      )}
      {icon && <span className="flex-shrink-0 text-current">{icon}</span>}
      <span>{children}</span>
    </span>
  )
}
