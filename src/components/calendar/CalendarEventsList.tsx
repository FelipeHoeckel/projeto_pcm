import React, { useState } from 'react'
import { CalendarEvent, CalendarEventType, CalendarEventStatus } from '@/data/mockData'
import { CalendarEventCard, getEventTypeStyle } from './CalendarEventCard'
import {
  Calendar,
  Clock,
  Wrench,
  Users,
  Search,
  Filter,
  ArrowUpDown,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface CalendarEventsListProps {
  events: CalendarEvent[]
  selectedEventId?: string
  onSelectEvent: (event: CalendarEvent) => void
  onUpdateStatus?: (eventId: string, newStatus: CalendarEventStatus) => void
}

export const CalendarEventsList: React.FC<CalendarEventsListProps> = ({
  events,
  selectedEventId,
  onSelectEvent,
  onUpdateStatus,
}) => {
  const [groupBy, setGroupBy] = useState<'date' | 'type' | 'sector'>('date')

  // Group events according to selected grouping criteria
  const groupedEvents = React.useMemo(() => {
    const groups: Record<string, CalendarEvent[]> = {}

    events.forEach((ev) => {
      let key = ev.date
      if (groupBy === 'type') key = ev.type
      else if (groupBy === 'sector') key = ev.sector

      if (!groups[key]) groups[key] = []
      groups[key].push(ev)
    })

    // Sort items inside groups by startTime
    Object.keys(groups).forEach((key) => {
      groups[key].sort((a, b) => a.startTime.localeCompare(b.startTime))
    })

    return groups
  }, [events, groupBy])

  const formatGroupHeader = (key: string) => {
    if (groupBy === 'date') {
      try {
        const [y, m, d] = key.split('-').map(Number)
        const dateObj = new Date(y, m - 1, d)
        return dateObj.toLocaleDateString('pt-BR', {
          weekday: 'long',
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        })
      } catch {
        return key
      }
    }
    return key
  }

  const groupKeys = Object.keys(groupedEvents).sort((a, b) => a.localeCompare(b))

  return (
    <div className="space-y-4">
      {/* Grouping switcher bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-card border border-border">
        <div className="flex items-center gap-2">
          <span className="text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground">
            Agrupar cronograma por:
          </span>
          <div className="inline-flex p-0.5 rounded-lg bg-background border border-border text-xs font-condensed font-bold uppercase select-none">
            <button
              type="button"
              onClick={() => setGroupBy('date')}
              className={cn(
                'px-2.5 py-1 rounded-md transition-colors',
                groupBy === 'date'
                  ? 'bg-[#E63946] text-white shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Por Data
            </button>
            <button
              type="button"
              onClick={() => setGroupBy('type')}
              className={cn(
                'px-2.5 py-1 rounded-md transition-colors',
                groupBy === 'type'
                  ? 'bg-[#E63946] text-white shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Por Tipo
            </button>
            <button
              type="button"
              onClick={() => setGroupBy('sector')}
              className={cn(
                'px-2.5 py-1 rounded-md transition-colors',
                groupBy === 'sector'
                  ? 'bg-[#E63946] text-white shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Por Setor
            </button>
          </div>
        </div>

        <div className="text-xs text-muted-foreground font-sans">
          Total de <strong>{events.length}</strong> eventos operacionais encontrados
        </div>
      </div>

      {/* Grouped lists */}
      {groupKeys.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-card border border-border text-muted-foreground">
          Nenhuma intervenção encontrada com os filtros selecionados.
        </div>
      ) : (
        <div className="space-y-6">
          {groupKeys.map((key) => {
            const list = groupedEvents[key]
            return (
              <div key={key} className="space-y-2.5">
                <div className="flex items-center justify-between pb-1.5 border-b border-border/80">
                  <h3 className="font-condensed font-bold text-sm uppercase tracking-wider text-foreground flex items-center gap-2 capitalize">
                    <span className="w-2 h-2 rounded-full bg-[#E63946]" />
                    {formatGroupHeader(key)}
                  </h3>
                  <span className="text-xs font-mono font-bold text-muted-foreground">
                    {list.length} {list.length === 1 ? 'evento' : 'eventos'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((event) => (
                    <CalendarEventCard
                      key={event.id}
                      event={event}
                      isSelected={event.id === selectedEventId}
                      onClick={() => onSelectEvent(event)}
                      showDragHandle={false}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
