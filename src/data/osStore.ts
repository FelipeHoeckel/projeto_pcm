// ============================================================================
// Store reativo em memória para Ordens de Serviço e Vínculos entre OS (PCM Dicorpo)
// ============================================================================
import {
  MOCK_WORK_ORDERS,
  WorkOrder,
  OSLink,
  OSAttentionPoint,
  OSLinkType,
  OSStatus,
} from '@/data/mockData'

// Links iniciais de demonstração técnica rica no sistema
const INITIAL_LINKS: OSLink[] = [
  // Exemplo 1: OS-2024-0147 (Vazamento hidráulico severo - PAI, Em Andamento) gerou OS-2024-0153 (Auditoria Hidráulica 250 Bar - FILHA, Aberta)
  {
    id: 'link-147-153',
    sourceOrderId: 'os-147',
    sourceOrderCode: 'OS-2024-0147',
    targetOrderId: 'os-153',
    targetOrderCode: 'OS-2024-0153',
    type: 'pai', // os-147 é Pai de os-153 (os-153 é Filha de os-147)
    description:
      'OS Pai de contenção emergencial que originou auditoria técnica especializada externa no sistema de 250 bar.',
    createdAt: '04/09/2024 09:10',
    createdBy: 'Marcos Almeida',
    isAttentionPoint: true,
    attentionReason:
      'A auditoria da Hidrotec (OS-2024-0153) depende dos reparos e despressurização da válvula principal.',
  },
  // Exemplo 1b: OS-2024-0147 (Em Andamento no PRE-003) com OS-2024-0154 (Preventiva Semanal Aberta no PRE-003)
  {
    id: 'link-147-154',
    sourceOrderId: 'os-147',
    sourceOrderCode: 'OS-2024-0147',
    targetOrderId: 'os-154',
    targetOrderCode: 'OS-2024-0154',
    type: 'relacionada',
    description:
      'Inspeção preventiva semanal da prensa relacionada aos reparos de vedação em execução.',
    createdAt: '04/09/2024 08:30',
    createdBy: 'Lucas Pereira',
    isAttentionPoint: true,
    attentionReason:
      'Aguardar o término da OS-2024-0147 para iniciar os testes preventivos de pressão.',
  },
  // Exemplo 2: OS-2024-0145 (Torno CNC fuso Z) tem como filha OS-2024-0155 (Preditiva Vibração FFT)
  {
    id: 'link-145-155',
    sourceOrderId: 'os-145',
    sourceOrderCode: 'OS-2024-0145',
    targetOrderId: 'os-155',
    targetOrderCode: 'OS-2024-0155',
    type: 'pai',
    description:
      'Após troca de rolamento 7008-C, realizar medição espectral de vibração para homologação da precisão.',
    createdAt: '03/09/2024 17:50',
    createdBy: 'Roberto Santos',
    isAttentionPoint: true,
    attentionReason:
      'Não liberar o torno para produção antes da análise FFT validar nível de vibração < 1.2 mm/s.',
  },
  // Exemplo 3: OS-2024-0143 (Caldeira NR-13) é Relacionada com OS-2024-0151 (Calibração de Válvulas NR-13)
  {
    id: 'link-143-151',
    sourceOrderId: 'os-143',
    sourceOrderCode: 'OS-2024-0143',
    targetOrderId: 'os-151',
    targetOrderCode: 'OS-2024-0151',
    type: 'relacionada',
    description:
      'Serviços complementares de conformidade com prontuário NR-13 do mesmo vaso sob pressão.',
    createdAt: '03/09/2024 11:15',
    createdBy: 'Carlos Mendes',
    isAttentionPoint: false,
  },
  // Exemplo 4: OS-2024-0146 (Compressor alarme térmico) com OS-2024-0149 (Subestação) como ponto de atenção
  {
    id: 'link-146-149',
    sourceOrderId: 'os-146',
    sourceOrderCode: 'OS-2024-0146',
    targetOrderId: 'os-149',
    targetOrderCode: 'OS-2024-0149',
    type: 'relacionada',
    description:
      'Picos de tensão na subestação podem estar relacionados ao superaquecimento do motor do compressor.',
    createdAt: '04/09/2024 08:20',
    createdBy: 'Carlos Mendes',
    isAttentionPoint: true,
    attentionReason:
      'Checar se a flutuação térmica coincide com o teste de carga da subestação elétrica.',
  },
]

class OsStore {
  private orders: WorkOrder[] = [...MOCK_WORK_ORDERS]
  private links: OSLink[] = [...INITIAL_LINKS]
  private listeners: Set<() => void> = new Set()

