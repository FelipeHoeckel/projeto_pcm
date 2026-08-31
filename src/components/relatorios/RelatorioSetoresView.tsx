import React, { useState, useMemo } from 'react'
import { Building2, Search, Filter, Layers, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SectorReportItem, getSectorReportData, exportReportToPdf } from '@/data/relatoriosService'
import { ExportPdfButton } from '@/components/relatorios/ExportPdfButton'
import { masterDataStore } from '@/data/masterDataStore'

interface RelatorioSetoresViewProps {
  initialSectorName?: string
}

export const RelatorioSetoresView: React.FC<RelatorioSetoresViewProps> = ({
  initialSectorName = 'all',
}) => {
  const [selectedSector, setSelectedSector] = useState<string>(initialSectorName)
  const [searchTerm, setSearchTerm] = useState('')

  const allSectors = useMemo(() => masterDataStore.getSectors(), [])

  // Process data with active filters
  const reportData = useMemo(() => {
    return getSectorReportData({
      sectorName: selectedSector,
      searchTerm,
    })
  }, [selectedSector, searchTerm])

  // Aggregate Metrics
  const summary = useMemo(() => {
    const totalSectors = reportData.length
    const totalAssets = reportData.reduce((acc, item) => acc + item.assetsCount, 0)
    const totalOs = reportData.reduce((acc, item) => acc + item.osTotal, 0)
    const totalAtendidas = reportData.reduce((acc, item) => acc + item.osAtendidas, 0)
    const totalEmAndamento = reportData.reduce((acc, item) => acc + item.osEmAndamento, 0)
    const totalAbertas = reportData.reduce((acc, item) => acc + item.osAbertas, 0)

    return {
      totalSectors,
      totalAssets,
      totalOs,
      totalAtendidas,
      totalEmAndamento,
      totalAbertas,
    }
  }, [reportData])

  // Export to PDF handler
  const handleExportPdf = () => {
    const filterDesc: string[] = []
    if (selectedSector !== 'all') {
      filterDesc.push(`Setor: ${selectedSector}`)
    } else {
      filterDesc.push('Todos os Setores da Fábrica')
    }
    if (searchTerm.trim()) filterDesc.push(`Busca: "${searchTerm}"`)

    const tableRows = reportData
      .map((row) => {
        const taxaConclusao =
          row.osTotal > 0 ? Math.round((row.osAtendidas / row.osTotal) * 100) : 100
        return `
        <tr>
          <td class="mono bold" style="color: #E63946;">${row.sectorCode}</td>
          <td class="bold">${row.sectorName}</td>
          <td>${row.manager}</td>
          <td class="text-center bold">${row.assetsCount} máquinas</td>
          <td class="text-center bold" style="color: #166534; background: #f0fdf4;">${row.osAtendidas}</td>
          <td class="text-center bold" style="color: #92400e; background: #fffbeb;">${row.osEmAndamento}</td>
          <td class="text-center bold" style="color: #991b1b; background: #fef2f2;">${row.osAbertas}</td>
          <td class="text-center mono bold">${row.osTotal}</td>
          <td class="text-center bold" style="color: ${taxaConclusao >= 80 ? '#166534' : taxaConclusao >= 50 ? '#92400e' : '#991b1b'};">${taxaConclusao}%</td>
        </tr>
      `
      })
      .join('')

    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Setor Operacional</th>
            <th>Responsável / Líder</th>
            <th class="text-center">Ativos Alocados</th>
            <th class="text-center">OS Atendidas</th>
            <th class="text-center">OS em Andamento</th>
            <th class="text-center">OS Abertas</th>
            <th class="text-center">Total OS</th>
            <th class="text-center">% Atendimento</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `

    exportReportToPdf({
      meta: {
        title: 'Relatório Gerencial por Setores da Fábrica',
        subtitle:
          'Acompanhamento de demandas de manutenção, carga de ordens de serviço e índice de resolução por setor fabril',
        code: `REL-SET-${new Date().toISOString().slice(0, 10)}`,
        filterSummary: filterDesc,
      },
      summaryKpis: [
        { label: 'Setores Mapeados', value: summary.totalSectors, color: '#0284c7' },
        { label: 'OS Atendidas', value: summary.totalAtendidas, color: '#16a34a' },
        { label: 'OS em Andamento', value: summary.totalEmAndamento, color: '#d97706' },
        { label: 'OS Abertas (Fila)', value: summary.totalAbertas, color: '#dc2626' },
      ],
      htmlTableContent: htmlTable,
    })
  }

  return (
    <div className="space-y-5 animate-in fade-in">
      {/* 1. SEÇÃO DE FILTROS PRÉVIOS */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-[#E63946]" />
            <span className="font-condensed font-bold uppercase tracking-wider text-xs sm:text-sm text-foreground">
              Filtros do Relatório de Setores
            </span>
            <span className="text-[11px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-muted">
              {reportData.length} setores filtrados
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedSector('all')
                setSearchTerm('')
              }}
              className="text-xs text-muted-foreground hover:text-foreground font-condensed uppercase tracking-wider"
            >
              Limpar Filtros
            </button>
            <ExportPdfButton onExport={handleExportPdf} label="Baixar Relatório em PDF" size="md" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Filtro por Setor */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Selecionar Setor Fabril
            </label>
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            >
              <option value="all">Todos os Setores ({allSectors.length})</option>
              {allSectors.map((sec) => (
                <option key={sec.id} value={sec.name}>
                  {sec.code} — {sec.name}
                </option>
              ))}
            </select>
          </div>

          {/* Busca por responsável ou setor */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Pesquisar Setor ou Líder
            </label>
            <div className="relative">
              <Search
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nome do setor, código ou responsável..."
                className="w-full h-9 pl-8 pr-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-end">
            <p className="text-[11px] text-muted-foreground font-sans">
              Mapeia a distribuição de chamados por centro de custo/área fabril, permitindo
              identificar gargalos de manutenção por setor.
            </p>
          </div>
        </div>
      </div>

      {/* 2. KPI BANNER RESUMO */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-card border border-border">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
            Setores Monitorados
          </span>
          <span className="text-xl font-heading font-black text-foreground">
            {summary.totalSectors}
          </span>
          <span className="text-[10px] text-muted-foreground block">
            {summary.totalAssets} máquinas alocadas
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-border">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
            Demanda Total (OS)
          </span>
          <span className="text-xl font-heading font-black text-foreground">{summary.totalOs}</span>
          <span className="text-[10px] text-muted-foreground block">Ordens abertas na fábrica</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#3DD68C]/30 bg-[#3DD68C]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#3DD68C] block">
            OS Atendidas
          </span>
          <span className="text-xl font-heading font-black text-[#3DD68C]">
            {summary.totalAtendidas}
          </span>
          <span className="text-[10px] text-muted-foreground block">Concluídas com sucesso</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#FFB020]/30 bg-[#FFB020]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#FFB020] block">
            OS em Andamento
          </span>
          <span className="text-xl font-heading font-black text-[#FFB020]">
            {summary.totalEmAndamento}
          </span>
          <span className="text-[10px] text-muted-foreground block">Em execução técnica</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#E63946]/30 bg-[#E63946]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#E63946] block">
            OS Abertas
          </span>
          <span className="text-xl font-heading font-black text-[#E63946]">
            {summary.totalAbertas}
          </span>
          <span className="text-[10px] text-muted-foreground block">
            Fila de espera de atendimento
          </span>
        </div>
      </div>

      {/* 3. TABELA DETALHADA */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
          <div className="flex items-center gap-2">
            <Building2 size={16} className="text-[#E63946]" />
            <h3 className="font-condensed font-bold uppercase tracking-wider text-foreground text-sm">
              Detalhamento de Ordens de Serviço por Setor
            </h3>
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            {reportData.length} setores listados
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-muted/60 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] border-b border-border">
                <th className="p-3">Código</th>
                <th className="p-3">Setor Fabril</th>
                <th className="p-3">Responsável / Gestor</th>
                <th className="p-3 text-center">Ativos Alocados</th>
                <th className="p-3 text-center text-[#3DD68C] bg-[#3DD68C]/5">Atendidas</th>
                <th className="p-3 text-center text-[#FFB020] bg-[#FFB020]/5">Em Andamento</th>
                <th className="p-3 text-center text-[#E63946] bg-[#E63946]/5">Abertas</th>
                <th className="p-3 text-center font-bold">Total OS</th>
                <th className="p-3 text-center">Índice de Resolução</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-sans">
              {reportData.map((row) => {
                const taxa =
                  row.osTotal > 0 ? Math.round((row.osAtendidas / row.osTotal) * 100) : 100
                return (
                  <tr key={row.sectorCode} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#E63946] whitespace-nowrap">
                      {row.sectorCode}
                    </td>
                    <td className="p-3 font-semibold text-foreground whitespace-nowrap">
                      {row.sectorName}
                    </td>
                    <td className="p-3 text-muted-foreground">{row.manager}</td>
                    <td className="p-3 text-center font-mono font-bold text-foreground">
                      {row.assetsCount} máquinas
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-[#3DD68C] bg-[#3DD68C]/5">
                      {row.osAtendidas}
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-[#FFB020] bg-[#FFB020]/5">
                      {row.osEmAndamento}
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-[#E63946] bg-[#E63946]/5">
                      {row.osAbertas}
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-foreground">
                      {row.osTotal}
                    </td>
                    <td className="p-3 text-center font-mono font-bold">
                      <span
                        className={
                          taxa >= 80
                            ? 'text-[#3DD68C]'
                            : taxa >= 50
                              ? 'text-[#FFB020]'
                              : 'text-[#FF5A67]'
                        }
                      >
                        {taxa}%
                      </span>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <Link
                        to={`/chamados-os?sector=${encodeURIComponent(row.sectorName)}`}
                        className="inline-flex items-center gap-1 text-[11px] text-[#E63946] hover:underline font-condensed font-bold uppercase"
                      >
                        Ver OS do Setor <ArrowUpRight size={12} />
                      </Link>
                    </td>
                  </tr>
                )
              })}
              {reportData.length === 0 && (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-muted-foreground text-xs">
                    Nenhum setor encontrado com os filtros aplicados.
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
