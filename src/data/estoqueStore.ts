// Store reativo em memória para o Estoque do PCM Dicorpo
// Compartilhado entre páginas (/estoque, DetalheOS, chamados, etc.)
import { MOCK_STOCK_ITEMS, StockItem, OSMaterial, WorkOrder } from '@/data/mockData'

export type StockMovementType =
  | 'entrada'
  | 'saida_os'
  | 'saida_manual'
  | 'ajuste_inventario'
  | 'devolucao_os'

export type ManualWithdrawalReason =
  | 'Descarte / Peça Danificada'
  | 'Testes de Bancada / Validação Técnica'
  | 'Treinamento / Capacitação'
  | 'Manutenção Predial / Infraestrutura Geral'
  | 'Empréstimo entre Unidades / Almoxarifados'
  | 'Ajuste Físico de Almoxarifado'
  | 'Sobressalente para Projeto Especial'
  | 'Outro Motivo'

export interface StockMovement {
  id: string
  timestamp: string // DD/MM/AAAA HH:mm
  type: StockMovementType
  itemId: string
  itemCode: string
  itemName: string
  quantity: number
  unit: string
  previousQuantity: number
  remainingQuantity: number
  // Rastreabilidade por OS, Ativo, Usuário e Saída Manual
  workOrderId?: string
  workOrderCode?: string
  equipmentId?: string
  equipmentCode?: string
  equipmentName?: string
  technicianUser: string
  userRole?: string
  reason?: string
  notes?: string
  // Destinatário ou centro de custo / setor destino para saídas manuais
  destinationSector?: string
}

export type PurchaseRequestStatus =
  | 'Pendente Almoxarifado'
  | 'Em Cotação'
  | 'Aprovada'
  | 'Pedido Emitido'
  | 'Entregue'
  | 'Cancelada'

export type PurchasePriority = 'Crítica' | 'Alta' | 'Média' | 'Baixa'

export interface PurchaseRequest {
  id: string
  code: string // ex: SC-2024-001
  createdAt: string
  itemId?: string
  itemCode: string
  itemName: string
  quantity: number
  unit: string
  reason: string
  priority: PurchasePriority
  status: PurchaseRequestStatus
  requesterUser: string
  requesterRole: string
  // Vínculo rastreável com a OS e o Ativo
  workOrderId?: string
  workOrderCode?: string
  equipmentCode?: string
  equipmentName?: string
  estimatedUnitCost?: number
  requiredByDate?: string
  notes?: string
}

// Movimentações iniciais mockadas para histórico
const INITIAL_MOVEMENTS: StockMovement[] = [
  {
    id: 'mov-1',
    timestamp: '03/09/2024 14:15',
    type: 'saida_os',
    itemId: 'st-5',
    itemCode: 'VED-ORING-KIT',
    itemName: 'Kit O-Rings NBR Diversos Tamanhos',
    quantity: 1,
    unit: 'kits',
    previousQuantity: 13,
    remainingQuantity: 12,
    workOrderId: 'os-148',
    workOrderCode: 'OS-2024-0148',
    equipmentCode: 'INJ-001',
    equipmentName: 'Injetora Termoplástica 01',
    technicianUser: 'Lucas Pereira',
    userRole: 'Eletrotécnico',
    notes: 'Substituição de vedações no cabeçote de injeção',
  },
  {
    id: 'mov-manual-1',
    timestamp: '02/09/2024 16:20',
    type: 'saida_manual',
    itemId: 'st-3',
    itemCode: 'VALV-DIR-24V',
    itemName: 'Válvula Direcional Solenoide 24V',
    quantity: 1,
    unit: 'un',
    previousQuantity: 2,
    remainingQuantity: 1,
    technicianUser: 'Valdir Santos',
    userRole: 'Almoxarife Líder',
    reason:
      'Testes de Bancada / Validação Técnica — Verificação de vazamento interno no laboratório',
    destinationSector: 'Laboratório Hidráulico',
    notes: 'Item direcionado para teste em bancada de testes de pressão',
  },
  {
    id: 'mov-2',
    timestamp: '03/09/2024 14:30',
    type: 'saida_os',
    itemId: 'st-1',
    itemCode: 'ROL-7008-C',
    itemName: 'Rolamento de Contato Angular 7008-C',
    quantity: 1,
    unit: 'un',
    previousQuantity: 4,
    remainingQuantity: 3,
    workOrderId: 'os-145',
    workOrderCode: 'OS-2024-0145',
    equipmentCode: 'TNC-002',
    equipmentName: 'Torno CNC 02',
    technicianUser: 'Roberto Santos',
    userRole: 'Técnico Mecatrônico',
    notes: 'Aplicação no fuso secundário',
  },
  {
    id: 'mov-3',
    timestamp: '01/09/2024 09:30',
    type: 'entrada',
    itemId: 'st-4',
    itemCode: 'DISJ-3P-63A',
    itemName: 'Disjuntor Motor Tripolar 63A',
    quantity: 8,
    unit: 'un',
    previousQuantity: 0,
    remainingQuantity: 8,
    technicianUser: 'Valdir Santos',
    userRole: 'Almoxarife Líder',
    notes: 'Recebimento NF-e 44521 - Fornecedor Siemens Brasil',
  },
  {
    id: 'mov-4',
    timestamp: '28/08/2024 11:00',
    type: 'entrada',
    itemId: 'st-2',
    itemCode: 'LUB-ISO-68',
    itemName: 'Óleo Hidráulico ISO VG 68 (Tambor)',
    quantity: 2,
    unit: 'tambores',
    previousQuantity: 2,
    remainingQuantity: 4,
    technicianUser: 'Valdir Santos',
    userRole: 'Almoxarife Líder',
    notes: 'Reposição quinzenal de estoque estratégico de fluidos',
  },
]