  constructor() {
    this.hydrateOrdersWithLinks()
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify() {
    this.hydrateOrdersWithLinks()
    this.listeners.forEach((l) => l())
  }

  private hydrateOrdersWithLinks() {
    // Popula referências bidirecionais calculadas sem duplicar dados estruturais
    this.orders = this.orders.map((order) => {
      const orderLinks = this.getLinksForOrder(order.id)
      const isAttPoint = this.links.some(
        (l) =>
          (l.sourceOrderId === order.id || l.targetOrderId === order.id) &&
          Boolean(l.isAttentionPoint),
      )
      const parentLink = this.links.find((l) => l.targetOrderId === order.id && l.type === 'pai')
      const childrenLinks = this.links.filter(
        (l) => l.sourceOrderId === order.id && l.type === 'pai',
      )

      return {
        ...order,
        links: orderLinks,
        isAttentionPoint: isAttPoint,
        parentOrderId: parentLink ? parentLink.sourceOrderId : order.parentOrderId,
        parentOrderCode: parentLink ? parentLink.sourceOrderCode : order.parentOrderCode,
        childOrderIds: childrenLinks.map((c) => c.targetOrderId),
      }
    })
  }

  public getOrders(): WorkOrder[] {
    return [...this.orders]
  }

  public getOrderById(id: string): WorkOrder | undefined {
    return this.orders.find((o) => o.id === id || o.code.toLowerCase() === id.toLowerCase())
  }

  public getAllLinks(): OSLink[] {
    return [...this.links]
  }

  /**
   * Retorna todos os vínculos nos quais a OS participa (como origem ou destino).
   * Normaliza o tipo em relação à OS atual:
   * Se a OS é target de um link 'pai', para ela a relação com o source é 'filha'.
   */
  public getLinksForOrder(orderId: string): OSLink[] {
    const rawLinks = this.links.filter(
      (l) => l.sourceOrderId === orderId || l.targetOrderId === orderId,
    )
    return rawLinks.map((l) => {
      if (l.targetOrderId === orderId && l.type === 'pai') {
        // Para o target, o tipo invertido é filha
        return {
          ...l,
          type: 'filha' as OSLinkType,
        }
      }
      return l
    })
  }

  /**
   * Retorna os pontos de atenção vinculados a uma OS (tanto como causa como como alerta).
   */
  public getAttentionPointsForOrder(orderId: string): OSAttentionPoint[] {
    const points: OSAttentionPoint[] = []
    this.links.forEach((link) => {
      if (!link.isAttentionPoint) return

      if (link.sourceOrderId === orderId) {
        const targetOrder = this.orders.find((o) => o.id === link.targetOrderId)
        points.push({
          id: `att-${link.id}`,
          linkId: link.id,
          targetOrderId: link.targetOrderId,
          targetOrderCode: link.targetOrderCode,
          targetOrderTitle: targetOrder ? targetOrder.description : 'Ordem Vinculada',
          targetOrderStatus: targetOrder?.status,
          targetEquipment: targetOrder?.equipment,
          reason:
            link.attentionReason ||
            'Ordem de serviço marcada como ponto de atenção para este fluxo.',
          direction: 'impacta', // esta OS impacta a target
          createdAt: link.createdAt,
          createdBy: link.createdBy,
        })
      } else if (link.targetOrderId === orderId) {
        const sourceOrder = this.orders.find((o) => o.id === link.sourceOrderId)
        points.push({
          id: `att-${link.id}`,
          linkId: link.id,
          targetOrderId: link.sourceOrderId,
          targetOrderCode: link.sourceOrderCode,
          targetOrderTitle: sourceOrder ? sourceOrder.description : 'Ordem de Origem',
          targetOrderStatus: sourceOrder?.status,
          targetEquipment: sourceOrder?.equipment,
          reason: link.attentionReason || 'Esta OS depende ou é ponto crítico da OS referenciada.',
          direction: 'depende_de', // esta OS depende da source
          createdAt: link.createdAt,
          createdBy: link.createdBy,
        })
      }
    })
    return points
  }

  /**
   * Adiciona ou cria um novo vínculo entre duas ordens de serviço.
   */
  public addLink(params: {
    sourceOrderId: string
    targetOrderId: string
    type: OSLinkType
    description?: string
    isAttentionPoint?: boolean
    attentionReason?: string
    authorName?: string
  }): { success: boolean; link?: OSLink; error?: string } {
    if (params.sourceOrderId === params.targetOrderId) {
      return { success: false, error: 'Uma Ordem de Serviço não pode ser vinculada a ela mesma.' }
    }

    const source = this.getOrderById(params.sourceOrderId)
    const target = this.getOrderById(params.targetOrderId)

    if (!source || !target) {
      return { success: false, error: 'Uma das Ordens de Serviço não foi encontrada.' }
    }

    // Verifica se já existe vínculo entre as duas
    const existing = this.links.find(
      (l) =>
        (l.sourceOrderId === source.id && l.targetOrderId === target.id) ||
        (l.sourceOrderId === target.id && l.targetOrderId === source.id),
    )

    if (existing) {
      return {
        success: false,
        error: `Já existe um vínculo registrado entre ${source.code} e ${target.code}.`,
      }
    }

    const now = new Date()
    const nowStr = `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
    const author = params.authorName || 'Operador PCM'

    // Ajusta direção se o tipo selecionado for 'filha':
    // Se o usuário selecionou 'source é Filha de target', então o sourceOrder vira o target do link 'pai'.
    let canonicalSourceId = source.id
    let canonicalSourceCode = source.code
    let canonicalTargetId = target.id
    let canonicalTargetCode = target.code
    let canonicalType: OSLinkType = params.type

    if (params.type === 'filha') {
      canonicalSourceId = target.id
      canonicalSourceCode = target.code
      canonicalTargetId = source.id
      canonicalTargetCode = source.code
      canonicalType = 'pai'
    }

    const newLink: OSLink = {
      id: `link-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      sourceOrderId: canonicalSourceId,
      sourceOrderCode: canonicalSourceCode,
      targetOrderId: canonicalTargetId,
      targetOrderCode: canonicalTargetCode,
      type: canonicalType,
      description: params.description?.trim(),
      isAttentionPoint: Boolean(params.isAttentionPoint),
      attentionReason: params.attentionReason?.trim(),
      createdAt: nowStr,
      createdBy: author,
    }

    this.links.unshift(newLink)

    // Adiciona evento ao histórico de ambas as ordens para garantir trilha de auditoria
    const typeLabel =
      params.type === 'pai'
        ? 'OS Pai / Filha'
        : params.type === 'filha'
          ? 'OS Filha / Subordem'
          : 'OS Relacionada'

    const attLabel = params.isAttentionPoint ? ' [PONTO DE ATENÇÃO ⚠️]' : ''

    const histSource = {
      id: `hist-link-${Date.now()}-1`,
      timestamp: nowStr,
      author: author,
      authorRole: 'PCM Dicorpo',
      action: `Vínculo Criado com ${target.code}`,
      details: `Vínculo de manutenção (${typeLabel})${attLabel} estabelecido com ${target.code} (${target.equipment}). Motivo: ${params.description || 'Rastreabilidade operacional.'}${params.attentionReason ? ` | Atenção: ${params.attentionReason}` : ''}`,
    }

    const histTarget = {
      id: `hist-link-${Date.now()}-2`,
      timestamp: nowStr,
      author: author,
      authorRole: 'PCM Dicorpo',
      action: `Vínculo Criado com ${source.code}`,
      details: `Vínculo de manutenção (${typeLabel})${attLabel} estabelecido com ${source.code} (${source.equipment}). Motivo: ${params.description || 'Rastreabilidade operacional.'}${params.attentionReason ? ` | Atenção: ${params.attentionReason}` : ''}`,
    }

    source.history = [histSource, ...source.history]
    target.history = [histTarget, ...target.history]

    this.notify()
    return { success: true, link: newLink }
  }

