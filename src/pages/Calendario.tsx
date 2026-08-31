import React, { useState, useMemo } from 'react'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  CalendarRange,
  LayoutGrid,
  ListFilter,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Wrench,
  Users,
  Activity,
  Filter,
  Clock,
  RotateCcw,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import {
  CalendarEvent,
  CalendarEventType,
  CalendarEventStatus,
  MOCK_OPERATIONAL_EVENTS,
} from '@/data/mockData'
import { CalendarDayView } from '@/components/calendar/CalendarDayView'
import { CalendarWeekView } from '@/components/calendar/CalendarWeekView'
import { CalendarMonthView } from '@/components/calendar/CalendarMonthView'
import { CalendarEventsList } from '@/components/calendar/CalendarEventsList'
import { CalendarFilters, CalendarFiltersState } from '@/components/calendar/CalendarFilters'
import { CalendarEventDetailDrawer } from '@/components/calendar/CalendarEventDetailDrawer'
import { CalendarEventModal } from '@/components/calendar/CalendarEventModal'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export type CalendarViewMode = 'dia' | 'semana' | 'mes' | 'lista'

// Helper date math functions
function formatISODate(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseISODate(str: string): Date {
  const [year, month, day] = str.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const DAY_NAMES_PT = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

export default function Calendario() {
  const { toast } = useToast()

  // Base Reference Date: Set to 2024-09-04 (canonical mock timeline day)
  const [currentDateStr, setCurrentDateStr] = useState<string>('2024-09-04')
  const [viewMode, setViewMode] = useState<CalendarViewMode>('semana')

  // Events State with full mock data
  const [events, setEvents] = useState<CalendarEvent[]>(MOCK_OPERATIONAL_EVENTS)

  // Selected event for detail drawer
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)

  // Create Event Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalInitialDate, setModalInitialDate] = useState<string>('2024-09-04')

  // Filter state
  const [filters, setFilters] = useState<CalendarFiltersState>({
    searchTerm: '',
    type: 'all',
    status: 'all',
    sector: 'all',
    responsible: 'all',
    onlyThirdParty: false,
    onlyCritical: false,
  })

  // Navigation handlers (prev / next / today)
  const handleNavigateToday = () => {
    setCurrentDateStr('2024-09-04')
  }

  const handleNavigatePrev = () => {
    const current = parseISODate(currentDateStr)
    if (viewMode === 'dia') {
      current.setDate(current.getDate() - 1)
    } else if (viewMode === 'semana') {
      current.setDate(current.getDate() - 7)
    } else if (viewMode === 'mes') {
      current.setMonth(current.getMonth() - 1)
    }
    setCurrentDateStr(formatISODate(current))
  }

  const handleNavigateNext = () => {
    const current = parseISODate(currentDateStr)
    if (viewMode === 'dia') {
      current.setDate(current.getDate() + 1)
    } else if (viewMode === 'semana') {
      current.setDate(current.getDate() + 7)
    } else if (viewMode === 'mes') {
      current.setMonth(current.getMonth() + 1)
    }
    setCurrentDateStr(formatISODate(current))
  }

  // Calculate Week Days for Current Date (Monday to Sunday)
  const currentWeekDays = useMemo(() => {
    const curr = parseISODate(currentDateStr)
    const dayOfWeek = curr.getDay() // 0 is Sunday, 1 is Monday...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek // distance to Monday
    const monday = new Date(curr)
    monday.setDate(curr.getDate() + diffToMonday)

    const days = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday)
      d.setDate(monday.getDate() + i)
      const dateStr = formatISODate(d)
      const dayNum = String(d.getDate()).padStart(2, '0')
      const monthNum = String(d.getMonth() + 1).padStart(2, '0')

      days.push({
        dateStr,
        dayOfWeek: DAY_NAMES_PT[d.getDay()],
        shortName: DAY_NAMES_PT[d.getDay()].slice(0, 3),
        dayMonth: `${dayNum}/${monthNum}`,
        isToday: dateStr === '2024-09-04',
      })
    }
    return days
  }, [currentDateStr])

  // Calculate Month Days Matrix (e.g., September 2024)
  const currentMonthDays = useMemo(() => {
    const curr = parseISODate(currentDateStr)
    const year = curr.getFullYear()
    const month = curr.getMonth() // 0-indexed

    // First day of month
    const firstDay = new Date(year, month, 1)
    const startingDayOfWeek = firstDay.getDay() // 0 (Sun) to 6 (Sat)

    // Last day of month
    const lastDay = new Date(year, month + 1, 0)
    const totalDays = lastDay.getDate()

    // Days array
    const cells = []

    // Previous month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate()
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const dayNumber = prevMonthLastDay - i
      const d = new Date(year, month - 1, dayNumber)
      const dateStr = formatISODate(d)
      cells.push({
        dateStr,
        dayNumber,
        isCurrentMonth: false,
        isToday: dateStr === '2024-09-04',
      })
    }

    // Current month days
    for (let day = 1; day <= totalDays; day++) {
      const d = new Date(year, month, day)
      const dateStr = formatISODate(d)
      cells.push({
        dateStr,
        dayNumber: day,
        isCurrentMonth: true,
        isToday: dateStr === '2024-09-04',
      })
    }

    // Next month padding to fill complete weeks (multiples of 7)
    const remaining = (7 - (cells.length % 7)) % 7
    for (let nextDay = 1; nextDay <= remaining; nextDay++) {
      const d = new Date(year, month + 1, nextDay)
      const dateStr = formatISODate(d)
      cells.push({
        dateStr,
        dayNumber: nextDay,
        isCurrentMonth: false,
        isToday: dateStr === '2024-09-04',
      })
    }

    return cells
  }, [currentDateStr])

  // Dynamic filter collections
  const uniqueSectors = useMemo(() => {
    const s = new Set<string>()
    events.forEach((e) => {
      if (e.sector) s.add(e.sector)
    })
    return Array.from(s).sort()
  }, [events])

  const uniqueResponsibles = useMemo(() => {
    const r = new Set<string>()
    events.forEach((e) => {
      if (e.responsible) r.add(e.responsible)
    })
    return Array.from(r).sort()
  }, [events])

  // Filtered events
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      // Search
      if (filters.searchTerm.trim()) {
        const q = filters.searchTerm.toLowerCase()
        const match =
          ev.title.toLowerCase().includes(q) ||
          (ev.equipment && ev.equipment.toLowerCase().includes(q)) ||
          (ev.equipmentCode && ev.equipmentCode.toLowerCase().includes(q)) ||
          ev.sector.toLowerCase().includes(q) ||
          ev.responsible.toLowerCase().includes(q) ||
          (ev.company && ev.company.toLowerCase().includes(q)) ||
          (ev.description && ev.description.toLowerCase().includes(q)) ||
          (ev.tags && ev.tags.some((t) => t.toLowerCase().includes(q)))

        if (!match) return false
      }

      // Type
      if (filters.type !== 'all' && ev.type !== filters.type) {
        return false
      }

      // Status
      if (filters.status !== 'all' && ev.status !== filters.status) {
        return false
      }

      // Sector
      if (filters.sector !== 'all' && ev.sector !== filters.sector) {
        return false
      }

      // Responsible
      if (filters.responsible !== 'all' && ev.responsible !== filters.responsible) {
        return false
      }

      // Only Third Party
      if (filters.onlyThirdParty && ev.responsibleType !== 'terceiro') {
        return false
      }

      // Only Critical
      if (filters.onlyCritical && ev.priority !== 'Crítica') {
        return false
      }

      return true
    })
  }, [events, filters])

  // Drag and drop reschedule handler
  const handleEventDrop = (eventId: string, targetDate: string, targetTime?: string) => {
    const event = events.find((e) => e.id === eventId)
    if (!event) return

    const updatedEvents = events.map((e) => {
      if (e.id === eventId) {
        return {
          ...e,
          date: targetDate,
          startTime: targetTime || e.startTime,
        }
      }
      return e
    })

    setEvents(updatedEvents)

    // If currently opened in drawer, update reference too
    if (selectedEvent && selectedEvent.id === eventId) {
      setSelectedEvent({
        ...selectedEvent,
        date: targetDate,
        startTime: targetTime || selectedEvent.startTime,
      })
    }

    // Toast feedback
    const [y, m, d] = targetDate.split('-')
    toast({
      title: 'Intervenção reagendada!',
      description: `"${event.title}" movida com sucesso para ${d}/${m}/${y}${targetTime ? ` às ${targetTime}` : ''}.`,
    })
  }

  // Create new event handler
  const handleCreateEvent = (newEvent: CalendarEvent) => {
    setEvents((prev) => [newEvent, ...prev])
    setSelectedEvent(newEvent)
    toast({
      title: 'Intervenção agendada!',
      description: `"${newEvent.title}" foi adicionada ao cronograma operacional.`,
    })
  }

  // Update status handler
  const handleUpdateStatus = (eventId: string, newStatus: CalendarEventStatus) => {
    setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, status: newStatus } : e)))
    if (selectedEvent && selectedEvent.id === eventId) {
      setSelectedEvent((prev) => (prev ? { ...prev, status: newStatus } : null))
    }
    toast({
      title: 'Status atualizado',
      description: `Evento marcado como "${newStatus}".`,
    })
  }

  // Format header period title according to active view
  const headerPeriodText = useMemo(() => {
    const curr = parseISODate(currentDateStr)
    if (viewMode === 'dia') {
      return curr.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    } else if (viewMode === 'semana') {
      const first = currentWeekDays[0]
      const last = currentWeekDays[6]
      return `Semana de ${first.dayMonth} a ${last.dayMonth} (${MONTH_NAMES_PT[curr.getMonth()]} ${curr.getFullYear()})`
    } else {
      return `${MONTH_NAMES_PT[curr.getMonth()]} ${curr.getFullYear()}`
    }
  }, [currentDateStr, viewMode, currentWeekDays])

  const openCreateModalForDate = (date: string, time?: string) => {
    setModalInitialDate(date)
    setIsModalOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header with Main Actions */}
      <PageHeader
        title="Calendário Operacional"
        subtitle="Agenda e planejamento visual de manutenções, preventivas e visitas técnicas"
        badgeText="Semana 36 / 2024"
        shift="Turno A — 06h às 14h"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openCreateModalForDate(currentDateStr)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
            >
              <Plus size={15} />
              Agendar Intervenção
            </button>
          </div>
        }
      />

      {/* 2. Top Control Bar (View Switcher + Date Navigation) */}
      <div className="bg-card text-card-foreground border border-border rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        {/* Date Navigation Strip */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleNavigatePrev}
              className="w-9 h-9 rounded-lg border border-border hover:bg-muted text-foreground flex items-center justify-center transition-colors"
              aria-label="Período anterior"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNavigateToday}
              className="px-3 h-9 rounded-lg border border-border hover:bg-muted text-xs font-condensed font-bold uppercase tracking-wider text-foreground transition-colors"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={handleNavigateNext}
              className="w-9 h-9 rounded-lg border border-border hover:bg-muted text-foreground flex items-center justify-center transition-colors"
              aria-label="Próximo período"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-border/70">
            <CalendarIcon size={18} className="text-[#E63946] flex-shrink-0" />
            <h2 className="font-condensed text-base sm:text-lg font-bold uppercase tracking-wide text-foreground capitalize">
              {headerPeriodText}
            </h2>
          </div>
        </div>

        {/* View Switcher: Dia / Semana / Mês / Lista */}
        <div className="inline-flex p-1 rounded-lg bg-background border border-border text-xs font-condensed font-bold uppercase tracking-wider select-none self-start lg:self-center">
          <button
            type="button"
            onClick={() => setViewMode('dia')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors min-h-[32px]',
              viewMode === 'dia'
                ? 'bg-[#E63946] text-white shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )}
            aria-label="Visão Diária"
          >
            <Clock size={13} />
            <span>Dia</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('semana')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors min-h-[32px]',
              viewMode === 'semana'
                ? 'bg-[#E63946] text-white shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )}
            aria-label="Visão Semanal"
          >
            <CalendarDays size={13} />
            <span>Semana</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('mes')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors min-h-[32px]',
              viewMode === 'mes'
                ? 'bg-[#E63946] text-white shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )}
            aria-label="Visão Mensal"
          >
            <CalendarRange size={13} />
            <span>Mês</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('lista')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors min-h-[32px]',
              viewMode === 'lista'
                ? 'bg-[#E63946] text-white shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )}
            aria-label="Visão em Lista"
          >
            <ListFilter size={13} />
            <span>Lista</span>
          </button>
        </div>
      </div>

      {/* 3. Filter Bar with Category Badges */}
      <CalendarFilters
        filters={filters}
        onChange={setFilters}
        onReset={() =>
          setFilters({
            searchTerm: '',
            type: 'all',
            status: 'all',
            sector: 'all',
            responsible: 'all',
            onlyThirdParty: false,
            onlyCritical: false,
          })
        }
        sectors={uniqueSectors}
        responsibles={uniqueResponsibles}
        totalEventsCount={events.length}
        filteredCount={filteredEvents.length}
      />

      {/* 4. Active Calendar View */}
      <div>
        {viewMode === 'dia' && (
          <CalendarDayView
            currentDate={currentDateStr}
            events={filteredEvents}
            selectedEventId={selectedEvent?.id}
            onSelectEvent={setSelectedEvent}
            onOpenCreateModal={openCreateModalForDate}
            onEventDrop={handleEventDrop}
          />
        )}

        {viewMode === 'semana' && (
          <CalendarWeekView
            weekDays={currentWeekDays}
            events={filteredEvents}
            selectedEventId={selectedEvent?.id}
            onSelectEvent={setSelectedEvent}
            onOpenCreateModal={openCreateModalForDate}
            onEventDrop={handleEventDrop}
          />
        )}

        {viewMode === 'mes' && (
          <CalendarMonthView
            days={currentMonthDays}
            events={filteredEvents}
            selectedEventId={selectedEvent?.id}
            onSelectEvent={setSelectedEvent}
            onOpenCreateModal={openCreateModalForDate}
            onEventDrop={handleEventDrop}
          />
        )}

        {viewMode === 'lista' && (
          <CalendarEventsList
            events={filteredEvents}
            selectedEventId={selectedEvent?.id}
            onSelectEvent={setSelectedEvent}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </div>

      {/* 5. Informative Footer Strip */}
      <div className="p-4 rounded-xl bg-card border border-border text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-[#E63946] flex-shrink-0" />
          <span className="font-sans">
            <strong>Dica operacional:</strong> Arraste e solte qualquer cartão entre dias ou
            horários para reagendar a intervenção em tempo real. Clique em um evento para abrir a
            ficha completa.
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-condensed font-bold uppercase text-muted-foreground">
          <span>{filteredEvents.length} intervenções</span>
          <span>•</span>
          <span className="text-[#3DD68C]">PCM Planta Dicorpo</span>
        </div>
      </div>

      {/* 6. Event Detail Drawer */}
      <CalendarEventDetailDrawer
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onUpdateStatus={handleUpdateStatus}
      />

      {/* 7. New Event Creation Modal */}
      <CalendarEventModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleCreateEvent}
        initialDate={modalInitialDate}
      />
    </div>
  )
}
