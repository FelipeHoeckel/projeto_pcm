// ============================================================================
// Factory Shifts Store - PCM Dicorpo
// Centraliza a configuração dos turnos padrão da fábrica com suporte a ajuste manual.
// Referência inicial obrigatória:
// - Segunda a quinta: das 06:45 até 11:30 e das 12:30 até 17:23
// - Sexta-feira: das 06:45 até 12:14
// ============================================================================

export interface ShiftTimeInterval {
  id: string
  label: string
  startTime: string // HH:MM (ex: "06:45")
  endTime: string // HH:MM (ex: "11:30")
}

export interface DayShiftSchedule {
  dayOfWeek: number // 0=Dom, 1=Seg, 2=Ter, 3=Qua, 4=Qui, 5=Sex, 6=Sáb
  dayName: string // 'Segunda-feira', etc.
  shortName: string // 'Seg', 'Sex'
  isWorkDay: boolean
  intervals: ShiftTimeInterval[]
  note?: string
}

export interface FactoryShiftSettings {
  name: string
  code: string
  description: string
  schedules: DayShiftSchedule[]
  allowOvertimePlanning: boolean
  highlightOutOfShiftEvents: boolean
}

const STORAGE_KEY = 'pcm_dicorpo_factory_shifts_v1'

export const DEFAULT_FACTORY_SHIFTS: FactoryShiftSettings = {
  name: 'Turno Padrão da Fábrica Dicorpo',
  code: 'TURNO-PROD-PADRAO',
  description:
    'Turno de produção operacional: Seg-Qui (06:45-11:30 e 12:30-17:23) e Sex (06:45-12:14)',
  allowOvertimePlanning: true,
  highlightOutOfShiftEvents: true,
  schedules: [
    {
      dayOfWeek: 0,
      dayName: 'Domingo',
      shortName: 'Dom',
      isWorkDay: false,
      intervals: [],
      note: 'Sem turno programado (Plantão emergencial)',
    },
    {
      dayOfWeek: 1,
      dayName: 'Segunda-feira',
      shortName: 'Seg',
      isWorkDay: true,
      intervals: [
        { id: 'mon-1', label: 'Manhã', startTime: '06:45', endTime: '11:30' },
        { id: 'mon-2', label: 'Tarde', startTime: '12:30', endTime: '17:23' },
      ],
      note: 'Turno padrão integral com intervalo para almoço (11:30 às 12:30)',
    },
    {
      dayOfWeek: 2,
      dayName: 'Terça-feira',
      shortName: 'Ter',
      isWorkDay: true,
      intervals: [
        { id: 'tue-1', label: 'Manhã', startTime: '06:45', endTime: '11:30' },
        { id: 'tue-2', label: 'Tarde', startTime: '12:30', endTime: '17:23' },
      ],
      note: 'Turno padrão integral com intervalo para almoço (11:30 às 12:30)',
    },
    {
      dayOfWeek: 3,
      dayName: 'Quarta-feira',
      shortName: 'Qua',
      isWorkDay: true,
      intervals: [
        { id: 'wed-1', label: 'Manhã', startTime: '06:45', endTime: '11:30' },
        { id: 'wed-2', label: 'Tarde', startTime: '12:30', endTime: '17:23' },
      ],
      note: 'Turno padrão integral com intervalo para almoço (11:30 às 12:30)',
    },
    {
      dayOfWeek: 4,
      dayName: 'Quinta-feira',
      shortName: 'Qui',
      isWorkDay: true,
      intervals: [
        { id: 'thu-1', label: 'Manhã', startTime: '06:45', endTime: '11:30' },
        { id: 'thu-2', label: 'Tarde', startTime: '12:30', endTime: '17:23' },
      ],
      note: 'Turno padrão integral com intervalo para almoço (11:30 às 12:30)',
    },
    {
      dayOfWeek: 5,
      dayName: 'Sexta-feira',
      shortName: 'Sex',
      isWorkDay: true,
      intervals: [{ id: 'fri-1', label: 'Turno Único', startTime: '06:45', endTime: '12:14' }],
      note: 'Turno reduzido de sexta-feira (06:45 às 12:14)',
    },
    {
      dayOfWeek: 6,
      dayName: 'Sábado',
      shortName: 'Sáb',
      isWorkDay: false,
      intervals: [],
      note: 'Sem turno programado (Janela preferencial para preventivas)',
    },
  ],
}

// Convert "HH:MM" string to minutes from 00:00
export function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 0
  const [hStr, mStr] = timeStr.split(':')
  const h = parseInt(hStr || '0', 10)
  const m = parseInt(mStr || '0', 10)
  return h * 60 + m
}

// Convert minutes to "HH:MM" string
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/**
 * Verifica se um determinado horário (ex: "08:30") ou intervalo (ex: "08:00" - "11:00")
 * em uma data/dia da semana está dentro do turno operacional da fábrica.
 */
