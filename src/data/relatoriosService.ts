import {
  MOCK_EQUIPMENT_LIST,
  MOCK_WORK_ORDERS,
  MOCK_OPERATIONAL_EVENTS,
  MOCK_SECTORS_MASTER,
  MOCK_MACHINE_MODELS_MASTER,
  Equipment,
  WorkOrder,
  CalendarEvent,
  StockItem,
} from '@/data/mockData'
import { stockStore, PurchaseRequest } from '@/data/estoqueStore'
import { masterDataStore } from '@/data/masterDataStore'
import { factoryShiftStore } from '@/data/factoryShiftStore'

export type ReportType = 'equipamentos' | 'setores' | 'calendario' | 'compras' | 'estoque'

export interface ReportMeta {
  title: string
  subtitle: string
  code: string
  filterSummary: string[]
  generatedAt?: string
  author?: string
}

export interface EquipmentReportItem {
  equipment: Equipment
  modelName: string
  partsCount: number
  partsNames: string[]
  osTotal: number
  osAtendidas: number // Concluída
  osEmAndamento: number // Em Andamento, Aguardando Peça / Terceiro, Aguardando Validação
  osAbertas: number // Aberta
}

export interface SectorReportItem {
  sectorName: string
  sectorCode: string
  manager: string
  assetsCount: number
  osTotal: number
  osAtendidas: number
  osEmAndamento: number
  osAbertas: number
}

export interface CalendarPlanningReportItem {
  event: CalendarEvent
  type: string
  status: string
  date: string
  time: string
  equipmentName: string
  responsible: string
  isOutOfShift?: boolean
}

export interface PurchasesReportItem {
  id: string
  code: string
  itemName: string
  itemCode?: string
  quantity: number
  unit: string
  reason: string
  priority: string
  status: string
  origin: 'estoque_minimo' | 'os_em_andamento'
  workOrderCode?: string
  equipmentName?: string
  currentStock?: number
  minStock?: number
  deficit?: number
}

export interface StockReportItem {
  item: StockItem
  statusLabel: string
  statusType: 'normal' | 'low' | 'critical'
  reorderPoint: number
  suggestedPurchase: number
}

// Data aggregation helpers
export function getEquipmentReportData(filters?: {
  equipmentId?: string
  sector?: string
  status?: string
  searchTerm?: string
}): EquipmentReportItem[] {
  const assets = masterDataStore.getAssets() || MOCK_EQUIPMENT_LIST
  const workOrders = MOCK_WORK_ORDERS

  return assets
    .filter((eq) => {
      if (
        filters?.equipmentId &&
        filters.equipmentId !== 'all' &&
        eq.id !== filters.equipmentId &&
        eq.code !== filters.equipmentId
      ) {
        return false
      }
      if (filters?.sector && filters.sector !== 'all' && eq.sector !== filters.sector) {
        return false
      }
      if (filters?.status && filters.status !== 'all' && eq.status !== filters.status) {
        return false
      }
      if (filters?.searchTerm && filters.searchTerm.trim()) {
        const q = filters.searchTerm.toLowerCase()
        const matches =
          eq.code.toLowerCase().includes(q) ||
          eq.name.toLowerCase().includes(q) ||
          eq.sector.toLowerCase().includes(q) ||
          (eq.modelName && eq.modelName.toLowerCase().includes(q))
        if (!matches) return false
      }
      return true
    })
    .map((eq) => {
      const relatedParts = eq.parts || eq.model?.parts || []
      const eqWorkOrders = workOrders.filter(
        (wo) =>
          wo.equipmentCode?.toLowerCase() === eq.code.toLowerCase() ||
          wo.equipment?.toLowerCase() === eq.name.toLowerCase(),
      )

      const osAtendidas = eqWorkOrders.filter((wo) => wo.status === 'Concluída').length
      const osEmAndamento = eqWorkOrders.filter(
        (wo) =>
          wo.status === 'Em Andamento' ||
          wo.status === 'Aguardando Peça / Terceiro' ||
          wo.status === 'Aguardando Validação',
      ).length
      const osAbertas = eqWorkOrders.filter((wo) => wo.status === 'Aberta').length

      return {
        equipment: eq,
        modelName: eq.modelName || eq.model?.name || 'Modelo Padrão',
        partsCount: relatedParts.length,
        partsNames: relatedParts.map((p) => `${p.code} (${p.name})`),
        osTotal: eqWorkOrders.length,
        osAtendidas,
        osEmAndamento,
        osAbertas,
      }
    })
}

