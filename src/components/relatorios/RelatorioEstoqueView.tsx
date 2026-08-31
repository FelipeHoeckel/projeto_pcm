import React, { useState, useMemo } from 'react'
import {
  Boxes,
  Filter,
  Search,
  AlertTriangle,
  Package,
  MapPin,
  TrendingDown,
  ArrowUpRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { StockReportItem, getStockReportData, exportReportToPdf } from '@/data/relatoriosService'
import { ExportPdfButton } from '@/components/relatorios/ExportPdfButton'
import { stockStore } from '@/data/estoqueStore'
import { cn } from '@/lib/utils'

interface RelatorioEstoqueViewProps {
  initialCategory?: string
  initialStatus?: 'todos' | 'critical' | 'low' | 'normal'
}

export const RelatorioEstoqueView: React.FC<RelatorioEstoqueViewProps> = ({
  initialCategory = 'todas',
  initialStatus = 'todos',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory)
  const [selectedStatus, setSelectedStatus] = useState<'todos' | 'critical' | 'low' | 'normal'>(
    initialStatus,
  )
  const [searchTerm, setSearchTerm] = useState('')

  // Unique categories from store
  const categories = useMemo(() => {
    const items = stockStore.getItems()
    const set = new Set<string>()
    items.forEach((i) => set.add(i.category))
    return Array.from(set)
  }, [])

  // Process data with active filters
  const reportData = useMemo(() => {
    return getStockReportData({
      category: selectedCategory,
      status: selectedStatus,
      searchTerm,
    })
  }, [selectedCategory, selectedStatus, searchTerm])

  // Aggregate Metrics
  const summary = useMemo(() => {
    const totalItems = reportData.length
    const criticalItems = reportData.filter((i) => i.statusType === 'critical').length
    const lowItems = reportData.filter((i) => i.statusType === 'low').length
    const normalItems = reportData.filter((i) => i.statusType === 'normal').length
    const totalPhysicalUnits = reportData.reduce((acc, i) => acc + i.item.quantity, 0)
    const totalSuggestedBuy = reportData.reduce((acc, i) => acc + i.suggestedPurchase, 0)

    return {
      totalItems,
      criticalItems,
      lowItems,
      normalItems,
      totalPhysicalUnits,
      totalSuggestedBuy,
    }
  }, [reportData])

  // Export to PDF handler
  const handleExportPdf = () => {
    const filterDesc: string[] = [
      selectedCategory !== 'todas' ? `Categoria: ${selectedCategory}` : 'Todas as Categorias',
      selectedStatus !== 'todos'
        ? `Nível de Estoque: ${selectedStatus === 'critical' ? 'Crítico' : selectedStatus === 'low' ? 'Baixo' : 'Normal'}`
        : 'Todos os Níveis de Estoque',
      searchTerm.trim() ? `Busca: "${searchTerm}"` : '',
    ].filter(Boolean)

    const tableRows = reportData
      .map((row) => {
        const statusBadge =
          row.statusType === 'critical'
            ? '<span class="badge badge-red">CRÍTICO</span>'
            : row.statusType === 'low'
              ? '<span class="badge badge-amber">ABAIXO MÍNIMO</span>'
              : '<span class="badge badge-green">NORMAL</span>'

        return `
        <tr>
          <td class="mono bold" style="color: #E63946;">${row.item.code}</td>
          <td>
            <div class="bold">${row.item.name}</div>
            <div style="font-size: 8.5px; color: #64748b;">${row.item.category} • ${row.item.location}</div>
          </td>
          <td>${row.item.category}</td>
          <td><span class="mono bold">${row.item.location}</span></td>
          <td class="text-center mono bold" style="font-size: 11px; ${row.item.quantity < row.item.minQuantity ? 'color: #c53030; background: #fff5f5;' : ''}">${row.item.quantity} ${row.item.unit}</td>
          <td class="text-center mono bold" style="color: #64748b;">${row.item.minQuantity} ${row.item.unit}</td>
          <td>${statusBadge}</td>
          <td class="text-center mono bold" style="color: ${row.suggestedPurchase > 0 ? '#c53030' : '#166534'};">
            ${row.suggestedPurchase > 0 ? `+${row.suggestedPurchase} ${row.item.unit}` : 'Abastecido'}
          </td>
        </tr>
      `
      })
      .join('')

    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Item / Peça Técnica</th>
            <th>Categoria</th>
            <th>Localização (Rua/Prateleira)</th>
            <th class="text-center">Saldo Atual</th>
            <th class="text-center">Estoque Mínimo</th>
            <th>Status do Nível</th>
            <th class="text-center">Sugestão de Reposição</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `

    exportReportToPdf({
      meta: {
        title: 'Relatório Completo de Almoxarifado & Estoque de Peças',
        subtitle:
          'Mapeamento geral do inventário de manutenção, saldo físico, estoque mínimo de segurança e localização física',
        code: `REL-EST-${new Date().toISOString().slice(0, 10)}`,
        filterSummary: filterDesc,
      },
      summaryKpis: [
        { label: 'Itens Cadastrados', value: summary.totalItems, color: '#0284c7' },
        { label: 'Estoque Crítico / Zerado', value: summary.criticalItems, color: '#dc2626' },
        { label: 'Abaixo do Mínimo', value: summary.lowItems, color: '#d97706' },
        { label: 'Estoque Normalizado', value: summary.normalItems, color: '#16a34a' },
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
              Filtros do Inventário de Estoque
            </span>
            <span className="text-[11px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-muted">
              {reportData.length} itens encontrados
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('todas')
                setSelectedStatus('todos')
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
          {/* Categoria */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Categoria do Almoxarifado
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            >
              <option value="todas">Todas as Categorias ({categories.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Nível do Estoque */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Status do Nível de Saldo
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-xs text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            >
              <option value="todos">Todos os Níveis</option>
              <option value="critical">Crítico (Urgente)</option>
              <option value="low">Abaixo do Mínimo</option>
              <option value="normal">Normal / Adequado</option>
            </select>
          </div>

          {/* Busca textual */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Buscar Código, Peça ou Gaveta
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
                placeholder="Código, nome ou gaveta..."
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
          <span className="text-[10px] text-muted-foreground block">Códigos SKU mapeados</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#E63946]/30 bg-[#E63946]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#E63946] block">
            Estoque Crítico
          </span>
          <span className="text-xl font-heading font-black text-[#E63946]">
            {summary.criticalItems}
          </span>
          <span className="text-[10px] text-muted-foreground block">Risco de parada de linha</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#FFB020]/30 bg-[#FFB020]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#FFB020] block">
            Abaixo do Mínimo
          </span>
          <span className="text-xl font-heading font-black text-[#FFB020]">{summary.lowItems}</span>
          <span className="text-[10px] text-muted-foreground block">Ponto de reposição</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-[#3DD68C]/30 bg-[#3DD68C]/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#3DD68C] block">
            Estoque Normal
          </span>
          <span className="text-xl font-heading font-black text-[#3DD68C]">
            {summary.normalItems}
          </span>
          <span className="text-[10px] text-muted-foreground block">Nível seguro</span>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-purple-500/30 bg-purple-500/5">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-purple-400 block">
            Saldo Físico Global
          </span>
          <span className="text-xl font-heading font-black text-purple-300">
            {summary.totalPhysicalUnits}
          </span>
          <span className="text-[10px] text-muted-foreground block">Unidades em armazém</span>
        </div>
      </div>

      {/* 3. TABELA DETALHADA */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
          <div className="flex items-center gap-2">
            <Boxes size={16} className="text-[#E63946]" />
            <h3 className="font-condensed font-bold uppercase tracking-wider text-foreground text-sm">
              Inventário Geral de Almoxarifado
            </h3>
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            {reportData.length} peças listadas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-muted/60 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] border-b border-border">
                <th className="p-3">Código</th>
                <th className="p-3">Peça / Especificação</th>
                <th className="p-3">Categoria</th>
                <th className="p-3">Localização</th>
                <th className="p-3 text-center">Saldo Atual</th>
                <th className="p-3 text-center">Mínimo</th>
                <th className="p-3">Status do Saldo</th>
                <th className="p-3 text-center">Sugestão Reposição</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-sans">
              {reportData.map((row) => (
                <tr key={row.item.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-mono font-bold text-[#E63946] whitespace-nowrap">
                    {row.item.code}
                  </td>
                  <td className="p-3 min-w-[200px]">
                    <strong className="text-foreground block">{row.item.name}</strong>
                    <span className="text-[11px] text-muted-foreground font-mono">
                      {row.item.category} • {row.item.location}
                    </span>
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    {row.item.category}
                  </td>
                  <td className="p-3 font-mono text-muted-foreground whitespace-nowrap flex items-center gap-1">
                    <MapPin size={11} className="text-muted-foreground" />
                    {row.item.location}
                  </td>
                  <td
                    className={cn(
                      'p-3 text-center font-mono font-bold whitespace-nowrap',
                      row.item.quantity < row.item.minQuantity
                        ? 'text-[#FF5A67] bg-[#FF5A67]/10'
                        : 'text-foreground',
                    )}
                  >
                    {row.item.quantity} {row.item.unit}
                  </td>
                  <td className="p-3 text-center font-mono text-muted-foreground whitespace-nowrap">
                    {row.item.minQuantity} {row.item.unit}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded text-[10px] font-condensed font-bold uppercase',
                        row.statusType === 'critical'
                          ? 'bg-[#E63946]/10 text-[#FF5A67] border border-[#E63946]/20'
                          : row.statusType === 'low'
                            ? 'bg-[#FFB020]/10 text-[#FFB020] border border-[#FFB020]/20'
                            : 'bg-[#3DD68C]/10 text-[#3DD68C] border border-[#3DD68C]/20',
                      )}
                    >
                      {row.statusLabel}
                    </span>
                  </td>
                  <td className="p-3 text-center font-mono font-bold whitespace-nowrap">
                    {row.suggestedPurchase > 0 ? (
                      <span className="text-[#FF5A67]">
                        +{row.suggestedPurchase} {row.item.unit}
                      </span>
                    ) : (
                      <span className="text-[#3DD68C]">Abastecido</span>
                    )}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <Link
                      to="/estoque"
                      className="inline-flex items-center gap-1 text-[11px] text-[#E63946] hover:underline font-condensed font-bold uppercase"
                    >
                      Acessar Item <ArrowUpRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
              {reportData.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted-foreground text-xs">
                    Nenhuma peça encontrada para os filtros selecionados.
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
