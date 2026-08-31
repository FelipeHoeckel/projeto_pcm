import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronRight,
  Flame,
  AlertTriangle,
  User,
  Clock,
  Inbox,
  ArrowUpDown,
  Building2,
  ShieldCheck,
  Activity,
  Cpu,
  Link2,
} from 'lucide-react'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { StatusBadge } from '@/components/common/StatusBadge'
import { WorkOrder } from '@/data/mockData'
import {
  findLastRelatedInProgressOrder,
  getOSStartTime,
  getOSProgressSummary,
  isUnmodifiedOpenOrder,
} from '@/lib/relatedOsService'
import { cn } from '@/lib/utils'

interface OsTableProps {
  orders: WorkOrder[]
  onSelectOrder?: (order: WorkOrder) => void
  onSortBy?: (field: 'code' | 'priority' | 'status' | 'openedAt') => void
  sortBy?: string
  sortAsc?: boolean
}

export const OsTable: React.FC<OsTableProps> = ({
  orders,
  onSelectOrder,
  onSortBy,
  sortBy,
  sortAsc,
}) => {
  const navigate = useNavigate()

  const handleRowClick = (order: WorkOrder) => {
    if (onSelectOrder) {
      onSelectOrder(order)
    } else {
      navigate(`/chamados-os/${order.id}`)
    }
  }

  if (orders.length === 0) {
    return (
      <div className="bg-card border border-border rounded-[10px] p-12 text-center flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-xl bg-muted text-muted-foreground flex items-center justify-center mb-3">
          <Inbox size={24} />
        </div>
        <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
          Nenhuma Ordem de Serviço encontrada
        </h3>
        <p className="text-xs text-muted-foreground font-sans mt-1 max-w-sm">
          Ajuste os filtros de status, prioridade ou setor para visualizar outras ordens de serviço.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-[10px] overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border bg-muted/50 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] font-bold select-none">
              <th
                className="p-3.5 pl-4 cursor-pointer hover:text-foreground"
                onClick={() => onSortBy && onSortBy('code')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Nº / CÓDIGO</span>
                  <ArrowUpDown size={12} className="opacity-60" />
                </div>
              </th>
              <th className="p-3.5">EQUIPAMENTO & SETOR</th>
              <th
                className="p-3.5 cursor-pointer hover:text-foreground"
                onClick={() => onSortBy && onSortBy('priority')}
              >
                <div className="flex items-center gap-1.5">
                  <span>PRIORIDADE</span>
                  <ArrowUpDown size={12} className="opacity-60" />
                </div>
              </th>
              <th
                className="p-3.5 cursor-pointer hover:text-foreground"
                onClick={() => onSortBy && onSortBy('status')}
              >
                <div className="flex items-center gap-1.5">
                  <span>STATUS DO FLUXO</span>
                  <ArrowUpDown size={12} className="opacity-60" />
                </div>
              </th>
              <th className="p-3.5">TIPO</th>
              <th className="p-3.5">RESPONSÁVEL</th>
              <th
                className="p-3.5 cursor-pointer hover:text-foreground"
                onClick={() => onSortBy && onSortBy('openedAt')}
              >
                <div className="flex items-center gap-1.5">
                  <span>ABERTURA / TEMPO</span>
                  <ArrowUpDown size={12} className="opacity-60" />
                </div>
              </th>
              <th className="p-3.5 pr-4 text-right">AÇÕES</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {orders.map((order) => {
              const isCritical = order.priority === 'Crítica' || order.isCritical
              const isOverdue = order.isOverdue
              const isThirdParty =
                order.type === 'Serviço de Terceiros' || Boolean(order.thirdPartyDetails)
              const isPreventiva = order.type === 'Preventiva'
              const isPreditiva = order.type === 'Preditiva'
              const isFromAsset =
                order.origin === 'ativo_recorrente' ||
                Boolean(order.programmedDetails?.generatedAutomatically)
              const hasLinks = Boolean(order.links && order.links.length > 0)
              const isAttention = Boolean(order.isAttentionPoint)
              const isChild = Boolean(order.parentOrderId || order.parentOrderCode)
              const isParent = Boolean(order.childOrderIds && order.childOrderIds.length > 0)

              const isUnmodOpen = isUnmodifiedOpenOrder(order)
              const relatedMatch = isUnmodOpen ? findLastRelatedInProgressOrder(order) : null

              return (
                <React.Fragment key={order.id}>
                  <tr
                    onClick={() => handleRowClick(order)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRowClick(order)
                    }}
                    className={cn(
                      'group hover:bg-muted/50 cursor-pointer transition-colors duration-150 outline-none',
                      'focus-visible:bg-muted/80',
                      isCritical && 'bg-[#E63946]/[0.03] hover:bg-[#E63946]/[0.08]',
                      isUnmodOpen && 'border-b-0',
                    )}
                  >
                    {/* Code & Flags */}{' '}
                    <td className="p-3.5 pl-4 font-mono font-bold text-foreground group-hover:text-[#E63946] transition-colors whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {isCritical && (
                          <span
                            title="Ordem Crítica"
                            className="w-2 h-2 rounded-full bg-[#E63946] animate-pulse flex-shrink-0"
                          />
                        )}
                        <span>{order.code}</span>
                        {isOverdue && (
                          <span
                            title="OS Atrasada"
                            className="px-1.5 py-0.2 rounded bg-[#FFB020]/20 text-[#FFB020] text-[9px] font-condensed font-bold uppercase"
                          >
                            Atraso
                          </span>
                        )}
                        {isThirdParty && (
                          <span
                            title="Serviço de Terceiros"
                            className="px-1.5 py-0.2 rounded bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 text-[9px] font-condensed font-bold uppercase"
                          >
                            Terceiros
                          </span>
                        )}
                        {isFromAsset && (
                          <span
                            title="Gerada a partir da programação recorrente no Ativo"
                            className="px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-400 border border-purple-500/30 text-[9px] font-condensed font-bold uppercase flex items-center gap-0.5"
                          >
                            <Cpu size={9} />
                            Ativo
                          </span>
                        )}
                        {isParent && (
                          <span
                            title="OS Pai: Origem de subordens dependentes"
                            className="px-1.5 py-0.2 rounded bg-[#4DA3FF]/15 text-[#4DA3FF] border border-[#4DA3FF]/30 text-[9px] font-condensed font-bold uppercase flex items-center gap-0.5"
                          >
                            <Link2 size={9} />
                            Pai
                          </span>
                        )}
                        {isChild && (
                          <span
                            title={`OS Filha vinculada a ${order.parentOrderCode || 'OS Pai'}`}
                            className="px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[9px] font-condensed font-bold uppercase flex items-center gap-0.5"
                          >
                            <Link2 size={9} />
                            Filha
                          </span>
                        )}
                        {hasLinks && !isParent && !isChild && (
                          <span
                            title="Possui vínculos e dependências associadas"
                            className="px-1.5 py-0.2 rounded bg-muted text-[#E63946] border border-border text-[9px] font-condensed font-bold uppercase flex items-center gap-0.5"
                          >
                            <Link2 size={9} />
                            {order.links?.length}
                          </span>
                        )}
                        {isAttention && (
                          <span
                            title="Ponto de Atenção Crítico registrado"
                            className="px-1.5 py-0.2 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 text-[9px] font-condensed font-bold uppercase flex items-center gap-0.5 animate-pulse"
                          >
                            <AlertTriangle size={9} />
                            Atenção
                          </span>
                        )}
                      </div>
                    </td>
                    {/* Equipment & Sector */}
                    <td className="p-3.5">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-foreground font-sans truncate max-w-[200px]">
                            {order.equipment}
                          </span>
                          <span className="text-[10px] font-mono text-muted-foreground px-1 py-0.2 rounded bg-muted">
                            {order.equipmentCode}
                          </span>
                        </div>
                        <span className="text-[11px] text-muted-foreground font-sans truncate max-w-[240px]">
                          {order.sector} • {order.location}
                        </span>
                      </div>
                    </td>
                    {/* Priority */}
                    <td className="p-3.5 whitespace-nowrap">
                      <PriorityBadge priority={order.priority} />
                    </td>
                    {/* Status */}
                    <td className="p-3.5 whitespace-nowrap">
                      <StatusBadge status={order.status} />
                    </td>
                    {/* Type */}
                    <td className="p-3.5 whitespace-nowrap">
                      <span
                        className={cn(
                          'font-condensed uppercase tracking-wider text-[11px] px-2 py-0.5 rounded border inline-flex items-center gap-1',
                          isThirdParty &&
                            'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/30 font-semibold',
                          isPreventiva &&
                            'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30 font-semibold',
                          isPreditiva &&
                            'bg-[#4DA3FF]/15 text-[#4DA3FF] border-[#4DA3FF]/30 font-semibold',
                          !isThirdParty &&
                            !isPreventiva &&
                            !isPreditiva &&
                            'text-muted-foreground bg-muted/60 border-border/60',
                        )}
                      >
                        {isPreventiva && <ShieldCheck size={11} />}
                        {isPreditiva && <Activity size={11} />}
                        {isThirdParty && <Building2 size={11} />}
                        {order.type}
                      </span>
                    </td>
                    {/* Technician */}
                    <td className="p-3.5 whitespace-nowrap font-sans">
                      {order.technician ? (
                        <div className="flex items-center gap-1.5 text-foreground/90 font-medium">
                          {isThirdParty ? (
                            <Building2 size={13} className="text-[#FFB020]" />
                          ) : (
                            <User size={13} className="text-muted-foreground" />
                          )}
                          <span className={cn(isThirdParty && 'text-[#FFB020]')}>
                            {order.technician}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground/60 italic text-[11px]">
                          Não atribuído
                        </span>
                      )}
                    </td>
                    {/* Opened At / Relative Time */}
                    <td className="p-3.5 whitespace-nowrap font-sans">
                      <div className="flex flex-col">
                        <span className="text-foreground text-xs">{order.openedAt}</span>
                        <span
                          className={cn(
                            'text-[10px] font-condensed uppercase tracking-wider',
                            isOverdue ? 'text-[#FF5A67] font-bold' : 'text-muted-foreground',
                          )}
                        >
                          {order.relativeTime}
                        </span>
                      </div>
                    </td>
                    {/* Action Link */}
                    <td className="p-3.5 pr-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        aria-label={`Ver detalhes da ${order.code}`}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-muted/60 hover:bg-[#E63946] hover:text-white text-muted-foreground transition-colors"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>

                  {/* Linha de Contexto da Última OS em Andamento (Requisito: OS Aberta sem modificação) */}
                  {isUnmodOpen && (
                    <tr
                      className="bg-muted/15 border-b border-border/70 hover:bg-muted/30 cursor-pointer transition-colors"
                      onClick={() => handleRowClick(order)}
                    >
                      <td colSpan={8} className="py-2 px-4">
                        {relatedMatch ? (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] font-sans">
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <span className="w-2 h-2 rounded-full bg-[#FFB020] animate-pulse shrink-0" />
                              <span className="font-condensed font-bold uppercase text-[10px] text-[#FFB020] tracking-wider shrink-0">
                                Última OS em Andamento:
                              </span>
                              <span
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleRowClick(relatedMatch.relatedOrder)
                                }}
                                className="font-mono font-bold text-foreground hover:text-[#E63946] hover:underline cursor-pointer flex items-center gap-1"
                              >
                                {relatedMatch.relatedOrder.code}
                              </span>
                              <span className="text-muted-foreground">•</span>
                              <span className="text-muted-foreground truncate">
                                {relatedMatch.reasonLabel}
                              </span>
                              <span className="text-muted-foreground">•</span>
                              <span className="text-muted-foreground">
                                Início:{' '}
                                <strong className="text-foreground">
                                  {getOSStartTime(relatedMatch.relatedOrder)}
                                </strong>
                              </span>
                              <span className="text-muted-foreground">•</span>
                              <span className="text-muted-foreground">
                                Resp:{' '}
                                <strong className="text-foreground">
                                  {relatedMatch.relatedOrder.technician || 'Equipe PCM'}
                                </strong>
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-muted-foreground shrink-0 max-w-md">
                              <span className="truncate italic text-[10px]">
                                &ldquo;{getOSProgressSummary(relatedMatch.relatedOrder)}&rdquo;
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleRowClick(relatedMatch.relatedOrder)
                                }}
                                className="text-[10px] font-condensed font-bold uppercase text-[#FFB020] hover:underline whitespace-nowrap ml-1"
                              >
                                Acessar OS →
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 py-1 text-[11px] text-muted-foreground/70 font-sans italic">
                            <span className="text-muted-foreground/40">•</span>
                            <span>Sem OS anterior em andamento relacionada</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              )
            })}{' '}
          </tbody>
        </table>
      </div>
    </div>
  )
}
