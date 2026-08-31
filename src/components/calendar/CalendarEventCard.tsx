import React from 'react'
import { CalendarEvent, CalendarEventType, CalendarEventStatus } from '@/data/mockData'
import { checkTimeInShift, factoryShiftStore } from '@/data/factoryShiftStore'
import {
  ShieldCheck,
  Wrench,
  Users,
  Activity,
  Clock,
  MapPin,
  Building2,
  CheckCircle2,
  AlertTriangle,
  PlayCircle,
  XCircle,
  GripVertical,
  CalendarOff,
  ExternalLink,
  Lock,
  Link2,
  Moon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface EventStyleConfig {
  bg: string
  border: string
  text: string
  badgeBg: string
  badgeText: string
  accentColor: string
  dotColor: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}

export function getEventTypeStyle(type: CalendarEventType): EventStyleConfig {
  switch (type) {
    case 'Bloqueio de Indisponibilidade':
      return {
        bg: 'bg-purple-500/10 hover:bg-purple-500/15 dark:bg-purple-950/30 dark:hover:bg-purple-900/40',
        border: 'border-purple-500/40 border-dashed dark:border-purple-400/40',
        text: 'text-purple-400 dark:text-purple-300',
        badgeBg: 'bg-purple-500/20',
        badgeText: 'text-purple-300',
        accentColor: '#A855F7',
        dotColor: 'bg-purple-500',
        icon: CalendarOff,
      }
    case 'Preventiva':
      return {
        bg: 'bg-[#3DD68C]/10 hover:bg-[#3DD68C]/15 dark:bg-[#3DD68C]/5',
        border: 'border-[#3DD68C]/35',
        text: 'text-[#3DD68C]',
        badgeBg: 'bg-[#3DD68C]/15',
        badgeText: 'text-[#3DD68C]',
        accentColor: '#3DD68C',
        dotColor: 'bg-[#3DD68C]',
        icon: ShieldCheck,
      }
    case 'OS Agendada':
      return {
        bg: 'bg-[#E63946]/10 hover:bg-[#E63946]/15 dark:bg-[#E63946]/5',
        border: 'border-[#E63946]/35',
        text: 'text-[#FF5A67]',
        badgeBg: 'bg-[#E63946]/15',
        badgeText: 'text-[#FF5A67]',
        accentColor: '#E63946',
        dotColor: 'bg-[#E63946]',
        icon: Wrench,
      }
    case 'Visita de Terceiro':
      return {
        bg: 'bg-[#FFB020]/10 hover:bg-[#FFB020]/15 dark:bg-[#FFB020]/5',
        border: 'border-[#FFB020]/35',
        text: 'text-[#FFB020]',
        badgeBg: 'bg-[#FFB020]/15',
        badgeText: 'text-[#FFB020]',
        accentColor: '#FFB020',
        dotColor: 'bg-[#FFB020]',
        icon: Users,
      }
    case 'Preditiva':
      return {
        bg: 'bg-[#4DA3FF]/10 hover:bg-[#4DA3FF]/15 dark:bg-[#4DA3FF]/5',
        border: 'border-[#4DA3FF]/35',
        text: 'text-[#4DA3FF]',
        badgeBg: 'bg-[#4DA3FF]/15',
        badgeText: 'text-[#4DA3FF]',
        accentColor: '#4DA3FF',
        dotColor: 'bg-[#4DA3FF]',
        icon: Activity,
      }
    default:
      return {
        bg: 'bg-muted/40 hover:bg-muted/60',
        border: 'border-border',
        text: 'text-foreground',
        badgeBg: 'bg-muted',
        badgeText: 'text-foreground',
        accentColor: '#8A92A0',
        dotColor: 'bg-muted-foreground',
        icon: Clock,
      }
  }
}

export function getStatusStyle(status: CalendarEventStatus) {
  switch (status) {
    case 'Concluído':
      return {
        label: 'Concluído',
        className: 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30',
        icon: CheckCircle2,
      }
    case 'Em Andamento':
      return {
        label: 'Em Andamento',
        className: 'bg-[#4DA3FF]/15 text-[#4DA3FF] border-[#4DA3FF]/30',
        icon: PlayCircle,
      }
    case 'Atrasado':
      return {
        label: 'Atrasado',
        className: 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/30',
        icon: AlertTriangle,
      }
    case 'Cancelado':
      return {
        label: 'Cancelado',
        className: 'bg-muted text-muted-foreground border-border',
        icon: XCircle,
      }
    case 'Programado':
    default:
      return {
        label: 'Programado',
        className: 'bg-muted/60 text-muted-foreground border-border/60',
        icon: Clock,
      }
  }
}

interface CalendarEventCardProps {
  event: CalendarEvent
  isSelected?: boolean
  onClick?: () => void
  onDragStart?: (e: React.DragEvent) => void
  compact?: boolean
  showDragHandle?: boolean
}

export const CalendarEventCard: React.FC<CalendarEventCardProps> = ({
  event,
  isSelected = false,
  onClick,
  onDragStart,
  compact = false,
  showDragHandle = true,
}) => {
  const style = getEventTypeStyle(event.type)
  const statusInfo = getStatusStyle(event.status)
  const Icon = style.icon
  const StatusIcon = statusInfo.icon

  const shiftCheck = React.useMemo(() => {
    return checkTimeInShift(event.date, event.startTime, event.endTime)
  }, [event.date, event.startTime, event.endTime])

  const isOutOfShift = shiftCheck.isOutOfShift && !event.isUnavailabilityBlock

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
      className={cn(
        'group relative rounded-lg border transition-all duration-150 cursor-pointer select-none',
        'active:scale-[0.99] touch-manipulation',
        style.bg,
        style.border,
        isSelected
          ? 'ring-2 ring-[#E63946] shadow-md border-transparent'
          : 'hover:border-foreground/40 hover:shadow-sm',
        compact ? 'p-2 space-y-1' : 'p-3 sm:p-3.5 space-y-2',
      )}
    >
      {/* Top row: Type Icon + Time/Duration + Status */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          {showDragHandle && (
            <span
              className="text-muted-foreground/40 group-hover:text-muted-foreground cursor-grab active:cursor-grabbing -ml-0.5 flex-shrink-0"
              title="Arraste para reagendar"
            >
              <GripVertical size={13} />
            </span>
          )}
          <div
            className={cn(
              'w-5 h-5 rounded flex items-center justify-center flex-shrink-0',
              style.badgeBg,
              style.text,
            )}
          >
            <Icon size={12} />
          </div>
          <span className="font-mono text-[11px] font-bold text-foreground truncate">
            {event.startTime} - {event.endTime}
          </span>
          <span className="text-[10px] text-muted-foreground font-sans">({event.duration})</span>
          {isOutOfShift && (
            <span
              title={`Fora do turno de produção (${shiftCheck.schedule.dayName})`}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-condensed font-bold uppercase tracking-wider"
            >
              <Moon size={9} />
              Fora do Turno
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <span
            className={cn(
              'font-condensed text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border flex items-center gap-1',
              statusInfo.className,
            )}
          >
            <StatusIcon size={10} />
            <span className="hidden xs:inline">{statusInfo.label}</span>
          </span>
        </div>
      </div>

      {/* Middle row: Event Title & Badges */}
      <div>
        {event.isUnavailabilityBlock ? (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-condensed text-[10px] font-bold uppercase">
                <Lock size={10} />
                Bloqueio de Agenda
              </span>
              {event.impactLevel && (
                <span className="px-1.5 py-0.5 rounded bg-background/80 text-muted-foreground text-[10px] font-sans border border-border">
                  {event.impactLevel}
                </span>
              )}
            </div>
            <h4
              className={cn(
                'font-condensed font-bold uppercase tracking-tight text-foreground transition-colors group-hover:text-purple-400',
                compact ? 'text-xs line-clamp-1' : 'text-sm line-clamp-2',
              )}
            >
              {event.title}
            </h4>
            {event.unavailabilityReason && !compact && (
              <p className="text-[11px] text-purple-300/90 font-sans italic line-clamp-2 mt-0.5 bg-purple-950/20 p-1.5 rounded border border-purple-500/20">
                &ldquo;{event.unavailabilityReason}&rdquo;
              </p>
            )}
          </div>
        ) : (
          <div>
            {event.workOrderId && (
              <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#E63946]/20 text-[#FF5A67] border border-[#E63946]/30 inline-flex items-center gap-1">
                  <Wrench size={10} />
                  {event.workOrderCode || 'OS Vinculada'}
                </span>
                {event.workOrderStatus && (
                  <span className="text-[9px] font-condensed uppercase text-muted-foreground px-1 bg-background/60 rounded border border-border">
                    {event.workOrderStatus}
                  </span>
                )}
                {event.hasLinks && (
                  <span
                    title="Possui vínculos ou subordens dependentes"
                    className="inline-flex items-center gap-0.5 text-[9px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30"
                  >
                    <Link2 size={9} />
                    {event.parentOrderCode ? `Filha de ${event.parentOrderCode}` : 'Vínculos'}
                  </span>
                )}
                {event.isAttentionPoint && (
                  <span
                    title="Ponto de Atenção: Dependência crítica associada"
                    className="inline-flex items-center gap-0.5 text-[9px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 animate-pulse"
                  >
                    <AlertTriangle size={9} />
                    Atenção
                  </span>
                )}
              </div>
            )}
            <h4
              className={cn(
                'font-condensed font-bold uppercase tracking-tight text-foreground transition-colors group-hover:text-[#E63946]',
                compact ? 'text-xs line-clamp-1' : 'text-sm line-clamp-2',
              )}
            >
              {event.title}
            </h4>
            {event.equipment && (
              <p className="text-[11px] text-muted-foreground font-sans truncate mt-0.5">
                <span className="font-medium text-foreground">{event.equipment}</span>
                {event.equipmentCode && (
                  <span className="font-mono text-muted-foreground ml-1">
                    ({event.equipmentCode})
                  </span>
                )}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bottom metadata */}
      {!compact && (
        <div className="pt-1.5 border-t border-border/40 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-muted-foreground font-sans">
          <div className="flex items-center gap-1 min-w-0">
            {event.isUnavailabilityBlock ? (
              <Lock size={12} className="text-purple-400 flex-shrink-0" />
            ) : event.responsibleType === 'terceiro' ? (
              <Building2 size={12} className="text-[#FFB020] flex-shrink-0" />
            ) : (
              <Users size={12} className="text-muted-foreground flex-shrink-0" />
            )}
            <span className="truncate text-foreground/90 font-medium">
              {event.responsible ||
                (event.isUnavailabilityBlock ? 'Equipe Operacional' : 'A definir')}
            </span>
            {event.company && (
              <span className="text-[10px] text-muted-foreground truncate max-w-[120px]">
                ({event.company})
              </span>
            )}
          </div>

          {event.sector && (
            <div className="flex items-center gap-1 text-[10px] font-condensed uppercase tracking-wider text-muted-foreground">
              <MapPin size={10} />
              <span className="truncate max-w-[110px]">{event.sector}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
