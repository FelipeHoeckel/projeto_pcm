import { WorkOrder, OSLink } from '@/data/mockData'
import { osStore } from '@/data/osStore'

/**
 * Razão/critério pelo qual a OS em andamento foi considerada relacionada.
 */
export type RelatedReasonType =
  | 'vinculo_direto' // Vínculo explícito de OS (Pai, Filha, Relacionada ou Ponto de Atenção)
  | 'mesmo_ativo' // Mesmo código de ativo/equipamento (equipmentCode ou equipment)
  | 'mesmo_modelo' // Mesmo modelo de máquina cadastrado
  | 'mesmo_setor' // Mesmo setor industrial

export interface RelatedInProgressOSResult {
  relatedOrder: WorkOrder
  reasonType: RelatedReasonType
  reasonLabel: string
  linkDetails?: OSLink
  score: number // Prioridade de correspondência
}

/**
 * Converte string de data no formato 'DD/MM/YYYY HH:mm' ou ISO para timestamp numérico.
 */
export function parseDateTimeToMs(dateStr?: string): number {
  if (!dateStr) return 0
  try {
    // Formato brasileiro: 'DD/MM/YYYY HH:mm' ou 'DD/MM/YYYY'
    if (dateStr.includes('/')) {
      const parts = dateStr.trim().split(' ')
      const dateParts = parts[0].split('/')
      if (dateParts.length === 3) {
        const day = parseInt(dateParts[0], 10)
        const month = parseInt(dateParts[1], 10) - 1
        const year = parseInt(dateParts[2], 10)
        let hour = 0
        let minute = 0
        if (parts[1]) {
          const timeParts = parts[1].split(':')
          if (timeParts.length >= 2) {
            hour = parseInt(timeParts[0], 10)
            minute = parseInt(timeParts[1], 10)
          }
        }
        return new Date(year, month, day, hour, minute).getTime()
      }
    }
    const parsed = Date.parse(dateStr)
    return isNaN(parsed) ? 0 : parsed
  } catch {
    return 0
  }
}

/**
 * Extrai a data/hora de início do atendimento da OS em andamento.
 * Procura nos eventos de histórico pela ação de início ou mudança de status para 'Em Andamento',
 * ou nos apontamentos de tempo, ou recai sobre o openedAt da OS.
 */
export function getOSStartTime(order: WorkOrder): string {
  // 1. Histórico: evento com previousStatus/nextStatus ou ação de início
  if (order.history && order.history.length > 0) {
    const startEvent = [...order.history]
      .reverse()
      .find(
        (h) =>
          h.nextStatus === 'Em Andamento' ||
          h.action.toLowerCase().includes('início') ||
          h.action.toLowerCase().includes('execução') ||
          h.action.toLowerCase().includes('andamento'),
      )
    if (startEvent?.timestamp) {
      return startEvent.timestamp
    }
  }

  // 2. Primeiro apontamento de tempo
  if (order.timeEntries && order.timeEntries.length > 0) {
    const firstEntry = order.timeEntries[order.timeEntries.length - 1]
    if (firstEntry?.date) {
      return firstEntry.startTime && firstEntry.startTime !== 'Agora'
        ? `${firstEntry.date} ${firstEntry.startTime}`
        : firstEntry.date
    }
  }

  // 3. Fallback: data de abertura da OS
  return order.openedAt || 'Data não informada'
}

/**
 * Extrai o resumo do andamento mais recente da OS.
 * Busca no histórico a ação/detalhe mais recente de execução, laudo ou apontamento de tempo.
 */
export function getOSProgressSummary(order: WorkOrder): string {
  // 1. Se houver apontamento recente no histórico
  if (order.history && order.history.length > 0) {
    const relevantEvent = order.history.find(
      (h) =>
        Boolean(h.details?.trim()) &&
        !h.action.toLowerCase().includes('abertura') &&
        !h.action.toLowerCase().includes('geração automática'),
    )
    if (relevantEvent?.details) {
      return relevantEvent.details
    }
  }

  // 2. Se houver notas no último time entry
  if (order.timeEntries && order.timeEntries.length > 0) {
    const latestTime = order.timeEntries[0]
    if (latestTime.notes && latestTime.notes.trim()) {
      return latestTime.notes
    }
  }

  // 3. Se for serviço de terceiros com parecer ou motivo
  if (order.thirdPartyDetails?.technicalOpinion) {
    return order.thirdPartyDetails.technicalOpinion
  }
  if (order.thirdPartyDetails?.visitReason) {
    return `Atendimento externo: ${order.thirdPartyDetails.visitReason}`
  }

  // 4. Se houver sintoma ou descrição da OS
  if (order.symptom && order.symptom.trim()) {
    return `Em atendimento: ${order.symptom}`
  }

  if (order.description && order.description.trim()) {
    return order.description
  }

  return 'Atendimento técnico em execução no posto de trabalho.'
}

/**
 * Verifica se a OS está aberta e NÃO sofreu nenhuma modificação de status ainda.
 * Requisito: "Nas OS abertas sem nenhuma modificação de status ainda".
 */
