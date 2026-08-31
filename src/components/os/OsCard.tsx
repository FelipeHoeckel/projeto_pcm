import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Clock,
  User,
  MapPin,
  AlertTriangle,
  Flame,
  ChevronRight,
  Paperclip,
  Package,
  Building2,
  ShieldCheck,
  Activity,
  Cpu,
  Link2,
} from 'lucide-react'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { StatusBadge } from '@/components/common/StatusBadge'
import { WorkOrder } from '@/data/mockData'
import { LastInProgressOrderCard } from '@/components/os/LastInProgressOrderCard'
import { isUnmodifiedOpenOrder } from '@/lib/relatedOsService'
import { cn } from '@/lib/utils'

interface OsCardProps {
  order: WorkOrder
  onSelect?: (order: WorkOrder) => void
  showStatus?: boolean
  compact?: boolean
  className?: string
}

export const OsCard: React.FC<OsCardProps> = ({
  order,
  onSelect,
  showStatus = false,
  compact = false,
  className,
}) => {
  const navigate = useNavigate()

  const handleClick = () => {
    if (onSelect) {
      onSelect(order)
    } else {
      navigate(`/chamados-os/${order.id}`)
    }
  }

  const isCritical = order.priority === 'Crítica' || order.isCritical
  const isOverdue = order.isOverdue
  const isThirdParty = order.type === 'Serviço de Terceiros' || Boolean(order.thirdPartyDetails)
  const isPreventiva = order.type === 'Preventiva'
  const isPreditiva = order.type === 'Preditiva'
  const isFromAsset =
    order.origin === 'ativo_recorrente' || Boolean(order.programmedDetails?.generatedAutomatically)
  const hasLinks = Boolean(order.links && order.links.length > 0)
  const isAttention = Boolean(order.isAttentionPoint)
  const isChild = Boolean(order.parentOrderId || order.parentOrderCode)
  const isParent = Boolean(order.childOrderIds && order.childOrderIds.length > 0)

  return (
    <div
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleClick()
        }
      }}
      className={cn(
        'group relative bg-card text-card-foreground border rounded-[10px] p-3.5 sm:p-4 text-left transition-all duration-200 cursor-pointer select-none outline-none',
        'hover:border-border/90 hover:shadow-lg dark:hover:shadow-black/50 hover:-translate-y-0.5',
        'focus-visible:ring-2 focus-visible:ring-[#E63946]',
        isCritical && 'border-l-4 border-l-[#E63946] bg-primary/[0.02]',
        isOverdue && 'border-amber-500/50 bg-amber-500/[0.02]',
        !isCritical && !isOverdue && 'border-border',
        className,
      )}
    >
      {/* Top Bar: OS Code, Critical / Overdue Badges & Priority */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-condensed font-bold text-sm tracking-wide text-foreground group-hover:text-[#E63946] transition-colors">
            {order.code}
          </span>
          {isCritical && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#E63946]/20 text-[#FF5A67] border border-[#E63946]/40 text-[10px] font-condensed font-bold uppercase tracking-wider animate-pulse">
              <Flame size={11} className="text-[#E63946]" />
              Crítica
            </span>
          )}
          {isOverdue && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 text-[10px] font-condensed font-bold uppercase tracking-wider">
              <AlertTriangle size={11} />
              Atrasada
            </span>
          )}
          {isThirdParty && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 text-[10px] font-condensed font-bold uppercase tracking-wider">
              <Building2 size={10} />
              Terceiros
            </span>
          )}
          {isPreventiva && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 text-[10px] font-condensed font-bold uppercase tracking-wider">
              <ShieldCheck size={10} />
              Preventiva
            </span>
          )}
          {isPreditiva && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#4DA3FF]/15 text-[#4DA3FF] border border-[#4DA3FF]/30 text-[10px] font-condensed font-bold uppercase tracking-wider">
              <Activity size={10} />
              Preditiva
            </span>
          )}
          {isFromAsset && (
            <span
              title="Origem: Gerada automaticamente a partir da programação recorrente no Ativo"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/30 text-[9px] font-condensed font-bold uppercase tracking-wider"
            >
              <Cpu size={9} />
              Ativo
            </span>
          )}
          {isParent && (
            <span
              title="Esta OS possui subordens dependentes (OS Pai)"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#4DA3FF]/15 text-[#4DA3FF] border border-[#4DA3FF]/30 text-[9px] font-condensed font-bold uppercase tracking-wider"
            >
              <Link2 size={9} />
              OS Pai
            </span>
          )}
          {isChild && (
            <span
              title={`Esta OS é uma subordem vinculada a ${order.parentOrderCode || 'OS Pai'}`}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[9px] font-condensed font-bold uppercase tracking-wider"
            >
              <Link2 size={9} />
              OS Filha
            </span>
          )}
          {isAttention && (
            <span
              title="Ponto de Atenção Crítico: Dependência direta ou bloqueio em outra OS"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 text-[9px] font-condensed font-bold uppercase tracking-wider animate-pulse"
            >
              <AlertTriangle size={9} />
              Atenção
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <PriorityBadge priority={order.priority} />
          {showStatus && <StatusBadge status={order.status} />}
        </div>
      </div>

      {/* Equipment & Code */}
      <div className="mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <span className="truncate">{order.equipment}</span>
          <span className="text-[10px] font-mono text-muted-foreground px-1.5 py-0.2 rounded bg-muted flex-shrink-0">
            {order.equipmentCode}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-sans mt-0.5">
          <MapPin size={11} className="text-muted-foreground/70 flex-shrink-0" />
          <span className="truncate">
            {order.sector} • {order.location}
          </span>
        </div>
      </div>

      {/* Description */}
      {!compact && (
        <p className="text-xs text-muted-foreground font-sans line-clamp-2 leading-relaxed mb-2.5">
          {order.description}
        </p>
      )}

      {/* Bloco de Contexto da Última OS em Andamento (Requisito: OS Abertas sem modificação de status) */}
      {isUnmodifiedOpenOrder(order) && (
        <div className="mb-2.5">
          <LastInProgressOrderCard order={order} variant="compact" />
        </div>
      )}

      {/* Footer Info: Responsible, Badges count, Time / Due */}
      <div className="pt-2.5 border-t border-border/50 flex items-center justify-between gap-2 text-[11px] text-muted-foreground font-sans">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          {isThirdParty ? (
            <Building2 size={12} className="text-[#FFB020] flex-shrink-0" />
          ) : (
            <User size={12} className="text-muted-foreground/70 flex-shrink-0" />
          )}
          <span className="truncate">
            {order.technician ? (
              <strong
                className={cn(
                  'font-medium',
                  isThirdParty ? 'text-[#FFB020]' : 'text-foreground/90',
                )}
              >
                {order.technician}
              </strong>
            ) : (
              <span className="italic text-muted-foreground/80">
                {isThirdParty ? 'Prestador externo' : 'Sem responsável'}
              </span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {hasLinks && (
            <span
              className="inline-flex items-center gap-0.5 text-[10px] text-[#E63946] font-bold"
              title={`${order.links?.length} vínculo(s) entre OS`}
            >
              <Link2 size={11} />
              {order.links?.length}
            </span>
          )}

          {order.attachments.length > 0 && (
            <span
              className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground"
              title={`${order.attachments.length} anexo(s)`}
            >
              <Paperclip size={11} />
              {order.attachments.length}
            </span>
          )}

          {order.materials.length > 0 && (
            <span
              className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground"
              title={`${order.materials.length} material(is)`}
            >
              <Package size={11} />
              {order.materials.length}
            </span>
          )}

          <div
            className={cn(
              'inline-flex items-center gap-1 font-condensed uppercase tracking-wider text-[10px]',
              isOverdue ? 'text-[#FF5A67] font-bold' : 'text-muted-foreground',
            )}
          >
            <Clock size={11} />
            <span>{order.relativeTime}</span>
          </div>

          <ChevronRight
            size={14}
            className="text-muted-foreground/50 group-hover:text-[#E63946] group-hover:translate-x-0.5 transition-all"
          />
        </div>
      </div>
    </div>
  )
}
