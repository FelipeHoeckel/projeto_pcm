import React from 'react'
import { CalendarEvent } from '@/data/mockData'
import { CalendarEventCard, getEventTypeStyle } from './CalendarEventCard'
import { factoryShiftStore, checkTimeInShift } from '@/data/factoryShiftStore'
import { Plus, GripVertical, Clock, Moon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface WeekDayColumn {
  dateStr: string // YYYY-MM-DD
  dayOfWeek: string // Segunda, Terça...
  shortName: string // Seg, Ter, Qua...
  dayMonth: string // 04/09
  isToday: boolean
}

interface CalendarWeekViewProps {
  weekDays: WeekDayColumn[]
  events: CalendarEvent[]
  selectedEventId?: string
  onSelectEvent: (event: CalendarEvent) => void
  onOpenCreateModal: (date: string) => void
  onEventDrop?: (eventId: string, targetDate: string) => void
}

export const CalendarWeekView: React.FC<CalendarWeekViewProps> = ({
  weekDays,
  events,
  selectedEventId,
  onSelectEvent,
  onOpenCreateModal,
  onEventDrop,
}) => {
  const [dragOverDate, setDragOverDate] = React.useState<string | null>(null)

  const handleDragOver = (e: React.DragEvent, dateStr: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragOverDate !== dateStr) {
      setDragOverDate(dateStr)
    }
  }

  const handleDragLeave = () => {
    setDragOverDate(null)
  }

  const handleDrop = (e: React.DragEvent, dateStr: string) => {
    e.preventDefault()
    setDragOverDate(null)
    const eventId = e.dataTransfer.getData('text/plain')
    if (eventId && onEventDrop) {
      onEventDrop(eventId, dateStr)
    }
  }

  return (
    <div className="overflow-x-auto pb-4">
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3 min-w-[1050px] items-stretch">
        {weekDays.map((col) => {
          const colEvents = events.filter((e) => e.date === col.dateStr)
          // Sort colEvents by startTime
          colEvents.sort((a, b) => a.startTime.localeCompare(b.startTime))

          const isOver = dragOverDate === col.dateStr
          const dayShiftText = factoryShiftStore.getDayShiftText(col.dateStr)
          const isNoWorkDay = dayShiftText.includes('Sem turno')

          return (
            <div
              key={col.dateStr}
              onDragOver={(e) => handleDragOver(e, col.dateStr)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.dateStr)}
              className={cn(
                'flex flex-col rounded-xl border transition-all duration-150 min-h-[480px]',
                isNoWorkDay && 'opacity-90 bg-muted/10',
                col.isToday
                  ? 'border-[#E63946]/50 bg-[#E63946]/[0.02]'
                  : 'border-border bg-card/60',
                isOver && 'ring-2 ring-[#E63946] bg-[#E63946]/10 border-transparent',
              )}
            >
              {/* Day Header */}
              <div
                className={cn(
                  'p-3 border-b flex flex-col gap-1.5 rounded-t-xl transition-colors',
                  col.isToday
                    ? 'border-[#E63946]/40 bg-[#E63946]/10'
                    : 'border-border/70 bg-muted/30',
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          'font-condensed text-xs font-bold uppercase tracking-wider',
                          col.isToday ? 'text-[#E63946]' : 'text-foreground',
                        )}
                      >
                        {col.dayOfWeek}
                      </span>
                      {col.isToday && (
                        <span className="px-1.5 py-0.2 rounded bg-[#E63946] text-white text-[9px] font-condensed font-bold uppercase">
                          Hoje
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-xs font-bold text-muted-foreground mt-0.5">
                      {col.dayMonth}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="px-1.5 py-0.5 rounded-full bg-muted text-[10px] font-mono font-bold text-foreground">
                      {colEvents.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenCreateModal(col.dateStr)}
                      className="w-6 h-6 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
                      title={`Agendar para ${col.dayOfWeek} (${col.dayMonth})`}
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>

                {/* Turno da Fábrica Badge */}
                <div
                  className={cn(
                    'text-[10px] font-mono px-1.5 py-0.5 rounded border flex items-center justify-between gap-1 truncate',
                    isNoWorkDay
                      ? 'bg-muted/40 text-muted-foreground/70 border-border/60'
                      : 'bg-background/80 text-foreground border-border/80',
                  )}
                  title={`Turno oficial da fábrica neste dia: ${dayShiftText}`}
                >
                  <span className="font-sans font-semibold text-[9px] uppercase tracking-wider text-muted-foreground truncate">
                    {isNoWorkDay ? 'Sem Turno' : 'Turno:'}
                  </span>
                  <span className="font-bold truncate text-[10px] text-foreground">
                    {dayShiftText.replace(/ às /g, '–')}
                  </span>
                </div>
              </div>

              {/* Day Events Column Body */}
              <div className="flex-1 p-2 space-y-2 overflow-y-auto max-h-[600px] scrollbar-thin">
                {colEvents.length > 0 ? (
                  colEvents.map((event) => (
                    <CalendarEventCard
                      key={event.id}
                      event={event}
                      isSelected={event.id === selectedEventId}
                      onClick={() => onSelectEvent(event)}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', event.id)
                        e.dataTransfer.effectAllowed = 'move'
                      }}
                      compact={true}
                    />
                  ))
                ) : (
                  <div
                    onClick={() => onOpenCreateModal(col.dateStr)}
                    className="h-full min-h-[140px] rounded-lg border border-dashed border-border/60 hover:border-[#E63946]/50 hover:bg-[#E63946]/5 flex flex-col items-center justify-center p-3 text-center text-muted-foreground hover:text-[#E63946] transition-all cursor-pointer group"
                  >
                    <Plus
                      size={18}
                      className="text-muted-foreground group-hover:text-[#E63946] mb-1"
                    />
                    <span className="text-[11px] font-condensed uppercase font-semibold">
                      Sem eventos
                    </span>
                    <span className="text-[10px] font-sans text-muted-foreground/70">
                      Agendar OS / Bloqueio
                    </span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
