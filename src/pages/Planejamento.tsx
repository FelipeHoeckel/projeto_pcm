import React from 'react'
import { CalendarRange, Users, Clock, CheckCircle, ArrowRight } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { MOCK_SCHEDULE_DAYS } from '@/data/mockData'
import { cn } from '@/lib/utils'

export default function Planejamento() {
  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Planejamento"
        subtitle="Cronograma e alocação de equipes"
        badgeText="Semana 36 / 2024"
        shift="Turno A — 06h às 14h"
      />

      {/* 2. Main Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] flex items-center justify-center shadow-md flex-shrink-0">
              <CalendarRange size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Cronograma Semanal de Manutenção e Alocação de Recursos
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Em desenvolvimento
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Balanceamento de carga de trabalho, paradas programadas e escalas dos técnicos de
                manutenção.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            RECURSOS EM CONSTRUÇÃO
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<CalendarRange size={13} />}>
              Cronograma semanal
            </Chip>
            <Chip variant="default" icon={<Users size={13} />}>
              Alocação de recursos
            </Chip>
            <Chip variant="default" icon={<Clock size={13} />}>
              Escala de turnos
            </Chip>
            <Chip variant="outline" icon={<CheckCircle size={13} />}>
              Gantt de paradas
            </Chip>
          </div>
        </div>

        {/* Mini Timeline (Days of the week with horizontal bars) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Linha do Tempo da Semana Atual (Dicorpo)
            </h3>
            <span className="text-xs text-muted-foreground font-sans">
              24 Ordens planejadas / 5 dias
            </span>
          </div>

          <div className="space-y-2.5">
            {MOCK_SCHEDULE_DAYS.map((day) => {
              const maxDayTasks = 8
              const prevWidth = (day.preventiveCount / maxDayTasks) * 100
              const corrWidth = (day.correctiveCount / maxDayTasks) * 100

              return (
                <div
                  key={day.day}
                  className={cn(
                    'p-3.5 rounded-lg border border-border bg-background/50 transition-all duration-150',
                    day.isToday && 'border-[#E63946]/50 bg-[#E63946]/5 shadow-sm',
                  )}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'font-condensed font-bold text-sm uppercase tracking-wide',
                          day.isToday ? 'text-[#E63946]' : 'text-foreground',
                        )}
                      >
                        {day.day}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">({day.date})</span>
                      {day.isToday && (
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3DD68C] opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3DD68C]" />
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-muted-foreground font-sans">
                      <span>
                        Horas:{' '}
                        <strong className="text-foreground font-mono">{day.allocatedHours}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Técnicos:{' '}
                        <strong className="text-foreground">{day.technicians.join(', ')}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Bar Breakdown (Green=Preventive, Red=Corrective, Remainder=Free) */}
                  <div className="space-y-1">
                    <div className="w-full h-3 bg-muted rounded-full overflow-hidden flex">
                      <div
                        style={{ width: `${prevWidth}%` }}
                        className="h-full bg-[#3DD68C] transition-all duration-300"
                        title={`${day.preventiveCount} Preventivas`}
                      />
                      <div
                        style={{ width: `${corrWidth}%` }}
                        className="h-full bg-[#E63946] transition-all duration-300"
                        title={`${day.correctiveCount} Corretivas`}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-muted-foreground font-condensed uppercase tracking-wider pt-0.5">
                      <span className="text-[#3DD68C] font-semibold">
                        {day.preventiveCount} Preventivas
                      </span>
                      <span className="text-[#E63946] font-semibold">
                        {day.correctiveCount} Corretivas
                      </span>
                      <span>Total: {day.totalTasks} tarefas</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3.5 rounded-lg bg-muted/40 border border-border/60 text-xs text-muted-foreground flex items-center justify-between">
          <span className="font-sans">
            Alocação dinâmica com balanceamento por competência técnica.
          </span>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold flex items-center gap-1">
            Planejamento Semanal <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
