import React from 'react'
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Users,
  AlertCircle,
  CheckCircle2,
  Filter,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { MOCK_CALENDAR_EVENTS } from '@/data/mockData'
import { cn } from '@/lib/utils'

export default function Calendario() {
  const daysOfWeek = [
    { name: 'Segunda', date: '02/09', count: 3, isToday: false },
    { name: 'Terça', date: '03/09', count: 4, isToday: false },
    { name: 'Quarta', date: '04/09', count: 6, isToday: true },
    { name: 'Quinta', date: '05/09', count: 4, isToday: false },
    { name: 'Sexta', date: '06/09', count: 5, isToday: false },
    { name: 'Sábado', date: '07/09', count: 1, isToday: false },
    { name: 'Domingo', date: '08/09', count: 0, isToday: false },
  ]

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Calendário"
        subtitle="Cronograma de paradas, manutenções e intervenções programadas"
        badgeText="Semana 36 / 2024"
        shift="Turno A — 06h às 14h"
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
          >
            <Plus size={15} />
            Agendar Intervenção
          </button>
        }
      />

      {/* 2. Main Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] flex items-center justify-center shadow-md flex-shrink-0">
              <CalendarIcon size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Planejamento e Linha do Tempo das Intervenções
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Módulo 3 • Shell Ativo
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Visão temporal das ordens programadas, balanceamento de técnicos e bloqueio de
                máquinas.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            RECURSOS DO MÓDULO CALENDÁRIO
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<CalendarIcon size={13} />}>
              Visão semanal / mensal
            </Chip>
            <Chip variant="default" icon={<Users size={13} />}>
              Escala de técnicos
            </Chip>
            <Chip variant="default" icon={<AlertCircle size={13} />}>
              Conflito de paradas
            </Chip>
            <Chip variant="outline" icon={<Filter size={13} />}>
              Filtro por setor
            </Chip>
          </div>
        </div>

        {/* Week Days Strip */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Dias da Semana Atual
            </h3>
            <span className="text-xs text-muted-foreground font-sans">
              Setembro 2024 • Planta Dicorpo
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {daysOfWeek.map((d) => (
              <div
                key={d.name}
                className={cn(
                  'p-3 rounded-lg border text-center transition-all cursor-pointer',
                  d.isToday
                    ? 'border-[#E63946] bg-[#E63946]/10 text-foreground shadow-sm'
                    : 'border-border bg-background/50 hover:border-muted-foreground/30 text-muted-foreground',
                )}
              >
                <div
                  className={cn(
                    'text-[11px] font-condensed uppercase tracking-wider',
                    d.isToday ? 'font-bold text-[#E63946]' : 'font-medium',
                  )}
                >
                  {d.name}
                </div>
                <div className="font-mono text-base font-bold text-foreground my-0.5">{d.date}</div>
                <div className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground">
                  {d.count} {d.count === 1 ? 'evento' : 'eventos'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scheduled Events List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Programação do Dia (Hoje - 04/09)
            </h3>
            <span className="text-xs text-muted-foreground font-sans">4 manutenções agendadas</span>
          </div>

          <div className="space-y-2.5">
            {MOCK_CALENDAR_EVENTS.map((event) => (
              <div
                key={event.id}
                className="p-3.5 rounded-lg border border-border bg-background/60 hover:bg-muted/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted border border-border flex flex-col items-center justify-center font-mono text-xs flex-shrink-0">
                    <Clock size={13} className="text-muted-foreground mb-0.5" />
                    <span className="font-bold text-foreground text-[11px]">{event.time}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-foreground text-sm group-hover:text-[#E63946] transition-colors">
                        {event.title}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded',
                          event.type === 'Corretiva' && 'bg-[#E63946]/15 text-[#E63946]',
                          event.type === 'Preventiva' && 'bg-[#3DD68C]/15 text-[#3DD68C]',
                          event.type === 'Preditiva' && 'bg-[#4DA3FF]/15 text-[#4DA3FF]',
                        )}
                      >
                        {event.type}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground font-sans flex items-center gap-2 mt-0.5">
                      <span>Responsável: {event.technicians}</span>
                      <span>•</span>
                      <span>Duração estimada: {event.duration}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="text-[11px] font-condensed uppercase text-muted-foreground">
                    Data: {event.date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Future Hook Notification */}
        <div className="p-4 rounded-lg bg-muted/40 border border-border/80 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#E63946]" />
            <span className="font-sans">
              <strong>Área de encaixe futuro:</strong> integração com visualização em Gantt,
              calendário drag-and-drop e sincronização com paradas de linha.
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold whitespace-nowrap flex items-center gap-1">
            Módulo Calendário <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
