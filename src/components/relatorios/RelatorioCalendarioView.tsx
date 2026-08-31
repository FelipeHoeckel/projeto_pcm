import React, { useState, useMemo } from 'react'
import {
  Calendar as CalendarIcon,
  Filter,
  Search,
  Clock,
  User,
  Wrench,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  CalendarPlanningReportItem,
  getCalendarReportData,
  exportReportToPdf,
} from '@/data/relatoriosService'
import { ExportPdfButton } from '@/components/relatorios/ExportPdfButton'
import { masterDataStore } from '@/data/masterDataStore'
import { cn } from '@/lib/utils'

interface RelatorioCalendarioViewProps {
  initialPeriodType?: 'dia' | 'semana' | 'mes' | 'todos'
  initialReferenceDate?: string
}

export const RelatorioCalendarioView: React.FC<RelatorioCalendarioViewProps> = ({
  initialPeriodType = 'mes',
  initialReferenceDate = '2024-09-04',
}) => {
  const [periodType, setPeriodType] = useState<'dia' | 'semana' | 'mes' | 'todos'>(
    initialPeriodType,
  )
  const [referenceDate, setReferenceDate] = useState<string>(initialReferenceDate)
  const [selectedType, setSelectedType] = useState<string>('all')
  const [selectedSector, setSelectedSector] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')

  const allSectors = useMemo(() => masterDataStore.getSectors(), [])

  // Process data with active filters
  const reportData = useMemo(() => {
    return getCalendarReportData({
      periodType,
      referenceDate,
      type: selectedType,
      sector: selectedSector,
      status: selectedStatus,
    })
  }, [periodType, referenceDate, selectedType, selectedSector, selectedStatus])

  // Aggregate Metrics
  const summary = useMemo(() => {
    const total = reportData.length
    const agendadas = reportData.filter(
      (i) => i.status === 'Agendado' || i.status === 'Confirmado',
    ).length
    const emExecucao = reportData.filter(
      (i) => i.status === 'Em Execução' || i.status === 'Em Andamento',
    ).length
    const concluidas = reportData.filter((i) => i.status === 'Concluído').length
    const preventivas = reportData.filter((i) => i.type.toLowerCase().includes('preventiva')).length
    const corretivas = reportData.filter((i) => i.type.toLowerCase().includes('corretiva')).length
    const preditivas = reportData.filter(
      (i) =>
        i.type.toLowerCase().includes('preditiva') || i.type.toLowerCase().includes('lubrific'),
    ).length

    return {
      total,
      agendadas,
      emExecucao,
      concluidas,
      preventivas,
      corretivas,
      preditivas,
    }
  }, [reportData])

  // Export to PDF handler
  const handleExportPdf = () => {
    const periodLabels: Record<string, string> = {
      dia: `Dia Específico (${referenceDate})`,
      semana: `Semana da data base (${referenceDate})`,
      mes: `Mês de referência (${referenceDate.substring(0, 7)})`,
      todos: 'Todo o Cronograma Histórico',
    }

    const filterDesc: string[] = [
      `Período: ${periodLabels[periodType]}`,
      selectedType !== 'all' ? `Tipo: ${selectedType}` : 'Todos os Tipos de Intervenção',
      selectedSector !== 'all' ? `Setor: ${selectedSector}` : 'Todos os Setores',
      selectedStatus !== 'all' ? `Status: ${selectedStatus}` : 'Todos os Status',
    ]

    const tableRows = reportData
      .map((row) => {
        const typeBadge = row.type.toLowerCase().includes('preventiva')
          ? 'badge-blue'
          : row.type.toLowerCase().includes('corretiva')
            ? 'badge-red'
            : row.type.toLowerCase().includes('preditiva')
              ? 'badge-purple'
              : 'badge-amber'

        const statusBadge =
          row.status === 'Concluído'
            ? 'badge-green'
            : row.status === 'Em Execução'
              ? 'badge-amber'
              : 'badge-gray'

        return `
        <tr>
          <td class="mono bold">${row.date}</td>
          <td class="bold">${row.time}</td>
          <td>
            <div class="bold" style="color: #111;">${row.event.title}</div>
            <div style="font-size: 8.5px; color: #64748b;">${row.equipmentName} • ${row.event.sector || 'Geral'}</div>
          </td>
          <td><span class="badge ${typeBadge}">${row.type}</span></td>
          <td><span class="badge ${statusBadge}">${row.status}</span></td>
          <td class="bold">${row.responsible}</td>
          <td style="font-size: 8.5px; color: #475569;">${row.event.description || 'Intervenção programada'}</td>
        </tr>
      `
      })
      .join('')

    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Horário / Duração</th>
            <th>Atividade / Equipamento</th>
            <th>Tipo</th>
            <th>Status</th>
            <th>Responsável / Terceiro</th>
            <th>Detalhes do Planejamento</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `

    exportReportToPdf({
      meta: {
        title: 'Relatório de Calendário & Planejamento Operacional',
        subtitle:
          'Grade de manutenções programadas, paradas técnicas planejadas e intervenções preventivas/corretivas',
        code: `REL-CAL-${new Date().toISOString().slice(0, 10)}`,
        filterSummary: filterDesc,
      },
      summaryKpis: [
        { label: 'Eventos no Período', value: summary.total, color: '#0284c7' },
        { label: 'Preventivas Programadas', value: summary.preventivas, color: '#2563eb' },
        { label: 'Intervenções Concluídas', value: summary.concluidas, color: '#16a34a' },
        {
          label: 'Em Execução / Aguardando',
          value: summary.agendadas + summary.emExecucao,
          color: '#d97706',
        },
      ],
      htmlTableContent: htmlTable,
    })
  }

  return (
    <div className="space-y-5 animate-in fade-in">
      {/* 1. SEÇÃO DE FILTROS PRÉVIOS (Dia / Semana / Mês) */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-[#E63946]" />
            <span className="font-condensed font-bold uppercase tracking-wider text-xs sm:text-sm text-foreground">
              Filtros do Calendário e Planejamento
            </span>
            <span className="text-[11px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-muted">
              {reportData.length} eventos no intervalo
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPeriodType('mes')
                setReferenceDate('2024-09-04')
                setSelectedType('all')
                setSelectedSector('all')
                setSelectedStatus('all')
              }}
              className="text-xs text-muted-foreground hover:text-foreground font-condensed uppercase tracking-wider"
            >
              Restaurar Padrão
            </button>
            <ExportPdfButton onExport={handleExportPdf} label="Baixar Relatório em PDF" size="md" />
          </div>
        </div>

        {/* Seletor de Período Rápido (Dia / Semana / Mês / Todos) */}
        <div>
          <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
            Tipo de Agrupamento Temporal
          </label>
          <div className="inline-flex p-1 bg-background border border-border rounded-lg gap-1">
            <button
              type="button"
              onClick={() => setPeriodType('dia')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-condensed font-bold uppercase tracking-wider transition-all',
                periodType === 'dia'
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Filtro por Dia
            </button>
            <button
              type="button"
              onClick={() => setPeriodType('semana')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-condensed font-bold uppercase tracking-wider transition-all',
                periodType === 'semana'
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Filtro por Semana
            </button>
            <button
              type="button"
              onClick={() => setPeriodType('mes')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-condensed font-bold uppercase tracking-wider transition-all',
                periodType === 'mes'
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Filtro por Mês
            </button>
            <button
              type="button"
              onClick={() => setPeriodType('todos')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-condensed font-bold uppercase tracking-wider transition-all',
                periodType === 'todos'
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Todos os Períodos
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {/* Data de Referência */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Data de Referência (Base)
            </label>
            <input
              type="date"
              value={referenceDate}
              onChange={(e) => setReferenceDate(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            />
          </div>

          {/* Tipo de Manutenção */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Tipo de Atividade
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            >
              <option value="all">Todos os Tipos</option>
              <option value="Preventiva">Preventiva</option>
              <option value="Corretiva Programada">Corretiva Programada</option>
              <option value="Preditiva">Preditiva</option>
              <option value="Melhoria">Melhoria</option>
              <option value="Inspeção e Lubrificação">Inspeção e Lubrificação</option>
            </select>
          </div>

          {/* Setor */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Setor Fabril
            </label>
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            >
              <option value="all">Todos os Setores</option>
              {allSectors.map((sec) => (
                <option key={sec.id} value={sec.name}>
                  {sec.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status do Evento */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Status do Planejamento
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            >
              <option value="all">Todos os Status</option>
              <option value="Agendado">Agendado</option>
              <option value="Confirmado">Confirmado</option>
              <option value="Em Execução">Em Execução</option>
              <option value="Concluído">Concluído</option>
              <option value="Atrasado">Atrasado</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. KPI BANNER RESUMO */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-card border border-border">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
            Eventos no Período
          </span>
          <span className="text-xl font-heading font-black text-foreground">{summary.total}</span>
          <span className="text-[10px] text-muted-foreground block">Grade programada</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-blue-500/30 bg-blue-500/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-blue-400 block">
            Preventivas
          </span>
          <span className="text-xl font-heading font-black text-blue-300">
            {summary.preventivas}
          </span>
          <span className="text-[10px] text-muted-foreground block">Manutenções periódicas</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#3DD68C]/30 bg-[#3DD68C]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#3DD68C] block">
            Concluídos
          </span>
          <span className="text-xl font-heading font-black text-[#3DD68C]">
            {summary.concluidas}
          </span>
          <span className="text-[10px] text-muted-foreground block">Execuções finalizadas</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#FFB020]/30 bg-[#FFB020]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#FFB020] block">
            Em Andamento / Agendado
          </span>
          <span className="text-xl font-heading font-black text-[#FFB020]">
            {summary.agendadas + summary.emExecucao}
          </span>
          <span className="text-[10px] text-muted-foreground block">Na grade de atendimento</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-purple-500/30 bg-purple-500/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-purple-400 block">
            Preditiva / Outros
          </span>
          <span className="text-xl font-heading font-black text-purple-300">
            {summary.preditivas + summary.corretivas}
          </span>
          <span className="text-[10px] text-muted-foreground block">Lubrificação e paradas</span>
        </div>
      </div>

      {/* 3. TABELA DETALHADA */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
          <div className="flex items-center gap-2">
            <CalendarIcon size={16} className="text-[#E63946]" />
            <h3 className="font-condensed font-bold uppercase tracking-wider text-foreground text-sm">
              Grade de Intervenções e Planejamento Operacional
            </h3>
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            {reportData.length} manutenções agendadas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-muted/60 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] border-b border-border">
                <th className="p-3">Data</th>
                <th className="p-3">Horário</th>
                <th className="p-3">Título & Equipamento</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Status</th>
                <th className="p-3">Responsável</th>
                <th className="p-3">Setor</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-sans">
              {reportData.map((row) => (
                <tr key={row.event.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-mono font-bold text-[#E63946] whitespace-nowrap">
                    {row.date}
                  </td>
                  <td className="p-3 font-mono text-muted-foreground whitespace-nowrap">
                    {row.time}
                  </td>
                  <td className="p-3 min-w-[220px]">
                    <strong className="text-foreground block">{row.event.title}</strong>
                    <span className="text-[11px] text-muted-foreground">{row.equipmentName}</span>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded text-[10px] font-condensed font-bold uppercase',
                        row.type.toLowerCase().includes('preventiva')
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          : row.type.toLowerCase().includes('corretiva')
                            ? 'bg-[#E63946]/10 text-[#FF5A67] border border-[#E63946]/20'
                            : 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
                      )}
                    >
                      {row.type}
                    </span>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded text-[10px] font-condensed font-bold uppercase',
                        row.status === 'Concluído'
                          ? 'bg-[#3DD68C]/10 text-[#3DD68C] border border-[#3DD68C]/20'
                          : row.status === 'Em Execução'
                            ? 'bg-[#FFB020]/10 text-[#FFB020] border border-[#FFB020]/20'
                            : 'bg-muted text-muted-foreground border border-border',
                      )}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">{row.responsible}</td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    {row.event.sector || 'Fábrica Geral'}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <Link
                      to="/calendario"
                      className="inline-flex items-center gap-1 text-[11px] text-[#E63946] hover:underline font-condensed font-bold uppercase"
                    >
                      Ver no Calendário <ArrowUpRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
              {reportData.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground text-xs">
                    Nenhum evento de manutenção encontrado para os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