export function isUnmodifiedOpenOrder(order: WorkOrder): boolean {
  if (order.status !== 'Aberta') return false

  // Se não houver histórico, é recém-aberta
  if (!order.history || order.history.length === 0) return true

  // Verifica se o histórico contém apenas eventos de criação/abertura inicial
  const hasStatusModifications = order.history.some((h) => {
    // Se tiver previousStatus definido ou nextStatus diferente de Aberta
    if (h.previousStatus && h.previousStatus !== 'Aberta') return true
    if (h.nextStatus && h.nextStatus !== 'Aberta') return true

    const action = h.action.toLowerCase()
    // Ações que indicam que a OS já começou a ser modificada/andamento
    if (
      action.includes('mudança de status') ||
      action.includes('início') ||
      action.includes('execução') ||
      action.includes('validação') ||
      action.includes('conclu') ||
      action.includes('aguardando')
    ) {
      return true
    }

    return false
  })

  // Se já tiver apontamentos de tempo registrados, já houve modificação de execução
  const hasTimeEntries = order.timeEntries && order.timeEntries.length > 0
  if (hasTimeEntries) return false

  return !hasStatusModifications
}

/**
 * Encontra a última OS em andamento relacionada a uma OS de referência.
 *
 * Critérios de busca e priorização:
 * 1. Vínculo operacional direto (Pai, Filha, Relacionada, Ponto de Atenção) -> Score 100
 * 2. Mesmo ativo / equipamento (equipmentCode) -> Score 80
 * 3. Mesmo modelo ou equipamento aproximado -> Score 60
 * 4. Mesmo setor industrial -> Score 40
 *
 * Desempate: data/hora de abertura ou início mais recente.
 */
export function findLastRelatedInProgressOrder(
  targetOrder: WorkOrder,
  allOrders?: WorkOrder[],
  allLinks?: OSLink[],
): RelatedInProgressOSResult | null {
  const orders = allOrders || osStore.getOrders()
  const links = allLinks || osStore.getAllLinks()

  // Candidatas: todas as ordens com status 'Em Andamento' exceto a própria targetOrder
  const inProgressOrders = orders.filter(
    (o) => o.id !== targetOrder.id && o.status === 'Em Andamento',
  )

  if (inProgressOrders.length === 0) {
    return null
  }

  // Lista de links que envolvem a targetOrder
  const targetLinks = links.filter(
    (l) => l.sourceOrderId === targetOrder.id || l.targetOrderId === targetOrder.id,
  )

  const candidates: RelatedInProgressOSResult[] = []

  for (const candidate of inProgressOrders) {
    // 1. Checa vínculo explícito
    const directLink = targetLinks.find(
      (l) => l.sourceOrderId === candidate.id || l.targetOrderId === candidate.id,
    )

    if (directLink) {
      let relationName = 'Vínculo Operacional'
      if (directLink.type === 'pai') {
        relationName =
          directLink.sourceOrderId === targetOrder.id ? 'OS Filha Vinculada' : 'OS Pai Vinculada'
      } else if (directLink.type === 'filha') {
        relationName =
          directLink.sourceOrderId === targetOrder.id ? 'OS Pai Vinculada' : 'OS Filha Vinculada'
      } else if (directLink.type === 'relacionada') {
        relationName = 'OS Relacionada Direta'
      }
      if (directLink.isAttentionPoint) {
        relationName += ' (Ponto de Atenção ⚠️)'
      }

      candidates.push({
        relatedOrder: candidate,
        reasonType: 'vinculo_direto',
        reasonLabel: relationName,
        linkDetails: directLink,
        score: 100,
      })
      continue
    }

    // 2. Checa mesmo ativo / equipamento
    const sameEquipmentCode =
      targetOrder.equipmentCode &&
      candidate.equipmentCode &&
      targetOrder.equipmentCode.trim().toLowerCase() ===
        candidate.equipmentCode.trim().toLowerCase()

    const sameEquipmentName =
      targetOrder.equipment &&
      candidate.equipment &&
      targetOrder.equipment.trim().toLowerCase() === candidate.equipment.trim().toLowerCase()

    if (sameEquipmentCode || sameEquipmentName) {
      candidates.push({
        relatedOrder: candidate,
        reasonType: 'mesmo_ativo',
        reasonLabel: `Mesmo Ativo (${candidate.equipmentCode || candidate.equipment})`,
        score: 80,
      })
      continue
    }

    // 3. Checa mesmo modelo / categoria
    const targetCategory = targetOrder.category?.trim().toLowerCase()
    const candidateCategory = candidate.category?.trim().toLowerCase()
    const isSameCategory =
      targetCategory && candidateCategory && targetCategory === candidateCategory

    // 4. Checa mesmo setor industrial
    const targetSector = targetOrder.sector?.trim().toLowerCase()
    const candidateSector = candidate.sector?.trim().toLowerCase()
    const isSameSector = targetSector && candidateSector && targetSector === candidateSector

    if (isSameCategory && isSameSector) {
      candidates.push({
        relatedOrder: candidate,
        reasonType: 'mesmo_modelo',
        reasonLabel: `Mesmo Setor & Categoria (${candidate.sector})`,
        score: 60,
      })
      continue
    }

    if (isSameSector) {
      candidates.push({
        relatedOrder: candidate,
        reasonType: 'mesmo_setor',
        reasonLabel: `Mesmo Setor Industrial (${candidate.sector})`,
        score: 40,
      })
      continue
    }
  }

  if (candidates.length === 0) {
    return null
  }

  // Ordena por score decrescente, e por data mais recente como critério de desempate
  candidates.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score
    }
    const timeA = parseDateTimeToMs(a.relatedOrder.openedAt)
    const timeB = parseDateTimeToMs(b.relatedOrder.openedAt)
    return timeB - timeA
  })

  return candidates[0]
}
