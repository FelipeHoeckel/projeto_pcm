import React from 'react'
import { CalendarEvent, CalendarEventType, CalendarEventStatus } from '@/data/mockData'
import { CalendarEventCard, getEventTypeStyle } from './CalendarEventCard'
import { isHourSlotInShift, factoryShiftStore } from '@/data/factoryShiftStore'
import { Plus, Clock, AlertCircle, Sparkles, Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CalendarDayViewProps {
  currentDate: string // YYYY-MM-DD
  events: CalendarEvent[]
  selectedEventId?: string
  onSelectEvent: (event: CalendarEvent) => void
  onOpenCreateModal: (date: string, time?: string) => void
  onEventDrop?: (eventId: string, targetDate: string, targetTime?: string) => void
}

const HOURS_TIMELINE = [
  '06:00',
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
]

export const CalendarDayView: React.FC<CalendarDayViewProps> = ({
  currentDate,
  events,
  selectedEventId,
  onSelectEvent,
  onOpenCreateModal,
  onEventDrop,
}) => {
  // Filter events for this day
  const dayEvents = events.filter((e) => e.date === currentDate)

  // Drag over / drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDropSlot = (e: React.DragEvent, slotTime: string) => {
    e.preventDefault()
    const eventId = e.dataTransfer.getData('text/plain')
    if (eventId && onEventDrop) {
      onEventDrop(eventId, currentDate, slotTime)
    }
  }

  // Group events by approximate starting hour slot
  const getEventsForHour = (hourStr: string) => {
    const targetH = parseInt(hourStr.split(':')[0], 10)
    return dayEvents.filter((ev) => {
      const evH = parseInt(ev.startTime.split(':')[0], 10)
      return evH === targetH
    })
  }

  // Summary counts
  const preventives = dayEvents.filter((e) => e.type === 'Preventiva').length
  const osCount = dayEvents.filter((e) => e.type === 'OS Agendada').length
  const visits = dayEvents.filter((e) => e.type === 'Visita de Terceiro').length
  const predictives = dayEvents.filter((e) => e.type === 'Preditiva').length

  return (
    <div className="space-y-4">
      {/* Day summary badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-card border border-border">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground">
            RESUMO DO DIA:
          </span>
          <span className="px-2 py-0.5 rounded-full bg-muted text-foreground text-xs font-mono font-bold">
            {dayEvents.length} Intervenções
          </span>
          {preventives > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 text-xs font-condensed font-bold uppercase">
              {preventives} Preventiva{preventives > 1 ? 's' : ''}
            </span>
          )}
          {osCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#E63946]/15 text-[#FF5A67] border border-[#E63946]/30 text-xs font-condensed font-bold uppercase">
              {osCount} OS Agendada{osCount > 1 ? 's' : ''}
            </span>
          )}
          {visits > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 text-xs font-condensed font-bold uppercase">
              {visits} Terceiro{visits > 1 ? 's' : ''}
            </span>
          )}
          {predictives > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#4DA3FF]/15 text-[#4DA3FF] border border-[#4DA3FF]/30 text-xs font-condensed font-bold uppercase">
              {predictives} Preditiva{predictives > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenCreateModal(currentDate, '08:00')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all min-h-[32px]"
        >
          <Plus size={14} />
          Agendar Neste Dia
        </button>
      </div>

      {/* Hourly Timeline Grid */}
      <div className="rounded-xl border border-border bg-card overflow-hidden divide-y divide-border/60">
        {HOURS_TIMELINE.map((hour) => {
          const slotEvents = getEventsForHour(hour)
          const isOccupied = slotEvents.length > 0
          const inShift = isHourSlotInShift(currentDate, hour)

          return (
            <div
              key={hour}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDropSlot(e, hour)}
              className={cn(
                'min-h-[72px] flex items-stretch transition-colors group relative',
                !inShift && 'bg-muted/15',
                inShift && isOccupied && 'bg-background/40',
                inShift && !isOccupied && 'hover:bg-muted/30 bg-card',
              )}
            >
              {/* Hour Label Column */}
              <div
                className={cn(
                  'w-16 sm:w-24 p-2.5 border-r border-border/60 flex flex-col items-center justify-start flex-shrink-0 select-none transition-colors',
                  inShift ? 'bg-muted/20' : 'bg-muted/40 text-muted-foreground/60',
                )}
              >
                <span className="font-mono text-xs font-bold text-foreground">{hour}</span>
                {inShift ? (
                  <span className="text-[9px] font-condensed font-bold uppercase tracking-wider text-[#3DD68C] mt-0.5 inline-flex items-center gap-0.5">
                    <Sun size={9} /> Turno
                  </span>
                ) : (
                  <span className="text-[9px] font-condensed uppercase tracking-wider text-muted-foreground/70 mt-0.5 inline-flex items-center gap-0.5">
                    <Moon size={9} /> Fora
                  </span>
                )}
              </div>

              {/* Slot Area with Events or Add Slot */}
              <div className="flex-1 p-2 sm:p-3 flex flex-col gap-2">
                {slotEvents.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {slotEvents.map((event) => (
                      <CalendarEventCard
                        key={event.id}
                        event={event}
                        isSelected={event.id === selectedEventId}
                        onClick={() => onSelectEvent(event)}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', event.id)
                          e.dataTransfer.effectAllowed = 'move'
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    onClick={() => onOpenCreateModal(currentDate, hour)}
                    className="h-full min-h-[48px] rounded-lg border border-dashed border-border/50 flex items-center justify-between px-3 text-muted-foreground/50 opacity-0 group-hover:opacity-100 hover:border-[#E63946]/50 hover:text-[#E63946] hover:bg-[#E63946]/5 transition-all cursor-pointer select-none"
                  >
                    <span className="text-xs font-condensed font-bold uppercase tracking-wider">
                      + Agendar OS ou Bloqueio às {hour}
                    </span>
                    <Plus size={14} />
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