export function getSectorReportData(filters?: {
  sectorName?: string
  searchTerm?: string
}): SectorReportItem[] {
  const sectors = masterDataStore.getSectors() || MOCK_SECTORS_MASTER
  const assets = masterDataStore.getAssets() || MOCK_EQUIPMENT_LIST
  const workOrders = MOCK_WORK_ORDERS

  return sectors
    .filter((sec) => {
      if (
        filters?.sectorName &&
        filters.sectorName !== 'all' &&
        sec.name !== filters.sectorName &&
        sec.code !== filters.sectorName
      ) {
        return false
      }
      if (filters?.searchTerm && filters.searchTerm.trim()) {
        const q = filters.searchTerm.toLowerCase()
        const matches =
          sec.name.toLowerCase().includes(q) ||
          sec.code.toLowerCase().includes(q) ||
          (sec.manager && sec.manager.toLowerCase().includes(q))
        if (!matches) return false
      }
      return true
    })
    .map((sec) => {
      const sectorAssets = assets.filter((a) => a.sector.toLowerCase() === sec.name.toLowerCase())
      const sectorWorkOrders = workOrders.filter(
        (wo) =>
          wo.sector.toLowerCase() === sec.name.toLowerCase() ||
          (wo.requesterSector && wo.requesterSector.toLowerCase() === sec.name.toLowerCase()),
      )

      const osAtendidas = sectorWorkOrders.filter((wo) => wo.status === 'Concluída').length
      const osEmAndamento = sectorWorkOrders.filter(
        (wo) =>
          wo.status === 'Em Andamento' ||
          wo.status === 'Aguardando Peça / Terceiro' ||
          wo.status === 'Aguardando Validação',
      ).length
      const osAbertas = sectorWorkOrders.filter((wo) => wo.status === 'Aberta').length

      return {
        sectorName: sec.name,
        sectorCode: sec.code,
        manager: sec.leadUserName || sec.manager || 'Líder Operacional',
        assetsCount: sectorAssets.length,
        osTotal: sectorWorkOrders.length,
        osAtendidas,
        osEmAndamento,
        osAbertas,
      }
    })
}

export function getCalendarReportData(filters?: {
  periodType?: 'dia' | 'semana' | 'mes' | 'todos'
  referenceDate?: string // YYYY-MM-DD
  type?: string
  sector?: string
  status?: string
}): CalendarPlanningReportItem[] {
  const events = MOCK_OPERATIONAL_EVENTS
  const refDate = filters?.referenceDate || '2024-09-04'

  return events
    .filter((ev) => {
      if (filters?.type && filters.type !== 'all' && ev.type !== filters.type) {
        return false
      }
      if (filters?.sector && filters.sector !== 'all' && ev.sector !== filters.sector) {
        return false
      }
      if (filters?.status && filters.status !== 'all' && ev.status !== filters.status) {
        return false
      }

      if (filters?.periodType && filters.periodType !== 'todos') {
        const [refY, refM, refD] = refDate.split('-').map(Number)
        const [evY, evM, evD] = (ev.date || '').split('-').map(Number)
        if (!evY || !evM || !evD) return false

        const ref = new Date(refY, refM - 1, refD)
        const eventDate = new Date(evY, evM - 1, evD)

        if (filters.periodType === 'dia') {
          return ev.date === refDate
        }

        if (filters.periodType === 'semana') {
          // Monday to Sunday of the reference date's week
          const dayOfWeek = ref.getDay()
          const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
          const monday = new Date(ref)
          monday.setDate(ref.getDate() + diffToMon)
          monday.setHours(0, 0, 0, 0)
          const sunday = new Date(monday)
          sunday.setDate(monday.getDate() + 6)
          sunday.setHours(23, 59, 59, 999)

          return eventDate >= monday && eventDate <= sunday
        }

        if (filters.periodType === 'mes') {
          return evY === refY && evM === refM
        }
      }

      return true
    })
    .map((ev) => {
      return {
        event: ev,
        type: ev.type,
        status: ev.status,
        date: ev.date,
        time: `${ev.startTime || '08:00'} - ${ev.endTime || '12:00'} (${ev.duration || '4h'})`,
        equipmentName: ev.equipment
          ? `${ev.equipmentCode || ''} ${ev.equipment}`.trim()
          : 'Geral Fábrica',
        responsible: ev.company
          ? `${ev.responsible} (${ev.company})`
          : ev.responsible || 'Equipe PCM',
        isOutOfShift: false,
      }
    })
}