// Solicitações de compra iniciais
const INITIAL_PURCHASE_REQUESTS: PurchaseRequest[] = [
  {
    id: 'sc-1',
    code: 'SC-2024-0042',
    createdAt: '03/09/2024 16:45',
    itemId: 'st-1',
    itemCode: 'ROL-7008-C',
    itemName: 'Rolamento de Contato Angular 7008-C (NSK Superprecisão)',
    quantity: 4,
    unit: 'un',
    reason: 'Saldo crítico em estoque (3 un) com consumo aberto na OS-2024-0145',
    priority: 'Alta',
    status: 'Em Cotação',
    requesterUser: 'Roberto Santos',
    requesterRole: 'Técnico Mecatrônico',
    workOrderId: 'os-145',
    workOrderCode: 'OS-2024-0145',
    equipmentCode: 'TNC-002',
    equipmentName: 'Torno CNC Usinagem 02',
    estimatedUnitCost: 890,
    requiredByDate: '06/09/2024',
    notes: 'Especificação NSK-7008-CTYNSULP4 para fuso de alta rotação.',
  },
  {
    id: 'sc-2',
    code: 'SC-2024-0043',
    createdAt: '04/09/2024 08:35',
    itemId: 'st-3',
    itemCode: 'VALV-DIR-24V',
    itemName: 'Válvula Direcional Solenoide 24V DC Rexroth',
    quantity: 3,
    unit: 'un',
    reason: 'Reposição de item de alta criticidade e estoque abaixo do mínimo',
    priority: 'Crítica',
    status: 'Pendente Almoxarifado',
    requesterUser: 'Marcos Almeida',
    requesterRole: 'Operador / Produção',
    workOrderId: 'os-147',
    workOrderCode: 'OS-2024-0147',
    equipmentCode: 'PRE-003',
    equipmentName: 'Prensa Hidráulica 300T',
    estimatedUnitCost: 650,
    requiredByDate: '05/09/2024',
    notes: 'Emergência para garantir linha 1 de estampagem desobstruída.',
  },
]

// State holder singleton
class StockStore {
  private items: StockItem[] = [...MOCK_STOCK_ITEMS]
  private movements: StockMovement[] = [...INITIAL_MOVEMENTS]
  private purchaseRequests: PurchaseRequest[] = [...INITIAL_PURCHASE_REQUESTS]
  private listeners: Set<() => void> = new Set()

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify() {
    this.listeners.forEach((l) => l())
  }

  getItems(): StockItem[] {
    return [...this.items]
  }

  getItemById(id: string): StockItem | undefined {
    return this.items.find((i) => i.id === id)
  }

  getItemByCode(code: string): StockItem | undefined {
    return this.items.find((i) => i.code.toLowerCase() === code.toLowerCase())
  }

  getMovements(): StockMovement[] {
    return [...this.movements]
  }

  getMovementsByOS(workOrderCodeOrId: string): StockMovement[] {
    return this.movements.filter(
      (m) =>
        m.workOrderId === workOrderCodeOrId ||
        m.workOrderCode?.toLowerCase() === workOrderCodeOrId.toLowerCase(),
    )
  }

  getMovementsByEquipment(equipmentCode: string): StockMovement[] {
    return this.movements.filter(
      (m) => m.equipmentCode?.toLowerCase() === equipmentCode.toLowerCase(),
    )
  }

