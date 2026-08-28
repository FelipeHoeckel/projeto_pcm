import React from 'react'
import { cn } from '@/lib/utils'

interface PriorityBadgeProps {
  priority: 'Alta' | 'Média' | 'Baixa' | string
  className?: string
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className }) => {
  const getStyles = (p: string) => {
    switch (p) {
      case 'Crítica':
        return {
          container: 'bg-[#E63946]/25 text-[#FF5A67] border-[#E63946]/50 animate-pulse',
          dot: 'bg-[#E63946]',
          label: 'CRÍTICA',
        }
      case 'Alta':
        return {
          container: 'bg-[#E63946]/15 text-[#FF5A67] border-[#E63946]/30',
          dot: 'bg-[#E63946]',
          label: 'ALTA',
        }
      case 'Média':
        return {
          container: 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/30',
          dot: 'bg-[#FFB020]',
          label: 'MÉDIA',
        }
      case 'Baixa':
      default:
        return {
          container: 'bg-muted/70 text-muted-foreground border-border',
          dot: 'bg-muted-foreground',
          label: 'BAIXA',
        }
    }
  }

  const { container, dot, label } = getStyles(priority)

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase border font-condensed select-none',
        container,
        className,
      )}
    >
      <span className={cn('w-1 h-1 rounded-full flex-shrink-0', dot)} />
      <span>{label}</span>
    </span>
  )
}
