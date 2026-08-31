import React from 'react'
import { CalendarEventType, CalendarEventStatus } from '@/data/mockData'
import { Search, Filter, RotateCcw, ShieldCheck, Wrench, Users, Activity, Tag } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface CalendarFiltersState {
  searchTerm: string
  type: CalendarEventType | 'all'
  status: CalendarEventStatus | 'all'
  sector: string
  responsible: string
  onlyThirdParty: boolean
  onlyCritical: boolean
  onlyOS: boolean
  onlyUnavailability: boolean
}

interface CalendarFiltersProps {
  filters: CalendarFiltersState
  onChange: (updated: CalendarFiltersState) => void
  onReset: () => void
  sectors: string[]
  responsibles: string[]
  totalEventsCount: number
  filteredCount: number
}

export const CalendarFilters: React.FC<CalendarFiltersProps> = ({
  filters,
  onChange,
  onReset,
  sectors,
  responsibles,
  totalEventsCount,
  filteredCount,
}) => {
  const isFiltered =
    Boolean(filters.searchTerm) ||
    filters.type !== 'all' ||
    filters.status !== 'all' ||
    filters.sector !== 'all' ||
    filters.responsible !== 'all' ||
    filters.onlyThirdParty ||
    filters.onlyCritical

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3.5 shadow-xs">
      {/* Search Bar + Dropdowns row */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            placeholder="Buscar por intervenção, máquina, TAG, responsável, empresa..."
            value={filters.searchTerm}
            onChange={(e) => onChange({ ...filters, searchTerm: e.target.value })}
            className="w-full h-9 pl-9 pr-8 text-xs rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#E63946] font-sans"
          />
          {filters.searchTerm && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, searchTerm: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Type Filter */}
          <select
            value={filters.type}
            onChange={(e) => onChange({ ...filters, type: e.target.value as any })}
            className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
          >
            <option value="all">Todos os Tipos de Evento</option>
            <option value="OS Agendada">🔧 Ordens de Serviço (OS)</option>
            <option value="Preventiva">🛡️ Preventivas</option>
            <option value="Preditiva">📊 Preditivas</option>
            <option value="Visita de Terceiro">🏢 Visitas de Terceiro</option>
            <option value="Bloqueio de Indisponibilidade">
              ⛔ Bloqueios de Agenda (Indisponibilidade)
            </option>
          </select>

          {/* Sector Filter */}
          <select
            value={filters.sector}
            onChange={(e) => onChange({ ...filters, sector: e.target.value })}
            className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
          >
            <option value="all">Todos os Setores</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Responsible Filter */}
          <select
            value={filters.responsible}
            onChange={(e) => onChange({ ...filters, responsible: e.target.value })}
            className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
          >
            <option value="all">Todos os Responsáveis</option>
            {responsibles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={filters.status}
            onChange={(e) => onChange({ ...filters, status: e.target.value as any })}
            className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
          >
            <option value="all">Todos os Status</option>
            <option value="Programado">Programado</option>
            <option value="Em Andamento">Em Andamento</option>
            <option value="Concluído">Concluído</option>
            <option value="Atrasado">Atrasado</option>
          </select>
        </div>
      </div>

      {/* Quick Filter Badges & Legend row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60 text-xs">
        {/* Type Legend / Quick toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-condensed font-bold uppercase tracking-wider text-muted-foreground text-[11px]">
            Legenda:
          </span>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                type: filters.type === 'Preventiva' ? 'all' : 'Preventiva',
              })
            }
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-condensed font-bold uppercase transition-all',
              filters.type === 'Preventiva'
                ? 'bg-[#3DD68C] text-black shadow-xs'
                : 'bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 hover:bg-[#3DD68C]/25',
            )}
          >
            <ShieldCheck size={12} />
            Preventivas
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                type: filters.type === 'OS Agendada' ? 'all' : 'OS Agendada',
              })
            }
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-condensed font-bold uppercase transition-all',
              filters.type === 'OS Agendada'
                ? 'bg-[#E63946] text-white shadow-xs'
                : 'bg-[#E63946]/15 text-[#FF5A67] border border-[#E63946]/30 hover:bg-[#E63946]/25',
            )}
          >
            <Wrench size={12} />
            OS Agendadas
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                type: filters.type === 'Visita de Terceiro' ? 'all' : 'Visita de Terceiro',
              })
            }
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-condensed font-bold uppercase transition-all',
              filters.type === 'Visita de Terceiro'
                ? 'bg-[#FFB020] text-black shadow-xs'
                : 'bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 hover:bg-[#FFB020]/25',
            )}
          >
            <Users size={12} />
            Visitas de Terceiro
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                type: filters.type === 'Preditiva' ? 'all' : 'Preditiva',
              })
            }
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-condensed font-bold uppercase transition-all',
              filters.type === 'Preditiva'
                ? 'bg-[#4DA3FF] text-white shadow-xs'
                : 'bg-[#4DA3FF]/15 text-[#4DA3FF] border border-[#4DA3FF]/30 hover:bg-[#4DA3FF]/25',
            )}
          >
            <Activity size={12} />
            Preditivas
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                type:
                  filters.type === 'Bloqueio de Indisponibilidade'
                    ? 'all'
                    : 'Bloqueio de Indisponibilidade',
              })
            }
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-condensed font-bold uppercase transition-all',
              filters.type === 'Bloqueio de Indisponibilidade'
                ? 'bg-purple-500 text-white shadow-xs'
                : 'bg-purple-500/15 text-purple-300 border border-purple-500/30 hover:bg-purple-500/25',
            )}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
            Bloqueios de Agenda
          </button>
        </div>

        {/* Counter and Reset */}
        <div className="flex items-center gap-2 text-muted-foreground font-sans text-[11px]">
          <span>
            Exibindo <strong>{filteredCount}</strong> de {totalEventsCount} eventos operacionais
          </span>

          {isFiltered && (
            <button
              type="button"
              onClick={onReset}
              className="text-[#E63946] hover:underline flex items-center gap-1 font-semibold ml-2 font-condensed uppercase tracking-wider"
            >
              <RotateCcw size={12} />
              Limpar filtros
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