  getPurchaseRequests(): PurchaseRequest[] {
    return [...this.purchaseRequests]
  }

  getPurchaseRequestsByOS(workOrderCodeOrId: string): PurchaseRequest[] {
    return this.purchaseRequests.filter(
      (p) =>
        p.workOrderId === workOrderCodeOrId ||
        p.workOrderCode?.toLowerCase() === workOrderCodeOrId.toLowerCase(),
    )
  }

  // Helper para recalcular status com base no saldo vs saldo mínimo
  private computeItemStatus(qty: number, minQty: number): 'normal' | 'low' | 'critical' {
    if (qty <= 0 || qty <= minQty * 0.5) return 'critical'
    if (qty <= minQty) return 'low'
    return 'normal'
  }

  private getFormattedNow(): string {
    const now = new Date()
    return `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
  }

  // 1. Retirada de Estoque diretamente para uma Ordem de Serviço
  withdrawItemForOS(params: {
    itemCodeOrId: string
    quantity: number
    workOrder: WorkOrder
    technicianUser: string
    userRole?: string
    notes?: string
  }): { success: boolean; movement?: StockMovement; error?: string; remainingQty?: number } {
    const itemIndex = this.items.findIndex(
      (i) => i.id === params.itemCodeOrId || i.code === params.itemCodeOrId,
    )

    if (itemIndex === -1) {
      return { success: false, error: 'Item de estoque não encontrado.' }
    }

    const item = this.items[itemIndex]
    const qty = Number(params.quantity) || 1

    if (qty <= 0) {
      return { success: false, error: 'Quantidade informada deve ser maior que zero.' }
    }

    if (item.quantity < qty) {
      return {
        success: false,
        error: `Saldo insuficiente em estoque! Saldo disponível: ${item.quantity} ${item.unit}. Quantidade requisitada: ${qty} ${item.unit}.`,
      }
    }

    const prevQty = item.quantity
    const remainingQty = prevQty - qty
    const updatedStatus = this.computeItemStatus(remainingQty, item.minQuantity)

    // Atualiza o item
    this.items[itemIndex] = {
      ...item,
      quantity: remainingQty,
      status: updatedStatus,
    }

    // Registra a movimentação com rastreabilidade completa
    const newMovement: StockMovement = {
      id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: this.getFormattedNow(),
      type: 'saida_os',
      itemId: item.id,
      itemCode: item.code,
      itemName: item.name,
      quantity: qty,
      unit: item.unit,
      previousQuantity: prevQty,
      remainingQuantity: remainingQty,
      workOrderId: params.workOrder.id,
      workOrderCode: params.workOrder.code,
      equipmentId: params.workOrder.equipmentCode,
      equipmentCode: params.workOrder.equipmentCode,
      equipmentName: params.workOrder.equipment,
      technicianUser: params.technicianUser,
      userRole: params.userRole || 'Técnico de Manutenção',
      notes: params.notes || `Retirada direta para aplicação na OS ${params.workOrder.code}`,
    }

    this.movements.unshift(newMovement)
    this.notify()

    return {
      success: true,
      movement: newMovement,
      remainingQty,
    }
  }

  // 2. Registro de Entrada de Peça / Reposição
  registerStockEntry(params: {
    itemCodeOrId: string
    quantity: number
    technicianUser: string
    userRole?: string
    notes?: string
  }): { success: boolean; movement?: StockMovement; error?: string } {
    const itemIndex = this.items.findIndex(
      (i) => i.id === params.itemCodeOrId || i.code === params.itemCodeOrId,
    )

    if (itemIndex === -1) {
      return { success: false, error: 'Item não encontrado.' }
    }

    const item = this.items[itemIndex]
    const qty = Number(params.quantity) || 1
    const prevQty = item.quantity
    const remainingQty = prevQty + qty
    const updatedStatus = this.computeItemStatus(remainingQty, item.minQuantity)
    const nowFormatted = this.getFormattedNow()

    this.items[itemIndex] = {
      ...item,
      quantity: remainingQty,
      status: updatedStatus,
      lastRestock: nowFormatted.split(' ')[0],
    }

    const newMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      timestamp: nowFormatted,
      type: 'entrada',
      itemId: item.id,
      itemCode: item.code,
      itemName: item.name,
      quantity: qty,
      unit: item.unit,
      previousQuantity: prevQty,
      remainingQuantity: remainingQty,
      technicianUser: params.technicianUser,
      userRole: params.userRole || 'Almoxarife',
      notes: params.notes || 'Entrada manual de reposição',
    }

    this.movements.unshift(newMovement)
    this.notify()

    return { success: true, movement: newMovement }
  }

  // 2.1 Registro de Saída Manual de Peça (fora do fluxo de uma OS)
  registerManualStockWithdrawal(params: {
    itemCodeOrId: string
    quantity: number
    technicianUser: string
    userRole?: string
    reason: string
    destinationSector?: string
    notes?: string
  }): {
    success: boolean
    movement?: StockMovement
    error?: string
    remainingQty?: number
    isBelowMin?: boolean
    item?: StockItem
  } {
    const itemIndex = this.items.findIndex(
      (i) =>
        i.id === params.itemCodeOrId || i.code.toLowerCase() === params.itemCodeOrId.toLowerCase(),
    )

    if (itemIndex === -1) {
      return { success: false, error: 'Item de estoque não encontrado.' }
    }

    const item = this.items[itemIndex]
    const qty = Number(params.quantity) || 0

    if (qty <= 0) {
      return { success: false, error: 'A quantidade para saída manual deve ser maior que zero.' }
    }

    if (item.quantity < qty) {
      return {
        success: false,
        error: `Saldo insuficiente em estoque! Saldo disponível: ${item.quantity} ${item.unit}. Quantidade solicitada: ${qty} ${item.unit}.`,
      }
    }

    if (!params.reason?.trim()) {
      return { success: false, error: 'Informe o motivo da saída manual.' }
    }

    if (!params.technicianUser?.trim()) {
      return { success: false, error: 'Informe o responsável pela movimentação.' }
    }

    const prevQty = item.quantity
    const remainingQty = prevQty - qty
    const updatedStatus = this.computeItemStatus(remainingQty, item.minQuantity)
    const isBelowMin = remainingQty <= item.minQuantity

    // Atualiza o item de estoque
    const updatedItem: StockItem = {
      ...item,
      quantity: remainingQty,
      status: updatedStatus,
    }
    this.items[itemIndex] = updatedItem

    // Registra a movimentação com rastreabilidade completa
    const newMovement: StockMovement = {
      id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: this.getFormattedNow(),
      type: 'saida_manual',
      itemId: item.id,
      itemCode: item.code,
      itemName: item.name,
      quantity: qty,
      unit: item.unit,
      previousQuantity: prevQty,
      remainingQuantity: remainingQty,
      technicianUser: params.technicianUser.trim(),
      userRole: params.userRole || 'Almoxarifado / Manutenção',
      reason: params.reason.trim(),
      destinationSector: params.destinationSector?.trim() || undefined,
      notes: params.notes?.trim() || `Saída manual avulsa: ${params.reason.trim()}`,
    }

    this.movements.unshift(newMovement)
    this.notify()

    return {
      success: true,
      movement: newMovement,
      remainingQty,
      isBelowMin,
      item: updatedItem,
    }
  }

  // 3. Cadastrar Novo Item no Estoque
  addNewStockItem(newItem: Omit<StockItem, 'id' | 'status' | 'lastRestock'>): StockItem {
    const id = `st-${Date.now()}`
    const status = this.computeItemStatus(newItem.quantity, newItem.minQuantity)
    const item: StockItem = {
      ...newItem,
      id,
      status,
      lastRestock: this.getFormattedNow().split(' ')[0],
    }

    this.items.push(item)

    if (newItem.quantity > 0) {
      this.movements.unshift({
        id: `mov-${Date.now()}`,
        timestamp: this.getFormattedNow(),
        type: 'entrada',
        itemId: item.id,
        itemCode: item.code,
        itemName: item.name,
        quantity: newItem.quantity,
        unit: newItem.unit,
        previousQuantity: 0,
        remainingQuantity: newItem.quantity,
        technicianUser: 'Valdir Santos',
        userRole: 'Almoxarife Líder',
        notes: 'Cadastro inicial de novo item no almoxarifado',
      })
    }

    this.notify()
    return item
  }

  // 3.1 Importação em Lote de Peças / Sobressalentes (Upsert por Código)
  importStockItems(
    rows: Array<{
      code: string
      name: string
      category: StockItem['category']
      quantity: number
      minQuantity: number
      unit: string
      location: string
      lastRestock?: string
    }>,
  ): { importedCount: number; updatedCount: number; newItems: StockItem[] } {
    let importedCount = 0
    let updatedCount = 0
    const newItems: StockItem[] = []
    const nowFormatted = this.getFormattedNow()

    rows.forEach((row) => {
      const cleanCode = row.code.trim().toUpperCase()
      const existingIdx = this.items.findIndex((i) => i.code.trim().toUpperCase() === cleanCode)

      const status = this.computeItemStatus(row.quantity, row.minQuantity)

      if (existingIdx >= 0) {
        // Atualiza item existente
        const existing = this.items[existingIdx]
        const prevQty = existing.quantity
        this.items[existingIdx] = {
          ...existing,
          name: row.name.trim(),
          category: row.category,
          quantity: row.quantity,
          minQuantity: row.minQuantity,
          unit: row.unit.trim().toLowerCase(),
          location: row.location.trim(),
          status,
          lastRestock: row.lastRestock || nowFormatted.split(' ')[0],
        }
        updatedCount++

        // Se houve acréscimo de saldo, gera registro de movimentação de entrada
        if (row.quantity > prevQty) {
          this.movements.unshift({
            id: `mov-import-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            timestamp: nowFormatted,
            type: 'entrada',
            itemId: existing.id,
            itemCode: cleanCode,
            itemName: row.name.trim(),
            quantity: row.quantity - prevQty,
            unit: row.unit,
            previousQuantity: prevQty,
            remainingQuantity: row.quantity,
            technicianUser: 'Importação Excel',
            userRole: 'Sistema PCM',
            notes: `Atualização de saldo físico via importação de planilha (.xlsx)`,
          })
        }
      } else {
        // Cadastra novo item
        const newItem: StockItem = {
          id: `st-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          code: cleanCode,
          name: row.name.trim(),
          category: row.category,
          quantity: row.quantity,
          minQuantity: row.minQuantity,
          unit: row.unit.trim().toLowerCase(),
          location: row.location.trim(),
          status,
          lastRestock: row.lastRestock || nowFormatted.split(' ')[0],
        }

        this.items.push(newItem)
        newItems.push(newItem)
        importedCount++

        if (newItem.quantity > 0) {
          this.movements.unshift({
            id: `mov-import-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            timestamp: nowFormatted,
            type: 'entrada',
            itemId: newItem.id,
            itemCode: newItem.code,
            itemName: newItem.name,
            quantity: newItem.quantity,
            unit: newItem.unit,
            previousQuantity: 0,
            remainingQuantity: newItem.quantity,
            technicianUser: 'Importação Excel',
            userRole: 'Sistema PCM',
            notes: 'Cadastro inicial de peça via importação de planilha (.xlsx)',
          })
        }
      }
    })

    this.notify()
    return { importedCount, updatedCount, newItems }
  }

  // 4. Solicitação de Compra Direta a partir da OS ou Almoxarifado
  createPurchaseRequest(params: {
    itemCode?: string
    itemName: string
    quantity: number
    unit: string
    reason: string
    priority: PurchasePriority
    requesterUser: string
    requesterRole?: string
    workOrder?: WorkOrder
    requiredByDate?: string
    notes?: string
    estimatedUnitCost?: number
  }): PurchaseRequest {
    const seq = this.purchaseRequests.length + 42
    const code = `SC-2024-${seq.toString().padStart(4, '0')}`

    const linkedItem = params.itemCode
      ? this.items.find((i) => i.code.toLowerCase() === params.itemCode?.toLowerCase())
      : undefined

    const newReq: PurchaseRequest = {
      id: `sc-${Date.now()}`,
      code,
      createdAt: this.getFormattedNow(),
      itemId: linkedItem?.id,
      itemCode: params.itemCode || linkedItem?.code || 'NOVO-ITEM',
      itemName: params.itemName || linkedItem?.name || 'Material Especial Solicitado',
      quantity: Number(params.quantity) || 1,
      unit: params.unit || linkedItem?.unit || 'un',
      reason: params.reason,
      priority: params.priority,
      status: 'Pendente Almoxarifado',
      requesterUser: params.requesterUser,
      requesterRole: params.requesterRole || 'Técnico de Manutenção',
      workOrderId: params.workOrder?.id,
      workOrderCode: params.workOrder?.code,
      equipmentCode: params.workOrder?.equipmentCode,
      equipmentName: params.workOrder?.equipment,
      estimatedUnitCost: params.estimatedUnitCost,
      requiredByDate: params.requiredByDate,
      notes: params.notes,
    }

    this.purchaseRequests.unshift(newReq)
    this.notify()
    return newReq
  }

  // 5. Atualizar Status de Solicitação de Compra
  updatePurchaseRequestStatus(id: string, newStatus: PurchaseRequestStatus): boolean {
    const idx = this.purchaseRequests.findIndex((r) => r.id === id)
    if (idx === -1) return false

    this.purchaseRequests[idx] = {
      ...this.purchaseRequests[idx],
      status: newStatus,
    }

    this.notify()
    return true
  }
}

export const stockStore = new StockStore()