export function checkTimeInShift(
  dateOrDayOfWeek: string | number | Date,
  startTime: string,
  endTime?: string,
  settings: FactoryShiftSettings = factoryShiftStore.getSettings(),
): {
  isFullyInside: boolean
  isPartiallyInside: boolean
  isOutOfShift: boolean
  schedule: DayShiftSchedule
  summaryText: string
} {
  let dayOfWeek = 0
  if (typeof dateOrDayOfWeek === 'number') {
    dayOfWeek = dateOrDayOfWeek
  } else if (typeof dateOrDayOfWeek === 'string') {
    // YYYY-MM-DD
    const [y, m, d] = dateOrDayOfWeek.split('-').map(Number)
    const date = new Date(y, m - 1, d)
    dayOfWeek = date.getDay()
  } else {
    dayOfWeek = dateOrDayOfWeek.getDay()
  }

  const schedule =
    settings.schedules.find((s) => s.dayOfWeek === dayOfWeek) || settings.schedules[0]

  if (!schedule.isWorkDay || schedule.intervals.length === 0) {
    return {
      isFullyInside: false,
      isPartiallyInside: false,
      isOutOfShift: true,
      schedule,
      summaryText: 'Dia sem turno operacional programado (Fora de turno)',
    }
  }

  const startMin = timeToMinutes(startTime)
  const endMin = endTime ? timeToMinutes(endTime) : startMin + 30

  // Verifica se o intervalo do evento intercepta ou está contido nos turnos
  let fullyInside = false
  let partiallyInside = false

  for (const interval of schedule.intervals) {
    const shiftStart = timeToMinutes(interval.startTime)
    const shiftEnd = timeToMinutes(interval.endTime)

    // Completamente dentro de um dos intervalos do turno
    if (startMin >= shiftStart && endMin <= shiftEnd) {
      fullyInside = true
      partiallyInside = true
      break
    }

    // Intercepta de alguma forma
    const maxStart = Math.max(startMin, shiftStart)
    const minEnd = Math.min(endMin, shiftEnd)
    if (maxStart < minEnd) {
      partiallyInside = true
    }
  }

  const isOutOfShift = !partiallyInside

  let summaryText = 'Dentro do turno operacional'
  if (isOutOfShift) {
    summaryText = `Fora do turno operacional (${schedule.dayName})`
  } else if (!fullyInside) {
    summaryText = `Parcialmente fora do turno (Turno: ${schedule.intervals
      .map((i) => `${i.startTime}–${i.endTime}`)
      .join(' e ')})`
  }

  return {
    isFullyInside: fullyInside,
    isPartiallyInside: partiallyInside,
    isOutOfShift,
    schedule,
    summaryText,
  }
}

/**
 * Retorna se um slot horário (ex: "13:00") pertence ao turno operacional do dia.
 */
export function isHourSlotInShift(
  dateOrDayOfWeek: string | number | Date,
  hourSlotStr: string, // "06:00", "13:00", etc.
  settings: FactoryShiftSettings = factoryShiftStore.getSettings(),
): boolean {
  const check = checkTimeInShift(
    dateOrDayOfWeek,
    hourSlotStr,
    minutesToTime(timeToMinutes(hourSlotStr) + 59),
    settings,
  )
  return check.isPartiallyInside
}

class FactoryShiftStore {
  private settings: FactoryShiftSettings = this.loadInitial()
  private listeners: Set<() => void> = new Set()

  private loadInitial(): FactoryShiftSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed && Array.isArray(parsed.schedules)) {
          return parsed
        }
      }
    } catch {
      // fallback
    }
    return DEFAULT_FACTORY_SHIFTS
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify() {
    this.listeners.forEach((fn) => fn())
  }

  getSettings(): FactoryShiftSettings {
    return { ...this.settings }
  }

  saveSettings(newSettings: FactoryShiftSettings): void {
    this.settings = newSettings
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings))
    } catch {
      // ignore
    }
    this.notify()
  }

  resetToDefault(): void {
    this.saveSettings(DEFAULT_FACTORY_SHIFTS)
  }

  updateDaySchedule(dayOfWeek: number, updated: Partial<DayShiftSchedule>): void {
    const schedules = this.settings.schedules.map((sch) => {
      if (sch.dayOfWeek === dayOfWeek) {
        return { ...sch, ...updated }
      }
      return sch
    })
    this.saveSettings({ ...this.settings, schedules })
  }

  addInterval(dayOfWeek: number, interval: Omit<ShiftTimeInterval, 'id'>): void {
    const schedules = this.settings.schedules.map((sch) => {
      if (sch.dayOfWeek === dayOfWeek) {
        const newInterval: ShiftTimeInterval = {
          ...interval,
          id: `shift-${dayOfWeek}-${Date.now()}`,
        }
        return {
          ...sch,
          isWorkDay: true,
          intervals: [...sch.intervals, newInterval],
        }
      }
      return sch
    })
    this.saveSettings({ ...this.settings, schedules })
  }

  removeInterval(dayOfWeek: number, intervalId: string): void {
    const schedules = this.settings.schedules.map((sch) => {
      if (sch.dayOfWeek === dayOfWeek) {
        const intervals = sch.intervals.filter((i) => i.id !== intervalId)
        return {
          ...sch,
          isWorkDay: intervals.length > 0,
          intervals,
        }
      }
      return sch
    })
    this.saveSettings({ ...this.settings, schedules })
  }

  // Obter texto legível do turno para um dia da semana
  getDayShiftText(dateOrDayOfWeek: string | number | Date): string {
    let dayOfWeek = 0
    if (typeof dateOrDayOfWeek === 'number') {
      dayOfWeek = dateOrDayOfWeek
    } else if (typeof dateOrDayOfWeek === 'string') {
      const [y, m, d] = dateOrDayOfWeek.split('-').map(Number)
      const date = new Date(y, m - 1, d)
      dayOfWeek = date.getDay()
    } else {
      dayOfWeek = dateOrDayOfWeek.getDay()
    }

    const schedule = this.settings.schedules.find((s) => s.dayOfWeek === dayOfWeek)
    if (!schedule || !schedule.isWorkDay || schedule.intervals.length === 0) {
      return 'Sem turno (Fora de operação)'
    }

    return schedule.intervals.map((i) => `${i.startTime} às ${i.endTime}`).join(' e ')
  }

  // Obter resumo de toda a semana
  getWeeklySummary(): string {
    return 'Seg a Qui: 06:45–11:30 e 12:30–17:23 | Sex: 06:45–12:14'
  }
}

export const factoryShiftStore = new FactoryShiftStore()
