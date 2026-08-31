import React, { useState, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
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
  CalendarOff,
  AlertTriangle,
  Layers,
  SlidersHorizontal,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ExportPdfButton } from '@/components/relatorios/ExportPdfButton'
import { exportReportToPdf, getCalendarReportData } from '@/data/relatoriosService'
import {
  CalendarEvent,
  CalendarEventType,
  CalendarEventStatus,
  MOCK_OPERATIONAL_EVENTS,
  MOCK_WORK_ORDERS,
} from '@/data/mockData'
import { CalendarDayView } from '@/components/calendar/CalendarDayView'
import { CalendarWeekView } from '@/components/calendar/CalendarWeekView'
import { CalendarMonthView } from '@/components/calendar/CalendarMonthView'
import { CalendarEventsList } from '@/components/calendar/CalendarEventsList'
import { CalendarFilters, CalendarFiltersState } from '@/components/calendar/CalendarFilters'
import { CalendarEventDetailDrawer } from '@/components/calendar/CalendarEventDetailDrawer'
import { CalendarEventModal } from '@/components/calendar/CalendarEventModal'
import { FactoryShiftModal } from '@/components/calendar/FactoryShiftModal'
import { factoryShiftStore } from '@/data/factoryShiftStore'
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
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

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
  const [modalInitialMode, setModalInitialMode] = useState<
    'os_ou_intervencao' | 'bloqueio_indisponibilidade'
  >('os_ou_intervencao')

  // Unscheduled OS Planning Drawer State (OSs a planejar na agenda)
  const [showUnscheduledOsDrawer, setShowUnscheduledOsDrawer] = useState(false)

  // Filter state
  const [filters, setFilters] = useState<CalendarFiltersState>({
    searchTerm: '',
    type: 'all',
    status: 'all',
    sector: 'all',
    responsible: 'all',
    onlyThirdParty: false,
    onlyCritical: false,
    onlyOS: false,
    onlyUnavailability: false,
  })

  // Factory Shift Modal State & subscription
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false)
  const [factoryShiftsVersion, setFactoryShiftsVersion] = useState(0)

  React.useEffect(() => {
    const unsub = factoryShiftStore.subscribe(() => {
      setFactoryShiftsVersion((v) => v + 1)
    })
    return unsub
  }, [])

  const currentShiftSummary = useMemo(() => {
    return factoryShiftStore.getDayShiftText(currentDateStr)
  }, [currentDateStr, factoryShiftsVersion])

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

  const openCreateModalForDate = (
    date: string,
    time?: string,
    mode: 'os_ou_intervencao' | 'bloqueio_indisponibilidade' = 'os_ou_intervencao',
  ) => {
    setModalInitialDate(date)
    setModalInitialMode(mode)
    setIsModalOpen(true)
  }

  // Quick action to plan a specific work order directly into calendar
  const handleScheduleWorkOrderDirectly = (woId: string) => {
    const wo = MOCK_WORK_ORDERS.find((w) => w.id === woId)
    if (!wo) return

    const newEv: CalendarEvent = {
      id: `ev-sched-${wo.id}-${Date.now()}`,
      title: `${wo.code}: ${wo.description.slice(0, 50)}`,
      type:
        wo.type === 'Preventiva'
          ? 'Preventiva'
          : wo.type === 'Preditiva'
            ? 'Preditiva'
            : wo.type === 'Serviço de Terceiros'
              ? 'Visita de Terceiro'
              : 'OS Agendada',
      status: 'Programado',
      date: currentDateStr,
      startTime: '08:00',
      endTime: '11:00',
      duration: '3h',
      equipment: wo.equipment,
      equipmentCode: wo.equipmentCode,
      sector: wo.sector,
      location: wo.location,
      responsible: wo.technician || 'Técnico PCM',
      responsibleType: wo.type === 'Serviço de Terceiros' ? 'terceiro' : 'interno',
      company: wo.thirdPartyDetails?.company,
      workOrderId: wo.id,
      workOrderCode: wo.code,
      workOrderStatus: wo.status,
      priority: wo.priority,
      description: wo.description,
      tags: [wo.code, wo.type, wo.priority],
    }

    setEvents((prev) => [newEv, ...prev])
    setSelectedEvent(newEv)
    setShowUnscheduledOsDrawer(false)
    toast({
      title: 'OS Planejada na Agenda!',
      description: `${wo.code} agendada com sucesso para ${currentDateStr} às 08:00.`,
    })
  }

  // Calculate stats for banner
  const operationalStats = useMemo(() => {
    const total = events.length
    const osCount = events.filter((e) => e.workOrderId || e.type === 'OS Agendada').length
    const blocksCount = events.filter((e) => e.isUnavailabilityBlock).length
    const prevCount = events.filter((e) => e.type === 'Preventiva' || e.type === 'Preditiva').length
    return { total, osCount, blocksCount, prevCount }
  }, [events])

  return (
    <div className="space-y-6">
      {/* 1. Page Header with Main Actions */}
      <PageHeader
        title="Calendário Operacional"
        subtitle="Centro de planejamento de Ordens de Serviço, manutenções e bloqueios de indisponibilidade"
        badgeText="Semana 36 / 2024"
        shift={`Turno Fábrica: ${currentShiftSummary}`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <ExportPdfButton
              variant="outline"
              label="Exportar PDF do Cronograma"
              onExport={() => {
                const reportItems = getCalendarReportData({
                  periodType: viewMode === 'dia' ? 'dia' : viewMode === 'semana' ? 'semana' : 'mes',
                  referenceDate: currentDateStr,
                })

                const tableRows = reportItems
                  .map(
                    (row) => `
                    <tr>
                      <td class="mono bold">${row.date}</td>
                      <td class="bold">${row.time}</td>
                      <td>
                        <div class="bold">${row.event.title}</div>
                        <div style="font-size: 8.5px; color: #64748b;">${row.equipmentName} • ${row.event.sector || 'Geral'}</div>
                      </td>
                      <td><span class="badge ${row.type.toLowerCase().includes('preventiva') ? 'badge-blue' : row.type.toLowerCase().includes('corretiva') ? 'badge-red' : 'badge-purple'}">${row.type}</span></td>
                      <td><span class="badge ${row.status === 'Concluído' ? 'badge-green' : 'badge-amber'}">${row.status}</span></td>
                      <td class="bold">${row.responsible}</td>
                    </tr>
                  `,
                  )
                  .join('')

                exportReportToPdf({
                  meta: {
                    title: 'Relatório Oficial de Calendário & Cronograma',
                    subtitle: `Programação de intervenções operacionais e manutenções (${currentDateStr})`,
                    code: `REL-CAL-${new Date().toISOString().slice(0, 10)}`,
                    filterSummary: [
                      `Modo de Visão: ${viewMode.toUpperCase()}`,
                      `Data Base: ${currentDateStr}`,
                    ],
                  },
                  summaryKpis: [
                    { label: 'Total no Período', value: reportItems.length, color: '#0284c7' },
                    {
                      label: 'Preventivas',
                      value: reportItems.filter((i) => i.type.includes('Preventiva')).length,
                      color: '#16a34a',
                    },
                    {
                      label: 'Concluídas',
                      value: reportItems.filter((i) => i.status === 'Concluído').length,
                      color: '#d97706',
                    },
                  ],
                  htmlTableContent: `
                    <table>
                      <thead>
                        <tr>
                          <th>Data</th>
                          <th>Horário</th>
                          <th>Atividade / Equipamento</th>
                          <th>Tipo</th>
                          <th>Status</th>
                          <th>Responsável</th>
                        </tr>
                      </thead>
                      <tbody>${tableRows}</tbody>
                    </table>
                  `,
                })
              }}
            />

            {/* Configure Factory Shifts Button */}
            <button
              type="button"
              onClick={() => setIsShiftModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]"
              title="Ajustar turnos padrão da fábrica"
            >
              <Clock size={14} className="text-[#3DD68C]" />
              <span>Turnos da Fábrica</span>
            </button>

            {/* Quick OS backlog drawer toggle */}
            <button
              type="button"
              onClick={() => setShowUnscheduledOsDrawer(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]"
            >
              <Layers size={14} className="text-[#E63946]" />
              <span>Backlog de OS ({MOCK_WORK_ORDERS.length})</span>
            </button>

            {/* Block Unavailability Button */}
            <button
              type="button"
              onClick={() =>
                openCreateModalForDate(currentDateStr, undefined, 'bloqueio_indisponibilidade')
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]"
            >
              <CalendarOff size={14} className="text-purple-400" />
              <span>+ Bloqueio de Agenda</span>
            </button>

            {/* Plan / Schedule OS Button */}
            <button
              type="button"
              onClick={() => openCreateModalForDate(currentDateStr, undefined, 'os_ou_intervencao')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
            >
              <Plus size={15} />
              <span>Planejar / Agendar OS</span>
            </button>
          </div>
        }
      />

      {/* Operational KPI ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-card border border-border flex items-center justify-between">
          <div>
            <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
              Total Planejado
            </span>
            <span className="text-lg font-mono font-bold text-foreground">
              {operationalStats.total}{' '}
              <span className="text-xs font-sans text-muted-foreground font-normal">eventos</span>
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
            <CalendarIcon size={16} />
          </div>
        </div>

        <div className="p-3 rounded-xl bg-card border border-[#E63946]/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#FF5A67] block">
              Ordens de Serviço
            </span>
            <span className="text-lg font-mono font-bold text-[#FF5A67]">
              {operationalStats.osCount}{' '}
              <span className="text-xs font-sans text-muted-foreground font-normal">
                no calendário
              </span>
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-[#E63946]/15 flex items-center justify-center text-[#FF5A67]">
            <Wrench size={16} />
          </div>
        </div>

        <div className="p-3 rounded-xl bg-card border border-[#3DD68C]/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#3DD68C] block">
              Preventivas & Preditivas
            </span>
            <span className="text-lg font-mono font-bold text-[#3DD68C]">
              {operationalStats.prevCount}{' '}
              <span className="text-xs font-sans text-muted-foreground font-normal">rotinas</span>
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-[#3DD68C]/15 flex items-center justify-center text-[#3DD68C]">
            <ShieldCheck size={16} />
          </div>
        </div>

        <div className="p-3 rounded-xl bg-card border border-purple-500/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-purple-300 block">
              Bloqueios de Agenda
            </span>
            <span className="text-lg font-mono font-bold text-purple-300">
              {operationalStats.blocksCount}{' '}
              <span className="text-xs font-sans text-muted-foreground font-normal">
                indisponibilidades
              </span>
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center text-purple-300">
            <CalendarOff size={16} />
          </div>
        </div>
      </div>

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
            onlyOS: false,
            onlyUnavailability: false,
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
        initialMode={modalInitialMode}
        existingWorkOrders={MOCK_WORK_ORDERS}
      />

      {/* Factory Shifts Modal */}
      <FactoryShiftModal isOpen={isShiftModalOpen} onClose={() => setIsShiftModalOpen(false)} />

      {/* 8. Backlog of OS Planning Drawer (Allows scheduling any OS into the calendar) */}
      {showUnscheduledOsDrawer && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-card border-l border-border h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
              <div className="flex items-center gap-2">
                <Layers size={18} className="text-[#E63946]" />
                <div>
                  <h3 className="font-condensed font-bold uppercase tracking-wider text-foreground text-sm">
                    Backlog de Ordens de Serviço
                  </h3>
                  <span className="text-[11px] text-muted-foreground font-sans">
                    Selecione uma OS para planejar diretamente na data selecionada ({currentDateStr}
                    )
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowUnscheduledOsDrawer(false)}
                className="w-8 h-8 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors text-sm"
              >
                ✕
              </button>
            </div>

            {/* Content List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
              <p className="text-xs text-muted-foreground">
                Toda OS pode ser adicionada ao calendário operacional para guiar a execução das
                equipes de campo:
              </p>

              {MOCK_WORK_ORDERS.map((wo) => {
                const isAlreadyScheduled = events.some((e) => e.workOrderId === wo.id)

                return (
                  <div
                    key={wo.id}
                    className={cn(
                      'p-3 rounded-xl border transition-all text-xs space-y-2',
                      isAlreadyScheduled
                        ? 'border-border bg-background/50 opacity-90'
                        : 'border-[#E63946]/30 bg-card hover:border-[#E63946] hover:bg-[#E63946]/5',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#FF5A67]">{wo.code}</span>
                      <span
                        className={cn(
                          'px-1.5 py-0.2 rounded text-[10px] font-condensed font-bold uppercase',
                          wo.priority === 'Crítica'
                            ? 'bg-[#E63946]/20 text-[#FF5A67]'
                            : wo.priority === 'Alta'
                              ? 'bg-[#FFB020]/20 text-[#FFB020]'
                              : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {wo.priority}
                      </span>
                    </div>

                    <div className="font-sans font-semibold text-foreground line-clamp-2">
                      {wo.description}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground font-sans pt-1 border-t border-border/50">
                      <span>
                        {wo.equipment} ({wo.sector})
                      </span>
                      <span className="font-condensed uppercase font-semibold text-foreground">
                        {wo.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setShowUnscheduledOsDrawer(false)
                          navigate(`/chamados-os/${wo.id}`)
                        }}
                        className="px-2 py-1 rounded text-[11px] font-condensed uppercase font-bold text-muted-foreground hover:text-foreground"
                      >
                        Ver Detalhe
                      </button>

                      <button
                        type="button"
                        onClick={() => handleScheduleWorkOrderDirectly(wo.id)}
                        className="px-2.5 py-1 rounded bg-[#E63946] hover:bg-[#F15460] text-white text-[11px] font-condensed uppercase font-bold transition-all shadow-xs"
                      >
                        {isAlreadyScheduled ? 'Replanejar na Agenda' : '+ Planejar na Agenda'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Drawer Footer */}
            <div className="p-3 border-t border-border bg-muted/20 flex justify-end">
              <button
                type="button"
                onClick={() => setShowUnscheduledOsDrawer(false)}
                className="px-4 py-2 rounded-lg border border-border bg-card text-foreground text-xs font-condensed font-bold uppercase"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
