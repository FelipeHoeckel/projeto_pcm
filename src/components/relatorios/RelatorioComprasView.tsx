import React, { useState, useMemo } from 'react'
import {
  ShoppingCart,
  Filter,
  Search,
  AlertTriangle,
  Package,
  Wrench,
  CheckCircle2,
  Clock,
  ArrowUpRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  PurchasesReportItem,
  getPurchasesReportData,
  exportReportToPdf,
} from '@/data/relatoriosService'
import { ExportPdfButton } from '@/components/relatorios/ExportPdfButton'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { cn } from '@/lib/utils'

interface RelatorioComprasViewProps {
  initialOrigin?: 'all' | 'estoque_minimo' | 'os_em_andamento'
}

export const RelatorioComprasView: React.FC<RelatorioComprasViewProps> = ({
  initialOrigin = 'all',
}) => {
  const [originFilter, setOriginFilter] = useState<'all' | 'estoque_minimo' | 'os_em_andamento'>(
    initialOrigin,
  )
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')

  // Process report data
  const reportData = useMemo(() => {
    const raw = getPurchasesReportData({
      origin: originFilter,
      priority: priorityFilter,
      status: statusFilter,
    })

    if (!searchTerm.trim()) return raw
    const q = searchTerm.toLowerCase()
    return raw.filter(
      (item) =>
        item.itemName.toLowerCase().includes(q) ||
        (item.itemCode && item.itemCode.toLowerCase().includes(q)) ||
        (item.workOrderCode && item.workOrderCode.toLowerCase().includes(q)) ||
        (item.equipmentName && item.equipmentName.toLowerCase().includes(q)) ||
        item.reason.toLowerCase().includes(q),
    )
  }, [originFilter, priorityFilter, statusFilter, searchTerm])

  // Summary Metrics
  const summary = useMemo(() => {
    const totalItems = reportData.length
    const totalMinStockNeeds = reportData.filter((i) => i.origin === 'estoque_minimo').length
    const totalOsNeeds = reportData.filter((i) => i.origin === 'os_em_andamento').length
    const totalCritical = reportData.filter(
      (i) => i.priority === 'Crítica' || i.priority === 'Alta',
    ).length
    const totalQty = reportData.reduce((acc, i) => acc + i.quantity, 0)

    return {
      totalItems,
      totalMinStockNeeds,
      totalOsNeeds,
      totalCritical,
      totalQty,
    }
  }, [reportData])

  // Export to PDF handler
  const handleExportPdf = () => {
    const originLabel =
      originFilter === 'estoque_minimo'
        ? 'Apenas Reposição de Estoque Mínimo'
        : originFilter === 'os_em_andamento'
          ? 'Apenas Compras Solicitadas em OS'
          : 'Todas as Origens (Estoque Mínimo + OS)'

    const filterDesc: string[] = [
      `Origem: ${originLabel}`,
      priorityFilter !== 'all' ? `Prioridade: ${priorityFilter}` : 'Todas as Prioridades',
      statusFilter !== 'all' ? `Status: ${statusFilter}` : 'Todos os Status',
      searchTerm.trim() ? `Busca: "${searchTerm}"` : '',
    ].filter(Boolean)

    const tableRows = reportData
      .map((row) => {
        const originTag =
          row.origin === 'estoque_minimo'
            ? '<span class="badge badge-amber">ESTOQUE MÍNIMO</span>'
            : '<span class="badge badge-blue">ORDEM DE SERVIÇO</span>'

        const prioBadge =
          row.priority === 'Crítica'
            ? 'badge-red'
            : row.priority === 'Alta'
              ? 'badge-amber'
              : 'badge-gray'

        return `
        <tr>
          <td class="mono bold" style="color: #E63946;">${row.code}</td>
          <td>
            <div class="bold">${row.itemName}</div>
            <div style="font-size: 8.5px; color: #64748b;">${row.itemCode || 'Código N/A'}</div>
          </td>
          <td>${originTag}</td>
          <td class="text-center mono bold" style="font-size: 11px;">${row.quantity} ${row.unit}</td>
          <td><span class="badge ${prioBadge}">${row.priority}</span></td>
          <td class="bold">${row.status}</td>
          <td style="font-size: 8.5px; color: #475569;">
            ${row.origin === 'os_em_andamento' ? `<b>${row.workOrderCode || ''}</b>: ` : ''}
            ${row.reason}
          </td>
        </tr>
      `
      })
      .join('')

    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Código Solicitação</th>
            <th>Item / Peça de Reposição</th>
            <th>Origem da Demanda</th>
            <th class="text-center">Qtd. Solicitada</th>
            <th>Prioridade</th>
            <th>Status</th>
            <th>Motivo / Justificativa da Compra</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `

    exportReportToPdf({
      meta: {
        title: 'Relatório Consolidado de Necessidade de Compras',
        subtitle:
          'Peças necessárias para cumprimento do estoque de segurança/mínimo e compras vinculadas a Ordens de Serviço em andamento',
        code: `REL-CMP-${new Date().toISOString().slice(0, 10)}`,
        filterSummary: filterDesc,
      },
      summaryKpis: [
        { label: 'Total de Demandas', value: summary.totalItems, color: '#0284c7' },
        { label: 'Reposição Saldo Mínimo', value: summary.totalMinStockNeeds, color: '#d97706' },
        { label: 'Peças Solicitadas em OS', value: summary.totalOsNeeds, color: '#2563eb' },
        { label: 'Prioridade Crítica / Alta', value: summary.totalCritical, color: '#dc2626' },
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
              Filtros do Relatório de Compras & Reposição
            </span>
            <span className="text-[11px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-muted">
              {reportData.length} solicitações mapeadas
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setOriginFilter('all')
                setPriorityFilter('all')
                setStatusFilter('all')
                setSearchTerm('')
              }}
              className="text-xs text-muted-foreground hover:text-foreground font-condensed uppercase tracking-wider"
            >
              Limpar Filtros
            </button>
            <ExportPdfButton onExport={handleExportPdf} label="Baixar Relatório em PDF" size="md" />
          </div>
        </div>

        {/* Origem da Demanda */}
        <div>
          <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
            Origem da Necessidade de Compra
          </label>
          <div className="inline-flex p-1 bg-background border border-border rounded-lg gap-1">
            <button
              type="button"
              onClick={() => setOriginFilter('all')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-condensed font-bold uppercase tracking-wider transition-all',
                originFilter === 'all'
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Todas as Origens ({getPurchasesReportData({ origin: 'all' }).length})
            </button>
            <button
              type="button"
              onClick={() => setOriginFilter('estoque_minimo')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-condensed font-bold uppercase tracking-wider transition-all',
                originFilter === 'estoque_minimo'
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Reposição Estoque Mínimo
            </button>
            <button
              type="button"
              onClick={() => setOriginFilter('os_em_andamento')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-condensed font-bold uppercase tracking-wider transition-all',
                originFilter === 'os_em_andamento'
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Compras Vinculadas a OS
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          {/* Prioridade */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Prioridade da Compra
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            >
              <option value="all">Todas as Prioridades</option>
              <option value="Crítica">Crítica</option>
              <option value="Alta">Alta</option>
              <option value="Média">Média</option>
              <option value="Baixa">Baixa</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Status da Solicitação
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            >
              <option value="all">Todos os Status</option>
              <option value="Pendente Almoxarifado">Pendente Almoxarifado</option>
              <option value="Pendente Aprovação">Pendente Aprovação</option>
              <option value="Aprovada">Aprovada</option>
              <option value="Em Cotação">Em Cotação</option>
              <option value="Pedido Emitido">Pedido Emitido</option>
            </select>
          </div>

          {/* Busca rápida */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Buscar Item ou OS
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
                placeholder="Nome da peça, código ou OS..."
                className="w-full h-9 pl-8 pr-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. KPI BANNER RESUMO */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-card border border-border">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
            Itens no Relatório
          </span>
          <span className="text-xl font-heading font-black text-foreground">
            {summary.totalItems}
          </span>
          <span className="text-[10px] text-muted-foreground block">Necessidades mapeadas</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#FFB020]/30 bg-[#FFB020]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#FFB020] block">
            Estoque Mínimo
          </span>
          <span className="text-xl font-heading font-black text-[#FFB020]">
            {summary.totalMinStockNeeds}
          </span>
          <span className="text-[10px] text-muted-foreground block">Reposição de segurança</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-blue-500/30 bg-blue-500/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-blue-400 block">
            Compras para OS
          </span>
          <span className="text-xl font-heading font-black text-blue-300">
            {summary.totalOsNeeds}
          </span>
          <span className="text-[10px] text-muted-foreground block">Ordens em andamento</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#E63946]/30 bg-[#E63946]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#E63946] block">
            Crítica / Alta Urgência
          </span>
          <span className="text-xl font-heading font-black text-[#E63946]">
            {summary.totalCritical}
          </span>
          <span className="text-[10px] text-muted-foreground block">Risco operacional</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-purple-500/30 bg-purple-500/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-purple-400 block">
            Volume Físico Total
          </span>
          <span className="text-xl font-heading font-black text-purple-300">
            {summary.totalQty}
          </span>
          <span className="text-[10px] text-muted-foreground block">Unidades a adquirir</span>
        </div>
      </div>

      {/* 3. TABELA DETALHADA */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
          <div className="flex items-center gap-2">
            <ShoppingCart size={16} className="text-[#E63946]" />
            <h3 className="font-condensed font-bold uppercase tracking-wider text-foreground text-sm">
              Mapeamento de Compras (Estoque de Segurança e Ordens de Serviço)
            </h3>
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            {reportData.length} registros
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-muted/60 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] border-b border-border">
                <th className="p-3">Código</th>
                <th className="p-3">Peça / Componente</th>
                <th className="p-3">Origem</th>
                <th className="p-3 text-center">Qtd. Solicitada</th>
                <th className="p-3 text-center">Prioridade</th>
                <th className="p-3">Status</th>
                <th className="p-3">Motivo / Vínculo com OS</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-sans">
              {reportData.map((row) => (
                <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-mono font-bold text-[#E63946] whitespace-nowrap">
                    {row.code}
                  </td>
                  <td className="p-3 min-w-[180px]">
                    <strong className="text-foreground block">{row.itemName}</strong>
                    <span className="text-[11px] text-muted-foreground font-mono">
                      {row.itemCode || 'Código N/A'}
                    </span>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {row.origin === 'estoque_minimo' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-condensed font-bold uppercase bg-[#FFB020]/10 text-[#FFB020] border border-[#FFB020]/20">
                        <Package size={11} /> Estoque Mínimo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-condensed font-bold uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        <Wrench size={11} /> OS em Andamento
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-center font-mono font-bold text-foreground whitespace-nowrap">
                    {row.quantity} {row.unit}
                  </td>
                  <td className="p-3 text-center">
                    <PriorityBadge priority={row.priority} />
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span className="font-semibold text-foreground text-[11px]">{row.status}</span>
                  </td>
                  <td className="p-3 max-w-sm text-muted-foreground text-[11px]">
                    {row.workOrderCode && (
                      <span className="font-mono font-bold text-foreground mr-1">
                        [{row.workOrderCode}]
                      </span>
                    )}
                    {row.reason}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <Link
                      to="/estoque"
                      className="inline-flex items-center gap-1 text-[11px] text-[#E63946] hover:underline font-condensed font-bold uppercase"
                    >
                      Ver no Almoxarifado <ArrowUpRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
              {reportData.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground text-xs">
                    Nenhuma necessidade de compra encontrada com os filtros selecionados.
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
