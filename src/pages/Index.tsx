import React, { useEffect, useState } from 'react'
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Info,
  Calendar,
  Layers,
  ArrowRight,
  TrendingUp,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { Chip } from '@/components/common/Chip'
import { MOCK_KPIS, MOCK_DAILY_OS, MOCK_RECENT_OS, MOCK_CRITICAL_EQUIPMENT } from '@/data/mockData'
import { cn } from '@/lib/utils'

export default function Dashboard() {
  const [currentDateFormatted, setCurrentDateFormatted] = useState('')
  const [maxOSCount, setMaxOSCount] = useState(14)

  useEffect(() => {
    // Dynamic date in Portuguese
    try {
      const now = new Date()
      const formatted = new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
      }).format(now)
      setCurrentDateFormatted(formatted)
    } catch {
      setCurrentDateFormatted('quarta-feira, 04 de setembro')
    }

    // Find highest bar value for proportional chart
    const maxVal = Math.max(...MOCK_DAILY_OS.map((d) => Math.max(d.opened, d.completed)))
    setMaxOSCount(Math.max(maxVal + 2, 14))
  }, [])

  const getKPIIcon = (id: string) => {
    switch (id) {
      case 'os_abertas':
        return <Wrench size={18} className="text-[#E63946]" />
      case 'os_andamento':
        return <AlertTriangle size={18} className="text-[#FFB020]" />
      case 'os_concluidas':
        return <CheckCircle2 size={18} className="text-[#3DD68C]" />
      case 'disponibilidade':
        return <Activity size={18} className="text-[#4DA3FF]" />
      default:
        return null
    }
  }

  const getAvailabilityColor = (val: number) => {
    if (val >= 85) return { bar: 'bg-[#3DD68C]', text: 'text-[#3DD68C]' }
    if (val >= 70) return { bar: 'bg-[#FFB020]', text: 'text-[#FFB020]' }
    return { bar: 'bg-[#FF5A67]', text: 'text-[#FF5A67]' }
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Dashboard"
        subtitle="Visão geral da manutenção — Planta 01"
        date={currentDateFormatted || 'quarta-feira, 04 de setembro'}
        shift="Turno A — 06h às 14h"
      />

      {/* 2. KPI Cards Grid: 1 col mobile, 2 cols tablet, 4 cols desktop */}
      <section aria-label="Indicadores Principais">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MOCK_KPIS.map((kpi, idx) => (
            <StatCard
              key={kpi.id}
              label={kpi.label}
              value={kpi.value}
              unit={kpi.unit}
              variation={kpi.variation}
              variationDirection={kpi.variationDirection}
              accentColor={kpi.accentColor}
              caption={kpi.caption}
              icon={getKPIIcon(kpi.id)}
              delayIndex={idx}
            />
          ))}
        </div>
      </section>

      {/* 3. Daily OS Bar Chart (Last 7 Days) */}
      <section
        aria-label="Ordens de Serviço por Dia"
        className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 transition-all duration-200"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/60">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-[#E63946]" />
              <h2 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wider text-foreground">
                Ordens de Serviço por Dia
              </h2>
            </div>
            <p className="text-xs text-muted-foreground font-sans mt-0.5">
              Comparativo dos últimos 7 dias: OS Abertas vs Concluídas
            </p>
          </div>

          {/* Chart Legend */}
          <div className="flex items-center gap-4 text-xs font-condensed uppercase tracking-wider">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#E63946]" />
              <span className="text-muted-foreground">Abertas</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#3DD68C]" />
              <span className="text-muted-foreground">Concluídas</span>
            </div>
          </div>
        </div>

        {/* Custom High-Contrast Industrial Bar Chart */}
        <div className="pt-6 pb-2">
          <div className="grid grid-cols-7 gap-2 sm:gap-4 h-48 sm:h-56 items-end border-b border-border/80 px-1 sm:px-4">
            {MOCK_DAILY_OS.map((d, index) => {
              const openedHeight = (d.opened / maxOSCount) * 100
              const completedHeight = (d.completed / maxOSCount) * 100

              return (
                <div
                  key={d.day}
                  className={cn(
                    'flex flex-col items-center h-full justify-end group rounded-t-lg transition-colors p-1',
                    d.isToday &&
                      'bg-primary/5 dark:bg-[#E63946]/5 rounded-lg border border-[#E63946]/30',
                  )}
                >
                  {/* Pair of vertical bars */}
                  <div className="flex items-end justify-center gap-1 sm:gap-2 w-full h-full pb-1">
                    {/* Abertas bar (Red) */}
                    <div className="flex flex-col items-center flex-1 max-w-[20px] sm:max-w-[28px] h-full justify-end">
                      <span className="text-[10px] font-condensed font-bold text-muted-foreground mb-1 group-hover:text-foreground">
                        {d.opened}
                      </span>
                      <div
                        style={{
                          height: `${Math.max(openedHeight, 8)}%`,
                          animationDelay: `${index * 60}ms`,
                        }}
                        className={cn(
                          'w-full bg-[#E63946] rounded-t-sm transition-all duration-300 group-hover:brightness-110',
                          d.isToday
                            ? 'animate-pcm-bar-grow shadow-md shadow-[#E63946]/30'
                            : 'animate-pcm-bar-grow',
                        )}
                        title={`${d.day}: ${d.opened} abertas`}
                      />
                    </div>

                    {/* Concluídas bar (Green) */}
                    <div className="flex flex-col items-center flex-1 max-w-[20px] sm:max-w-[28px] h-full justify-end">
                      <span className="text-[10px] font-condensed font-bold text-muted-foreground mb-1 group-hover:text-foreground">
                        {d.completed}
                      </span>
                      <div
                        style={{
                          height: `${Math.max(completedHeight, 8)}%`,
                          animationDelay: `${index * 60 + 30}ms`,
                        }}
                        className="w-full bg-[#3DD68C] rounded-t-sm transition-all duration-300 group-hover:brightness-110 animate-pcm-bar-grow"
                        title={`${d.day}: ${d.completed} concluídas`}
                      />
                    </div>
                  </div>

                  {/* Day Label */}
                  <div className="mt-2 text-center">
                    <span
                      className={cn(
                        'block text-[11px] font-condensed uppercase tracking-wider',
                        d.isToday
                          ? 'font-bold text-[#E63946]'
                          : 'font-semibold text-muted-foreground',
                      )}
                    >
                      {d.day}
                    </span>
                    <span className="block text-[9px] text-muted-foreground/60 hidden sm:block font-mono">
                      {d.date}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex items-center justify-between mt-3 text-[11px] text-muted-foreground font-sans px-2">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-2 h-2 rounded-full bg-[#E63946]" />
              Volume diário de chamados monitorado em tempo real
            </span>
            <span className="font-condensed uppercase tracking-wider text-[10px]">
              Atualizado há 5 min
            </span>
          </div>
        </div>
      </section>

      {/* 4. Two-Column Area: "OS Recentes" + "Equipamentos Críticos" */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Column 1: OS Recentes (7 cols on lg) */}
        <section
          aria-label="OS Recentes"
          className="lg:col-span-7 bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-border/60">
              <div className="flex items-center gap-2">
                <Layers size={18} className="text-[#E63946]" />
                <h2 className="font-condensed text-lg font-bold uppercase tracking-wider text-foreground">
                  OS Recentes
                </h2>
              </div>
              <span className="font-condensed text-[11px] font-semibold text-muted-foreground uppercase px-2 py-0.5 rounded bg-muted">
                5 de 12 ativas
              </span>
            </div>

            {/* List of Recent OS */}
            <div className="divide-y divide-border/60 mt-2">
              {MOCK_RECENT_OS.map((os) => (
                <div
                  key={os.id}
                  className="py-3 px-2 sm:px-3 rounded-lg hover:bg-muted/40 transition-colors duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 group cursor-default"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-condensed font-bold text-sm tracking-wide text-foreground group-hover:text-[#E63946] transition-colors">
                        {os.code}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        • {os.equipment}
                      </span>
                      <span className="text-[10px] text-muted-foreground/60 font-mono hidden sm:inline">
                        ({os.equipmentCode})
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate font-sans">
                      {os.description}
                    </p>
                  </div>

                  {/* Badges & Relative Time */}
                  <div className="flex items-center gap-2 flex-shrink-0 self-start sm:self-center">
                    <PriorityBadge priority={os.priority} />
                    <StatusBadge status={os.status} />
                    <span className="text-[11px] text-muted-foreground/75 font-sans whitespace-nowrap min-w-[48px] text-right">
                      {os.relativeTime}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-2 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-sans text-[11px]">Lista ordenada por abertura recente</span>
            <span className="font-condensed uppercase tracking-wider text-[#E63946] font-semibold flex items-center gap-1">
              Painel Operacional <ArrowRight size={13} />
            </span>
          </div>
        </section>

        {/* Column 2: Equipamentos Críticos (5 cols on lg) */}
        <section
          aria-label="Equipamentos Críticos"
          className="lg:col-span-5 bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-border/60">
              <div className="flex items-center gap-2">
                <AlertTriangle size={18} className="text-[#FFB020]" />
                <h2 className="font-condensed text-lg font-bold uppercase tracking-wider text-foreground">
                  Equipamentos Críticos
                </h2>
              </div>
              <span className="font-condensed text-[11px] font-semibold text-muted-foreground uppercase px-2 py-0.5 rounded bg-muted">
                Planta 01
              </span>
            </div>

            {/* List of Critical Equipment with availability bar */}
            <div className="space-y-4 mt-4">
              {MOCK_CRITICAL_EQUIPMENT.map((eq) => {
                const colors = getAvailabilityColor(eq.availability)
                return (
                  <div
                    key={eq.id}
                    className="p-3 rounded-lg border border-border/70 bg-background/50 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-condensed font-bold text-sm text-foreground">
                          {eq.name}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground px-1.5 py-0.2 rounded bg-muted">
                          {eq.code}
                        </span>
                      </div>
                      <span className={cn('font-condensed font-bold text-sm', colors.text)}>
                        {eq.availability}%
                      </span>
                    </div>

                    {/* Availability Progress Bar */}
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-2">
                      <div
                        style={{ width: `${eq.availability}%` }}
                        className={cn(
                          'h-full rounded-full transition-all duration-500',
                          colors.bar,
                        )}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground font-sans">
                      <span>Setor: {eq.sector}</span>
                      <StatusBadge status={eq.status} showDot={false} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-border/40 text-[11px] text-muted-foreground flex items-center justify-between">
            <span className="font-sans">Critério: Disponibilidade operacional</span>
            <span className="font-condensed uppercase tracking-wider text-[10px]">
              &gt;85% Verde • 70-85% Âmbar • &lt;70% Vermelho
            </span>
          </div>
        </section>
      </div>

      {/* 5. Informative Banner */}
      <section
        aria-label="Aviso de Versão"
        className="bg-card text-card-foreground border border-border/80 rounded-[10px] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 text-[#E63946] flex items-center justify-center flex-shrink-0">
            <Info size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground font-sans">
              Base de identidade visual v0.1 — dados ilustrativos
            </p>
            <p className="text-xs text-muted-foreground font-sans">
              Estrutura industrial pronta para integração com ordens de serviço, sensores e banco de
              dados.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Chip variant="accent" size="sm" icon={<Calendar size={12} />}>
            Em desenvolvimento
          </Chip>
        </div>
      </section>
    </div>
  )
}
