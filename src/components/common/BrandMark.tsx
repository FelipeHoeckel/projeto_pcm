import React from 'react'
import { Cog } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg'
  showTagline?: boolean
  className?: string
  collapsed?: boolean
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 'md',
  showTagline = true,
  className,
  collapsed = false,
}) => {
  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 24 : 20
  const boxSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9'

  return (
    <div
      className={cn(
        'flex items-center gap-3 select-none animate-pcm-brand group transition-transform duration-150',
        className,
      )}
      aria-label="PCM Dicorpo - Planejamento e Controle da Manutenção"
    >
      {/* Brand Icon (rounded square with gear) */}
      <div
        className={cn(
          boxSize,
          'bg-[#E63946] text-white rounded-lg flex items-center justify-center shadow-md shadow-[#E63946]/20 transition-all duration-200 group-hover:scale-105 group-hover:bg-[#F15460] flex-shrink-0',
        )}
      >
        <Cog size={iconSize} className="animate-[spin_20s_linear_infinite]" />
      </div>

      {/* Brand Typography */}
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-condensed text-xl font-bold tracking-tight text-foreground">
              PCM
            </span>
            <span className="h-3.5 w-[1px] bg-border" />
            <span className="font-condensed text-xs font-semibold tracking-wider text-[#E63946] uppercase">
              Planta 01
            </span>
          </div>
          {showTagline && (
            <span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase mt-0.5">
              DICORPO
            </span>
          )}
        </div>
      )}
    </div>
  )
}
