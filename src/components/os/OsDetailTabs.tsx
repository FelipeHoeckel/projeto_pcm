import React, { useState, useEffect } from 'react'
import {
  FileText,
  Activity,
  Clock,
  Package,
  Paperclip,
  History,
  Plus,
  CheckCircle2,
  AlertTriangle,
  User,
  Calendar,
  Layers,
  MapPin,
  ExternalLink,
  Download,
  Trash2,
  Building2,
  Phone,
  ShieldCheck,
  FileCheck2,
  UserCheck,
  ShoppingCart,
  AlertCircle,
  Cpu,
  ArrowDownRight,
  TrendingDown,
  Info,
  Check,
  Sparkles,
  Link2,
  GitBranch,
  CornerDownRight,
  HelpCircle,
  Eye,
  PlusCircle,
  Flame,
  ArrowRight,
  Unlink,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import {
  WorkOrder,
  OSMaterial,
  OSTimeEntry,
  OSAttachment,
  OSHistoryEvent,
  ThirdPartyServiceDetails,
  StockItem,
  OSLink,
  OSLinkType,
  OSAttentionPoint,
} from '@/data/mockData'
import { stockStore, StockMovement, PurchaseRequest, PurchasePriority } from '@/data/estoqueStore'
import { osStore } from '@/data/osStore'
import { OsTimer } from '@/components/os/OsTimer'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { StatusBadge } from '@/components/common/StatusBadge'
import { OsFormModal } from '@/components/os/OsFormModal'
import { LastInProgressOrderCard } from '@/components/os/LastInProgressOrderCard'
import { isUnmodifiedOpenOrder } from '@/lib/relatedOsService'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface OsDetailTabsProps {
  order: WorkOrder
  onUpdateOrder?: (updated: WorkOrder) => void
}

export const OsDetailTabs: React.FC<OsDetailTabsProps> = ({ order, onUpdateOrder }) => {
  const navigate = useNavigate()
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState<
    'abertura' | 'andamento' | 'tempo' | 'materiais' | 'anexos' | 'vinculos' | 'historico'
  >('abertura')

  // Sincronização com o store reativo de Estoque
  const [stockItems, setStockItems] = useState<StockItem[]>(stockStore.getItems())
  const [osMovements, setOsMovements] = useState<StockMovement[]>(
    stockStore.getMovementsByOS(order.id || order.code),
  )
  const [osPurchaseRequests, setOsPurchaseRequests] = useState<PurchaseRequest[]>(
    stockStore.getPurchaseRequestsByOS(order.id || order.code),
  )

  // Sincronização com o store reativo de OS e Vínculos
  const [allOrders, setAllOrders] = useState<WorkOrder[]>(osStore.getOrders())
  const [osLinks, setOsLinks] = useState<OSLink[]>(osStore.getLinksForOrder(order.id))
  const [attentionPoints, setAttentionPoints] = useState<OSAttentionPoint[]>(
    osStore.getAttentionPointsForOrder(order.id),
  )

  // Estado para vincular nova OS existente
  const [isLinkingModalOpen, setIsLinkingModalOpen] = useState(false)
  const [linkTargetOrderId, setLinkTargetOrderId] = useState<string>('')
  const [linkType, setLinkType] = useState<OSLinkType>('filha')
  const [linkDescription, setLinkDescription] = useState('')
  const [linkIsAttentionPoint, setLinkIsAttentionPoint] = useState(false)
  const [linkAttentionReason, setLinkAttentionReason] = useState('')

  // Estado para criar NOVA OS diretamente vinculada a esta
  const [isCreateLinkedOsModalOpen, setIsCreateLinkedOsModalOpen] = useState(false)
  const [createdLinkRelation, setCreatedLinkRelation] = useState<OSLinkType>('filha')

  useEffect(() => {
    const unsubscribeStock = stockStore.subscribe(() => {
      setStockItems(stockStore.getItems())
      setOsMovements(stockStore.getMovementsByOS(order.id || order.code))
      setOsPurchaseRequests(stockStore.getPurchaseRequestsByOS(order.id || order.code))
    })
    const unsubscribeOs = osStore.subscribe(() => {
      setAllOrders(osStore.getOrders())
      setOsLinks(osStore.getLinksForOrder(order.id))
      setAttentionPoints(osStore.getAttentionPointsForOrder(order.id))
    })
    return () => {
      unsubscribeStock()
      unsubscribeOs()
    }
  }, [order.id, order.code])

  // Atualiza vínculos se a prop order mudar
  useEffect(() => {
    setOsLinks(osStore.getLinksForOrder(order.id))
    setAttentionPoints(osStore.getAttentionPointsForOrder(order.id))
  }, [order.id])

  // Sub-forms local states para Retirada de Estoque
  const [selectedStockItemId, setSelectedStockItemId] = useState<string>(
    stockItems[0]?.id || 'st-1',
  )
  const [withdrawQty, setWithdrawQty] = useState<number>(1)
  const [withdrawNotes, setWithdrawNotes] = useState<string>('')
  const [withdrawStatus, setWithdrawStatus] = useState<'Aplicado' | 'Separado' | 'Requisitado'>(
    'Aplicado',
  )

  // Sub-forms local states para Solicitação de Compra
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false)
  const [purchaseItemName, setPurchaseItemName] = useState('')
  const [purchaseItemCode, setPurchaseItemCode] = useState('')
  const [purchaseQty, setPurchaseQty] = useState<number>(1)
  const [purchaseUnit, setPurchaseUnit] = useState('un')
  const [purchaseReason, setPurchaseReason] = useState(
    `Demanda para reparo emergencial na OS ${order.code} (${order.equipment})`,
  )
  const [purchasePriority, setPurchasePriority] = useState<PurchasePriority>('Alta')
  const [purchaseRequiredDate, setPurchaseRequiredDate] = useState('')
  const [purchaseNotes, setPurchaseNotes] = useState('')

  const [andamentoNote, setAndamentoNote] = useState('')
  const [solutionText, setSolutionText] = useState(order.solution || '')

  // Third party details editing
  const [technicalOpinionInput, setTechnicalOpinionInput] = useState(
    order.thirdPartyDetails?.technicalOpinion || '',
  )
  const isThirdParty = order.type === 'Serviço de Terceiros' || Boolean(order.thirdPartyDetails)

  // Item atualmente selecionado no dropdown de retirada
  const selectedItem = stockItems.find((i) => i.id === selectedStockItemId) || stockItems[0]

  // Handle adding time from timer or manual entry
  const handleSaveTimerEntry = (durationSec: number, notesText: string) => {
    const mins = Math.round(durationSec / 60) || 1
    const newEntry: OSTimeEntry = {
      id: `time-${Date.now()}`,
      technician: order.technician || 'Operador Dicorpo',
      role: 'Técnico Manutenção',
      date: new Date().toLocaleDateString('pt-BR'),
      startTime: 'Agora',
      endTime: 'Agora',
      durationMinutes: mins,
      notes: notesText || 'Apontamento via cronômetro visual em tempo real',
    }

    const updatedHistory: OSHistoryEvent = {
      id: `hist-${Date.now()}`,
      timestamp: `${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
      author: order.technician || 'Operador Dicorpo',
      authorRole: 'Técnico',
      action: 'Apontamento de Horas',
      details: `${mins} min adicionados: ${notesText || 'Trabalho executado no equipamento.'}`,
    }

    const updatedOrder: WorkOrder = {
      ...order,
      totalTimeMinutes: order.totalTimeMinutes + mins,
      timeEntries: [newEntry, ...order.timeEntries],
      history: [updatedHistory, ...order.history],
    }

    if (onUpdateOrder) {
      onUpdateOrder(updatedOrder)
    }
  }

  // 1. Executar Retirada de Estoque vinculada diretamente à OS e ao Ativo
  const handleWithdrawStockItem = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedItem) {
      toast({
        variant: 'destructive',
        title: 'Erro ao retirar item',
        description: 'Nenhum item selecionado.',
      })
      return
    }

    const qty = Number(withdrawQty) || 1
    if (qty <= 0) {
      toast({
        variant: 'destructive',
        title: 'Quantidade inválida',
        description: 'Informe uma quantidade maior que zero.',
      })
      return
    }

    const currentTechnician = order.technician || 'Você (Técnico PCM)'

    // Chama o StockStore para abater o saldo real e registrar a movimentação rastreável
    const result = stockStore.withdrawItemForOS({
      itemCodeOrId: selectedItem.id,
      quantity: qty,
      workOrder: order,
      technicianUser: currentTechnician,
      userRole: 'Técnico de Manutenção / Executante',
      notes:
        withdrawNotes ||
        `Retirada e aplicação direta no ativo ${order.equipmentCode} (${order.equipment})`,
    })

    if (!result.success) {
      toast({
        variant: 'destructive',
        title: 'Não foi possível retirar do estoque',
        description: result.error || 'Saldo insuficiente ou erro na operação.',
      })
      return
    }

    const nowStr = `${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`

    // Novo material para a lista da OS com dados ricos de saldo remanescente e ativo
    const newMat: OSMaterial = {
      id: `mat-${Date.now()}`,
      code: selectedItem.code,
      name: selectedItem.name,
      quantity: qty,
      unit: selectedItem.unit,
      cost: qty * (selectedItem.category === 'Rolamentos' ? 890 : 180),
      status: withdrawStatus,
      stockItemId: selectedItem.id,
      stockQuantityRemaining: result.remainingQty,
      withdrawnAt: nowStr,
      withdrawnBy: currentTechnician,
      equipmentUsed: `${order.equipmentCode} - ${order.equipment}`,
      notes: withdrawNotes || `Baixado do estoque para ${order.equipment}`,
    }

    // Histórico de auditoria técnica da OS
    const updatedHistory: OSHistoryEvent = {
      id: `hist-${Date.now()}`,
      timestamp: nowStr,
      author: currentTechnician,
      authorRole: 'Técnico Manutenção',
      action: 'Consumo de Material do Estoque',
      details: `Retirado do estoque: ${qty} ${selectedItem.unit} de "${selectedItem.name}" (${selectedItem.code}) para uso no ativo ${order.equipmentCode}. Saldo remanescente no almoxarifado: ${result.remainingQty} ${selectedItem.unit}.`,
    }

    const updatedOrder: WorkOrder = {
      ...order,
      materials: [newMat, ...order.materials],
      history: [updatedHistory, ...order.history],
    }

    if (onUpdateOrder) {
      onUpdateOrder(updatedOrder)
    }

    setWithdrawNotes('')
    setWithdrawQty(1)

    // Alerta visual de saldo mínimo se aplicável
    const isBelowMin = (result.remainingQty ?? 0) <= selectedItem.minQuantity
    toast({
      title: 'Item retirado do estoque com sucesso!',
      description: `${qty} ${selectedItem.unit} de ${selectedItem.code} aplicado na OS. Saldo remanescente: ${result.remainingQty} ${selectedItem.unit}.${isBelowMin ? ' ⚠️ Item atingiu saldo mínimo!' : ''}`,
    })
  }

  // 2. Criar Solicitação de Compra Direta a partir da OS
  const handleCreatePurchaseRequest = (e: React.FormEvent) => {
    e.preventDefault()
    if (!purchaseItemName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Nome do item obrigatório',
        description: 'Informe a descrição do material a ser comprado.',
      })
      return
    }

    const requester = order.technician || 'Equipe PCM Dicorpo'
    const newReq = stockStore.createPurchaseRequest({
      itemCode: purchaseItemCode.trim() || undefined,
      itemName: purchaseItemName.trim(),
      quantity: Number(purchaseQty) || 1,
      unit: purchaseUnit.trim() || 'un',
      reason:
        purchaseReason.trim() ||
        `Solicitado a partir da OS ${order.code} para o ativo ${order.equipmentCode}`,
      priority: purchasePriority,
      requesterUser: requester,
      requesterRole: 'Técnico / Responsável OS',
      workOrder: order,
      requiredByDate: purchaseRequiredDate || order.dueAt,
      notes: purchaseNotes.trim(),
    })

    const nowStr = `${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`

    // Registra no histórico da OS que uma solicitação de compra foi aberta
    const updatedHistory: OSHistoryEvent = {
      id: `hist-${Date.now()}`,
      timestamp: nowStr,
      author: requester,
      authorRole: 'PCM / Técnico',
      action: 'Solicitação de Compra Criada',
      details: `Gerada a solicitação de compra ${newReq.code} para ${newReq.quantity} ${newReq.unit} de "${newReq.itemName}" (Prioridade: ${newReq.priority}). Vinculada à OS e ao ativo ${order.equipmentCode}.`,
    }

    const updatedOrder: WorkOrder = {
      ...order,
      history: [updatedHistory, ...order.history],
    }

    if (onUpdateOrder) {
      onUpdateOrder(updatedOrder)
    }

    setIsPurchaseModalOpen(false)
    setPurchaseItemName('')
    setPurchaseItemCode('')
    setPurchaseNotes('')

    toast({
      title: `Solicitação de Compra ${newReq.code} criada!`,
      description: `Pedido de ${newReq.quantity}x ${newReq.itemName} encaminhado ao setor de suprimentos e almoxarifado.`,
    })
  }

  // Preenche o formulário de compra a partir de um item de estoque com saldo baixo
  const handleQuickPurchaseFromStockItem = (item: StockItem) => {
    setPurchaseItemCode(item.code)
    setPurchaseItemName(item.name)
    setPurchaseUnit(item.unit)
    setPurchaseQty(Math.max(item.minQuantity * 2 - item.quantity, 1))
    setPurchaseReason(
      `Reposição urgente decorrente da OS ${order.code} no ativo ${order.equipmentCode}. Saldo atual (${item.quantity}) abaixo do mínimo (${item.minQuantity}).`,
    )
    setPurchasePriority(item.status === 'critical' ? 'Crítica' : 'Alta')
    setIsPurchaseModalOpen(true)
  }

  // Handle saving technical opinion from third-party contractor
  const handleSaveTechnicalOpinion = (e: React.FormEvent) => {
    e.preventDefault()
    if (!technicalOpinionInput.trim()) return

    const nowStr = `${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`

    const updatedThirdParty: ThirdPartyServiceDetails | undefined = order.thirdPartyDetails
      ? {
          ...order.thirdPartyDetails,
          technicalOpinion: technicalOpinionInput.trim(),
        }
      : undefined

    const updatedHistory: OSHistoryEvent = {
      id: `hist-${Date.now()}`,
      timestamp: nowStr,
      author: order.thirdPartyDetails?.externalTechnician || 'Técnico Externo',
      authorRole: order.thirdPartyDetails?.company || 'Prestador Terceirizado',
      action: 'Parecer Técnico Registrado',
      details: `Parecer técnico do prestador: "${technicalOpinionInput.trim()}".`,
    }

    const updatedOrder: WorkOrder = {
      ...order,
      thirdPartyDetails: updatedThirdParty,
      solution: solutionText || technicalOpinionInput.trim(),
      history: [updatedHistory, ...order.history],
    }

    if (onUpdateOrder) {
      onUpdateOrder(updatedOrder)
    }

    toast({
      title: 'Parecer técnico salvo!',
      description: 'Parecer do prestador registrado no laudo da OS.',
    })
  }

  // Handle adding progress note / solution
  const handleSaveProgress = (e: React.FormEvent) => {
    e.preventDefault()
    if (!andamentoNote.trim()) return

    const updatedHistory: OSHistoryEvent = {
      id: `hist-${Date.now()}`,
      timestamp: `${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
      author: order.technician || 'Técnico Dicorpo',
      authorRole: 'Manutenção',
      action: 'Registro de Andamento',
      details: andamentoNote,
    }

    const updatedOrder: WorkOrder = {
      ...order,
      solution: solutionText,
      history: [updatedHistory, ...order.history],
    }

    if (onUpdateOrder) {
      onUpdateOrder(updatedOrder)
    }

    setAndamentoNote('')
    toast({
      title: 'Andamento registrado',
      description: 'Nota adicionada com sucesso ao laudo e histórico.',
    })
  }

  // Itens com saldo crítico/baixo no almoxarifado
  const lowStockItems = stockItems.filter((i) => i.status === 'critical' || i.status === 'low')

  // Handlers para criação de vínculo e ponto de atenção
  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault()
    if (!linkTargetOrderId) {
      toast({
        variant: 'destructive',
        title: 'Selecione uma OS',
        description: 'Escolha a ordem de serviço que deseja vincular.',
      })
      return
    }

    const res = osStore.addLink({
      sourceOrderId: order.id,
      targetOrderId: linkTargetOrderId,
      type: linkType,
      description: linkDescription,
      isAttentionPoint: linkIsAttentionPoint,
      attentionReason: linkAttentionReason,
      authorName: order.technician || 'Você (Operador PCM)',
    })

    if (!res.success) {
      toast({
        variant: 'destructive',
        title: 'Erro ao criar vínculo',
        description: res.error || 'Não foi possível vincular as ordens.',
      })
      return
    }

    const updated = osStore.getOrderById(order.id)
    if (updated && onUpdateOrder) {
      onUpdateOrder(updated)
    }

    setIsLinkingModalOpen(false)
    setLinkTargetOrderId('')
    setLinkDescription('')
    setLinkIsAttentionPoint(false)
    setLinkAttentionReason('')

    toast({
      title: 'Vínculo criado com sucesso!',
      description: `Relação operacional estabelecida e registrada na trilha de auditoria.`,
    })
  }

  const handleToggleAttentionPoint = (link: OSLink) => {
    const nextState = !link.isAttentionPoint
    let reason = link.attentionReason
    if (nextState && !reason) {
      reason =
        prompt('Informe o motivo do Ponto de Atenção:') ||
        'Dependência crítica de manutenção na planta.'
    }

    osStore.toggleAttentionPoint(link.id, nextState, reason, order.technician || 'Operador PCM')
    const updated = osStore.getOrderById(order.id)
    if (updated && onUpdateOrder) {
      onUpdateOrder(updated)
    }

    toast({
      title: nextState ? 'Marcado como Ponto de Atenção ⚠️' : 'Ponto de atenção desmarcado',
      description: nextState
        ? 'As ordens vinculadas agora evidenciam o alerta crítico no detalhe, lista e calendário.'
        : 'Alerta removido.',
    })
  }

  const handleRemoveLink = (linkId: string) => {
    if (window.confirm('Tem certeza que deseja remover este vínculo entre as ordens?')) {
      osStore.removeLink(linkId, order.technician || 'Operador PCM')
      const updated = osStore.getOrderById(order.id)
      if (updated && onUpdateOrder) {
        onUpdateOrder(updated)
      }
      toast({
        title: 'Vínculo removido',
        description: 'A dependência entre as ordens foi desfeita com registro no histórico.',
      })
    }
  }

  // Ao submeter a criação de uma nova OS vinculada
  const handleCreatedLinkedOrder = (newOrder: WorkOrder) => {
    osStore.createOrder(newOrder, {
      targetOrderId: order.id,
      type: createdLinkRelation,
      description: `OS gerada a partir do fluxo de ${order.code} (${order.equipment})`,
      isAttentionPoint: createdLinkRelation === 'filha' || createdLinkRelation === 'pai',
      attentionReason: `Dependência direta de continuidade operacional com ${order.code}.`,
    })

    const updated = osStore.getOrderById(order.id)
    if (updated && onUpdateOrder) {
      onUpdateOrder(updated)
    }

    setIsCreateLinkedOsModalOpen(false)
    toast({
      title: 'Nova OS vinculada criada!',
      description: `${newOrder.code} gerada com vínculo (${createdLinkRelation.toUpperCase()}) com ${order.code}.`,
    })
  }

  // Lista de outras OS disponíveis para vincular (exceto a atual)
  const availableOrdersToLink = allOrders.filter(
    (o) =>
      o.id !== order.id &&
      !osLinks.some((l) => l.sourceOrderId === o.id || l.targetOrderId === o.id),
  )

  // Tab definitions
  const TABS = [
    { id: 'abertura', label: '1. Dados da Abertura', icon: FileText },
    { id: 'andamento', label: '2. Andamento & Laudo', icon: Activity },
    {
      id: 'tempo',
      label: `3. Tempo Apontado (${Math.round(order.totalTimeMinutes / 60)}h${order.totalTimeMinutes % 60}m)`,
      icon: Clock,
    },
    {
      id: 'materiais',
      label: `4. Estoque & Materiais (${order.materials.length})`,
      icon: Package,
    },
    { id: 'anexos', label: `5. Anexos (${order.attachments.length})`, icon: Paperclip },
    {
      id: 'vinculos',
      label: `6. Vínculos & Dependências (${osLinks.length})`,
      icon: Link2,
    },
    { id: 'historico', label: `7. Histórico (${order.history.length})`, icon: History },
  ] as const

  return (
    <div className="bg-card text-card-foreground border border-border rounded-[10px] overflow-hidden">
      {/* Tab Navigation Header */}
      <div className="flex border-b border-border bg-muted/40 overflow-x-auto scrollbar-none px-2 pt-2">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative flex items-center gap-2 px-4 py-3 text-xs font-condensed font-bold uppercase tracking-wider transition-all whitespace-nowrap min-h-[44px] rounded-t-lg outline-none select-none',
                isActive
                  ? 'bg-card text-[#E63946] border-t-2 border-t-[#E63946] border-x border-border shadow-sm -mb-[1px]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
              )}
            >
              <Icon size={15} className={isActive ? 'text-[#E63946]' : 'text-muted-foreground'} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab Content Body */}
      <div className="p-4 sm:p-6">
        {/* TAB 1: DADOS DA ABERTURA */}
        {activeTab === 'abertura' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Bloco de Contexto Operacional da Última OS em Andamento (Requisito: OS Aberta sem modificação) */}
            {isUnmodifiedOpenOrder(order) && (
              <LastInProgressOrderCard order={order} variant="full" />
            )}

            {/* Overview Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg bg-muted/30 border border-border/70">
              <div>
                <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                  CÓDIGO DA OS
                </span>
                <span className="font-mono font-bold text-base text-foreground">{order.code}</span>
              </div>
              <div>
                <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                  PRIORIDADE
                </span>
                <div className="mt-0.5">
                  <PriorityBadge priority={order.priority} />
                </div>
              </div>
              <div>
                <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                  STATUS ATUAL
                </span>
                <div className="mt-0.5">
                  <StatusBadge status={order.status} />
                </div>
              </div>
              <div>
                <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                  TIPO DE ATENDIMENTO & ORIGEM
                </span>
                <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                  <span className="text-xs font-semibold text-foreground">{order.type}</span>
                  {isThirdParty && (
                    <span className="text-[10px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded bg-[#FFB020]/20 text-[#FFB020]">
                      Terceiros
                    </span>
                  )}
                  {order.origin && (
                    <span
                      className={cn(
                        'text-[10px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded',
                        order.origin === 'ativo_recorrente'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : order.origin === 'preventiva_programada'
                            ? 'bg-[#3DD68C]/20 text-[#3DD68C]'
                            : order.origin === 'preditiva_programada'
                              ? 'bg-[#4DA3FF]/20 text-[#4DA3FF]'
                              : 'bg-muted text-muted-foreground',
                      )}
                    >
                      Origem: {order.origin.replace('_', ' ')}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Dedicated Box: Third-Party Service Details if type === 'Serviço de Terceiros' */}
            {isThirdParty && order.thirdPartyDetails && (
              <div className="p-4 sm:p-5 rounded-lg bg-[#FFB020]/5 border border-[#FFB020]/30 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#FFB020]/20">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#FFB020]/20 text-[#FFB020] flex items-center justify-center font-bold">
                      <Building2 size={16} />
                    </div>
                    <div>
                      <h4 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
                        Dados de Acompanhamento — Serviço de Terceiros
                      </h4>
                      <p className="text-[11px] text-muted-foreground font-sans">
                        Atendimento técnico prestado por equipe externa especializada
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30">
                    Prestador Vinculado
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                  <div className="p-3 rounded-md bg-background/60 border border-border space-y-1">
                    <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <Building2 size={12} className="text-[#FFB020]" />
                      EMPRESA FORNECEDORA
                    </span>
                    <strong className="text-foreground text-sm block">
                      {order.thirdPartyDetails.company}
                    </strong>
                    {order.thirdPartyDetails.contractNumber && (
                      <span className="text-[10px] font-mono text-muted-foreground block">
                        Contrato: {order.thirdPartyDetails.contractNumber}
                      </span>
                    )}
                  </div>

                  <div className="p-3 rounded-md bg-background/60 border border-border space-y-1">
                    <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <UserCheck size={12} className="text-[#FFB020]" />
                      TÉCNICO EXTERNO
                    </span>
                    <strong className="text-foreground text-sm block">
                      {order.thirdPartyDetails.externalTechnician}
                    </strong>
                    {order.thirdPartyDetails.contactPhone && (
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Phone size={11} />
                        {order.thirdPartyDetails.contactPhone}
                      </span>
                    )}
                  </div>

                  <div className="p-3 rounded-md bg-background/60 border border-border space-y-1">
                    <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <ShieldCheck size={12} className="text-[#3DD68C]" />
                      RESPONSÁVEL INTERNO (ACOMPANHANTE)
                    </span>
                    <strong className="text-foreground text-sm block">
                      {order.thirdPartyDetails.internalResponsible}
                    </strong>
                    <span className="text-[10px] text-muted-foreground block">
                      Supervisão e aceite da Planta Dicorpo
                    </span>
                  </div>
                </div>

                {/* Motivo da Visita & Horários */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 text-xs">
                  <div className="lg:col-span-2 p-3 rounded-md bg-background/60 border border-border space-y-1">
                    <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground">
                      MOTIVO DA VISITA TÉCNICA
                    </span>
                    <p className="text-foreground font-medium font-sans leading-relaxed">
                      {order.thirdPartyDetails.visitReason}
                    </p>
                  </div>

                  <div className="p-3 rounded-md bg-background/60 border border-border space-y-1">
                    <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <Clock size={12} className="text-[#FFB020]" />
                      HORÁRIOS DE ATENDIMENTO
                    </span>
                    <div className="font-mono text-xs font-bold text-foreground">
                      {order.thirdPartyDetails.startTime || '08:00'} às{' '}
                      {order.thirdPartyDetails.endTime || '17:00'}
                    </div>
                    <span className="text-[10px] text-muted-foreground block">
                      Janela autorizada para entrada na planta
                    </span>
                  </div>
                </div>

                {/* Parecer Técnico Final */}
                {order.thirdPartyDetails.technicalOpinion && (
                  <div className="p-3.5 rounded-md bg-[#3DD68C]/10 border border-[#3DD68C]/30 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 text-[#3DD68C] font-condensed font-bold uppercase text-[11px]">
                      <FileCheck2 size={14} />
                      PARECER TÉCNICO FINAL DO PRESTADOR
                    </div>
                    <p className="text-foreground/90 font-sans leading-relaxed">
                      {order.thirdPartyDetails.technicalOpinion}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Asset and Location Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Layers size={14} className="text-[#E63946]" />
                  Identificação do Equipamento
                </h4>
                <div className="p-4 rounded-lg border border-border bg-background/50 space-y-2 text-xs">
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Nome do Ativo:</span>
                    <strong className="text-foreground">{order.equipment}</strong>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Tag / Código:</span>
                    <strong className="font-mono text-[#E63946]">{order.equipmentCode}</strong>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Setor Industrial:</span>
                    <span className="text-foreground">{order.sector}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Localização Física:</span>
                    <span className="text-foreground">{order.location}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <User size={14} className="text-[#E63946]" />
                  Solicitante e Prazos
                </h4>
                <div className="p-4 rounded-lg border border-border bg-background/50 space-y-2 text-xs">
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Solicitante:</span>
                    <strong className="text-foreground">{order.requester}</strong>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Setor de Origem:</span>
                    <span className="text-foreground">{order.requesterSector}</span>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Data/Hora Abertura:</span>
                    <span className="text-foreground">{order.openedAt}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Prazo Limite (SLA):</span>
                    <strong
                      className={cn(
                        'font-medium',
                        order.isOverdue ? 'text-[#FF5A67]' : 'text-foreground',
                      )}
                    >
                      {order.dueAt} {order.isOverdue && '(VENCIDO)'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Resumo de Vínculos e Ponto de Atenção no Cabeçalho de Abertura */}
            {osLinks.length > 0 && (
              <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                    <Link2 size={14} className="text-[#E63946]" />
                    Vínculos e Dependências Operacionais ({osLinks.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveTab('vinculos')}
                    className="text-xs text-[#E63946] hover:underline font-condensed uppercase font-bold"
                  >
                    Gerenciar Vínculos & Dependências →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {osLinks.map((link) => {
                    const isSourceCurrent = link.sourceOrderId === order.id
                    const otherOrderId = isSourceCurrent ? link.targetOrderId : link.sourceOrderId
                    const otherOrderCode = isSourceCurrent
                      ? link.targetOrderCode
                      : link.sourceOrderCode
                    const otherOrder = allOrders.find((o) => o.id === otherOrderId)

                    const relationBadge =
                      link.type === 'pai'
                        ? 'OS Filha'
                        : link.type === 'filha'
                          ? 'OS Pai'
                          : 'Relacionada'

                    return (
                      <div
                        key={link.id}
                        className={cn(
                          'p-3 rounded-lg border text-xs flex flex-col justify-between gap-1.5 transition-colors',
                          link.isAttentionPoint
                            ? 'bg-[#FFB020]/10 border-[#FFB020]/40'
                            : 'bg-background/80 border-border',
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-condensed uppercase font-bold px-1.5 py-0.5 rounded bg-muted text-foreground border border-border/60">
                            {relationBadge}
                          </span>
                          {link.isAttentionPoint && (
                            <span className="text-[10px] text-[#FFB020] font-bold flex items-center gap-0.5 font-condensed uppercase animate-pulse">
                              <AlertTriangle size={11} /> Ponto de Atenção
                            </span>
                          )}
                        </div>

                        <div>
                          <Link
                            to={`/chamados-os/${otherOrderId}`}
                            className="font-mono font-bold text-sm text-[#E63946] hover:underline inline-flex items-center gap-1"
                          >
                            {otherOrderCode}
                            <ExternalLink size={11} />
                          </Link>
                          <div className="text-[11px] text-muted-foreground truncate">
                            {otherOrder?.equipment || 'Equipamento Vinculado'}
                          </div>
                        </div>

                        {link.description && (
                          <p className="text-[10px] text-muted-foreground line-clamp-2 italic">
                            &ldquo;{link.description}&rdquo;
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Description and Symptoms */}
            <div className="space-y-3">
              <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Descrição da Não-Conformidade / Anomalia
              </h4>
              <div className="p-4 rounded-lg border border-border bg-background/50 text-xs text-foreground/90 leading-relaxed font-sans">
                {order.description}
              </div>

              {order.symptom && (
                <div className="p-3.5 rounded-lg border border-[#FFB020]/30 bg-[#FFB020]/5 text-xs text-foreground/90 space-y-1">
                  <span className="font-condensed font-bold uppercase text-[10px] text-[#FFB020] block">
                    Sintoma Observado na Linha:
                  </span>
                  <p>{order.symptom}</p>
                </div>
              )}
            </div>

            {/* Attached Photo preview if present */}
            {order.photoUrl && (
              <div className="space-y-3">
                <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Evidência Visual Capturada
                </h4>
                <div className="rounded-lg border border-border overflow-hidden max-w-md">
                  <img
                    src={order.photoUrl}
                    alt="Evidência da OS"
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-2 bg-muted/50 text-[11px] text-muted-foreground font-sans">
                    Foto anexada no momento da abertura do chamado
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ANDAMENTO & LAUDO */}
        {activeTab === 'andamento' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Register progress */}
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                    Registro de Andamento e Diagnóstico Técnico
                  </h3>
                  <p className="text-xs text-muted-foreground font-sans mt-0.5">
                    Adicione apontamentos técnicos, diagnóstico de causa-raiz e solução aplicada.
                  </p>
                </div>

                <form onSubmit={handleSaveProgress} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Novo Apontamento Técnico
                    </label>
                    <textarea
                      rows={3}
                      value={andamentoNote}
                      onChange={(e) => setAndamentoNote(e.target.value)}
                      placeholder="Descreva a ação realizada (ex: desmontagem da bomba, troca de retentor, medição de pressão)..."
                      className="w-full p-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Laudo Final / Solução Aplicada
                    </label>
                    <textarea
                      rows={2}
                      value={solutionText}
                      onChange={(e) => setSolutionText(e.target.value)}
                      placeholder="Solução definitiva para encerramento da OS..."
                      className="w-full p-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                    />
                  </div>

                  {/* Form to submit/update third-party technical opinion if this is a third-party OS */}
                  {isThirdParty && (
                    <div className="p-3.5 rounded-lg bg-[#FFB020]/10 border border-[#FFB020]/30 space-y-2 mt-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-[#FFB020] flex items-center gap-1">
                          <Building2 size={13} />
                          Parecer Técnico do Prestador Terceirizado
                        </label>
                        <span className="text-[10px] text-muted-foreground">
                          {order.thirdPartyDetails?.company}
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={technicalOpinionInput}
                        onChange={(e) => setTechnicalOpinionInput(e.target.value)}
                        placeholder="Parecer técnico final emitido pelo especialista externo..."
                        className="w-full p-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none font-sans"
                      />
                      <button
                        type="button"
                        onClick={handleSaveTechnicalOpinion}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FFB020] hover:bg-[#FFA000] text-black text-xs font-condensed font-bold uppercase tracking-wider transition-all"
                      >
                        <FileCheck2 size={13} />
                        Salvar Parecer Técnico de Terceiros
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all min-h-[36px]"
                  >
                    <Plus size={14} />
                    Salvar Andamento no Laudo
                  </button>
                </form>
              </div>

              {/* Right Column: Status Summary & Current Diagnosis */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 rounded-lg border border-border bg-muted/20 space-y-3 text-xs">
                  <h4 className="font-condensed font-bold uppercase tracking-wider text-foreground text-sm">
                    Status do Atendimento
                  </h4>

                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Responsável Atual:</span>
                    <strong className="text-foreground">
                      {order.technician || 'Pendente de atribuição'}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Status do Fluxo:</span>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total de Horas:</span>
                    <strong className="font-mono text-foreground">
                      {Math.floor(order.totalTimeMinutes / 60)}h {order.totalTimeMinutes % 60}min
                    </strong>
                  </div>
                </div>

                {order.solution && (
                  <div className="p-4 rounded-lg border border-[#3DD68C]/30 bg-[#3DD68C]/5 space-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5 text-[#3DD68C] font-condensed font-bold uppercase">
                      <CheckCircle2 size={15} />
                      Solução Registrada
                    </div>
                    <p className="text-foreground/90 font-sans">{order.solution}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TEMPO APONTADO & CRONÔMETRO */}
        {activeTab === 'tempo' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Visual Stopwatch Timer */}
              <div className="lg:col-span-5">
                <OsTimer
                  osCode={order.code}
                  technicianName={order.technician || 'Operador Dicorpo'}
                  onSaveEntry={handleSaveTimerEntry}
                />
              </div>

              {/* Right Column: Time Entries Table */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                      Lançamentos de Horas de Manutenção
                    </h3>
                    <p className="text-xs text-muted-foreground font-sans">
                      Histórico acumulado de intervenções neste chamado
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                      TEMPO TOTAL
                    </span>
                    <span className="font-mono font-bold text-base text-[#E63946]">
                      {Math.floor(order.totalTimeMinutes / 60)}h {order.totalTimeMinutes % 60}m
                    </span>
                  </div>
                </div>

                {order.timeEntries.length > 0 ? (
                  <div className="border border-border rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-muted/50 border-b border-border font-condensed uppercase text-[10px] text-muted-foreground">
                        <tr>
                          <th className="p-3">Técnico</th>
                          <th className="p-3">Data</th>
                          <th className="p-3">Horário</th>
                          <th className="p-3">Duração</th>
                          <th className="p-3">Observações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {order.timeEntries.map((t) => (
                          <tr key={t.id} className="hover:bg-muted/30">
                            <td className="p-3 font-semibold text-foreground">{t.technician}</td>
                            <td className="p-3 text-muted-foreground">{t.date}</td>
                            <td className="p-3 font-mono text-muted-foreground">
                              {t.startTime} - {t.endTime}
                            </td>
                            <td className="p-3 font-mono font-bold text-foreground">
                              {Math.floor(t.durationMinutes / 60)}h {t.durationMinutes % 60}m
                            </td>
                            <td className="p-3 text-muted-foreground max-w-[200px] truncate">
                              {t.notes || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center border border-dashed border-border rounded-lg text-muted-foreground text-xs">
                    Nenhum tempo lançado ainda. Utilize o cronômetro ao lado para apontar horas.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ESTOQUE, MATERIAIS & SOLICITAÇÃO DE COMPRA */}
        {activeTab === 'materiais' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Alerta de Saldo Mínimo em Destaque Visual */}
            {lowStockItems.length > 0 && (
              <div className="p-3.5 sm:p-4 rounded-xl bg-[#FFB020]/10 border border-[#FFB020]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 flex items-center justify-center shrink-0">
                    <AlertTriangle size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-condensed font-bold uppercase text-xs text-[#FFB020] tracking-wider">
                        Atenção: {lowStockItems.length}{' '}
                        {lowStockItems.length === 1 ? 'item está' : 'itens estão'} abaixo do saldo
                        mínimo
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-background/80 text-foreground border border-border">
                        Ponto de Reposição Atingido
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground font-sans mt-0.5">
                      Peças críticas para este e outros equipamentos requerem emissão de Solicitação
                      de Compra para não parar a manutenção.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const firstCritical = lowStockItems[0]
                    if (firstCritical) handleQuickPurchaseFromStockItem(firstCritical)
                    else setIsPurchaseModalOpen(true)
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFB020] hover:bg-[#FFA000] text-black text-xs font-condensed font-bold uppercase tracking-wider transition-all shrink-0 shadow-sm"
                >
                  <ShoppingCart size={14} />
                  Solicitar Compra Imediata
                </button>
              </div>
            )}

            {/* Banner de Rastreabilidade do Ativo da OS */}
            <div className="p-3.5 rounded-lg bg-card border border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#E63946]/10 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center shrink-0 font-bold">
                  <Cpu size={16} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-condensed font-bold uppercase text-[11px] text-foreground">
                      Ativo Destino do Consumo:
                    </span>
                    <span className="font-mono font-bold text-[#E63946]">
                      {order.equipmentCode} ({order.equipment})
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Setor: {order.sector} • Localização: {order.location} • Técnico Responsável:{' '}
                    {order.technician || 'PCM'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPurchaseModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
                >
                  <ShoppingCart size={13} className="text-[#E63946]" />
                  Nova Solicitação de Compra
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Formulário de Retirada de Estoque para a OS */}
              <div className="lg:col-span-5 space-y-4">
                <div className="border border-border rounded-xl p-4 bg-muted/20 space-y-4">
                  <div className="flex items-center justify-between border-b border-border/70 pb-3">
                    <div>
                      <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                        <ArrowDownRight size={16} className="text-[#E63946]" />
                        Retirar Item do Estoque para esta OS
                      </h3>
                      <p className="text-[11px] text-muted-foreground font-sans mt-0.5">
                        Abate saldo em tempo real com rastreabilidade por ativo
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleWithdrawStockItem} className="space-y-3.5 text-xs">
                    {/* Seleção do Item de Estoque */}
                    <div>
                      <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Selecione a Peça / Sobressalente
                      </label>
                      <select
                        value={selectedStockItemId}
                        onChange={(e) => setSelectedStockItemId(e.target.value)}
                        className="w-full h-9 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                      >
                        {stockItems.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.code} — {item.name} (Saldo: {item.quantity} {item.unit})
                            {item.quantity <= item.minQuantity ? ' ⚠️ BAIXO' : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Card de Informações do Item Selecionado e Saldo Restante */}
                    {selectedItem && (
                      <div
                        className={cn(
                          'p-3 rounded-lg border text-xs space-y-2 transition-colors',
                          selectedItem.status === 'critical'
                            ? 'bg-[#E63946]/10 border-[#E63946]/40'
                            : selectedItem.status === 'low'
                              ? 'bg-[#FFB020]/10 border-[#FFB020]/40'
                              : 'bg-background/80 border-border',
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-foreground">
                            {selectedItem.code}
                          </span>
                          <span
                            className={cn(
                              'text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded',
                              selectedItem.status === 'critical'
                                ? 'bg-[#E63946]/20 text-[#E63946]'
                                : selectedItem.status === 'low'
                                  ? 'bg-[#FFB020]/20 text-[#FFB020]'
                                  : 'bg-[#3DD68C]/20 text-[#3DD68C]',
                            )}
                          >
                            {selectedItem.status === 'critical'
                              ? 'Estoque Crítico'
                              : selectedItem.status === 'low'
                                ? 'Abaixo do Mínimo'
                                : 'Saldo Normal'}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-border/50">
                          <div>
                            <span className="text-muted-foreground block text-[10px] font-condensed uppercase">
                              Saldo Atual:
                            </span>
                            <strong className="font-mono text-foreground text-sm">
                              {selectedItem.quantity} {selectedItem.unit}
                            </strong>
                          </div>
                          <div>
                            <span className="text-muted-foreground block text-[10px] font-condensed uppercase">
                              Saldo Mínimo:
                            </span>
                            <span className="font-mono text-muted-foreground">
                              {selectedItem.minQuantity} {selectedItem.unit}
                            </span>
                          </div>
                        </div>

                        <div className="text-[10px] text-muted-foreground flex items-center justify-between pt-1">
                          <span>
                            Local: <strong>{selectedItem.location}</strong>
                          </span>
                          <span>
                            Categoria: <strong>{selectedItem.category}</strong>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Quantidade e Status da Aplicação */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Qtd a Retirar
                        </label>
                        <input
                          type="number"
                          min="1"
                          max={selectedItem?.quantity || 999}
                          value={withdrawQty}
                          onChange={(e) => setWithdrawQty(Number(e.target.value))}
                          className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Status do Material
                        </label>
                        <select
                          value={withdrawStatus}
                          onChange={(e) =>
                            setWithdrawStatus(
                              e.target.value as 'Aplicado' | 'Separado' | 'Requisitado',
                            )
                          }
                          className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                        >
                          <option value="Aplicado">Aplicado na Máquina</option>
                          <option value="Separado">Separado no Box</option>
                          <option value="Requisitado">Requisitado / Em trânsito</option>
                        </select>
                      </div>
                    </div>

                    {/* Simulação de Saldo Remanescente */}
                    {selectedItem && (
                      <div className="p-2 rounded bg-background/60 border border-border/70 flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <TrendingDown size={13} className="text-[#E63946]" />
                          Saldo após esta retirada:
                        </span>
                        <strong
                          className={cn(
                            'font-mono font-bold',
                            selectedItem.quantity - withdrawQty <= selectedItem.minQuantity
                              ? 'text-[#E63946]'
                              : 'text-foreground',
                          )}
                        >
                          {Math.max(selectedItem.quantity - withdrawQty, 0)} {selectedItem.unit}
                        </strong>
                      </div>
                    )}

                    {/* Observações da aplicação técnica */}
                    <div>
                      <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Motivo / Posição de Montagem no Ativo
                      </label>
                      <input
                        type="text"
                        value={withdrawNotes}
                        onChange={(e) => setWithdrawNotes(e.target.value)}
                        placeholder="Ex: Substituição no cabeçote superior / fuso Z..."
                        className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!selectedItem || selectedItem.quantity <= 0}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-md bg-[#E63946] hover:bg-[#F15460] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all min-h-[36px] shadow-sm"
                    >
                      <Check size={14} />
                      Confirmar Retirada & Abater Saldo
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: Tabela de Materiais Consumidos & Histórico de Movimentações */}
              <div className="lg:col-span-7 space-y-4">
                {/* Materiais Lançados na OS */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                      <Package size={15} className="text-[#E63946]" />
                      Materiais Consumidos e Vinculados à OS
                    </h3>
                    <span className="text-xs text-muted-foreground font-sans">
                      {order.materials.length} {order.materials.length === 1 ? 'item' : 'itens'}
                    </span>
                  </div>

                  {order.materials.length > 0 ? (
                    <div className="border border-border rounded-lg overflow-hidden bg-background">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-muted/50 border-b border-border font-condensed uppercase text-[10px] text-muted-foreground">
                          <tr>
                            <th className="p-3">Código</th>
                            <th className="p-3">Descrição da Peça</th>
                            <th className="p-3">Qtd Consumida</th>
                            <th className="p-3">Saldo Almoxarifado</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                          {order.materials.map((m) => {
                            const linkedStock = stockItems.find(
                              (s) => s.code.toLowerCase() === m.code.toLowerCase(),
                            )
                            const currentQty = linkedStock
                              ? linkedStock.quantity
                              : m.stockQuantityRemaining

                            return (
                              <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                                <td className="p-3 font-mono font-bold text-foreground">
                                  <span className="px-1.5 py-0.5 rounded bg-muted text-foreground">
                                    {m.code}
                                  </span>
                                </td>
                                <td className="p-3">
                                  <span className="text-foreground font-medium block">
                                    {m.name}
                                  </span>
                                  {m.notes && (
                                    <span className="text-[10px] text-muted-foreground block truncate max-w-xs">
                                      {m.notes}
                                    </span>
                                  )}
                                </td>
                                <td className="p-3 font-mono font-bold text-foreground">
                                  {m.quantity} {m.unit}
                                </td>
                                <td className="p-3 font-mono">
                                  {currentQty !== undefined ? (
                                    <span
                                      className={cn(
                                        'px-1.5 py-0.5 rounded text-[11px] font-bold',
                                        linkedStock &&
                                          linkedStock.quantity <= linkedStock.minQuantity
                                          ? 'bg-[#FFB020]/20 text-[#FFB020]'
                                          : 'text-muted-foreground',
                                      )}
                                    >
                                      {currentQty} {m.unit}
                                    </span>
                                  ) : (
                                    <span className="text-muted-foreground">—</span>
                                  )}
                                </td>
                                <td className="p-3">
                                  <span
                                    className={cn(
                                      'inline-block px-2 py-0.5 rounded text-[10px] font-condensed font-bold uppercase',
                                      m.status === 'Aplicado'
                                        ? 'bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30'
                                        : m.status === 'Separado'
                                          ? 'bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30'
                                          : 'bg-[#4DA3FF]/15 text-[#4DA3FF] border border-[#4DA3FF]/30',
                                    )}
                                  >
                                    {m.status}
                                  </span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-6 text-center border border-dashed border-border rounded-lg text-muted-foreground text-xs">
                      Nenhum material retirado ou vinculado a esta ordem de serviço ainda.
                    </div>
                  )}
                </div>

                {/* Solicitações de Compra Geradas a partir desta OS */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                      <ShoppingCart size={15} className="text-[#FFB020]" />
                      Solicitações de Compra Vinculadas ({osPurchaseRequests.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsPurchaseModalOpen(true)}
                      className="text-[11px] font-condensed font-bold uppercase text-[#E63946] hover:underline inline-flex items-center gap-1"
                    >
                      <Plus size={12} />
                      Nova Solicitação
                    </button>
                  </div>

                  {osPurchaseRequests.length > 0 ? (
                    <div className="border border-border rounded-lg overflow-hidden bg-background">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-muted/50 border-b border-border font-condensed uppercase text-[10px] text-muted-foreground">
                          <tr>
                            <th className="p-3">Código</th>
                            <th className="p-3">Item Solicitado</th>
                            <th className="p-3">Qtd</th>
                            <th className="p-3">Prioridade</th>
                            <th className="p-3">Status Suprimentos</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                          {osPurchaseRequests.map((sc) => (
                            <tr key={sc.id} className="hover:bg-muted/30 transition-colors">
                              <td className="p-3 font-mono font-bold text-foreground">{sc.code}</td>
                              <td className="p-3">
                                <strong className="text-foreground text-xs block">
                                  {sc.itemName}
                                </strong>
                                <span className="text-[10px] text-muted-foreground block truncate max-w-xs">
                                  {sc.reason}
                                </span>
                              </td>
                              <td className="p-3 font-mono font-bold">
                                {sc.quantity} {sc.unit}
                              </td>
                              <td className="p-3">
                                <span
                                  className={cn(
                                    'inline-block px-1.5 py-0.5 rounded text-[10px] font-condensed font-bold uppercase',
                                    sc.priority === 'Crítica'
                                      ? 'bg-[#E63946]/15 text-[#E63946]'
                                      : sc.priority === 'Alta'
                                        ? 'bg-[#FFB020]/15 text-[#FFB020]'
                                        : 'bg-muted text-foreground',
                                  )}
                                >
                                  {sc.priority}
                                </span>
                              </td>
                              <td className="p-3">
                                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-condensed font-bold uppercase bg-muted text-foreground border border-border">
                                  {sc.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg bg-muted/20 border border-border text-center text-xs text-muted-foreground">
                      Nenhuma solicitação de compra aberta para esta OS até o momento.
                    </div>
                  )}
                </div>

                {/* Movimentações / Rastreabilidade em Tempo Real */}
                <div className="space-y-2 pt-2">
                  <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                    <History size={15} className="text-[#4DA3FF]" />
                    Histórico de Movimentações de Estoque desta OS
                  </h3>

                  {osMovements.length > 0 ? (
                    <div className="space-y-2">
                      {osMovements.map((mov) => (
                        <div
                          key={mov.id}
                          className="p-2.5 rounded-lg border border-border bg-background/70 text-xs flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-foreground">
                                {mov.itemCode}
                              </span>
                              <span className="text-muted-foreground">— {mov.itemName}</span>
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-muted text-foreground">
                                -{mov.quantity} {mov.unit}
                              </span>
                            </div>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              Retirado por <strong>{mov.technicianUser}</strong> • Saldo
                              remanescente no momento:{' '}
                              <strong className="text-foreground">
                                {mov.remainingQuantity} {mov.unit}
                              </strong>
                            </p>
                          </div>
                          <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                            {mov.timestamp}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Nenhuma movimentação de saída registrada para esta OS ainda.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* MODAL DE SOLICITAÇÃO DE COMPRA DIRETA DA OS */}
            {isPurchaseModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-card text-card-foreground border border-border rounded-xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center font-bold">
                        <ShoppingCart size={18} />
                      </div>
                      <div>
                        <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                          Solicitação de Compra a partir da OS
                        </h3>
                        <p className="text-xs text-muted-foreground font-sans">
                          Vincular pedido de material ao fluxo da OS {order.code}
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

                  <form onSubmit={handleCreatePurchaseRequest} className="space-y-3.5 text-xs">
                    <div className="p-3 rounded-lg bg-muted/40 border border-border/80 text-[11px] space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">OS Vinculada:</span>
                        <strong className="text-foreground font-mono">{order.code}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Ativo / Equipamento:</span>
                        <strong className="text-foreground">
                          {order.equipmentCode} — {order.equipment}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Solicitante Técnico:</span>
                        <span className="text-foreground">{order.technician || 'PCM Dicorpo'}</span>
                      </div>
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
                        placeholder="Ex: Rolamento de precisão 7008-C NSK / Válvula direcional 24V..."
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

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                          Prioridade de Compra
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
                          Prazo Limite para Entrega
                        </label>
                        <input
                          type="date"
                          value={purchaseRequiredDate}
                          onChange={(e) => setPurchaseRequiredDate(e.target.value)}
                          className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Justificativa Técnica / Motivo *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={purchaseReason}
                        onChange={(e) => setPurchaseReason(e.target.value)}
                        placeholder="Descreva por que o item precisa ser adquirido para a OS..."
                        className="w-full p-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Especificações Técnicas / Observações Fornecedor
                      </label>
                      <textarea
                        rows={2}
                        value={purchaseNotes}
                        onChange={(e) => setPurchaseNotes(e.target.value)}
                        placeholder="Fabricante sugerido, grau de precisão, tolerâncias..."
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
                        Emitir Solicitação de Compra
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: ANEXOS */}
        {activeTab === 'anexos' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                  Anexos, Laudos e Documentos da OS
                </h3>
                <p className="text-xs text-muted-foreground font-sans">
                  Fotos de evidência, relatórios de teste e manuais técnicos
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  toast({
                    title: 'Upload mockado',
                    description: 'Selecione fotos ou laudos para anexar à OS.',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-foreground text-xs font-condensed font-bold uppercase tracking-wider border border-border transition-colors"
              >
                <Plus size={14} />
                Adicionar Arquivo
              </button>
            </div>

            {order.attachments.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {order.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="p-3 rounded-lg border border-border bg-background/60 hover:bg-muted/30 transition-colors flex items-start gap-3"
                  >
                    <div className="w-10 h-10 rounded-lg bg-muted text-muted-foreground flex items-center justify-center flex-shrink-0">
                      <Paperclip size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <strong className="text-xs text-foreground truncate block">{att.name}</strong>
                      <span className="text-[10px] text-muted-foreground block">
                        {att.size} • {att.uploadedAt}
                      </span>
                      <span className="text-[10px] text-muted-foreground/70 block truncate">
                        Por: {att.uploadedBy}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center border border-dashed border-border rounded-lg text-muted-foreground text-xs">
                Nenhum documento ou anexo vinculado.
              </div>
            )}
          </div>
        )}

        {/* TAB 6: VÍNCULOS & DEPENDÊNCIAS ENTRE ORDENS DE SERVIÇO */}
        {activeTab === 'vinculos' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Top actions & summary bar */}
            <div className="p-4 rounded-xl bg-muted/20 border border-border/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center font-bold">
                    <Link2 size={16} />
                  </div>
                  <div>
                    <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                      Vínculos e Dependências Operacionais
                    </h3>
                    <p className="text-xs text-muted-foreground font-sans">
                      Rastreie relações de <strong>OS Pai</strong>, <strong>OS Filha</strong>,{' '}
                      <strong>OS Relacionada</strong> e <strong>Pontos de Atenção Críticos</strong>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsLinkingModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
                >
                  <Link2 size={13} className="text-[#E63946]" />
                  Vincular a uma OS Existente
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCreatedLinkRelation('filha')
                    setIsCreateLinkedOsModalOpen(true)
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm shadow-[#E63946]/20"
                >
                  <PlusCircle size={14} />
                  Criar Nova OS Vinculada
                </button>
              </div>
            </div>

            {/* Banner de Pontos de Atenção Ativos */}
            {attentionPoints.length > 0 && (
              <div className="p-4 rounded-xl bg-[#FFB020]/10 border border-[#FFB020]/40 space-y-3">
                <div className="flex items-center gap-2 text-[#FFB020] font-condensed font-bold uppercase text-xs tracking-wider">
                  <AlertTriangle size={16} />
                  <span>Pontos de Atenção Críticos Vinculados ({attentionPoints.length})</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {attentionPoints.map((att) => (
                    <div
                      key={att.id}
                      className="p-3 rounded-lg bg-background/80 border border-[#FFB020]/30 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-foreground flex items-center gap-1">
                          <span className="px-1.5 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] text-[10px]">
                            {att.direction === 'depende_de'
                              ? 'Esta OS Depende de'
                              : 'Esta OS Impacta'}
                          </span>
                          <Link
                            to={`/chamados-os/${att.targetOrderId}`}
                            className="hover:underline text-[#E63946] ml-1"
                          >
                            {att.targetOrderCode}
                          </Link>
                        </span>
                        {att.targetOrderStatus && <StatusBadge status={att.targetOrderStatus} />}
                      </div>
                      <p className="text-foreground/90 font-medium font-sans text-[11px] leading-relaxed">
                        &ldquo;{att.reason}&rdquo;
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/50">
                        <span>Equipamento: {att.targetEquipment || '—'}</span>
                        <span>Registrado por {att.createdBy}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Lista Detalhada de Vínculos da OS */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <GitBranch size={14} className="text-[#E63946]" />
                  Ordens de Serviço Conectadas ({osLinks.length})
                </h4>
                <span className="text-[11px] text-muted-foreground font-sans">
                  Clique na ordem para abrir a ficha completa sem perder o contexto
                </span>
              </div>

              {osLinks.length > 0 ? (
                <div className="grid grid-cols-1 gap-3">
                  {osLinks.map((link) => {
                    const isSourceCurrent = link.sourceOrderId === order.id
                    const otherOrderId = isSourceCurrent ? link.targetOrderId : link.sourceOrderId
                    const otherOrderCode = isSourceCurrent
                      ? link.targetOrderCode
                      : link.sourceOrderCode
                    const otherOrder = allOrders.find((o) => o.id === otherOrderId)

                    const relationLabel =
                      link.type === 'pai'
                        ? 'OS Filha (Subordem Dependente)'
                        : link.type === 'filha'
                          ? 'OS Pai (Ordem Originadora)'
                          : 'OS Relacionada (Complementar)'

                    const badgeColor =
                      link.type === 'pai'
                        ? 'bg-[#4DA3FF]/15 text-[#4DA3FF] border-[#4DA3FF]/30'
                        : link.type === 'filha'
                          ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                          : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'

                    return (
                      <div
                        key={link.id}
                        className={cn(
                          'p-4 rounded-xl border transition-all text-xs space-y-3',
                          link.isAttentionPoint
                            ? 'bg-[#FFB020]/5 border-[#FFB020]/40 shadow-xs'
                            : 'bg-background/60 border-border hover:border-border/80',
                        )}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-border/60">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={cn(
                                'text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded border',
                                badgeColor,
                              )}
                            >
                              {relationLabel}
                            </span>

                            {link.isAttentionPoint && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30 animate-pulse">
                                <AlertTriangle size={11} />
                                Ponto de Atenção
                              </span>
                            )}

                            <Link
                              to={`/chamados-os/${otherOrderId}`}
                              className="font-mono font-bold text-sm text-[#E63946] hover:underline inline-flex items-center gap-1"
                            >
                              {otherOrderCode}
                              <ExternalLink size={12} />
                            </Link>
                          </div>

                          <div className="flex items-center gap-2">
                            {otherOrder && <StatusBadge status={otherOrder.status} />}
                            {otherOrder && <PriorityBadge priority={otherOrder.priority} />}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                          <div className="md:col-span-8 space-y-1.5">
                            <div className="text-foreground font-semibold text-xs font-sans">
                              {otherOrder?.description || 'Descrição da Ordem de Serviço'}
                            </div>

                            <div className="flex items-center gap-3 text-[11px] text-muted-foreground flex-wrap">
                              <span>
                                Equipamento:{' '}
                                <strong className="text-foreground">
                                  {otherOrder?.equipmentCode} ({otherOrder?.equipment})
                                </strong>
                              </span>
                              <span>•</span>
                              <span>
                                Setor:{' '}
                                <strong className="text-foreground">{otherOrder?.sector}</strong>
                              </span>
                              <span>•</span>
                              <span>
                                Técnico:{' '}
                                <strong className="text-foreground">
                                  {otherOrder?.technician || 'Aguardando'}
                                </strong>
                              </span>
                            </div>

                            {link.description && (
                              <div className="p-2 rounded bg-muted/40 border border-border/70 text-[11px] text-muted-foreground font-sans mt-1">
                                <span className="font-condensed font-bold uppercase text-[10px] block text-foreground">
                                  Justificativa do Vínculo:
                                </span>
                                {link.description}
                              </div>
                            )}

                            {link.isAttentionPoint && link.attentionReason && (
                              <div className="p-2 rounded bg-[#FFB020]/10 border border-[#FFB020]/30 text-[11px] text-foreground font-sans">
                                <span className="font-condensed font-bold uppercase text-[10px] block text-[#FFB020]">
                                  ⚠️ Detalhe do Ponto de Atenção:
                                </span>
                                {link.attentionReason}
                              </div>
                            )}
                          </div>

                          {/* Quick Actions for this Link */}
                          <div className="md:col-span-4 flex md:flex-col justify-end items-end gap-2 shrink-0 border-t md:border-t-0 md:border-l border-border/50 pt-2 md:pt-0 md:pl-4">
                            <Link
                              to={`/chamados-os/${otherOrderId}`}
                              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-secondary hover:bg-muted text-secondary-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
                            >
                              <Eye size={13} />
                              Ver Ficha da OS
                            </Link>

                            <button
                              type="button"
                              onClick={() => handleToggleAttentionPoint(link)}
                              className={cn(
                                'w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-condensed font-bold uppercase tracking-wider transition-colors border',
                                link.isAttentionPoint
                                  ? 'bg-[#FFB020]/20 text-[#FFB020] border-[#FFB020]/40 hover:bg-[#FFB020]/30'
                                  : 'bg-muted text-muted-foreground border-border hover:text-foreground',
                              )}
                            >
                              <AlertTriangle size={13} />
                              {link.isAttentionPoint
                                ? 'Remover Ponto de Atenção'
                                : 'Marcar Ponto de Atenção'}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRemoveLink(link.id)}
                              className="text-muted-foreground hover:text-[#FF5A67] text-[11px] inline-flex items-center gap-1 pt-1"
                              title="Desfazer vínculo"
                            >
                              <Unlink size={12} />
                              Desfazer Vínculo
                            </button>
                          </div>
                        </div>

                        <div className="text-[10px] text-muted-foreground/70 font-mono flex items-center justify-between pt-1 border-t border-border/40">
                          <span>Vínculo criado em: {link.createdAt}</span>
                          <span>Por: {link.createdBy}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="p-8 text-center border border-dashed border-border rounded-xl bg-muted/10 space-y-3">
                  <div className="w-10 h-10 rounded-full bg-muted text-muted-foreground flex items-center justify-center mx-auto">
                    <Link2 size={18} />
                  </div>
                  <div>
                    <h5 className="font-condensed font-bold uppercase text-sm text-foreground">
                      Nenhum Vínculo Registrado Nesta OS
                    </h5>
                    <p className="text-xs text-muted-foreground font-sans max-w-md mx-auto mt-1">
                      Você pode conectar esta ordem de serviço a outras OSs já existentes ou gerar
                      uma nova subordem (filha/relacionada) para rastreabilidade de dependências.
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsLinkingModalOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider"
                    >
                      Vincular OS Existente
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCreatedLinkRelation('filha')
                        setIsCreateLinkedOsModalOpen(true)
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
                    >
                      Criar OS Filha
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* MODAL: VINCULAR A UMA OS JÁ EXISTENTE */}
            {isLinkingModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-card text-card-foreground border border-border rounded-xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center font-bold">
                        <Link2 size={18} />
                      </div>
                      <div>
                        <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                          Criar Vínculo entre Ordens de Serviço
                        </h3>
                        <p className="text-xs text-muted-foreground font-sans">
                          Conectar {order.code} a outro chamado de manutenção
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsLinkingModalOpen(false)}
                      className="text-muted-foreground hover:text-foreground text-lg px-2"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleCreateLink} className="space-y-4 text-xs">
                    {/* OS Atual */}
                    <div className="p-3 rounded-lg bg-muted/40 border border-border/80 text-[11px] space-y-1">
                      <span className="text-muted-foreground block font-condensed uppercase font-bold text-[10px]">
                        Ordem de Serviço Atual (Referência)
                      </span>
                      <div className="font-mono font-bold text-foreground text-sm">
                        {order.code} — {order.equipment} ({order.equipmentCode})
                      </div>
                      <p className="text-muted-foreground truncate">{order.description}</p>
                    </div>

                    {/* Seleção da OS Alvo */}
                    <div>
                      <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Selecione a Ordem de Serviço Alvo *
                      </label>
                      <select
                        required
                        value={linkTargetOrderId}
                        onChange={(e) => setLinkTargetOrderId(e.target.value)}
                        className="w-full h-9 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                      >
                        <option value="">Selecione uma OS da lista...</option>
                        {availableOrdersToLink.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.code} — {o.equipmentCode} ({o.status}) | {o.description.slice(0, 45)}
                            ...
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Tipo de Relação */}
                    <div>
                      <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Tipo de Relação Funcional *
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setLinkType('pai')}
                          className={cn(
                            'p-2.5 rounded-lg border text-left transition-all text-xs space-y-0.5',
                            linkType === 'pai'
                              ? 'bg-[#E63946]/10 border-[#E63946] text-[#E63946]'
                              : 'bg-muted/40 border-border text-foreground hover:bg-muted/80',
                          )}
                        >
                          <strong className="block font-condensed font-bold uppercase">
                            Esta OS é Pai
                          </strong>
                          <span className="text-[10px] text-muted-foreground block">
                            A outra OS é uma subordem/filha
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setLinkType('filha')}
                          className={cn(
                            'p-2.5 rounded-lg border text-left transition-all text-xs space-y-0.5',
                            linkType === 'filha'
                              ? 'bg-[#E63946]/10 border-[#E63946] text-[#E63946]'
                              : 'bg-muted/40 border-border text-foreground hover:bg-muted/80',
                          )}
                        >
                          <strong className="block font-condensed font-bold uppercase">
                            Esta OS é Filha
                          </strong>
                          <span className="text-[10px] text-muted-foreground block">
                            Depende da outra OS originadora
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setLinkType('relacionada')}
                          className={cn(
                            'p-2.5 rounded-lg border text-left transition-all text-xs space-y-0.5',
                            linkType === 'relacionada'
                              ? 'bg-[#E63946]/10 border-[#E63946] text-[#E63946]'
                              : 'bg-muted/40 border-border text-foreground hover:bg-muted/80',
                          )}
                        >
                          <strong className="block font-condensed font-bold uppercase">
                            Relacionada
                          </strong>
                          <span className="text-[10px] text-muted-foreground block">
                            Serviço complementar ou simultâneo
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Justificativa / Descrição do Vínculo */}
                    <div>
                      <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Motivo / Descrição do Vínculo
                      </label>
                      <textarea
                        rows={2}
                        value={linkDescription}
                        onChange={(e) => setLinkDescription(e.target.value)}
                        placeholder="Ex: Auditoria especializada requerida após reparo de válvula primária..."
                        className="w-full p-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                      />
                    </div>

                    {/* Toggle: Marcar como Ponto de Atenção */}
                    <div className="p-3 rounded-lg bg-[#FFB020]/10 border border-[#FFB020]/30 space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={linkIsAttentionPoint}
                          onChange={(e) => setLinkIsAttentionPoint(e.target.checked)}
                          className="w-4 h-4 rounded border-border text-[#E63946] focus:ring-[#E63946]"
                        />
                        <span className="font-condensed font-bold uppercase text-xs text-[#FFB020] flex items-center gap-1">
                          <AlertTriangle size={13} />
                          Marcar esta relação como &ldquo;Ponto de Atenção&rdquo;
                        </span>
                      </label>
                      <p className="text-[11px] text-muted-foreground font-sans pl-6">
                        Evidencia visualmente que uma ordem depende criticamente da outra no Kanban,
                        lista e calendário operacional.
                      </p>

                      {linkIsAttentionPoint && (
                        <div className="pt-2 pl-6 animate-in fade-in">
                          <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-[#FFB020] mb-1">
                            Motivo / Condição do Ponto de Atenção *
                          </label>
                          <input
                            type="text"
                            required={linkIsAttentionPoint}
                            value={linkAttentionReason}
                            onChange={(e) => setLinkAttentionReason(e.target.value)}
                            placeholder="Ex: Não iniciar antes do término do bloqueio LOTO da OS principal."
                            className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                      <button
                        type="button"
                        onClick={() => setIsLinkingModalOpen(false)}
                        className="px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground text-xs font-condensed font-bold uppercase tracking-wider"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
                      >
                        <Check size={14} />
                        Confirmar Vínculo
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* MODAL: CRIAR NOVA OS DIRETAMENTE VINCULADA */}
            {isCreateLinkedOsModalOpen && (
              <OsFormModal
                isOpen={isCreateLinkedOsModalOpen}
                onClose={() => setIsCreateLinkedOsModalOpen(false)}
                onSubmit={handleCreatedLinkedOrder}
                initialEquipmentCode={order.equipmentCode}
                initialParentOrderId={order.id}
                initialParentOrderCode={order.code}
                initialLinkType={createdLinkRelation}
              />
            )}
          </div>
        )}

        {/* TAB 7: HISTÓRICO / AUDITORIA */}
        {activeTab === 'historico' && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                Trilha de Auditoria & Histórico de Eventos
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Rastreabilidade completa de todas as alterações nesta ordem (inclui consumo de peças
                e compras)
              </p>
            </div>

            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-border">
              {order.history.map((ev, index) => (
                <div key={ev.id} className="relative group">
                  {/* Timeline dot */}
                  <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-[#E63946] ring-4 ring-card" />

                  <div className="p-3 rounded-lg border border-border bg-background/50 hover:bg-muted/30 transition-colors text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <strong className="text-foreground font-semibold">{ev.action}</strong>
                        {ev.nextStatus && (
                          <span className="text-[10px] font-condensed uppercase px-1.5 py-0.2 rounded bg-muted text-foreground">
                            {ev.nextStatus}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {ev.timestamp}
                      </span>
                    </div>

                    {ev.details && (
                      <p className="text-muted-foreground font-sans text-[11px] leading-relaxed">
                        {ev.details}
                      </p>
                    )}

                    <div className="text-[10px] text-muted-foreground/80 font-sans pt-1">
                      Responsável: <span className="text-foreground">{ev.author}</span> (
                      {ev.authorRole})
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
