import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  Clock,
  User,
  ExternalLink,
  Info,
  Link2,
  Cpu,
  Layers,
  Sparkles,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react'
import { WorkOrder } from '@/data/mockData'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  findLastRelatedInProgressOrder,
  getOSStartTime,
  getOSProgressSummary,
  RelatedInProgressOSResult,
  isUnmodifiedOpenOrder,
} from '@/lib/relatedOsService'
import { cn } from '@/lib/utils'

interface LastInProgressOrderCardProps {
  order: WorkOrder
  /** Modo de exibição: 'compact' (para cards Kanban), 'table-row' (para linha da tabela) ou 'full' (para o detalhe da OS) */
  variant?: 'compact' | 'full' | 'banner'
  /** Força a exibição mesmo se a OS não for status Aberta (opcional) */
  forceShow?: boolean
  className?: string
  /** Callback opcional de clique */
  onSelectOrder?: (order: WorkOrder) => void
}

export const LastInProgressOrderCard: React.FC<LastInProgressOrderCardProps> = ({
  order,
  variant = 'compact',
  forceShow = false,
  className,
  onSelectOrder,
}) => {
  const navigate = useNavigate()

  // Se não for uma OS aberta sem modificação de status e não estiver forçado, não renderiza
  const shouldCheck = forceShow || isUnmodifiedOpenOrder(order)
  if (!shouldCheck) {
    return null
  }

  const match: RelatedInProgressOSResult | null = findLastRelatedInProgressOrder(order)

  const handleNavigateToRelated = (e: React.MouseEvent, related: WorkOrder) => {
    e.stopPropagation()
    if (onSelectOrder) {
      onSelectOrder(related)
    } else {
      navigate(`/chamados-os/${related.id}`)
    }
  }

  // Render quando NÃO existir OS anterior em andamento relacionada
  if (!match) {
    if (variant === 'compact') {
      return (
        <div
          className={cn(
            'p-2 rounded-md bg-muted/20 border border-dashed border-border/60 text-[10px] text-muted-foreground/70 flex items-center gap-1.5 font-sans select-none',
            className,
          )}
        >
          <Info size={11} className="text-muted-foreground/50 shrink-0" />
          <span className="truncate">Sem OS anterior em andamento relacionada</span>
        </div>
      )
    }

    return (
      <div
        className={cn(
          'p-3.5 rounded-lg bg-muted/20 border border-dashed border-border/70 text-xs text-muted-foreground flex items-center justify-between gap-2 font-sans',
          className,
        )}
      >
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-muted/50 text-muted-foreground flex items-center justify-center shrink-0">
            <Info size={13} />
          </div>
          <span>Sem OS anterior em andamento relacionada para este ativo ou setor.</span>
        </div>
        <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground/60">
          Início sem sobreposição
        </span>
      </div>
    )
  }

  const { relatedOrder, reasonLabel, reasonType, linkDetails } = match
  const startTime = getOSStartTime(relatedOrder)
  const progressSummary = getOSProgressSummary(relatedOrder)
  const technician = relatedOrder.technician || 'Equipe PCM Dicorpo'
  const isAttention = Boolean(linkDetails?.isAttentionPoint || relatedOrder.isAttentionPoint)

  // 1. VARIANTE COMPACTA (Para OsCard no Kanban)
  if (variant === 'compact') {
    return (
      <div
        onClick={(e) => handleNavigateToRelated(e, relatedOrder)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleNavigateToRelated(e as unknown as React.MouseEvent, relatedOrder)
          }
        }}
        className={cn(
          'rounded-md border p-2 text-[11px] transition-all duration-150 text-left cursor-pointer group/related outline-none',
          isAttention
            ? 'bg-[#FFB020]/10 border-[#FFB020]/40 hover:bg-[#FFB020]/15'
            : 'bg-amber-500/10 dark:bg-amber-950/20 border-amber-500/30 hover:border-amber-500/50 hover:bg-amber-500/15',
          className,
        )}
      >
        {/* Cabeçalho do Bloco Compacto */}
        <div className="flex items-center justify-between gap-1 mb-1">
          <div className="flex items-center gap-1 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFB020] animate-pulse shrink-0" />
            <span className="font-condensed font-bold uppercase tracking-wider text-[10px] text-[#FFB020] truncate">
              Última OS em Andamento ({reasonLabel})
            </span>
          </div>
          <ExternalLink
            size={11}
            className="text-muted-foreground group-hover/related:text-[#E63946] shrink-0 transition-colors"
          />
        </div>

        {/* Linha de Identificação & Status */}
        <div className="flex items-center justify-between gap-1.5 font-mono text-[11px]">
          <span className="font-bold text-foreground group-hover/related:text-[#E63946] transition-colors">
            {relatedOrder.code}
          </span>
          <span className="font-sans text-[10px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded bg-[#FFB020]/20 text-[#FFB020]">
            Em Andamento
          </span>
        </div>

        {/* Início e Responsável */}
        <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground font-sans">
          <div className="flex items-center gap-1 truncate">
            <User size={10} className="text-muted-foreground/70 shrink-0" />
            <span className="truncate font-medium text-foreground/85">{technician}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Clock size={10} className="text-muted-foreground/70" />
            <span>{startTime}</span>
          </div>
        </div>

        {/* Resumo do Andamento */}
        <p className="mt-1 text-[10px] text-muted-foreground font-sans line-clamp-2 leading-tight italic">
          &ldquo;{progressSummary}&rdquo;
        </p>
      </div>
    )
  }

  // 2. VARIANTE FULL (Para o Detalhe da OS / Top Banner)
  return (
    <div
      className={cn(
        'p-4 sm:p-4.5 rounded-xl border text-xs shadow-sm space-y-3 transition-all',
        isAttention
          ? 'bg-gradient-to-r from-[#FFB020]/15 via-[#FFB020]/10 to-transparent border-[#FFB020]/50'
          : 'bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent border-amber-500/40 dark:border-amber-500/30',
        className,
      )}
    >
      {/* Header do Banner de Contexto Operacional */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-border/50">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center font-bold shrink-0',
              isAttention
                ? 'bg-[#FFB020]/25 text-[#FFB020] border border-[#FFB020]/40'
                : 'bg-amber-500/20 text-[#FFB020] border border-amber-500/30',
            )}
          >
            <Activity size={17} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-condensed font-bold uppercase tracking-wider text-xs text-[#FFB020]">
                Contexto Operacional: Última OS em Andamento Relacionada
              </span>
              <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-background/80 text-foreground border border-border/80">
                {reasonLabel}
              </span>
              {isAttention && (
                <span className="inline-flex items-center gap-1 text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 animate-pulse">
                  <AlertTriangle size={10} /> Ponto de Atenção
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground font-sans mt-0.5">
              Identificada para orientar a continuidade do atendimento e evitar retrabalho ou
              conflito de manutenção.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => handleNavigateToRelated(e, relatedOrder)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card hover:bg-muted text-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm shrink-0 self-start sm:self-auto"
        >
          <span>Ver OS {relatedOrder.code}</span>
          <ArrowRight size={13} className="text-[#E63946]" />
        </button>
      </div>

      {/* Grid de Informações Chave da OS em Andamento */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-sans">
        {/* Número da OS & Equipamento */}
        <div className="p-2.5 rounded-lg bg-background/70 border border-border/60 space-y-0.5">
          <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
            NÚMERO DA OS & ATIVO
          </span>
          <div className="flex items-center gap-1.5">
            <span className="font-mono font-bold text-foreground text-sm">{relatedOrder.code}</span>
            <span className="text-[10px] font-mono text-muted-foreground px-1 py-0.2 rounded bg-muted">
              {relatedOrder.equipmentCode}
            </span>
          </div>
          <span className="text-[11px] text-muted-foreground truncate block">
            {relatedOrder.equipment}
          </span>
        </div>

        {/* Status Atual */}
        <div className="p-2.5 rounded-lg bg-background/70 border border-border/60 space-y-0.5">
          <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
            STATUS DO ATENDIMENTO
          </span>
          <div className="pt-0.5">
            <StatusBadge status={relatedOrder.status} />
          </div>
          <span className="text-[10px] text-muted-foreground block pt-0.5">
            Prioridade: <strong className="text-foreground">{relatedOrder.priority}</strong>
          </span>
        </div>

        {/* Data de Início / Abertura */}
        <div className="p-2.5 rounded-lg bg-background/70 border border-border/60 space-y-0.5">
          <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <Clock size={11} className="text-[#FFB020]" />
            DATA DE INÍCIO
          </span>
          <strong className="text-foreground font-mono text-xs block">{startTime}</strong>
          <span className="text-[10px] text-muted-foreground">
            Abertura: {relatedOrder.openedAt}
          </span>
        </div>

        {/* Responsável Técnico */}
        <div className="p-2.5 rounded-lg bg-background/70 border border-border/60 space-y-0.5">
          <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <User size={11} className="text-[#3DD68C]" />
            RESPONSÁVEL TÉCNICO
          </span>
          <strong className="text-foreground text-xs block truncate">{technician}</strong>
          <span className="text-[10px] text-muted-foreground truncate block">
            Setor: {relatedOrder.sector}
          </span>
        </div>
      </div>

      {/* Resumo do Andamento */}
      <div className="p-3 rounded-lg bg-background/80 border border-border/70 space-y-1">
        <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
          <Activity size={11} className="text-[#FFB020]" />
          RESUMO DO ANDAMENTO DA ÚLTIMA OS RELACIONADA
        </span>
        <p className="text-xs text-foreground/90 font-sans leading-relaxed">{progressSummary}</p>
      </div>
    </div>
  )
}
