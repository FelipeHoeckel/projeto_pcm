import React from 'react'
import { CalendarEvent, CalendarEventType } from '@/data/mockData'
import { getEventTypeStyle } from './CalendarEventCard'
import { checkTimeInShift, factoryShiftStore } from '@/data/factoryShiftStore'
import { Plus, Moon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MonthDayCell {
  dateStr: string // YYYY-MM-DD
  dayNumber: number
  isCurrentMonth: boolean
  isToday: boolean
}

interface CalendarMonthViewProps {
  days: MonthDayCell[]
  events: CalendarEvent[]
  selectedEventId?: string
  onSelectEvent: (event: CalendarEvent) => void
  onOpenCreateModal: (date: string) => void
  onEventDrop?: (eventId: string, targetDate: string) => void
}

const WEEKDAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export const CalendarMonthView: React.FC<CalendarMonthViewProps> = ({
  days,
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
    <div className="rounded-xl border border-border bg-card overflow-hidden shadow-xs">
      {/* Month Header Days of Week */}
      <div className="grid grid-cols-7 border-b border-border bg-muted/40 text-center text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground py-2.5">
        {WEEKDAY_NAMES.map((name) => (
          <div key={name}>{name}</div>
        ))}
      </div>

      {/* Month Days Grid (5-6 rows of 7 days) */}
      <div className="grid grid-cols-7 divide-x divide-y divide-border/60">
        {days.map((cell) => {
          const cellEvents = events.filter((e) => e.date === cell.dateStr)
          cellEvents.sort((a, b) => a.startTime.localeCompare(b.startTime))
          const isOver = dragOverDate === cell.dateStr

          return (
            <div
              key={cell.dateStr}
              onDragOver={(e) => handleDragOver(e, cell.dateStr)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, cell.dateStr)}
              className={cn(
                'min-h-[110px] sm:min-h-[125px] p-1.5 sm:p-2 flex flex-col justify-between transition-colors relative group',
                cell.isCurrentMonth ? 'bg-card' : 'bg-muted/15 text-muted-foreground/50',
                cell.isToday && 'bg-[#E63946]/[0.03] ring-1 ring-[#E63946] ring-inset',
                isOver && 'bg-[#E63946]/10 ring-2 ring-[#E63946] z-10',
              )}
            >
              {/* Day Number Header */}
              <div className="flex items-center justify-between mb-1">
                <span
                  className={cn(
                    'w-6 h-6 rounded-full font-mono text-xs font-bold flex items-center justify-center',
                    cell.isToday
                      ? 'bg-[#E63946] text-white'
                      : cell.isCurrentMonth
                        ? 'text-foreground'
                        : 'text-muted-foreground/60',
                  )}
                >
                  {cell.dayNumber}
                </span>

                <button
                  type="button"
                  onClick={() => onOpenCreateModal(cell.dateStr)}
                  className="w-5 h-5 rounded hover:bg-muted text-muted-foreground/60 hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  title="Agendar neste dia"
                >
                  <Plus size={12} />
                </button>
              </div>

              {/* Event Pills List (Up to 3 pills + more counter) */}
              <div className="flex-1 space-y-1 overflow-hidden">
                {cellEvents.slice(0, 3).map((event) => {
                  const style = getEventTypeStyle(event.type)
                  const isSelected = event.id === selectedEventId
                  const shiftCheck = checkTimeInShift(event.date, event.startTime, event.endTime)
                  const isOutOfShift = shiftCheck.isOutOfShift && !event.isUnavailabilityBlock

                  return (
                    <div
                      key={event.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', event.id)
                        e.dataTransfer.effectAllowed = 'move'
                      }}
                      onClick={() => onSelectEvent(event)}
                      className={cn(
                        'px-1.5 py-0.5 rounded border text-[10px] sm:text-[11px] font-condensed font-bold uppercase truncate transition-all cursor-pointer flex items-center gap-1',
                        style.bg,
                        style.border,
                        style.text,
                        isSelected && 'ring-1 ring-[#E63946] font-extrabold',
                        'hover:brightness-110 active:scale-98',
                      )}
                      title={`${event.isUnavailabilityBlock ? '⛔ BLOQUEIO: ' : ''}${isOutOfShift ? '🌙 [FORA DO TURNO] ' : ''}${event.startTime} - ${event.title} (${event.responsible || 'PCM'})`}
                    >
                      <span
                        className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', style.dotColor)}
                      />
                      <span className="font-mono text-[9px] opacity-80">{event.startTime}</span>
                      {isOutOfShift && (
                        <span className="text-[8px] px-1 rounded bg-amber-500/20 text-amber-300 font-mono">
                          🌙
                        </span>
                      )}
                      {event.isUnavailabilityBlock ? (
                        <span className="truncate font-semibold text-purple-300">
                          ⛔ {event.title.replace(/^Bloqueio:\s*/, '')}
                        </span>
                      ) : (
                        <span className="truncate">{event.title}</span>
                      )}
                    </div>
                  )
                })}

                {cellEvents.length > 3 && (
                  <div
                    onClick={() => onOpenCreateModal(cell.dateStr)}
                    className="text-[10px] font-condensed uppercase font-bold text-muted-foreground hover:text-[#E63946] px-1 cursor-pointer"
                  >
                    +{cellEvents.length - 3} mais...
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
