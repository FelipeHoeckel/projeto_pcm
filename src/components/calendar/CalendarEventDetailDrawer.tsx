import React from 'react'
import { CalendarEvent, CalendarEventType, CalendarEventStatus } from '@/data/mockData'
import { getEventTypeStyle, getStatusStyle } from './CalendarEventCard'
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Building2,
  Users,
  Wrench,
  ShieldCheck,
  Activity,
  AlertTriangle,
  FileText,
  ExternalLink,
  ArrowRight,
  CheckCircle2,
  CalendarDays,
  Sparkles,
  Tag,
  Link2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface CalendarEventDetailDrawerProps {
  event: CalendarEvent | null
  onClose: () => void
  onUpdateStatus?: (eventId: string, newStatus: CalendarEventStatus) => void
  onRescheduleQuick?: (eventId: string, newDate: string, newTime: string) => void
}

export const CalendarEventDetailDrawer: React.FC<CalendarEventDetailDrawerProps> = ({
  event,
  onClose,
  onUpdateStatus,
  onRescheduleQuick,
}) => {
  const navigate = useNavigate()

  if (!event) return null

  const style = getEventTypeStyle(event.type)
  const statusStyle = getStatusStyle(event.status)
  const Icon = style.icon

  // Format date display (e.g. 2024-09-04 -> Quarta-feira, 04 de Setembro de 2024)
  const formatDateFull = (dateStr: string) => {
    try {
      const [year, month, day] = dateStr.split('-').map(Number)
      const d = new Date(year, month - 1, day)
      return d.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    } catch {
      return dateStr
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in">
      {/* Backdrop click */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      {/* Drawer Container */}
      <aside
        className="w-full max-w-lg bg-card text-card-foreground border-l border-border h-full flex flex-col shadow-2xl animate-fade-in-up md:animate-fade-in sm:w-[480px] z-10 overflow-hidden"
        role="dialog"
        aria-label="Detalhes do Evento do Calendário"
      >
        {/* Top Header */}
        <div className="p-5 border-b border-border flex items-start justify-between gap-3 bg-muted/20">
          <div className="flex items-start gap-3">
            <div
              className={cn(
                'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm',
                style.badgeBg,
                style.text,
              )}
            >
              <Icon size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span
                  className={cn(
                    'text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded border',
                    style.badgeBg,
                    style.text,
                    style.border,
                  )}
                >
                  {event.type}
                </span>
                <span
                  className={cn(
                    'text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded border',
                    statusStyle.className,
                  )}
                >
                  {statusStyle.label}
                </span>
                {event.priority && (
                  <span
                    className={cn(
                      'text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded',
                      event.priority === 'Crítica' && 'bg-[#E63946] text-white',
                      event.priority === 'Alta' && 'bg-[#FF5A67]/20 text-[#FF5A67]',
                      event.priority === 'Média' && 'bg-[#FFB020]/20 text-[#FFB020]',
                      event.priority === 'Baixa' && 'bg-[#3DD68C]/20 text-[#3DD68C]',
                    )}
                  >
                    Prioridade {event.priority}
                  </span>
                )}
              </div>
              <h3 className="font-condensed text-lg font-bold uppercase tracking-tight text-foreground line-clamp-2">
                {event.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex-shrink-0"
            aria-label="Fechar painel"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin">
          {/* Unavailability Notice Banner (if non-OS block) */}
          {event.isUnavailabilityBlock && (
            <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/40 text-purple-200 space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-purple-500/30 text-purple-200 text-[10px] font-condensed font-bold uppercase">
                  ⛔ Bloqueio de Agenda (Não é OS)
                </span>
                {event.unavailabilityCategory && (
                  <span className="text-xs font-mono text-purple-300">
                    {event.unavailabilityCategory}
                  </span>
                )}
              </div>
              <p className="text-xs text-purple-200/90 leading-relaxed font-sans">
                Este evento reserva a agenda do setor/responsável para impedir conflitos
                operacionais. Não gera ordem de serviço e não altera o índice de disponibilidade dos
                ativos.
              </p>
              {event.unavailabilityReason && (
                <div className="pt-2 border-t border-purple-500/20">
                  <span className="text-[10px] font-condensed uppercase font-bold text-purple-400 block mb-1">
                    Motivo Informado Livremente:
                  </span>
                  <div className="text-sm font-sans font-medium text-white bg-purple-900/30 p-2.5 rounded border border-purple-500/30">
                    &ldquo;{event.unavailabilityReason}&rdquo;
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick Schedule info Box */}
          <div className="p-4 rounded-xl bg-background/80 border border-border space-y-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-condensed uppercase tracking-wider font-bold">
              <Calendar
                size={14}
                className={event.isUnavailabilityBlock ? 'text-purple-400' : 'text-[#E63946]'}
              />
              <span>DATA & HORÁRIO PROGRAMADO</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-sans font-bold text-base text-foreground capitalize">
                  {formatDateFull(event.date)}
                </div>
                <div className="font-mono text-sm text-muted-foreground flex items-center gap-2 mt-0.5">
                  <Clock
                    size={13}
                    className={event.isUnavailabilityBlock ? 'text-purple-400' : 'text-[#E63946]'}
                  />
                  <span className="font-bold text-foreground">
                    {event.startTime} às {event.endTime}
                  </span>
                  <span>• Duração: {event.duration}</span>
                </div>
              </div>

              {/* Quick status toggle button */}
              {onUpdateStatus && (
                <div className="flex items-center gap-1.5 self-start sm:self-center">
                  {event.status !== 'Concluído' ? (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(event.id, 'Concluído')}
                      className="px-2.5 py-1.5 rounded-lg bg-[#3DD68C]/15 hover:bg-[#3DD68C]/25 text-[#3DD68C] border border-[#3DD68C]/30 text-xs font-condensed font-bold uppercase tracking-wider transition-colors flex items-center gap-1"
                    >
                      <CheckCircle2 size={13} />
                      Concluir
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(event.id, 'Programado')}
                      className="px-2.5 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider transition-colors flex items-center gap-1"
                    >
                      <Clock size={13} />
                      Reabrir
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {event.description && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <FileText size={13} />
                {event.isUnavailabilityBlock
                  ? 'Observações e Impacto'
                  : 'Descrição / Escopo do Trabalho'}
              </label>
              <div className="p-3.5 rounded-lg bg-background/50 border border-border text-xs sm:text-sm text-foreground/90 font-sans leading-relaxed">
                {event.description}
              </div>
            </div>
          )}

          {/* Asset and Sector Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {!event.isUnavailabilityBlock && (
              <div className="p-3.5 rounded-lg border border-border bg-background/40 space-y-1">
                <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Wrench size={12} className="text-[#E63946]" />
                  EQUIPAMENTO / MÁQUINA
                </span>
                <div className="font-sans font-bold text-sm text-foreground">
                  {event.equipment || 'Não especificado'}
                </div>
                {event.equipmentCode && (
                  <div className="font-mono text-xs text-[#E63946] font-semibold">
                    TAG: {event.equipmentCode}
                  </div>
                )}
              </div>
            )}

            {/* Vínculos Operacionais e Dependências no Drawer */}
            {event.hasLinks && (
              <div className="p-3.5 rounded-lg border border-[#E63946]/30 bg-[#E63946]/5 space-y-1 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#E63946] flex items-center gap-1">
                    <Link2 size={12} />
                    VÍNCULOS ENTRE ORDENS DE SERVIÇO
                  </span>
                  {event.isAttentionPoint && (
                    <span className="text-[10px] text-[#FFB020] font-bold flex items-center gap-1 uppercase">
                      <AlertTriangle size={11} /> Ponto de Atenção Crítico
                    </span>
                  )}
                </div>
                <div className="text-xs text-foreground font-sans">
                  {event.parentOrderCode ? (
                    <span>
                      Esta ordem é uma subordem filha vinculada a{' '}
                      <strong className="text-[#E63946]">{event.parentOrderCode}</strong>.
                    </span>
                  ) : event.linkedOrderCodes && event.linkedOrderCodes.length > 0 ? (
                    <span>
                      Ordens vinculadas:{' '}
                      <strong className="text-[#E63946]">
                        {event.linkedOrderCodes.join(', ')}
                      </strong>
                    </span>
                  ) : (
                    <span>Possui dependências e vínculos cadastrados no fluxo principal.</span>
                  )}
                </div>
              </div>
            )}
            )}

            <div className="p-3.5 rounded-lg border border-border bg-background/40 space-y-1">
              <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <MapPin
                  size={12}
                  className={event.isUnavailabilityBlock ? 'text-purple-400' : 'text-[#E63946]'}
                />
                SETOR & LOCALIZAÇÃO
              </span>
              <div className="font-sans font-bold text-sm text-foreground">
                {event.sector || 'Todos os setores'}
              </div>
              <div className="text-xs text-muted-foreground truncate">
                {event.location || 'Planta Principal Dicorpo'}
              </div>
            </div>
          </div>

          {/* Responsible & Vendor Details */}
          <div className="p-4 rounded-xl border border-border bg-background/50 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                {event.responsibleType === 'terceiro' ? (
                  <>
                    <Building2 size={13} className="text-[#FFB020]" />
                    PRESTADOR DE SERVIÇO / TERCEIRO
                  </>
                ) : (
                  <>
                    <Users size={13} className="text-[#E63946]" />
                    TÉCNICO RESPONSÁVEL (INTERNO)
                  </>
                )}
              </span>
              <span className="text-[10px] font-condensed uppercase font-semibold text-muted-foreground">
                {event.responsibleType === 'terceiro' ? 'Equipe Externa' : 'Quadro Próprio'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted border border-border flex items-center justify-center font-condensed font-bold text-sm text-foreground">
                {event.responsible
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div>
                <div className="font-sans font-bold text-sm text-foreground">
                  {event.responsible}
                </div>
                {event.company && (
                  <div className="text-xs text-[#FFB020] font-medium">{event.company}</div>
                )}
                <div className="text-[11px] text-muted-foreground">
                  {event.responsibleType === 'terceiro'
                    ? 'Especialista homologado NR'
                    : 'Turno A • Mecânica / Automação'}
                </div>
              </div>
            </div>
          </div>

          {/* Tags */}
          {event.tags && event.tags.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Tag size={12} />
                TAGS E CATEGORIAS
              </span>
              <div className="flex flex-wrap gap-1.5">
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md bg-muted text-foreground text-[11px] font-sans border border-border/80"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Related Modules Quick Links */}
          <div className="p-4 rounded-xl bg-muted/30 border border-border/80 space-y-2">
            <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles
                size={13}
                className={event.isUnavailabilityBlock ? 'text-purple-400' : 'text-[#E63946]'}
              />
              {event.isUnavailabilityBlock
                ? 'INFORMAÇÕES DE PLANEJAMENTO'
                : 'VÍNCULO COM A ORDEM DE SERVIÇO'}
            </div>

            {event.workOrderId ? (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  navigate(`/chamados-os/${event.workOrderId}`)
                }}
                className="w-full p-2.5 rounded-lg bg-card border border-[#E63946]/40 hover:border-[#E63946] hover:bg-[#E63946]/10 transition-all flex items-center justify-between text-xs group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Wrench size={15} className="text-[#E63946] flex-shrink-0" />
                  <div className="text-left">
                    <span className="font-semibold text-foreground group-hover:text-[#E63946] block">
                      Ver Ficha Completa da OS ({event.workOrderCode || event.workOrderId})
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      Materiais, apontamento de tempo, anexos e histórico
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[#E63946] font-mono font-bold text-xs shrink-0">
                  <span>Abrir OS</span>
                  <ArrowRight size={13} />
                </div>
              </button>
            ) : event.isUnavailabilityBlock ? (
              <div className="p-3 rounded-lg bg-background/50 border border-border text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Regra Operacional:</span> Este
                evento é um bloqueio de indisponibilidade interno. Não há Ordem de Serviço associada
                para garantir a clareza dos indicadores MTBF/MTTR da planta.
              </div>
            ) : null}

            {event.preventivePlanId && (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  if (event.workOrderId) {
                    navigate(`/chamados-os/${event.workOrderId}`)
                  } else {
                    navigate('/chamados-os?type=preventiva')
                  }
                }}
                className="w-full p-2.5 rounded-lg bg-card border border-border hover:border-[#3DD68C]/50 hover:bg-[#3DD68C]/5 transition-all flex items-center justify-between text-xs group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheck size={14} className="text-[#3DD68C] flex-shrink-0" />
                  <span className="font-semibold text-foreground group-hover:text-[#3DD68C]">
                    Ver Rotina Preventiva na OS
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[#3DD68C] font-mono font-bold text-xs">
                  <span>Acessar OS</span>
                  <ArrowRight size={12} />
                </div>
              </button>
            )}

            {event.responsibleType === 'terceiro' && (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  if (event.workOrderId) {
                    navigate(`/chamados-os/${event.workOrderId}`)
                  } else {
                    navigate('/chamados-os?type=terceiros')
                  }
                }}
                className="w-full p-2.5 rounded-lg bg-card border border-border hover:border-[#FFB020]/50 hover:bg-[#FFB020]/5 transition-all flex items-center justify-between text-xs group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Building2 size={14} className="text-[#FFB020] flex-shrink-0" />
                  <span className="font-semibold text-foreground group-hover:text-[#FFB020]">
                    Ver Atendimento de Terceiros na OS
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[#FFB020] font-mono font-bold text-xs">
                  <span>Acessar OS</span>
                  <ArrowRight size={12} />
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border bg-muted/20 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors min-h-[38px]"
          >
            Fechar
          </button>

          {event.workOrderId ? (
            <button
              type="button"
              onClick={() => {
                onClose()
                navigate(`/chamados-os/${event.workOrderId}`)
              }}
              className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm shadow-[#E63946]/30 flex items-center gap-1.5 min-h-[38px]"
            >
              <ExternalLink size={14} />
              Acessar Ficha da OS ({event.workOrderCode || 'Ver OS'})
            </button>
          ) : (
            <div className="text-[11px] text-muted-foreground font-mono">PCM DICORPO</div>
          )}
        </div>
      </aside>
    </div>
  )
}