export function getPurchasesReportData(filters?: {
  origin?: 'all' | 'estoque_minimo' | 'os_em_andamento'
  priority?: string
  status?: string
}): PurchasesReportItem[] {
  const stockItems = stockStore.getItems()
  const purchaseRequests = stockStore.getPurchaseRequests()
  const workOrders = MOCK_WORK_ORDERS

  const items: PurchasesReportItem[] = []

  // 1. Necessidade de compra por estoque mínimo
  stockItems.forEach((stk) => {
    if (stk.quantity < stk.minQuantity) {
      const deficit = stk.minQuantity - stk.quantity
      const suggestedQty = deficit + Math.ceil(stk.minQuantity * 0.5)

      if (!filters?.origin || filters.origin === 'all' || filters.origin === 'estoque_minimo') {
        const priority = stk.status === 'critical' ? 'Crítica' : 'Alta'
        if (!filters?.priority || filters.priority === 'all' || filters.priority === priority) {
          items.push({
            id: `req-min-${stk.id}`,
            code: `REP-EST-${stk.code}`,
            itemName: stk.name,
            itemCode: stk.code,
            quantity: suggestedQty,
            unit: stk.unit,
            reason: `Reposição de Saldo Mínimo (Saldo: ${stk.quantity} / Mínimo: ${stk.minQuantity} ${stk.unit})`,
            priority,
            status: 'Pendente Almoxarifado',
            origin: 'estoque_minimo',
            currentStock: stk.quantity,
            minStock: stk.minQuantity,
            deficit,
          })
        }
      }
    }
  })

  // 2. Compras solicitadas em Ordens de Serviço
  purchaseRequests.forEach((pr) => {
    if (!filters?.origin || filters.origin === 'all' || filters.origin === 'os_em_andamento') {
      if (!filters?.priority || filters.priority === 'all' || filters.priority === pr.priority) {
        if (!filters?.status || filters.status === 'all' || filters.status === pr.status) {
          const linkedWO = pr.workOrderCode
            ? workOrders.find((w) => w.code === pr.workOrderCode)
            : undefined
          items.push({
            id: pr.id,
            code: pr.code,
            itemName: pr.itemName,
            itemCode: pr.itemCode,
            quantity: pr.quantity,
            unit: pr.unit,
            reason: pr.reason,
            priority: pr.priority,
            status: pr.status,
            origin: 'os_em_andamento',
            workOrderCode: pr.workOrderCode,
            equipmentName: linkedWO
              ? `${linkedWO.equipmentCode || ''} ${linkedWO.equipment}`
              : pr.equipmentCode,
          })
        }
      }
    }
  })

  return items
}

