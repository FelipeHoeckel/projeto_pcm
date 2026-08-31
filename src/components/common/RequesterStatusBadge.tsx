import React from 'react'
import { cn } from '@/lib/utils'
import { Clock, Mail, CheckCircle2, UserCheck, AlertCircle } from 'lucide-react'
import { RequesterStatus } from '@/data/mockData'

interface RequesterStatusBadgeProps {
  status: RequesterStatus | string
  className?: string
  showIcon?: boolean
}

export const RequesterStatusBadge: React.FC<RequesterStatusBadgeProps> = ({
  status,
  className,
  showIcon = true,
}) => {
  const normalized = (status || '').toString().toLowerCase()

  const getStyle = () => {
    switch (normalized) {
      case 'pendente':
        return {
          container: 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/30',
          dot: 'bg-[#FFB020]',
          label: 'PENDENTE',
          icon: Clock,
          tooltip: 'Cadastro criado, convite por e-mail ainda não enviado',
        }
      case 'convidado':
        return {
          container: 'bg-[#4DA3FF]/15 text-[#4DA3FF] border-[#4DA3FF]/30',
          dot: 'bg-[#4DA3FF]',
          label: 'CONVIDADO',
          icon: Mail,
          tooltip: 'Convite enviado por e-mail — aguardando conclusão do acesso',
        }
      case 'ativo':
        return {
          container: 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30',
          dot: 'bg-[#3DD68C]',
          label: 'ATIVO',
          icon: CheckCircle2,
          tooltip: 'Acesso concluído e habilitado para abertura de OS',
        }
      case 'inativo':
        return {
          container: 'bg-[#8B949E]/15 text-[#8B949E] border-[#8B949E]/30',
          dot: 'bg-[#8B949E]',
          label: 'INATIVO',
          icon: AlertCircle,
          tooltip: 'Acesso desativado ou solicitante desligado',
        }
      default:
        return {
          container: 'bg-muted text-muted-foreground border-border',
          dot: 'bg-muted-foreground',
          label: (status || 'INDEFINIDO').toString().toUpperCase(),
          icon: UserCheck,
          tooltip: 'Status do solicitante',
        }
    }
  }

  const { container, dot, label, icon: Icon, tooltip } = getStyle()

  return (
    <span
      title={tooltip}
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-condensed font-bold tracking-wider uppercase border select-none transition-colors duration-150',
        container,
        className,
      )}
    >
      {showIcon ? (
        <Icon size={11} className="shrink-0" />
      ) : (
        <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', dot)} />
      )}
      <span>{label}</span>
    </span>
  )
}
