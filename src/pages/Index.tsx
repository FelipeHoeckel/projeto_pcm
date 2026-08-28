import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Hourglass,
  Activity,
  Layers,
  ArrowRight,
  TrendingUp,
  Clock,
  Calendar,
  Flame,
  PlusCircle,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  Filter,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { Chip } from '@/components/common/Chip'
import { OsTimer } from '@/components/os/OsTimer'
import { OsCard } from '@/components/os/OsCard'
import { OsFormModal } from '@/components/os/OsFormModal'
import {
  MOCK_DAILY_OS,
  MOCK_WORK_ORDERS,
  MOCK_CRITICAL_EQUIPMENT,
  MOCK_CALENDAR_EVENTS,
  WorkOrder,
} from '@/data/mockData'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'

export default function Dashboard() {
  const navigate = useNavigate()
  const { toast } = useToast()

  const [orders, setOrders] = useState<WorkOrder[]>(MOCK_WORK_ORDERS)
  const [currentDateFormatted, setCurrentDateFormatted] = useState('')
  const [maxOSCount, setMaxOSCount] = useState(14)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Recalculate operational counts dynamically
  const abertasCount = orders.filter((o) => o.status === 'Aberta').length
  const andamentoCount = orders.filter((o) => o.status === 'Em Andamento').length
  const aguardandoPecaCount = orders.filter(
    (o) => o.status === 'Aguardando Peça / Terceiro' || o.status === 'Aguardando Peça',
  ).length
  const aguardandoValidacaoCount = orders.filter((o) => o.status === 'Aguardando Validação').length
  const concluidasCount = orders.filter((o) => o.status === 'Concluída').length
  const criticasCount = orders.filter((o) => o.priority === 'Crítica' || o.isCritical).length
  const atrasadasCount = orders.filter((o) => o.isOverdue).length

  // Priority distribution counts
  const prioridadeCritica = orders.filter((o) => o.priority === 'Crítica').length
  const prioridadeAlta = orders.filter((o) => o.priority === 'Alta').length
  const prioridadeMedia = orders.filter((o) => o.priority === 'Média').length
  const prioridadeBaixa = orders.filter((o) => o.priority === 'Baixa').length

  useEffect(() => {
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

    const maxVal = Math.max(...MOCK_DAILY_OS.map((d) => Math.max(d.opened, d.completed)))
    setMaxOSCount(Math.max(maxVal + 2, 14))
  }, [])

  const handleCreateOrder = (newOrder: WorkOrder) => {
    setOrders((prev) => [newOrder, ...prev])
  }

  const getAvailabilityColor = (val: number) => {
    if (val >= 85) return { bar: 'bg-[#3DD68C]', text: 'text-[#3DD68C]' }
    if (val >= 70) return { bar: 'bg-[#FFB020]', text: 'text-[#FFB020]' }
    return { bar: 'bg-[#FF5A67]', text: 'text-[#FF5A67]' }
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header with Industrial date & Actions */}
      <PageHeader
        title="Dashboard Operacional"
        subtitle="Visão consolidada da manutenção, ordens de serviço e ativos — Planta 01"
        date={currentDateFormatted || 'quarta-feira, 04 de setembro'}
        shift="Turno A — 06h às 14h"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
            >
              <PlusCircle size={15} />
              Abrir OS Rápida
            </button>
            <button
              type="button"
              onClick={() => navigate('/chamados-os')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-card hover:bg-muted text-foreground border border-border text-xs font-semibold font-condensed uppercase tracking-wider transition-colors min-h-[36px] touch-manipulation"
            >
              <Layers size={15} />
              Quadro Kanban
            </button>
          </div>
        }
      />

      {/* 2. Critical Alert Banner (if critical or overdue orders exist) */}
      {(criticasCount > 0 || atrasadasCount > 0) && (
        <div className="rounded-[10px] border border-[#E63946]/40 bg-[#E63946]/10 p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-pcm-pulse-red">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#E63946] text-white flex items-center justify-center flex-shrink-0">
              <Flame size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-condensed font-bold text-sm uppercase tracking-wider text-foreground">
                  Atenção Operacional no Chão de Fábrica
                </span>
                <span className="text-[10px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded bg-[#E63946] text-white">
                  {criticasCount} Crítica(s) • {atrasadasCount} Atrasada(s)
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-sans mt-0.5">
                Existem ordens que exigem intervenção imediata para evitar parada de linha ou perda
                de SLA.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/chamados-os?filter=critical')}
            className="inline-flex items-center gap-1 text-xs font-condensed font-bold uppercase tracking-wider text-[#FF5A67] hover:underline whitespace-nowrap"
          >
            Filtrar Críticas <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* 3. Operational 5-Stage Work Order KPI Cards (Requirement 1) */}
      <section aria-label="Status do Fluxo de Ordens de Serviço">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-condensed text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Activity size={15} className="text-[#E63946]" />
            Status do Fluxo de Ordens de Serviço
          </h2>
          <span className="text-xs text-muted-foreground font-sans">
            Total de {orders.length} OS no ciclo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          {/* Card 1: Abertas */}
          <div
            onClick={() => navigate('/chamados-os?status=Aberta')}
            className="cursor-pointer group"
          >
            <StatCard
              label="OS ABERTAS"
              value={abertasCount}
              variation={abertasCount > 0 ? `${abertasCount} na fila` : 'Sem fila'}
              variationDirection={abertasCount > 2 ? 'down' : 'neutral'}
              accentColor="red"
              caption="Demandam alocação"
              icon={<Wrench size={18} className="text-[#FF5A67]" />}
            />
          </div>

          {/* Card 2: Em Andamento */}
          <div
            onClick={() => navigate('/chamados-os?status=Em+Andamento')}
            className="cursor-pointer group"
          >
            <StatCard
              label="EM ANDAMENTO"
              value={andamentoCount}
              variation="Técnicos em campo"
              variationDirection="neutral"
              accentColor="amber"
              caption="Execução ativa"
              icon={<Clock size={18} className="text-[#FFB020]" />}
            />
          </div>

          {/* Card 3: Aguardando Peça / Terceiro */}
          <div
            onClick={() => navigate('/chamados-os?status=Aguardando+Peca')}
            className="cursor-pointer group"
          >
            <StatCard
              label="AGUARD. PEÇA/TERC."
              value={aguardandoPecaCount}
              variation="Almoxarifado / NSK"
              variationDirection={aguardandoPecaCount > 0 ? 'down' : 'neutral'}
              accentColor="blue"
              caption="Bloqueio por insumo"
              icon={<Hourglass size={18} className="text-[#4DA3FF]" />}
            />
          </div>

          {/* Card 4: Aguardando Validação */}
          <div
            onClick={() => navigate('/chamados-os?status=Aguardando+Validacao')}
            className="cursor-pointer group"
          >
            <StatCard
              label="AGUARD. VALIDAÇÃO"
              value={aguardandoValidacaoCount}
              variation="Supervisão PCM"
              variationDirection="neutral"
              accentColor="amber"
              caption="Prontas p/ aceite"
              icon={<AlertCircle size={18} className="text-[#C084FC]" />}
            />
          </div>

          {/* Card 5: Concluídas */}
          <div
            onClick={() => navigate('/chamados-os?status=Concluida')}
            className="cursor-pointer group"
          >
            <StatCard
              label="CONCLUÍDAS (MÊS)"
              value={concluidasCount + 42}
              variation="+14% no período"
              variationDirection="up"
              accentColor="green"
              caption="Meta: 50 OS/mês"
              icon={<CheckCircle2 size={18} className="text-[#3DD68C]" />}
            />
          </div>
        </div>
      </section>

      {/* 4. Priorities & Delay Breakdown Matrix */}
      <section
        aria-label="Prioridades e Atrasos"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* Priority Breakdown Box */}
        <div className="bg-card border border-border rounded-[10px] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <span className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Visão de Prioridades
              </span>
              <Flame size={15} className="text-[#E63946]" />
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
              <div className="p-2 rounded bg-background/60 border border-[#E63946]/30 flex items-center justify-between">
                <span className="text-[#FF5A67] font-condensed font-bold uppercase">Crítica</span>
                <span className="font-mono font-bold text-foreground">{prioridadeCritica}</span>
              </div>
              <div className="p-2 rounded bg-background/60 border border-[#E63946]/20 flex items-center justify-between">
                <span className="text-[#FF5A67] font-condensed font-bold uppercase">Alta</span>
                <span className="font-mono font-bold text-foreground">{prioridadeAlta}</span>
              </div>
              <div className="p-2 rounded bg-background/60 border border-[#FFB020]/20 flex items-center justify-between">
                <span className="text-[#FFB020] font-condensed font-bold uppercase">Média</span>
                <span className="font-mono font-bold text-foreground">{prioridadeMedia}</span>
              </div>
              <div className="p-2 rounded bg-background/60 border border-border/50 flex items-center justify-between">
                <span className="text-muted-foreground font-condensed font-bold uppercase">
                  Baixa
                </span>
                <span className="font-mono font-bold text-foreground">{prioridadeBaixa}</span>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground font-sans mt-3">
            Matriz de criticidade baseada na parada de produção
          </p>
        </div>

        {/* SLA & Delays */}
        <div className="bg-card border border-border rounded-[10px] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <span className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Cumprimento de SLA
              </span>
              <AlertTriangle size={15} className="text-[#FFB020]" />
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="font-condensed font-bold text-2xl text-foreground">
                  {Math.round(((orders.length - atrasadasCount) / orders.length) * 100)}%
                </span>
                <span className="text-xs text-[#FF5A67] font-semibold">
                  {atrasadasCount} OS fora do prazo
                </span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  style={{
                    width: `${((orders.length - atrasadasCount) / orders.length) * 100}%`,
                  }}
                  className="h-full bg-[#3DD68C] rounded-full"
                />
              </div>
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground font-condensed uppercase tracking-wider mt-3">
            Meta de atendimento: &gt;95% no prazo
          </span>
        </div>

        {/* Pendências do Dia */}
        <div className="bg-card border border-border rounded-[10px] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <span className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Pendências de Hoje
              </span>
              <Calendar size={15} className="text-[#4DA3FF]" />
            </div>
            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-border/30">
                <span className="text-muted-foreground">Corretivas Abertas:</span>
                <strong className="text-[#FF5A67]">{abertasCount}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-border/30">
                <span className="text-muted-foreground">Preventivas p/ Turno:</span>
                <strong className="text-foreground">3 planos</strong>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Validações Pendentes:</span>
                <strong className="text-[#C084FC]">{aguardandoValidacaoCount}</strong>
              </div>
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground font-condensed uppercase tracking-wider mt-2">
            Turno A • Atualizado em tempo real
          </span>
        </div>

        {/* Global Plant Availability */}
        <div className="bg-card border border-border rounded-[10px] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <span className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Disponibilidade Geral
              </span>
              <ShieldCheck size={15} className="text-[#3DD68C]" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-condensed font-bold text-3xl text-foreground">92,4%</span>
              <span className="text-xs font-semibold text-[#3DD68C]">+1,8% vs ontem</span>
            </div>
            <p className="text-xs text-muted-foreground font-sans mt-1">
              Planta operando acima da meta de 90,0%
            </p>
          </div>
          <div className="flex items-center justify-between text-[10px] font-condensed uppercase tracking-wider text-muted-foreground mt-3">
            <span>MTBF: 142.5h</span>
            <span>MTTR: 1.8h</span>
          </div>
        </div>
      </section>

      {/* 5. Daily OS Bar Chart (Last 7 Days) */}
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

        <div className="pt-6 pb-2">
          <div className="grid grid-cols-7 gap-2 sm:gap-4 h-44 sm:h-52 items-end border-b border-border/80 px-1 sm:px-4">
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
                  <div className="flex items-end justify-center gap-1 sm:gap-2 w-full h-full pb-1">
                    {/* Abertas bar */}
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
                          'w-full bg-[#E63946] rounded-t-sm transition-all duration-300 group-hover:brightness-110 animate-pcm-bar-grow',
                          d.isToday && 'shadow-md shadow-[#E63946]/30',
                        )}
                        title={`${d.day}: ${d.opened} abertas`}
                      />
                    </div>

                    {/* Concluídas bar */}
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
              Volume diário de ordens de serviço monitorado em tempo real
            </span>
            <span className="font-condensed uppercase tracking-wider text-[10px]">
              Atualizado há 2 min
            </span>
          </div>
        </div>
      </section>

      {/* 6. Two-Column Area: "OS Ativas / Destaques" + "Próximos Agendamentos & Equipamentos" */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Column 1: OS em Destaque & Operação Ativa (7 cols on lg) */}
        <section
          aria-label="OS em Destaque"
          className="lg:col-span-7 bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-border/60">
              <div className="flex items-center gap-2">
                <Layers size={18} className="text-[#E63946]" />
                <h2 className="font-condensed text-lg font-bold uppercase tracking-wider text-foreground">
                  Ordens de Serviço em Operação
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/chamados-os')}
                className="font-condensed text-[11px] font-bold text-[#E63946] hover:underline uppercase flex items-center gap-1"
              >
                Ver Todas ({orders.length}) <ChevronRight size={13} />
              </button>
            </div>

            {/* List of Recent OS Cards */}
            <div className="space-y-3 mt-4">
              {orders.slice(0, 4).map((os) => (
                <OsCard key={os.id} order={os} showStatus={true} compact={false} />
              ))}
            </div>
          </div>

          <div className="pt-4 mt-3 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-sans text-[11px]">
              Clique em qualquer card para abrir o detalhe
            </span>
            <button
              type="button"
              onClick={() => navigate('/chamados-os')}
              className="font-condensed uppercase tracking-wider text-[#E63946] font-semibold flex items-center gap-1 hover:underline"
            >
              Abrir Painel Kanban <ArrowRight size={13} />
            </button>
          </div>
        </section>

        {/* Column 2: Próximos Agendamentos & Equipamentos Críticos (5 cols on lg) */}
        <section className="lg:col-span-5 space-y-6">
          {/* Próximos Agendamentos (Requirement 1) */}
          <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-[#4DA3FF]" />
                <h2 className="font-condensed text-base sm:text-lg font-bold uppercase tracking-wider text-foreground">
                  Próximos Agendamentos
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/calendario')}
                className="font-condensed text-[11px] font-bold text-muted-foreground hover:text-foreground uppercase"
              >
                Agenda Completa
              </button>
            </div>

            <div className="space-y-2.5 mt-3">
              {MOCK_CALENDAR_EVENTS.slice(0, 3).map((event) => (
                <div
                  key={event.id}
                  onClick={() => navigate('/calendario')}
                  className="p-3 rounded-lg border border-border/70 bg-background/50 hover:bg-muted/30 transition-colors cursor-pointer text-xs flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground truncate">{event.title}</span>
                    <span className="font-mono text-[11px] text-[#E63946] font-semibold">
                      {event.date} {event.time}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground font-sans">
                    <span>Resp: {event.technicians}</span>
                    <span className="font-condensed uppercase px-1.5 py-0.2 rounded bg-muted">
                      {event.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Equipamentos Críticos & Disponibilidade */}
          <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <AlertTriangle size={18} className="text-[#FFB020]" />
                <h2 className="font-condensed text-base sm:text-lg font-bold uppercase tracking-wider text-foreground">
                  Ativos Críticos da Planta
                </h2>
              </div>
              <span className="font-condensed text-[11px] font-semibold text-muted-foreground uppercase px-2 py-0.5 rounded bg-muted">
                Planta 01
              </span>
            </div>

            <div className="space-y-3 mt-3">
              {MOCK_CRITICAL_EQUIPMENT.slice(0, 3).map((eq) => {
                const colors = getAvailabilityColor(eq.availability)
                return (
                  <div
                    key={eq.id}
                    className="p-2.5 rounded-lg border border-border/70 bg-background/50 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-condensed font-bold text-xs text-foreground">
                          {eq.name}
                        </span>
                        <span className="text-[9px] font-mono text-muted-foreground px-1 py-0.2 rounded bg-muted">
                          {eq.code}
                        </span>
                      </div>
                      <span className={cn('font-condensed font-bold text-xs', colors.text)}>
                        {eq.availability}%
                      </span>
                    </div>

                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mb-1.5">
                      <div
                        style={{ width: `${eq.availability}%` }}
                        className={cn('h-full rounded-full', colors.bar)}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-muted-foreground font-sans">
                      <span>Setor: {eq.sector}</span>
                      <StatusBadge
                        status={eq.status}
                        showDot={false}
                        className="text-[9px] py-0 px-1.5"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Modal for Quick Work Order Creation */}
      <OsFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrder}
      />
    </div>
  )
}