  /**
   * Atualiza ou remove a marcação de ponto de atenção de um vínculo existente.
   */
  public toggleAttentionPoint(
    linkId: string,
    isAttention: boolean,
    reason?: string,
    authorName?: string,
  ): boolean {
    const linkIndex = this.links.findIndex((l) => l.id === linkId)
    if (linkIndex === -1) return false

    const link = this.links[linkIndex]
    const now = new Date()
    const nowStr = `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
    const author = authorName || 'Operador PCM'

    this.links[linkIndex] = {
      ...link,
      isAttentionPoint: isAttention,
      attentionReason: isAttention ? reason || link.attentionReason : undefined,
    }

    // Registra no histórico
    const source = this.getOrderById(link.sourceOrderId)
    const target = this.getOrderById(link.targetOrderId)
    const actionText = isAttention
      ? `Marcado como Ponto de Atenção ⚠️ (${link.sourceOrderCode} ↔ ${link.targetOrderCode})`
      : `Ponto de Atenção Removido (${link.sourceOrderCode} ↔ ${link.targetOrderCode})`

    const detailsText = isAttention
      ? `A dependência entre as ordens foi classificada como ponto de atenção crítico: "${reason || 'Atenção operacional requerida.'}".`
      : `O alerta de ponto de atenção foi desmarcado por ${author}.`

    if (source) {
      source.history = [
        {
          id: `hist-att-${Date.now()}-1`,
          timestamp: nowStr,
          author,
          authorRole: 'PCM Dicorpo',
          action: actionText,
          details: detailsText,
        },
        ...source.history,
      ]
    }

    if (target) {
      target.history = [
        {
          id: `hist-att-${Date.now()}-2`,
          timestamp: nowStr,
          author,
          authorRole: 'PCM Dicorpo',
          action: actionText,
          details: detailsText,
        },
        ...target.history,
      ]
    }

    this.notify()
    return true
  }

  /**
   * Remove um vínculo entre OS.
   */
  public removeLink(linkId: string, authorName?: string): boolean {
    const link = this.links.find((l) => l.id === linkId)
    if (!link) return false

    const now = new Date()
    const nowStr = `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
    const author = authorName || 'Operador PCM'

    const source = this.getOrderById(link.sourceOrderId)
    const target = this.getOrderById(link.targetOrderId)

    if (source) {
      source.history = [
        {
          id: `hist-unlink-${Date.now()}-1`,
          timestamp: nowStr,
          author,
          authorRole: 'PCM Dicorpo',
          action: `Vínculo Removido com ${link.targetOrderCode}`,
          details: `O vínculo de manutenção com ${link.targetOrderCode} foi desfeito.`,
        },
        ...source.history,
      ]
    }

    if (target) {
      target.history = [
        {
          id: `hist-unlink-${Date.now()}-2`,
          timestamp: nowStr,
          author,
          authorRole: 'PCM Dicorpo',
          action: `Vínculo Removido com ${link.sourceOrderCode}`,
          details: `O vínculo de manutenção com ${link.sourceOrderCode} foi desfeito.`,
        },
        ...target.history,
      ]
    }

    this.links = this.links.filter((l) => l.id !== linkId)
    this.notify()
    return true
  }

