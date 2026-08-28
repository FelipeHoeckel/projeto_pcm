import React from 'react'
import { cn } from '@/lib/utils'

interface OperatorAvatarProps {
  initials?: string
  name?: string
  role?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
  showStatus?: boolean
}

export const OperatorAvatar: React.FC<OperatorAvatarProps> = ({
  initials = 'OP',
  name = 'Operador Dicorpo',
  role = 'Turno A',
  size = 'md',
  className,
  showStatus = true,
}) => {
  const sizeMap = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-11 h-11 text-sm',
  }

  return (
    <div
      className={cn('relative inline-flex items-center justify-center select-none', className)}
      title={`${name} — ${role}`}
    >
      <div
        className={cn(
          'rounded-full bg-[#171A1F] dark:bg-[#1D2128] border-2 border-[#E63946] text-[#EBEDF0] font-condensed font-bold flex items-center justify-center shadow-sm tracking-wider',
          sizeMap[size],
        )}
      >
        <span>{initials}</span>
      </div>
      {showStatus && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#3DD68C] border-2 border-background rounded-full"
          aria-label="Operador online"
        />
      )}
    </div>
  )
}
