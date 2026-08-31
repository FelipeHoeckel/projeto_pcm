import React, { useState, useMemo } from 'react'
import {
  Factory,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Package,
  Wrench,
  Cpu,
  Layers,
  ArrowUpRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  EquipmentReportItem,
  getEquipmentReportData,
  exportReportToPdf,
} from '@/data/relatoriosService'
import { ExportPdfButton } from '@/components/relatorios/ExportPdfButton'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { StatusBadge } from '@/components/common/StatusBadge'
import { masterDataStore } from '@/data/masterDataStore'
import { cn } from '@/lib/utils'

interface RelatorioEquipamentosViewProps {
  initialEquipmentId?: string
  initialSector?: string
}

export const RelatorioEquipamentosView: React.FC<RelatorioEquipamentosViewProps> = ({
  initialEquipmentId = 'all',
  initialSector = 'all',
}) => {
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string>(initialEquipmentId)
  const [selectedSector, setSelectedSector] = useState<string>(initialSector)
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')

  const allAssets = useMemo(() => masterDataStore.getAssets(), [])
  const allSectors = useMemo(() => masterDataStore.getSectors(), [])

  // Process data with active filters
  const reportData = useMemo(() => {
    return getEquipmentReportData({
      equipmentId: selectedEquipmentId,
      sector: selectedSector,
      status: selectedStatus,
      searchTerm,
    })
  }, [selectedEquipmentId, selectedSector, selectedStatus, searchTerm])

  // Aggregate Metrics
  const summary = useMemo(() => {
    const totalAssets = reportData.length
    const totalOs = reportData.reduce((acc, item) => acc + item.osTotal, 0)
    const totalAtendidas = reportData.reduce((acc, item) => acc + item.osAtendidas, 0)
    const totalEmAndamento = reportData.reduce((acc, item) => acc + item.osEmAndamento, 0)
    const totalAbertas = reportData.reduce((acc, item) => acc + item.osAbertas, 0)
    const totalParts = reportData.reduce((acc, item) => acc + item.partsCount, 0)

    return {
      totalAssets,
      totalOs,
      totalAtendidas,
      totalEmAndamento,
      totalAbertas,
      totalParts,
    }
  }, [reportData])

  // Export to PDF handler
  const handleExportPdf = () => {
    const filterDesc: string[] = []
    if (selectedEquipmentId !== 'all') {
      const eq = allAssets.find(
        (a) => a.id === selectedEquipmentId || a.code === selectedEquipmentId,
      )
      filterDesc.push(`Equipamento: ${eq?.code || selectedEquipmentId}`)
    } else {
      filterDesc.push('Todos os Equipamentos')
    }
    if (selectedSector !== 'all') filterDesc.push(`Setor: ${selectedSector}`)
    if (selectedStatus !== 'all') filterDesc.push(`Status: ${selectedStatus}`)
    if (searchTerm.trim()) filterDesc.push(`Busca: "${searchTerm}"`)

    const tableRows = reportData
      .map((row) => {
        const partsText =
          row.partsNames.length > 0 ? row.partsNames.join(', ') : 'Nenhuma peça cadastrada'
        return `
        <tr>
          <td class="mono bold" style="color: #E63946;">${row.equipment.code}</td>
          <td>
            <div class="bold">${row.equipment.name}</div>
            <div style="font-size: 8.5px; color: #64748b;">${row.modelName}</div>
          </td>
          <td>${row.equipment.sector}</td>
          <td>
            <span class="badge ${row.equipment.criticality === 'Alta' ? 'badge-red' : row.equipment.criticality === 'Média' ? 'badge-amber' : 'badge-gray'}">
              ${row.equipment.criticality}
            </span>
          </td>
          <td style="font-size: 8.5px; max-width: 200px;">
            <div class="bold">${row.partsCount} peças vinculadas</div>
            <div style="color: #475569; white-space: normal;">${partsText}</div>
          </td>
          <td class="text-center bold" style="color: #166534; background: #f0fdf4;">${row.osAtendidas}</td>
          <td class="text-center bold" style="color: #92400e; background: #fffbeb;">${row.osEmAndamento}</td>
          <td class="text-center bold" style="color: #991b1b; background: #fef2f2;">${row.osAbertas}</td>
          <td class="text-center mono bold">${row.osTotal}</td>
        </tr>
      `
      })
      .join('')

    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Tag</th>
            <th>Equipamento / Modelo</th>
            <th>Setor</th>
            <th>Criticidade</th>
            <th>Peças Homologadas</th>
            <th class="text-center">OS Atendidas</th>
            <th class="text-center">OS em Andamento</th>
            <th class="text-center">OS Abertas</th>
            <th class="text-center">Total OS</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `

    exportReportToPdf({
      meta: {
        title: 'Relatório Gerencial de Equipamentos & Ativos',
        subtitle:
          'Mapeamento de ativos, modelos, peças sobressalentes homologadas e volumetria de ordens de serviço',
        code: `REL-EQP-${new Date().toISOString().slice(0, 10)}`,
        filterSummary: filterDesc,
      },
      summaryKpis: [
        { label: 'Total de Ativos', value: summary.totalAssets, color: '#0284c7' },
        { label: 'OS Atendidas (Concluídas)', value: summary.totalAtendidas, color: '#16a34a' },
        { label: 'OS em Andamento / Aguard.', value: summary.totalEmAndamento, color: '#d97706' },
        { label: 'OS Abertas (Pendentes)', value: summary.totalAbertas, color: '#dc2626' },
      ],
      htmlTableContent: htmlTable,
    })
  }

  return (
    <div className="space-y-5 animate-in fade-in">
      {/* 1. SEÇÃO DE FILTROS PRÉVIOS (Exibidos antes da leitura e geração) */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-[#E63946]" />
            <span className="font-condensed font-bold uppercase tracking-wider text-xs sm:text-sm text-foreground">
              Filtros do Relatório de Equipamentos
            </span>
            <span className="text-[11px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-muted">
              {reportData.length} ativos selecionados
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedEquipmentId('all')
                setSelectedSector('all')
                setSelectedStatus('all')
                setSearchTerm('')
              }}
              className="text-xs text-muted-foreground hover:text-foreground font-condensed uppercase tracking-wider"
            >
              Limpar Filtros
            </button>
            <ExportPdfButton onExport={handleExportPdf} label="Baixar Relatório em PDF" size="md" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Filtro por Equipamento */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Filtrar por Ativo / Máquina
            </label>
            <select
              value={selectedEquipmentId}
              onChange={(e) => setSelectedEquipmentId(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            >
              <option value="all">Todos os Equipamentos ({allAssets.length})</option>
              {allAssets.map((ast) => (
                <option key={ast.id} value={ast.id}>
                  {ast.code} — {ast.name} ({ast.sector})
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por Setor */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Filtrar por Setor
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

          {/* Filtro por Status Operacional */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Status do Ativo
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            >
              <option value="all">Todos os Status</option>
              <option value="Operacional">Operacional</option>
              <option value="Em Manutenção">Em Manutenção</option>
              <option value="Parado">Parado</option>
              <option value="Interditado">Interditado</option>
            </select>
          </div>

          {/* Busca textual */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Pesquisa Rápida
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
                placeholder="Tag, modelo ou peça..."
                className="w-full h-9 pl-8 pr-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. KPI BANNER RESUMO */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-xl bg-card border border-border">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
            Ativos no Relatório
          </span>
          <span className="text-xl font-heading font-black text-foreground">
            {summary.totalAssets}
          </span>
          <span className="text-[10px] text-muted-foreground block">
            {summary.totalParts} peças homologadas
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-border">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
            Total de OS
          </span>
          <span className="text-xl font-heading font-black text-foreground">{summary.totalOs}</span>
          <span className="text-[10px] text-muted-foreground block">Ordens vinculadas</span>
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
          <span className="text-[10px] text-muted-foreground block">Intervenções ativas</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#E63946]/30 bg-[#E63946]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#E63946] block">
            OS Abertas
          </span>
          <span className="text-xl font-heading font-black text-[#E63946]">
            {summary.totalAbertas}
          </span>
          <span className="text-[10px] text-muted-foreground block">Aguardando início</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-purple-500/30 bg-purple-500/5 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-purple-400 block">
              Taxa de Resolução
            </span>
            <span className="text-xl font-heading font-black text-purple-300">
              {summary.totalOs > 0
                ? Math.round((summary.totalAtendidas / summary.totalOs) * 100)
                : 0}
              %
            </span>
          </div>
          <span className="text-[10px] text-muted-foreground block">Atendidas / Total</span>
        </div>
      </div>

      {/* 3. TABELA DETALHADA COM SCROLL HORIZONTAL RESPONSIVO */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
          <div className="flex items-center gap-2">
            <Factory size={16} className="text-[#E63946]" />
            <h3 className="font-condensed font-bold uppercase tracking-wider text-foreground text-sm">
              Detalhamento de Equipamentos, Peças e Ordens de Serviço
            </h3>
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            Mostrando {reportData.length} registros
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-muted/60 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] border-b border-border">
                <th className="p-3">TAG</th>
                <th className="p-3">Equipamento & Modelo</th>
                <th className="p-3">Setor</th>
                <th className="p-3 text-center">Criticidade</th>
                <th className="p-3">Peças Sobressalentes Vinculadas</th>
                <th className="p-3 text-center text-[#3DD68C] bg-[#3DD68C]/5">Atendidas</th>
                <th className="p-3 text-center text-[#FFB020] bg-[#FFB020]/5">Em Andamento</th>
                <th className="p-3 text-center text-[#E63946] bg-[#E63946]/5">Abertas</th>
                <th className="p-3 text-center font-bold">Total OS</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-sans">
              {reportData.map((row) => (
                <tr key={row.equipment.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-mono font-bold text-[#E63946] whitespace-nowrap">
                    {row.equipment.code}
                  </td>
                  <td className="p-3 min-w-[200px]">
                    <strong className="text-foreground block">{row.equipment.name}</strong>
                    <span className="text-[11px] text-purple-400 font-mono flex items-center gap-1">
                      <Cpu size={11} /> {row.modelName}
                    </span>
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    {row.equipment.sector}
                  </td>
                  <td className="p-3 text-center">
                    <PriorityBadge priority={row.equipment.criticality} />
                  </td>
                  <td className="p-3 max-w-xs">
                    {row.partsCount > 0 ? (
                      <div className="space-y-0.5">
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-foreground">
                          <Package size={11} className="text-purple-400" />
                          {row.partsCount} peças homologadas
                        </span>
                        <p
                          className="text-[10px] text-muted-foreground truncate"
                          title={row.partsNames.join(', ')}
                        >
                          {row.partsNames.join(', ')}
                        </p>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-[11px] italic">
                        Sem peças vinculadas
                      </span>
                    )}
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
                  <td className="p-3 text-right whitespace-nowrap">
                    <Link
                      to={`/equipamentos?code=${encodeURIComponent(row.equipment.code)}`}
                      className="inline-flex items-center gap-1 text-[11px] text-[#E63946] hover:underline font-condensed font-bold uppercase"
                    >
                      Ficha do Ativo <ArrowUpRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
              {reportData.length === 0 && (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-muted-foreground text-xs">
                    Nenhum equipamento encontrado com os filtros selecionados.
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
