import React from 'react'
import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status:
    | 'Aberta'
    | 'Em Andamento'
    | 'Aguardando Peça'
    | 'Concluída'
    | 'Operacional'
    | 'Em Manutenção'
    | 'Atenção'
    | string
  className?: string
  showDot?: boolean
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className, showDot = true }) => {
  const getStyles = (st: string) => {
    switch (st) {
      case 'Aberta':
        return {
          container: 'bg-[#FF5A67]/15 text-[#FF5A67] border-[#FF5A67]/30',
          dot: 'bg-[#FF5A67]',
          label: 'ABERTA',
        }
      case 'Em Andamento':
      case 'Em Manutenção':
        return {
          container: 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/30',
          dot: 'bg-[#FFB020]',
          label: st === 'Em Manutenção' ? 'EM MANUTENÇÃO' : 'EM ANDAMENTO',
        }
      case 'Aguardando Peça':
      case 'Aguardando Peça / Terceiro':
      case 'Atenção':
        return {
          container: 'bg-[#4DA3FF]/15 text-[#4DA3FF] border-[#4DA3FF]/30',
          dot: 'bg-[#4DA3FF]',
          label: st === 'Atenção' ? 'ATENÇÃO' : 'AGUARDANDO PEÇA / TERCEIRO',
        }
      case 'Aguardando Validação':
        return {
          container: 'bg-[#C084FC]/15 text-[#C084FC] border-[#C084FC]/30',
          dot: 'bg-[#C084FC]',
          label: 'AGUARDANDO VALIDAÇÃO',
        }
      case 'Concluída':
      case 'Operacional':
        return {
          container: 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30',
          dot: 'bg-[#3DD68C]',
          label: st === 'Operacional' ? 'OPERACIONAL' : 'CONCLUÍDA',
        }
      default:
        return {
          container: 'bg-muted text-muted-foreground border-border',
          dot: 'bg-muted-foreground',
          label: status.toUpperCase(),
        }
    }
  }

  const { container, dot, label } = getStyles(status)

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide uppercase border font-condensed select-none transition-colors duration-150',
        container,
        className,
      )}
    >
      {showDot && <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', dot)} />}
      <span>{label}</span>
    </span>
  )
}