export function getStockReportData(filters?: {
  category?: string
  status?: 'todos' | 'critical' | 'low' | 'normal'
  searchTerm?: string
}): StockReportItem[] {
  const stockItems = stockStore.getItems()

  return stockItems
    .filter((item) => {
      if (
        filters?.category &&
        filters.category !== 'todas' &&
        item.category.toLowerCase() !== filters.category.toLowerCase()
      ) {
        return false
      }
      if (filters?.status && filters.status !== 'todos' && item.status !== filters.status) {
        return false
      }
      if (filters?.searchTerm && filters.searchTerm.trim()) {
        const q = filters.searchTerm.toLowerCase()
        const matches =
          item.code.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q)
        if (!matches) return false
      }
      return true
    })
    .map((item) => {
      const statusLabel =
        item.status === 'critical'
          ? 'Estoque Crítico'
          : item.status === 'low'
            ? 'Abaixo do Mínimo'
            : 'Em Nível Normal'

      const deficit = Math.max(item.minQuantity - item.quantity, 0)
      const suggestedPurchase = deficit > 0 ? deficit + Math.ceil(item.minQuantity * 0.5) : 0

      return {
        item,
        statusLabel,
        statusType: item.status,
        reorderPoint: item.minQuantity,
        suggestedPurchase,
      }
    })
}

/**
 * Utilitário universal de Exportação e Impressão de Relatórios em PDF
 * Utiliza o motor de impressão de alta resolução nativo com layout limpo e marca industrial PCM Dicorpo
 */