  /**
   * Cria uma nova OS e opcionalmente já cria o vínculo com uma OS existente (Pai, Filha, Relacionada ou Ponto de Atenção).
   */
  public createOrder(
    newOrder: WorkOrder,
    linkedWith?: {
      targetOrderId: string
      type: OSLinkType
      description?: string
      isAttentionPoint?: boolean
      attentionReason?: string
    },
  ): WorkOrder {
    this.orders.unshift(newOrder)

    if (linkedWith && linkedWith.targetOrderId) {
      this.addLink({
        sourceOrderId: linkedWith.type === 'filha' ? linkedWith.targetOrderId : newOrder.id,
        targetOrderId: linkedWith.type === 'filha' ? newOrder.id : linkedWith.targetOrderId,
        type: linkedWith.type === 'filha' ? 'pai' : linkedWith.type,
        description:
          linkedWith.description || `Criada a partir do fluxo da OS ${linkedWith.targetOrderId}`,
        isAttentionPoint: linkedWith.isAttentionPoint,
        attentionReason: linkedWith.attentionReason,
        authorName: newOrder.requester || 'Operador PCM',
      })
    }

    this.notify()
    return newOrder
  }

  /**
   * Atualiza uma OS existente.
   */
  public updateOrder(updated: WorkOrder): void {
    const idx = this.orders.findIndex((o) => o.id === updated.id)
    if (idx !== -1) {
      this.orders[idx] = updated
      this.notify()
    }
  }

  /**
   * Altera o status da OS e propaga avisos para dependências vinculadas se houver ponto de atenção.
   */
  public changeStatus(
    orderId: string,
    newStatus: OSStatus,
    authorName?: string,
  ): WorkOrder | undefined {
    const order = this.getOrderById(orderId)
    if (!order) return undefined

    const oldStatus = order.status
    const now = new Date()
    const nowStr = `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
    const author = authorName || 'Operador PCM'

    const updated: WorkOrder = {
      ...order,
      status: newStatus,
      isOverdue: newStatus === 'Concluída' ? false : order.isOverdue,
      history: [
        {
          id: `hist-st-${Date.now()}`,
          timestamp: nowStr,
          author,
          authorRole: 'PCM Dicorpo',
          action: `Mudança de Status para ${newStatus}`,
          details: `Status alterado de "${oldStatus}" para "${newStatus}".`,
          previousStatus: oldStatus,
          nextStatus: newStatus,
        },
        ...order.history,
      ],
    }

    this.updateOrder(updated)
    return updated
  }
}

export const osStore = new OsStore()
