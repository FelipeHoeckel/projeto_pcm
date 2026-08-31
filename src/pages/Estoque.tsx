import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  Plus,
  AlertTriangle,
  ArrowDownUp,
  Search,
  Filter,
  CheckCircle2,
  Sparkles,
  Layers,
  ArrowRight,
  ArrowDownRight,
  ArrowDownLeft,
  ArrowUpRight,
  ShoppingCart,
  History,
  TrendingDown,
  TrendingUp,
  FileText,
  AlertCircle,
  Cpu,
  Building2,
  Check,
  X,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { StatCard } from '@/components/common/StatCard'
import { ExportPdfButton } from '@/components/relatorios/ExportPdfButton'
import { exportReportToPdf, getStockReportData } from '@/data/relatoriosService'
import {
  stockStore,
  StockMovement,
  StockMovementType,
  PurchaseRequest,
  PurchasePriority,
} from '@/data/estoqueStore'
import { StockItem, MOCK_WORK_ORDERS } from '@/data/mockData'
import { ManualStockWithdrawalModal } from '@/components/cadastros/ManualStockWithdrawalModal'
import { ImportExcelModal } from '@/components/common/ImportExcelModal'
// Importação Excel de Sobressalentes
import { STOCK_IMPORT_SCHEMA, StockImportRow } from '@/lib/excelImporter'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export default function Estoque() {
  const { toast } = useToast()

  // Sincronização reativa com o stockStore
  const [items, setItems] = useState<StockItem[]>(stockStore.getItems())
  const [movements, setMovements] = useState<StockMovement[]>(stockStore.getMovements())
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequest[]>(
    stockStore.getPurchaseRequests(),
  )

  useEffect(() => {
    const unsubscribe = stockStore.subscribe(() => {
      setItems(stockStore.getItems())
      setMovements(stockStore.getMovements())
      setPurchaseRequests(stockStore.getPurchaseRequests())
    })
    return unsubscribe
  }, [])

  // Modais de Entrada de Peça, Saída Manual e Cadastro de Item
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false)
  const [isManualExitModalOpen, setIsManualExitModalOpen] = useState(false)
  const [manualExitPreselectedItemId, setManualExitPreselectedItemId] = useState<
    string | undefined
  >(undefined)
  const [isNewItemModalOpen, setIsNewItemModalOpen] = useState(false)
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false)
  const [isImportExcelOpen, setIsImportExcelOpen] = useState(false)

  // Filtros da tabela de itens
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('todas')
  const [statusFilter, setStatusFilter] = useState<'todos' | 'critical_or_low' | 'normal'>('todos')

  // Filtros da aba de movimentações
  const [movementTypeFilter, setMovementTypeFilter] = useState<
    'todos' | 'saida_manual' | 'saida_os' | 'entrada'
  >('todos')
  const [movementSearch, setMovementSearch] = useState('')

  // Aba ativa do módulo de estoque: Catálogo, Movimentações (Entradas/Saídas por OS e Manuais) ou Solicitações de Compra
  const [activeTab, setActiveTab] = useState<'catalogo' | 'movimentacoes' | 'compras'>('catalogo')

  // Estado do formulário de Entrada de Peça
  const [entryItemId, setEntryItemId] = useState(items[0]?.id || '')
  const [entryQty, setEntryQty] = useState(1)
  const [entryNotes, setEntryNotes] = useState('')
  const [entryTechnician, setEntryTechnician] = useState('Valdir Santos (Almoxarife Líder)')

  // Estado do formulário de Novo Item
  const [newItemCode, setNewItemCode] = useState('')
  const [newItemName, setNewItemName] = useState('')
  const [newItemCategory, setNewItemCategory] = useState<
    'Rolamentos' | 'Vedações' | 'Elétrica' | 'Pneumática' | 'Lubrificantes'
  >('Rolamentos')
  const [newItemQty, setNewItemQty] = useState(1)
  const [newItemMinQty, setNewItemMinQty] = useState(2)
  const [newItemUnit, setNewItemUnit] = useState('un')
  const [newItemLocation, setNewItemLocation] = useState('Prateleira A-01')

  // Estado do formulário de Solicitação de Compra
  const [purchaseItemName, setPurchaseItemName] = useState('')
  const [purchaseItemCode, setPurchaseItemCode] = useState('')
  const [purchaseQty, setPurchaseQty] = useState(1)
  const [purchaseUnit, setPurchaseUnit] = useState('un')
  const [purchaseReason, setPurchaseReason] = useState('')
  const [purchasePriority, setPurchasePriority] = useState<PurchasePriority>('Alta')
  const [purchaseSelectedOS, setPurchaseSelectedOS] = useState('')

  // Métricas calculadas
  const totalItemsCount = items.length
  const totalStockUnits = items.reduce((acc, i) => acc + i.quantity, 0)
  const criticalItems = items.filter((i) => i.status === 'critical')
  const lowItems = items.filter((i) => i.status === 'low')
  const belowMinItems = items.filter((i) => i.status === 'critical' || i.status === 'low')
  const pendingPurchases = purchaseRequests.filter(
    (p) => p.status === 'Pendente Almoxarifado' || p.status === 'Em Cotação',
  )
  const totalOSWithdrawals = movements.filter((m) => m.type === 'saida_os').length
  const totalManualWithdrawals = movements.filter((m) => m.type === 'saida_manual').length

  const getStatusBadge = (status: 'normal' | 'low' | 'critical') => {
    switch (status) {
      case 'critical':
        return (
          <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 inline-flex items-center gap-1">
            <AlertTriangle size={12} />
            Estoque Crítico
          </span>
        )
      case 'low':
        return (
          <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 inline-flex items-center gap-1">
            <TrendingDown size={12} />
            Abaixo do Mínimo
          </span>
        )
      case 'normal':
        return (
          <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 inline-flex items-center gap-1">
            <CheckCircle2 size={12} />
            Em Nível Normal
          </span>
        )
    }
  }

  // Submeter Entrada de Reposição
  const handleRegisterEntry = (e: React.FormEvent) => {
    e.preventDefault()
    const result = stockStore.registerStockEntry({
      itemCodeOrId: entryItemId,
      quantity: Number(entryQty) || 1,
      technicianUser: entryTechnician,
      userRole: 'Almoxarife',
      notes: entryNotes || 'Entrada manual de reposição',
    })

    if (!result.success) {
      toast({
        variant: 'destructive',
        title: 'Erro na entrada',
        description: result.error || 'Não foi possível registrar entrada.',
      })
      return
    }

    setIsEntryModalOpen(false)
    setEntryNotes('')
    setEntryQty(1)
    toast({
      title: 'Entrada de material registrada!',
      description: `Saldo atualizado com sucesso no almoxarifado.`,
    })
  }

  // Submeter Novo Item de Estoque
  const handleAddNewItem = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newItemCode.trim() || !newItemName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Campos obrigatórios',
        description: 'Informe o código e a descrição do item.',
      })
      return
    }

    const created = stockStore.addNewStockItem({
      code: newItemCode.trim().toUpperCase(),
      name: newItemName.trim(),
      category: newItemCategory,
      quantity: Number(newItemQty) || 0,
      minQuantity: Number(newItemMinQty) || 1,
      unit: newItemUnit.trim() || 'un',
      location: newItemLocation.trim() || 'Almoxarifado Geral',
    })

    setIsNewItemModalOpen(false)
    setNewItemCode('')
    setNewItemName('')
    setNewItemQty(1)
    setNewItemMinQty(2)
    toast({
      title: 'Item cadastrado no Estoque!',
      description: `${created.code} — ${created.name} disponível para requisição em OS.`,
    })
  }

  // Submeter Solicitação de Compra Direta
  const handleCreatePurchase = (e: React.FormEvent) => {
    e.preventDefault()
    if (!purchaseItemName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Item obrigatório',
        description: 'Informe a descrição do item a ser solicitado.',
      })
      return
    }

    const linkedOS = MOCK_WORK_ORDERS.find(
      (o) => o.code === purchaseSelectedOS || o.id === purchaseSelectedOS,
    )

    const created = stockStore.createPurchaseRequest({
      itemCode: purchaseItemCode.trim() || undefined,
      itemName: purchaseItemName.trim(),
      quantity: Number(purchaseQty) || 1,
      unit: purchaseUnit.trim() || 'un',
      reason: purchaseReason.trim() || 'Reposição de estoque de sobressalentes',
      priority: purchasePriority,
      requesterUser: 'Valdir Santos (Almoxarifado PCM)',
      requesterRole: 'Almoxarife Líder',
      workOrder: linkedOS,
    })

    setIsPurchaseModalOpen(false)
    setPurchaseItemCode('')
    setPurchaseItemName('')
    setPurchaseReason('')
    toast({
      title: `Solicitação ${created.code} criada com sucesso!`,
      description: `Encaminhada para cotação e aprovação de compras.`,
    })
  }

  // Filtragem de Itens
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory =
      categoryFilter === 'todas' || item.category.toLowerCase() === categoryFilter.toLowerCase()

    const matchesStatus =
      statusFilter === 'todos'
        ? true
        : statusFilter === 'critical_or_low'
          ? item.status === 'critical' || item.status === 'low'
          : item.status === 'normal'

    return matchesSearch && matchesCategory && matchesStatus
  })

  return (
    <div className="space-y-6 animate-in fade-in pb-12">
      {/* 1. Page Header */}
      <PageHeader
        title="Estoque & Almoxarifado"
        subtitle="Controle de sobressalentes, movimentações por OS, ponto de pedido e solicitações de compra"
        badgeText={`${belowMinItems.length} Alertas de Saldo Mínimo`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setIsImportExcelOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-foreground border border-border text-xs font-semibold font-condensed uppercase tracking-wider transition-all shadow-sm"
              title="Importar peças em lote via planilha Excel .xlsx"
            >
              <FileText size={14} className="text-[#3DD68C]" />
              Importar Excel (.xlsx)
            </button>
            <ExportPdfButton
              variant="outline"
              label="Exportar PDF do Estoque"
              onExport={() => {
                const reportItems = getStockReportData({
                  category: categoryFilter,
                  status: statusFilter === 'critical_or_low' ? 'low' : 'todos',
                  searchTerm: searchQuery,
                })

                const tableRows = reportItems
                  .map(
                    (row) => `
                    <tr>
                      <td class="mono bold" style="color: #E63946;">${row.item.code}</td>
                      <td>
                        <div class="bold">${row.item.name}</div>
                        <div style="font-size: 8.5px; color: #64748b;">${row.item.category} • ${row.item.location}</div>
                      </td>
                      <td>${row.item.category}</td>
                      <td><span class="mono bold">${row.item.location}</span></td>
                      <td class="text-center mono bold" style="${row.item.quantity < row.item.minQuantity ? 'color: #c53030; background: #fff5f5;' : ''}">${row.item.quantity} ${row.item.unit}</td>
                      <td class="text-center mono bold" style="color: #64748b;">${row.item.minQuantity} ${row.item.unit}</td>
                      <td><span class="badge ${row.statusType === 'critical' ? 'badge-red' : row.statusType === 'low' ? 'badge-amber' : 'badge-green'}">${row.statusLabel}</span></td>
                      <td class="text-center mono bold" style="color: ${row.suggestedPurchase > 0 ? '#c53030' : '#166534'};">${row.suggestedPurchase > 0 ? `+${row.suggestedPurchase} ${row.item.unit}` : 'Abastecido'}</td>
                    </tr>
                  `,
                  )
                  .join('')

                exportReportToPdf({
                  meta: {
                    title: 'Relatório Oficial de Estoque & Almoxarifado',
                    subtitle:
                      'Extração instantânea do saldo físico e ponto de pedido dos sobressalentes',
                    code: `REL-EST-${new Date().toISOString().slice(0, 10)}`,
                    filterSummary: [
                      categoryFilter !== 'todas'
                        ? `Categoria: ${categoryFilter}`
                        : 'Todas as Categorias',
                      statusFilter !== 'todos' ? `Status: ${statusFilter}` : 'Todos os Níveis',
                      searchQuery ? `Busca: "${searchQuery}"` : 'Sem busca textual',
                    ],
                  },
                  summaryKpis: [
                    { label: 'Itens Catalogados', value: reportItems.length, color: '#0284c7' },
                    {
                      label: 'Estoque Crítico / Baixo',
                      value: reportItems.filter((i) => i.statusType !== 'normal').length,
                      color: '#dc2626',
                    },
                    {
                      label: 'Unidades em Armazém',
                      value: reportItems.reduce((a, b) => a + b.item.quantity, 0),
                      color: '#16a34a',
                    },
                  ],
                  htmlTableContent: `
                    <table>
                      <thead>
                        <tr>
                          <th>Código</th>
                          <th>Peça / Especificação</th>
                          <th>Categoria</th>
                          <th>Localização</th>
                          <th class="text-center">Saldo Atual</th>
                          <th class="text-center">Mínimo</th>
                          <th>Status</th>
                          <th class="text-center">Sugestão Compra</th>
                        </tr>
                      </thead>
                      <tbody>${tableRows}</tbody>
                    </table>
                  `,
                })
              }}
            />
            <button
              type="button"
              onClick={() => setIsPurchaseModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-semibold font-condensed uppercase tracking-wider transition-all"
            >
              <ShoppingCart size={14} className="text-[#FFB020]" />
              Solicitar Compra
            </button>
            <button
              type="button"
              onClick={() => setIsEntryModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#3DD68C] hover:bg-[#2fc17b] text-black text-xs font-semibold font-condensed uppercase tracking-wider transition-all shadow-sm"
            >
              <ArrowUpRight size={15} />
              Entrada de Peça
            </button>
            <button
              type="button"
              onClick={() => {
                setManualExitPreselectedItemId(undefined)
                setIsManualExitModalOpen(true)
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FFB020] hover:bg-[#FFA000] text-black text-xs font-semibold font-condensed uppercase tracking-wider transition-all shadow-sm font-bold"
            >
              <ArrowDownLeft size={15} />
              Saída Manual
            </button>
            <button
              type="button"
              onClick={() => setIsNewItemModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px]"
            >
              <Plus size={15} />
              Cadastrar Peça
            </button>
          </div>
        }
      />

      {/* 2. Stat Cards de Visão Geral (Entradas, Saídas, Saldo Mínimo, Compras) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total de Sobressalentes"
          value={totalItemsCount}
          caption={`${totalStockUnits} unidades em saldo`}
          accentColor="blue"
          icon={<Package size={20} />}
        />
        <StatCard
          label="Abaixo do Saldo Mínimo"
          value={belowMinItems.length}
          caption={`${criticalItems.length} críticos / ${lowItems.length} em alerta`}
          accentColor={belowMinItems.length > 0 ? 'red' : 'green'}
          icon={<AlertTriangle size={20} />}
        />
        <StatCard
          label="Saídas Registradas"
          value={totalOSWithdrawals + totalManualWithdrawals}
          caption={`${totalOSWithdrawals} em OS / ${totalManualWithdrawals} manuais`}
          accentColor="amber"
          icon={<ArrowDownRight size={20} />}
        />
        <StatCard
          label="Solicitações de Compra"
          value={purchaseRequests.length}
          caption={`${pendingPurchases.length} pendentes em suprimentos`}
          accentColor="green"
          icon={<ShoppingCart size={20} />}
        />
      </div>

      {/* 3. Alerta de Destaque Visual e Funcional para Itens Abaixo do Saldo Mínimo */}
      {belowMinItems.length > 0 && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-[#E63946]/15 via-[#FFB020]/10 to-transparent border border-[#E63946]/40 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm animate-in fade-in">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E63946]/20 border border-[#E63946]/40 flex items-center justify-center text-[#E63946] shrink-0 font-bold">
              <AlertTriangle size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-condensed text-xs font-bold uppercase tracking-wider text-[#E63946]">
                  Destaque Crítico de Estoque • {belowMinItems.length} itens requerem reposição
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-background text-foreground border border-border">
                  Gatilho de Ponto de Pedido
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-sans mt-0.5">
                Sobressalentes como <strong>{belowMinItems.map((i) => i.code).join(', ')}</strong>{' '}
                estão abaixo do estoque de segurança configurado para a fábrica.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('critical_or_low')
                setActiveTab('catalogo')
              }}
              className="px-3 py-1.5 rounded-lg bg-background hover:bg-muted text-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
            >
              Filtrar Críticos
            </button>
            <button
              type="button"
              onClick={() => {
                const first = belowMinItems[0]
                if (first) {
                  setPurchaseItemCode(first.code)
                  setPurchaseItemName(first.name)
                  setPurchaseUnit(first.unit)
                  setPurchaseQty(Math.max(first.minQuantity * 2 - first.quantity, 1))
                  setPurchaseReason(`Reposição urgente de saldo crítico do item ${first.code}`)
                  setPurchasePriority('Crítica')
                }
                setIsPurchaseModalOpen(true)
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
            >
              <ShoppingCart size={13} />
              Gerar Compra de Emergência
            </button>
          </div>
        </div>
      )}

      {/* 4. Navegação por Abas do Módulo de Estoque */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] overflow-hidden">
        <div className="flex border-b border-border bg-muted/40 overflow-x-auto px-2 pt-2 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('catalogo')}
            className={cn(
              'flex items-center gap-2 px-4 py-3 text-xs font-condensed font-bold uppercase tracking-wider transition-all rounded-t-lg select-none min-h-[44px]',
              activeTab === 'catalogo'
                ? 'bg-card text-[#E63946] border-t-2 border-t-[#E63946] border-x border-border shadow-sm -mb-[1px]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
            )}
          >
            <Package size={15} />
            <span>1. Catálogo & Saldo Atual ({items.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('movimentacoes')}
            className={cn(
              'flex items-center gap-2 px-4 py-3 text-xs font-condensed font-bold uppercase tracking-wider transition-all rounded-t-lg select-none min-h-[44px]',
              activeTab === 'movimentacoes'
                ? 'bg-card text-[#E63946] border-t-2 border-t-[#E63946] border-x border-border shadow-sm -mb-[1px]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
            )}
          >
            <ArrowDownUp size={15} />
            <span>2. Movimentações (OS & Saídas Manuais) ({movements.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('compras')}
            className={cn(
              'flex items-center gap-2 px-4 py-3 text-xs font-condensed font-bold uppercase tracking-wider transition-all rounded-t-lg select-none min-h-[44px]',
              activeTab === 'compras'
                ? 'bg-card text-[#E63946] border-t-2 border-t-[#E63946] border-x border-border shadow-sm -mb-[1px]'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
            )}
          >
            <ShoppingCart size={15} />
            <span>3. Solicitações de Compra das OS ({purchaseRequests.length})</span>
          </button>
        </div>

        {/* Conteúdo da Aba 1: CATÁLOGO DE PEÇAS & SALDO ATUAL */}
        {activeTab === 'catalogo' && (
          <div className="p-5 sm:p-6 space-y-5 animate-in fade-in">
            {/* Filtros e Busca */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por código, descrição ou prateleira..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-border text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-background border border-border text-xs font-condensed uppercase tracking-wider text-foreground"
                >
                  <option value="todas">Todas as Categorias</option>
                  <option value="Rolamentos">Rolamentos</option>
                  <option value="Vedações">Vedações</option>
                  <option value="Elétrica">Elétrica</option>
                  <option value="Pneumática">Pneumática</option>
                  <option value="Lubrificantes">Lubrificantes</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'todos' | 'critical_or_low' | 'normal')
                  }
                  className="h-9 px-3 rounded-lg bg-background border border-border text-xs font-condensed uppercase tracking-wider text-foreground"
                >
                  <option value="todos">Todos os Status</option>
                  <option value="critical_or_low">Apenas Críticos / Baixos</option>
                  <option value="normal">Apenas Normais</option>
                </select>
              </div>
            </div>

            {/* Tabela de Sobressalentes */}
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-muted/60 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] border-b border-border">
                    <th className="p-3">Código</th>
                    <th className="p-3">Descrição do Sobressalente</th>
                    <th className="p-3">Categoria</th>
                    <th className="p-3">Saldo Físico</th>
                    <th className="p-3">Saldo Mínimo</th>
                    <th className="p-3">Localização</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Última Entrada</th>
                    <th className="p-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-sans">
                  {filteredItems.map((item) => (
                    <tr
                      key={item.id}
                      className={cn(
                        'hover:bg-muted/30 transition-colors duration-150 group',
                        item.status === 'critical' ? 'bg-[#E63946]/5' : '',
                      )}
                    >
                      <td className="p-3 font-mono font-bold text-foreground">
                        <span className="px-2 py-0.5 rounded bg-muted text-foreground group-hover:text-[#E63946] group-hover:bg-[#E63946]/10 transition-colors">
                          {item.code}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-foreground">{item.name}</td>
                      <td className="p-3 text-muted-foreground">{item.category}</td>
                      <td className="p-3 font-mono font-bold text-foreground">
                        <span
                          className={cn(
                            item.quantity <= item.minQuantity
                              ? 'text-[#E63946] underline decoration-dotted'
                              : 'text-foreground',
                          )}
                        >
                          {item.quantity} {item.unit}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-muted-foreground">
                        {item.minQuantity} {item.unit}
                      </td>
                      <td className="p-3 text-muted-foreground">{item.location}</td>
                      <td className="p-3">{getStatusBadge(item.status)}</td>
                      <td className="p-3 text-muted-foreground font-mono">{item.lastRestock}</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setManualExitPreselectedItemId(item.id)
                              setIsManualExitModalOpen(true)
                            }}
                            title="Registrar Saída Manual"
                            className="p-1.5 rounded hover:bg-amber-500/15 text-muted-foreground hover:text-amber-500 transition-colors"
                          >
                            <ArrowDownLeft size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEntryItemId(item.id)
                              setIsEntryModalOpen(true)
                            }}
                            title="Lançar Entrada"
                            className="p-1.5 rounded hover:bg-emerald-500/15 text-muted-foreground hover:text-[#3DD68C] transition-colors"
                          >
                            <ArrowUpRight size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPurchaseItemCode(item.code)
                              setPurchaseItemName(item.name)
                              setPurchaseUnit(item.unit)
                              setPurchaseQty(Math.max(item.minQuantity * 2 - item.quantity, 1))
                              setPurchaseReason(`Reposição planejada de estoque para ${item.code}`)
                              setPurchasePriority(item.status === 'critical' ? 'Crítica' : 'Alta')
                              setIsPurchaseModalOpen(true)
                            }}
                            title="Solicitar Compra"
                            className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-[#FFB020] transition-colors"
                          >
                            <ShoppingCart size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Conteúdo da Aba 2: HISTÓRICO DE MOVIMENTAÇÕES & CONSUMOS (OS E SAÍDAS MANUAIS) */}
        {activeTab === 'movimentacoes' && (
          <div className="p-5 sm:p-6 space-y-4 animate-in fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-border">
              <div>
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <ArrowDownUp size={18} className="text-[#E63946]" />
                  Livro de Movimentações de Estoque & Baixas
                </h3>
                <p className="text-xs text-muted-foreground font-sans mt-0.5">
                  Rastreabilidade total: entradas de reposição, saídas manuais e consumos vinculados
                  a OS
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setManualExitPreselectedItemId(undefined)
                    setIsManualExitModalOpen(true)
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFB020] hover:bg-[#FFA000] text-black text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
                >
                  <ArrowDownLeft size={14} />
                  Nova Saída Manual
                </button>
                <button
                  type="button"
                  onClick={() => setIsEntryModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3DD68C] hover:bg-[#2fc17b] text-black text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
                >
                  <ArrowUpRight size={14} />
                  Nova Entrada
                </button>
              </div>
            </div>

            {/* Filtros da tabela de movimentações */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              <div className="relative flex-1 max-w-md">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="text"
                  value={movementSearch}
                  onChange={(e) => setMovementSearch(e.target.value)}
                  placeholder="Buscar por item, responsável, motivo ou OS..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-background border border-border text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={movementTypeFilter}
                  onChange={(e) =>
                    setMovementTypeFilter(
                      e.target.value as 'todos' | 'saida_manual' | 'saida_os' | 'entrada',
                    )
                  }
                  className="h-8 px-3 rounded-lg bg-background border border-border text-xs font-condensed uppercase tracking-wider text-foreground"
                >
                  <option value="todos">Todos os Tipos de Movimentação</option>
                  <option value="saida_manual">Apenas Saídas Manuais (Fora de OS)</option>
                  <option value="saida_os">Apenas Baixas por OS</option>
                  <option value="entrada">Apenas Entradas de Estoque</option>
                </select>
              </div>
            </div>

            {/* Tabela de Movimentações */}
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-muted/60 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] border-b border-border">
                    <th className="p-3">Data / Hora</th>
                    <th className="p-3">Tipo de Operação</th>
                    <th className="p-3">Item / Peça</th>
                    <th className="p-3">Quantidade</th>
                    <th className="p-3">Saldo Restante</th>
                    <th className="p-3">Destino / Vínculo</th>
                    <th className="p-3">Responsável</th>
                    <th className="p-3">Motivo & Observações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-sans">
                  {movements
                    .filter((mov) => {
                      const matchesType =
                        movementTypeFilter === 'todos' || mov.type === movementTypeFilter
                      const q = movementSearch.toLowerCase()
                      const matchesSearch =
                        !movementSearch ||
                        mov.itemCode.toLowerCase().includes(q) ||
                        mov.itemName.toLowerCase().includes(q) ||
                        mov.technicianUser.toLowerCase().includes(q) ||
                        (mov.workOrderCode && mov.workOrderCode.toLowerCase().includes(q)) ||
                        (mov.reason && mov.reason.toLowerCase().includes(q)) ||
                        (mov.notes && mov.notes.toLowerCase().includes(q)) ||
                        (mov.destinationSector && mov.destinationSector.toLowerCase().includes(q))

                      return matchesType && matchesSearch
                    })
                    .map((mov) => {
                      const isOSExit = mov.type === 'saida_os'
                      const isManualExit = mov.type === 'saida_manual'
                      const isEntry = mov.type === 'entrada'

                      return (
                        <tr
                          key={mov.id}
                          className={cn(
                            'hover:bg-muted/30 transition-colors',
                            isManualExit ? 'bg-amber-500/5' : '',
                          )}
                        >
                          <td className="p-3 font-mono text-muted-foreground whitespace-nowrap">
                            {mov.timestamp}
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            {isManualExit ? (
                              <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 inline-flex items-center gap-1">
                                <ArrowDownLeft size={12} />
                                Saída Manual
                              </span>
                            ) : isOSExit ? (
                              <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 inline-flex items-center gap-1">
                                <ArrowDownRight size={12} />
                                Baixa OS
                              </span>
                            ) : (
                              <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 inline-flex items-center gap-1">
                                <ArrowUpRight size={12} />
                                Entrada
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            <strong className="text-foreground font-mono">{mov.itemCode}</strong>
                            <span className="text-muted-foreground block text-[11px]">
                              {mov.itemName}
                            </span>
                          </td>
                          <td className="p-3 font-mono font-bold whitespace-nowrap">
                            <span
                              className={
                                isManualExit
                                  ? 'text-[#FFB020]'
                                  : isOSExit
                                    ? 'text-[#E63946]'
                                    : 'text-[#3DD68C]'
                              }
                            >
                              {isEntry ? `+${mov.quantity}` : `-${mov.quantity}`} {mov.unit}
                            </span>
                          </td>
                          <td className="p-3 font-mono font-semibold text-foreground whitespace-nowrap">
                            {mov.remainingQuantity} {mov.unit}
                          </td>
                          <td className="p-3">
                            {isOSExit ? (
                              <div className="space-y-0.5">
                                {mov.workOrderCode && (
                                  <Link
                                    to={`/chamados-os/${mov.workOrderId || mov.workOrderCode}`}
                                    className="font-mono text-[#E63946] hover:underline font-bold block"
                                  >
                                    {mov.workOrderCode}
                                  </Link>
                                )}
                                {mov.equipmentCode && (
                                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                    <Cpu size={11} className="text-purple-400 shrink-0" />
                                    <span>{mov.equipmentCode}</span>
                                  </div>
                                )}
                              </div>
                            ) : isManualExit ? (
                              <div className="space-y-0.5">
                                <span className="font-condensed font-bold uppercase text-[10px] px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-500 inline-block">
                                  Fora de OS
                                </span>
                                {mov.destinationSector && (
                                  <span className="text-[11px] text-muted-foreground block flex items-center gap-1">
                                    <Building2 size={11} className="text-amber-500" />
                                    {mov.destinationSector}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-[11px] font-condensed uppercase">
                                Almoxarifado
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-muted-foreground">
                            <strong className="text-foreground text-[11px] block">
                              {mov.technicianUser}
                            </strong>
                            <span className="text-[10px]">{mov.userRole}</span>
                          </td>
                          <td className="p-3 text-muted-foreground max-w-sm">
                            {mov.reason && (
                              <div className="font-medium text-foreground text-[11px] truncate">
                                {mov.reason}
                              </div>
                            )}
                            <div className="text-[10px] text-muted-foreground truncate">
                              {mov.notes || '—'}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Conteúdo da Aba 3: SOLICITAÇÕES DE COMPRA GERADAS PELAS OS */}
        {activeTab === 'compras' && (
          <div className="p-5 sm:p-6 space-y-4 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
              <div>
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <ShoppingCart size={18} className="text-[#FFB020]" />
                  Solicitações de Compra de Material Originadas nas OS
                </h3>
                <p className="text-xs text-muted-foreground font-sans mt-0.5">
                  Integração direta: o técnico solicita a compra dentro da OS e o
                  almoxarifado/compras atende
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPurchaseModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider"
              >
                <Plus size={14} />
                Nova Solicitação de Compra
              </button>
            </div>

            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-muted/60 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] border-b border-border">
                    <th className="p-3">Código</th>
                    <th className="p-3">Data</th>
                    <th className="p-3">Material Solicitado</th>
                    <th className="p-3">Qtd</th>
                    <th className="p-3">OS Vinculada</th>
                    <th className="p-3">Ativo</th>
                    <th className="p-3">Prioridade</th>
                    <th className="p-3">Status Suprimentos</th>
                    <th className="p-3">Solicitante</th>
                    <th className="p-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-sans">
                  {purchaseRequests.map((sc) => (
                    <tr key={sc.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-3 font-mono font-bold text-foreground">{sc.code}</td>
                      <td className="p-3 font-mono text-muted-foreground">
                        {sc.createdAt.split(' ')[0]}
                      </td>
                      <td className="p-3">
                        <strong className="text-foreground block">{sc.itemName}</strong>
                        <span className="text-[11px] text-muted-foreground block truncate max-w-xs">
                          {sc.reason}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold text-foreground">
                        {sc.quantity} {sc.unit}
                      </td>
                      <td className="p-3">
                        {sc.workOrderCode ? (
                          <Link
                            to={`/os/${sc.workOrderId || sc.workOrderCode}`}
                            className="font-mono font-bold text-[#E63946] hover:underline"
                          >
                            {sc.workOrderCode}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">Almoxarifado</span>
                        )}
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {sc.equipmentCode ? (
                          <span className="font-medium text-foreground">{sc.equipmentCode}</span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="p-3">
                        <span
                          className={cn(
                            'inline-block px-2 py-0.5 rounded text-[10px] font-condensed font-bold uppercase',
                            sc.priority === 'Crítica'
                              ? 'bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30'
                              : sc.priority === 'Alta'
                                ? 'bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30'
                                : 'bg-muted text-foreground border border-border',
                          )}
                        >
                          {sc.priority}
                        </span>
                      </td>
                      <td className="p-3">
                        <select
                          value={sc.status}
                          onChange={(e) => {
                            stockStore.updatePurchaseRequestStatus(sc.id, e.target.value as any)
                            toast({
                              title: 'Status da compra atualizado',
                              description: `${sc.code} agora está com status "${e.target.value}".`,
                            })
                          }}
                          className="px-2 py-1 rounded bg-background border border-border text-xs font-medium text-foreground"
                        >
                          <option value="Pendente Almoxarifado">Pendente Almoxarifado</option>
                          <option value="Em Cotação">Em Cotação</option>
                          <option value="Aprovada">Aprovada</option>
                          <option value="Pedido Emitido">Pedido Emitido</option>
                          <option value="Entregue">Entregue / Em Estoque</option>
                          <option value="Cancelada">Cancelada</option>
                        </select>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        <strong className="text-foreground text-[11px] block">
                          {sc.requesterUser}
                        </strong>
                        <span className="text-[10px]">{sc.requesterRole}</span>
                      </td>
                      <td className="p-3 text-right">
                        {sc.status === 'Pedido Emitido' && (
                          <button
                            type="button"
                            onClick={() => {
                              stockStore.updatePurchaseRequestStatus(sc.id, 'Entregue')
                              // Lança entrada automática se o item existir
                              if (sc.itemId || sc.itemCode) {
                                stockStore.registerStockEntry({
                                  itemCodeOrId: sc.itemId || sc.itemCode,
                                  quantity: sc.quantity,
                                  technicianUser: 'Recebimento de Compras',
                                  notes: `Entrada automática do pedido ${sc.code}`,
                                })
                              }
                              toast({
                                title: 'Material recebido no almoxarifado!',
                                description: `${sc.quantity} ${sc.unit} adicionado ao saldo de estoque.`,
                              })
                            }}
                            className="text-[10px] font-condensed font-bold uppercase px-2 py-1 rounded bg-[#3DD68C] hover:bg-[#2fc17b] text-black transition-colors"
                          >
                            Dar Entrada
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: IMPORTAÇÃO DE PEÇAS VIA EXCEL */}
      <ImportExcelModal
        isOpen={isImportExcelOpen}
        onClose={() => setIsImportExcelOpen(false)}
        schema={STOCK_IMPORT_SCHEMA}
        onConfirmImport={async (validRows) => {
          const result = stockStore.importStockItems(validRows as StockImportRow[])
          return {
            success: true,
            message: `${result.importedCount} novas peças cadastradas e ${result.updatedCount} atualizadas com sucesso!`,
          }
        }}
        customSuccessMessage="Peças importadas e incorporadas ao catálogo de sobressalentes com sucesso!"
      />

      {/* MODAL: SAÍDA MANUAL DE PEÇA (FORA DE OS) */}
      <ManualStockWithdrawalModal
        isOpen={isManualExitModalOpen}
        onClose={() => {
          setIsManualExitModalOpen(false)
          setManualExitPreselectedItemId(undefined)
        }}
        initialItemId={manualExitPreselectedItemId}
      />

      {/* MODAL 1: ENTRADA DE PEÇA NO ESTOQUE */}
      {isEntryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-card text-card-foreground border border-border rounded-xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#3DD68C]/20 text-[#3DD68C] flex items-center justify-center font-bold">
                  <ArrowUpRight size={18} />
                </div>
                <div>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                    Registrar Entrada de Peça
                  </h3>
                  <p className="text-xs text-muted-foreground font-sans">
                    Incrementar saldo de sobressalente no almoxarifado
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEntryModalOpen(false)}
                className="text-muted-foreground hover:text-foreground text-lg px-2"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRegisterEntry} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Selecione o Sobressalente *
                </label>
                <select
                  value={entryItemId}
                  onChange={(e) => setEntryItemId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                >
                  {items.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.code} — {i.name} (Saldo atual: {i.quantity} {i.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Quantidade Recebida *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={entryQty}
                  onChange={(e) => setEntryQty(Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Responsável pelo Recebimento
                </label>
                <input
                  type="text"
                  value={entryTechnician}
                  onChange={(e) => setEntryTechnician(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Documento / NF-e / Observações
                </label>
                <textarea
                  rows={2}
                  value={entryNotes}
                  onChange={(e) => setEntryNotes(e.target.value)}
                  placeholder="Ex: NF-e 88912 - Fornecedor NSK Brasil..."
                  className="w-full p-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsEntryModalOpen(false)}
                  className="px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground text-xs font-condensed font-bold uppercase tracking-wider"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3DD68C] hover:bg-[#2fc17b] text-black text-xs font-condensed font-bold uppercase tracking-wider shadow-sm font-semibold"
                >
                  <Check size={14} />
                  Confirmar Entrada
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CADASTRO DE NOVO ITEM NO ESTOQUE */}
      {isNewItemModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-card text-card-foreground border border-border rounded-xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center font-bold">
                  <Package size={18} />
                </div>
                <div>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                    Cadastrar Novo Sobressalente
                  </h3>
                  <p className="text-xs text-muted-foreground font-sans">
                    Adicionar novo item ao catálogo de peças da fábrica
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNewItemModalOpen(false)}
                className="text-muted-foreground hover:text-foreground text-lg px-2"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddNewItem} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Código Interno *
                  </label>
                  <input
                    type="text"
                    required
                    value={newItemCode}
                    onChange={(e) => setNewItemCode(e.target.value)}
                    placeholder="Ex: ROL-6204-ZZ"
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Categoria *
                  </label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value as any)}
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                  >
                    <option value="Rolamentos">Rolamentos</option>
                    <option value="Vedações">Vedações</option>
                    <option value="Elétrica">Elétrica</option>
                    <option value="Pneumática">Pneumática</option>
                    <option value="Lubrificantes">Lubrificantes</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Descrição Completa da Peça *
                </label>
                <input
                  type="text"
                  required
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Ex: Rolamento Rígido de Esferas 6204-ZZ Blindagem Dupla"
                  className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Saldo Inicial
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(Number(e.target.value))}
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Saldo Mínimo *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newItemMinQty}
                    onChange={(e) => setNewItemMinQty(Number(e.target.value))}
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Unidade
                  </label>
                  <input
                    type="text"
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    placeholder="un, kits, kg"
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Localização Física no Almoxarifado
                </label>
                <input
                  type="text"
                  value={newItemLocation}
                  onChange={(e) => setNewItemLocation(e.target.value)}
                  placeholder="Ex: Prateleira B-03 / Gaveteiro G-12"
                  className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsNewItemModalOpen(false)}
                  className="px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground text-xs font-condensed font-bold uppercase tracking-wider"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
                >
                  <Check size={14} />
                  Cadastrar no Estoque
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: SOLICITAÇÃO DE COMPRA DIRETA */}
      {isPurchaseModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-card text-card-foreground border border-border rounded-xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 flex items-center justify-center font-bold">
                  <ShoppingCart size={18} />
                </div>
                <div>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                    Nova Solicitação de Compra
                  </h3>
                  <p className="text-xs text-muted-foreground font-sans">
                    Encaminhar pedido ao setor de suprimentos e compras
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPurchaseModalOpen(false)}
                className="text-muted-foreground hover:text-foreground text-lg px-2"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePurchase} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Vincular a uma Ordem de Serviço (Opcional)
                </label>
                <select
                  value={purchaseSelectedOS}
                  onChange={(e) => setPurchaseSelectedOS(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                >
                  <option value="">Sem vínculo direto / Almoxarifado Geral</option>
                  {MOCK_WORK_ORDERS.map((os) => (
                    <option key={os.id} value={os.code}>
                      {os.code} — {os.equipment} ({os.sector})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Descrição do Material / Peça *
                </label>
                <input
                  type="text"
                  required
                  value={purchaseItemName}
                  onChange={(e) => setPurchaseItemName(e.target.value)}
                  placeholder="Ex: Rolamento de precisão 7008-C / Válvula direcional 24V..."
                  className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Código / Part Number
                  </label>
                  <input
                    type="text"
                    value={purchaseItemCode}
                    onChange={(e) => setPurchaseItemCode(e.target.value)}
                    placeholder="ROL-7008-C"
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Quantidade *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={purchaseQty}
                    onChange={(e) => setPurchaseQty(Number(e.target.value))}
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Unidade
                  </label>
                  <input
                    type="text"
                    value={purchaseUnit}
                    onChange={(e) => setPurchaseUnit(e.target.value)}
                    placeholder="un, kits, kg"
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Prioridade
                </label>
                <select
                  value={purchasePriority}
                  onChange={(e) => setPurchasePriority(e.target.value as PurchasePriority)}
                  className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                >
                  <option value="Crítica">Crítica (Parada de Máquina)</option>
                  <option value="Alta">Alta (Reposição Urgente)</option>
                  <option value="Média">Média (Programada)</option>
                  <option value="Baixa">Baixa (Estoque Estratégico)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Motivo / Justificativa *
                </label>
                <textarea
                  rows={2}
                  required
                  value={purchaseReason}
                  onChange={(e) => setPurchaseReason(e.target.value)}
                  placeholder="Justifique a necessidade para aprovação da compra..."
                  className="w-full p-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsPurchaseModalOpen(false)}
                  className="px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground text-xs font-condensed font-bold uppercase tracking-wider"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
                >
                  <ShoppingCart size={14} />
                  Emitir Solicitação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
