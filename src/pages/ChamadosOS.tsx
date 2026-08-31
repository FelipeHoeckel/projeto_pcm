import React, { useState, useMemo } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  Wrench,
  PlusCircle,
  Kanban,
  List,
  Search,
  Filter,
  Flame,
  AlertTriangle,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  Layers,
  Inbox,
  Clock,
  Hourglass,
  CheckCircle2,
  AlertCircle,
  Building2,
  ShieldCheck,
  Activity,
  Cpu,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { OsKanbanColumn } from '@/components/os/OsKanbanColumn'
import { OsTable } from '@/components/os/OsTable'
import { OsFormModal } from '@/components/os/OsFormModal'
import { Chip } from '@/components/common/Chip'
import { WorkOrder, OSStatus, OSPriority, OSType } from '@/data/mockData'
import { osStore } from '@/data/osStore'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import { Link2 } from 'lucide-react'

export default function ChamadosOS() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { toast } = useToast()

  // Sincronização com o store reativo
  const [orders, setOrders] = useState<WorkOrder[]>(osStore.getOrders())

  React.useEffect(() => {
    const unsubscribe = osStore.subscribe(() => {
      setOrders(osStore.getOrders())
    })
    return unsubscribe
  }, [])
  const [viewMode, setViewMode] = useState<'kanban' | 'lista'>('kanban')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedStatusForNew, setSelectedStatusForNew] = useState<OSStatus>('Aberta')
  const [formInitialType, setFormInitialType] = useState<OSType | undefined>(undefined)

  const rawTypeParam = searchParams.get('type')
  const rawOriginParam = searchParams.get('origin')
  const rawEquipmentParam = searchParams.get('equipment') || searchParams.get('search')

  // Auto-open modal or filter if equipment param is present and user requested it
  React.useEffect(() => {
    if (rawEquipmentParam) {
      setSearchTerm(rawEquipmentParam)
    }
  }, [rawEquipmentParam])

  const resolveInitialType = () => {
    if (rawTypeParam === 'terceiros' || rawTypeParam === 'terceiro') return 'Serviço de Terceiros'
    if (rawTypeParam === 'preventiva' || rawTypeParam === 'Preventiva') return 'Preventiva'
    if (rawTypeParam === 'preditiva' || rawTypeParam === 'Preditiva') return 'Preditiva'
    return rawTypeParam || 'all'
  }

  // Filter states
  const [searchTerm, setSearchTerm] = useState(rawEquipmentParam || '')
  const [priorityFilter, setPriorityFilter] = useState<string>(
    searchParams.get('filter') === 'critical' ? 'Crítica' : 'all',
  )
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || 'all')
  const [typeFilter, setTypeFilter] = useState<string>(resolveInitialType())
  const [originFilter, setOriginFilter] = useState<string>(rawOriginParam || 'all')
  const [sectorFilter, setSectorFilter] = useState<string>('all')
  const [onlyOverdue, setOnlyOverdue] = useState<boolean>(false)
  const [onlyCritical, setOnlyCritical] = useState<boolean>(
    searchParams.get('filter') === 'critical',
  )
  const [onlyThirdParty, setOnlyThirdParty] = useState<boolean>(
    searchParams.get('terceiros') === 'true' || searchParams.get('type') === 'terceiros',
  )
  const [onlyProgrammed, setOnlyProgrammed] = useState<boolean>(
    rawTypeParam === 'preventiva' ||
      rawTypeParam === 'preditiva' ||
      rawOriginParam === 'programada' ||
      rawOriginParam === 'ativo',
  )
  const [onlyLinked, setOnlyLinked] = useState<boolean>(searchParams.get('vinculos') === 'true')
  const [onlyAttentionPoints, setOnlyAttentionPoints] = useState<boolean>(
    searchParams.get('atencao') === 'true',
  )
  // Sorting
  const [sortBy, setSortBy] = useState<'code' | 'priority' | 'status' | 'openedAt'>('openedAt')
  const [sortAsc, setSortAsc] = useState(false)

  // 5 Canonical Kanban Statuses
  const KANBAN_STATUSES: OSStatus[] = [
    'Aberta',
    'Em Andamento',
    'Aguardando Peça / Terceiro',
    'Aguardando Validação',
    'Concluída',
  ]

  // Filter and Search logic
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase()
        const companyName = order.thirdPartyDetails?.company?.toLowerCase() || ''
        const extTech = order.thirdPartyDetails?.externalTechnician?.toLowerCase() || ''
        const reason = order.thirdPartyDetails?.visitReason?.toLowerCase() || ''

        const matchesQuery =
          order.code.toLowerCase().includes(query) ||
          order.equipment.toLowerCase().includes(query) ||
          order.equipmentCode.toLowerCase().includes(query) ||
          order.sector.toLowerCase().includes(query) ||
          order.description.toLowerCase().includes(query) ||
          (order.technician && order.technician.toLowerCase().includes(query)) ||
          companyName.includes(query) ||
          extTech.includes(query) ||
          reason.includes(query)

        if (!matchesQuery) return false
      }

      // Priority
      if (priorityFilter !== 'all' && order.priority !== priorityFilter) {
        return false
      }

      // Status
      if (statusFilter !== 'all') {
        const normalized = statusFilter.toLowerCase().replace(/\s+/g, '')
        const orderStatusNorm = order.status.toLowerCase().replace(/\s+/g, '')
        if (!orderStatusNorm.includes(normalized)) return false
      }

      // Type
      if (typeFilter !== 'all' && order.type !== typeFilter) {
        return false
      }

      // Origin (Rastreabilidade)
      if (originFilter !== 'all') {
        if (originFilter === 'manual' && order.origin && order.origin !== 'manual') return false
        if (
          originFilter === 'programada' &&
          !order.programmedDetails &&
          order.origin !== 'preventiva_programada' &&
          order.origin !== 'preditiva_programada'
        )
          return false
        if (
          originFilter === 'ativo' &&
          order.origin !== 'ativo_recorrente' &&
          !order.programmedDetails?.generatedAutomatically
        )
          return false
      }

      // Only Programmed (Preventivas / Preditivas)
      if (onlyProgrammed) {
        const isProg =
          order.type === 'Preventiva' ||
          order.type === 'Preditiva' ||
          Boolean(order.programmedDetails) ||
          order.origin === 'preventiva_programada' ||
          order.origin === 'preditiva_programada' ||
          order.origin === 'ativo_recorrente'
        if (!isProg) return false
      }

      // Sector
      if (sectorFilter !== 'all' && order.sector !== sectorFilter) {
        return false
      }

      // Only Overdue
      if (onlyOverdue && !order.isOverdue) {
        return false
      }

      // Only Critical
      if (onlyCritical && !(order.priority === 'Crítica' || order.isCritical)) {
        return false
      }

      // Only Third Party
      if (
        onlyThirdParty &&
        !(order.type === 'Serviço de Terceiros' || Boolean(order.thirdPartyDetails))
      ) {
        return false
      }

      // Only Linked (Vínculos e Dependências)
      if (onlyLinked && !(order.links && order.links.length > 0)) {
        return false
      }

      // Only Attention Points
      if (onlyAttentionPoints && !order.isAttentionPoint) {
        return false
      }

      return true
    })
  }, [
    orders,
    searchTerm,
    priorityFilter,
    statusFilter,
    typeFilter,
    originFilter,
    sectorFilter,
    onlyOverdue,
    onlyCritical,
    onlyThirdParty,
    onlyLinked,
    onlyAttentionPoints,
  ])
  // Sort logic for list view
  const sortedOrders = useMemo(() => {
    const sorted = [...filteredOrders]
    sorted.sort((a, b) => {
      let comp = 0
      if (sortBy === 'code') comp = a.code.localeCompare(b.code)
      else if (sortBy === 'priority') comp = a.priority.localeCompare(b.priority)
      else if (sortBy === 'status') comp = a.status.localeCompare(b.status)
      else if (sortBy === 'openedAt') comp = a.openedAt.localeCompare(b.openedAt)
      return sortAsc ? comp : -comp
    })
    return sorted
  }, [filteredOrders, sortBy, sortAsc])

  // Counts
  const totalCount = orders.length
  const criticalTotal = orders.filter((o) => o.priority === 'Crítica' || o.isCritical).length
  const overdueTotal = orders.filter((o) => o.isOverdue).length
  const programmedTotal = orders.filter(
    (o) =>
      o.type === 'Preventiva' ||
      o.type === 'Preditiva' ||
      Boolean(o.programmedDetails) ||
      o.origin === 'preventiva_programada' ||
      o.origin === 'preditiva_programada' ||
      o.origin === 'ativo_recorrente',
  ).length
  const thirdPartyTotal = orders.filter(
    (o) => o.type === 'Serviço de Terceiros' || Boolean(o.thirdPartyDetails),
  ).length

  // Handlers
  const handleCreateOrder = (newOrder: WorkOrder) => {
    osStore.createOrder(newOrder)
  }

  const handleOpenModal = (status: OSStatus = 'Aberta') => {
    setSelectedStatusForNew(status)
    setIsModalOpen(true)
  }

  const handleResetFilters = () => {
    setSearchTerm('')
    setPriorityFilter('all')
    setStatusFilter('all')
    setTypeFilter('all')
    setOriginFilter('all')
    setSectorFilter('all')
    setOnlyOverdue(false)
    setOnlyCritical(false)
    setOnlyThirdParty(false)
    setOnlyProgrammed(false)
    setOnlyLinked(false)
    setOnlyAttentionPoints(false)
    setSearchParams({})
  }

  const handleSelectOrder = (order: WorkOrder) => {
    navigate(`/chamados-os/${order.id}`)
  }

  const handleSortBy = (field: 'code' | 'priority' | 'status' | 'openedAt') => {
    if (sortBy === field) {
      setSortAsc(!sortAsc)
    } else {
      setSortBy(field)
      setSortAsc(true)
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header with Actions */}
      <PageHeader
        title="Chamados / Ordens de Serviço"
        subtitle="Fluxo operacional de manutenção da planta — Kanban e Lista"
        badgeText={`${totalCount} Total`}
        actions={
          <div className="flex items-center gap-2">
            {/* View Switcher: Kanban vs Lista */}
            <div className="inline-flex p-1 rounded-lg bg-card border border-border text-xs font-condensed font-bold uppercase tracking-wider select-none">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors min-h-[32px]',
                  viewMode === 'kanban'
                    ? 'bg-[#E63946] text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
                aria-label="Visualização em Quadro Kanban"
              >
                <Kanban size={14} />
                <span>Kanban</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('lista')}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors min-h-[32px]',
                  viewMode === 'lista'
                    ? 'bg-[#E63946] text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
                aria-label="Visualização em Lista"
              >
                <List size={14} />
                <span>Lista</span>
              </button>
            </div>

            {/* Primary Action: New OS */}
            <button
              type="button"
              onClick={() => handleOpenModal('Aberta')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
            >
              <PlusCircle size={15} />
              Nova Ordem de Serviço
            </button>
          </div>
        }
      />

      {/* 2. Global Alert Strip (Críticas, Atrasos e Serviços de Terceiros) */}
      <div className="p-3 sm:p-4 rounded-[10px] bg-card border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-condensed font-bold uppercase tracking-wider text-muted-foreground">
            Filtros Rápidos:
          </span>
          {criticalTotal > 0 && (
            <button
              type="button"
              onClick={() => setOnlyCritical(!onlyCritical)}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-condensed font-bold uppercase transition-all',
                onlyCritical
                  ? 'bg-[#E63946] text-white'
                  : 'bg-[#E63946]/15 text-[#FF5A67] border border-[#E63946]/30 hover:bg-[#E63946]/25',
              )}
            >
              <Flame size={12} />
              {criticalTotal} OS Crítica{criticalTotal > 1 ? 's' : ''}
            </button>
          )}
          {overdueTotal > 0 && (
            <button
              type="button"
              onClick={() => setOnlyOverdue(!onlyOverdue)}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-condensed font-bold uppercase transition-all',
                onlyOverdue
                  ? 'bg-[#FFB020] text-black'
                  : 'bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 hover:bg-[#FFB020]/25',
              )}
            >
              <AlertTriangle size={12} />
              {overdueTotal} Atrasada{overdueTotal > 1 ? 's' : ''}
            </button>
          )}
          {programmedTotal > 0 && (
            <button
              type="button"
              onClick={() => setOnlyProgrammed(!onlyProgrammed)}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-condensed font-bold uppercase transition-all',
                onlyProgrammed
                  ? 'bg-[#3DD68C] text-black shadow-sm'
                  : 'bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 hover:bg-[#3DD68C]/25',
              )}
            >
              <ShieldCheck size={12} />
              {programmedTotal} Preventiva{programmedTotal > 1 ? 's' : ''} / Preditivas
            </button>
          )}
          {thirdPartyTotal > 0 && (
            <button
              type="button"
              onClick={() => setOnlyThirdParty(!onlyThirdParty)}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-condensed font-bold uppercase transition-all',
                onlyThirdParty
                  ? 'bg-[#FFB020] text-black shadow-sm'
                  : 'bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 hover:bg-[#FFB020]/25',
              )}
            >
              <Building2 size={12} />
              {thirdPartyTotal} Serviço{thirdPartyTotal > 1 ? 's' : ''} de Terceiros
            </button>
          )}

          {/* Filtro Rápido de Vínculos & Dependências */}
          <button
            type="button"
            onClick={() => setOnlyLinked(!onlyLinked)}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-condensed font-bold uppercase transition-all',
              onlyLinked
                ? 'bg-[#E63946] text-white shadow-sm'
                : 'bg-muted text-foreground border border-border hover:bg-muted/80',
            )}
          >
            <Link2 size={12} className="text-[#E63946]" />
            Com Vínculos / Subordens
          </button>

          {/* Filtro Rápido de Ponto de Atenção */}
          <button
            type="button"
            onClick={() => setOnlyAttentionPoints(!onlyAttentionPoints)}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-condensed font-bold uppercase transition-all',
              onlyAttentionPoints
                ? 'bg-[#FFB020] text-black font-bold shadow-sm'
                : 'bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 hover:bg-[#FFB020]/25',
            )}
          >
            <AlertTriangle size={12} />
            Pontos de Atenção ⚠️
          </button>
        </div>

        <div className="flex items-center gap-2 text-muted-foreground font-sans text-[11px]">
          <span>
            Exibindo {filteredOrders.length} de {totalCount} OS
          </span>
          {(searchTerm ||
            priorityFilter !== 'all' ||
            statusFilter !== 'all' ||
            typeFilter !== 'all' ||
            sectorFilter !== 'all' ||
            onlyOverdue ||
            onlyCritical ||
            onlyThirdParty) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[#E63946] hover:underline flex items-center gap-1 font-semibold ml-2"
            >
              <RotateCcw size={12} />
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      {/* 3. Filter and Search Controls Bar */}
      <div className="bg-card border border-border rounded-[10px] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            placeholder="Buscar por código, equipamento, tag, setor, descrição ou técnico..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 pl-9 pr-8 text-xs rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#E63946] font-sans"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Type Select (including Serviço de Terceiros) */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
          >
            <option value="all">Todos os Tipos de Atendimento</option>
            <option value="Preventiva">🛡️ Preventiva (Sistemática / Ativo)</option>
            <option value="Preditiva">📊 Preditiva (Vibração / Termo)</option>
            <option value="Corretiva Emergencial">Corretiva Emergencial</option>
            <option value="Corretiva Programada">Corretiva Programada</option>
            <option value="Serviço de Terceiros">🏢 Serviço de Terceiros</option>
            <option value="Melhoria">Melhoria</option>
          </select>

          {/* Filtro de Origem */}
          <select
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value)}
            className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
          >
            <option value="all">Todas as Origens de OS</option>
            <option value="manual">✋ Abertura Manual</option>
            <option value="programada">📅 Preventiva / Preditiva Programada</option>
            <option value="ativo">⚙️ Programação Recorrente no Ativo</option>
          </select>

          {/* Priority Select */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
          >
            <option value="all">Todas as Prioridades</option>
            <option value="Crítica">Crítica (Emergência)</option>
            <option value="Alta">Alta</option>
            <option value="Média">Média</option>
            <option value="Baixa">Baixa</option>
          </select>

          {/* Sector Select */}
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
          >
            <option value="all">Todos os Setores</option>
            <option value="Estamparia A">Estamparia A</option>
            <option value="Usinagem Pesada">Usinagem Pesada</option>
            <option value="Linha de Montagem">Linha de Montagem</option>
            <option value="Utilidades">Utilidades</option>
            <option value="Injeção Plástica">Injeção Plástica</option>
            <option value="Almoxarifado Geral">Almoxarifado</option>
          </select>

          {/* Status Select (only useful in list view or focused kanban) */}
          {viewMode === 'lista' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
            >
              <option value="all">Todos os Status</option>
              <option value="Aberta">Aberta</option>
              <option value="Em Andamento">Em Andamento</option>
              <option value="Aguardando Peça">Aguardando Peça / Terceiro</option>
              <option value="Aguardando Validação">Aguardando Validação</option>
              <option value="Concluída">Concluída</option>
            </select>
          )}
        </div>
      </div>

      {/* 4. Active View: Kanban Board vs Table List */}
      {viewMode === 'kanban' ? (
        /* KANBAN BOARD VIEW (Horizontal scrollable columns) */
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-[1400px] items-stretch">
            {KANBAN_STATUSES.map((status) => {
              const columnOrders = filteredOrders.filter((order) => {
                return order.status === status
              })

              return (
                <OsKanbanColumn
                  key={status}
                  status={status}
                  orders={columnOrders}
                  onSelectOrder={handleSelectOrder}
                  onNewOrderInStatus={handleOpenModal}
                />
              )
            })}
          </div>
        </div>
      ) : (
        /* LIST / TABLE VIEW */
        <OsTable
          orders={sortedOrders}
          onSelectOrder={handleSelectOrder}
          onSortBy={handleSortBy}
          sortBy={sortBy}
          sortAsc={sortAsc}
        />
      )}

      {/* Modal Nova OS */}
      <OsFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setFormInitialType(undefined)
        }}
        onSubmit={handleCreateOrder}
        initialStatus={selectedStatusForNew}
        initialType={formInitialType}
        initialEquipmentCode={rawEquipmentParam || undefined}
      />
    </div>
  )
}