export function exportReportToPdf(options: {
  meta: ReportMeta
  htmlTableContent: string
  summaryKpis?: { label: string; value: string | number; color?: string }[]
}): void {
  const printWindow = window.open('', '_blank', 'width=1000,height=800')
  const dateStr =
    options.meta.generatedAt ||
    new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  const authorStr = options.meta.author || 'PCM Dicorpo — Engenharia & Gestão da Manutenção'

  const kpisHtml =
    options.summaryKpis && options.summaryKpis.length > 0
      ? `
      <div class="kpi-grid">
        ${options.summaryKpis
          .map(
            (kpi) => `
          <div class="kpi-card" style="${kpi.color ? `border-left: 4px solid ${kpi.color};` : ''}">
            <div class="kpi-label">${kpi.label}</div>
            <div class="kpi-value" style="${kpi.color ? `color: ${kpi.color};` : ''}">${kpi.value}</div>
          </div>
        `,
          )
          .join('')}
      </div>
    `
      : ''

  const filterSummaryHtml =
    options.meta.filterSummary && options.meta.filterSummary.length > 0
      ? `
      <div class="filter-box">
        <span class="filter-title">FILTROS APLICADOS:</span>
        <span class="filter-tags">${options.meta.filterSummary.map((f) => `<span class="filter-tag">${f}</span>`).join(' ')}</span>
      </div>
    `
      : ''

  const fullHtml = `
    <!DOCTYPE html>
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <title>${options.meta.title} — PCM Dicorpo</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 12mm 10mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
            color: #1a1a1a;
            background: #ffffff;
            margin: 0;
            padding: 16px;
            font-size: 11px;
            line-height: 1.4;
          }
          .report-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #E63946;
            padding-bottom: 12px;
            margin-bottom: 14px;
          }
          .brand-logo {
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .brand-mark {
            width: 32px;
            height: 32px;
            background: #E63946;
            color: #ffffff;
            font-weight: 900;
            font-size: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 6px;
          }
          .brand-title {
            font-size: 16px;
            font-weight: 900;
            color: #111;
            letter-spacing: -0.5px;
            line-height: 1.1;
          }
          .brand-subtitle {
            font-size: 10px;
            color: #666;
            text-transform: uppercase;
            font-weight: 700;
            letter-spacing: 0.5px;
          }
          .report-meta {
            text-align: right;
            font-size: 10px;
            color: #555;
          }
          .report-code {
            font-family: monospace;
            font-weight: 900;
            color: #E63946;
            font-size: 12px;
          }
          .report-title-section {
            margin-bottom: 14px;
          }
          .report-title {
            font-size: 18px;
            font-weight: 900;
            color: #111;
            margin: 0 0 4px 0;
            text-transform: uppercase;
            letter-spacing: -0.3px;
          }
          .report-desc {
            font-size: 11px;
            color: #555;
            margin: 0;
          }
          .kpi-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 8px;
            margin-bottom: 14px;
          }
          .kpi-card {
            background: #f8f9fa;
            border: 1px solid #e2e8f0;
            padding: 8px 12px;
            border-radius: 6px;
          }
          .kpi-label {
            font-size: 9px;
            text-transform: uppercase;
            font-weight: 800;
            color: #64748b;
            letter-spacing: 0.5px;
          }
          .kpi-value {
            font-size: 16px;
            font-weight: 900;
            color: #0f172a;
            font-family: monospace;
            margin-top: 2px;
          }
          .filter-box {
            background: #fff5f5;
            border: 1px solid #fed7d7;
            padding: 6px 10px;
            border-radius: 6px;
            font-size: 10px;
            margin-bottom: 14px;
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
          }
          .filter-title {
            font-weight: 800;
            color: #c53030;
          }
          .filter-tag {
            background: #ffffff;
            border: 1px solid #feb2b2;
            padding: 1px 6px;
            border-radius: 4px;
            font-weight: 600;
            color: #742a2a;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
            margin-top: 6px;
          }
          th {
            background-color: #1e293b;
            color: #ffffff;
            text-align: left;
            padding: 7px 8px;
            font-weight: 800;
            text-transform: uppercase;
            font-size: 9px;
            letter-spacing: 0.5px;
            border-top: 1px solid #1e293b;
            border-bottom: 1px solid #1e293b;
          }
          td {
            padding: 6px 8px;
            border-bottom: 1px solid #e2e8f0;
            color: #1e293b;
          }
          tr:nth-child(even) {
            background-color: #f8fafc;
          }
          .badge {
            display: inline-block;
            padding: 1px 6px;
            border-radius: 4px;
            font-size: 8.5px;
            font-weight: 800;
            text-transform: uppercase;
          }
          .badge-green { background: #dcfce7; color: #166534; }
          .badge-amber { background: #fef3c7; color: #92400e; }
          .badge-red { background: #fee2e2; color: #991b1b; }
          .badge-blue { background: #e0f2fe; color: #075985; }
          .badge-purple { background: #f3e8ff; color: #6b21a8; }
          .badge-gray { background: #f1f5f9; color: #475569; }
          .mono {
            font-family: monospace;
            font-weight: 700;
          }
          .bold { font-weight: 700; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .report-footer {
            margin-top: 20px;
            padding-top: 10px;
            border-top: 1px solid #cbd5e1;
            display: flex;
            justify-content: space-between;
            font-size: 9px;
            color: #64748b;
          }
        </style>
      </head>
      <body>
        <div class="report-header">
          <div class="brand-logo">
            <div class="brand-mark">D</div>
            <div>
              <div class="brand-title">PCM DICORPO</div>
              <div class="brand-subtitle">Plataforma de Gestão da Manutenção Industrial</div>
            </div>
          </div>
          <div class="report-meta">
            <div class="report-code">${options.meta.code}</div>
            <div>Data de Emissão: <strong>${dateStr}</strong></div>
            <div>Emissor: ${authorStr}</div>
          </div>
        </div>

        <div class="report-title-section">
          <h1 class="report-title">${options.meta.title}</h1>
          <p class="report-desc">${options.meta.subtitle}</p>
        </div>

        ${filterSummaryHtml}
        ${kpisHtml}

        <div class="table-container">
          ${options.htmlTableContent}
        </div>

        <div class="report-footer">
          <span>Relatório Oficial Gerado pelo Sistema PCM Dicorpo • Planta Fabril 01</span>
          <span>Página 1 de 1</span>
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() {
              window.close();
            }, 600);
          };
        </script>
      </body>
    </html>
  `

  if (printWindow) {
    printWindow.document.write(fullHtml)
    printWindow.document.close()
  } else {
    // Fallback: se o navegador bloquear popup, aciona o print direto na tela
    window.print()
  }
}
