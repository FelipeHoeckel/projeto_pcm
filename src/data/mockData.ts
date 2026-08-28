// Centralized mock data for PCM Dicorpo platform

export interface KPIData {
  id: string
  label: string
  value: string | number
  unit?: string
  variation?: string
  variationDirection?: 'up' | 'down' | 'neutral'
  accentColor: 'red' | 'amber' | 'green' | 'blue'
  caption?: string
}

export interface WorkOrder {
  id: string
  code: string
  equipment: string
  equipmentCode?: string
  sector?: string
  relativeTime: string
  priority: 'Alta' | 'Média' | 'Baixa'
  status: 'Aberta' | 'Em Andamento' | 'Aguardando Peça' | 'Concluída'
  technician?: string
  description?: string
  openedAt?: string
}

export interface Equipment {
  id: string
  code: string
  name: string
  sector: string
  criticality: 'Alta' | 'Média' | 'Baixa'
  availability: number // Percentage 0-100
  status: 'Operacional' | 'Em Manutenção' | 'Atenção'
  lastMaintenance?: string
  nextScheduled?: string
}

export interface DailyOSData {
  day: string
  date: string
  opened: number
  completed: number
  isToday?: boolean
}

export interface ScheduleItem {
  id: string
  day: string
  shift: string
  technician: string
  tasks: Array<{
    title: string
    equipment: string
    hours: string
    type: 'Preventiva' | 'Corretiva' | 'Preditiva'
    progress: number
  }>
}

export interface IndicatorMetric {
  id: string
  name: string
  code: string
  value: string
  target: string
  status: 'good' | 'warning' | 'critical'
  trend: string
  history: number[]
}

// 4 Global KPIs for Dashboard
export const MOCK_KPIS: KPIData[] = [
  {
    id: 'os_abertas',
    label: 'OS ABERTAS',
    value: 12,
    variation: '+2 desde ontem',
    variationDirection: 'down',
    accentColor: 'red',
    caption: 'Demandam alocação',
  },
  {
    id: 'os_andamento',
    label: 'OS EM ANDAMENTO',
    value: 8,
    variation: '6 técnicos em campo',
    variationDirection: 'neutral',
    accentColor: 'amber',
    caption: 'Em execução ativa',
  },
  {
    id: 'os_concluidas',
    label: 'OS CONCLUÍDAS (MÊS)',
    value: 47,
    variation: '+14% vs mês anterior',
    variationDirection: 'up',
    accentColor: 'green',
    caption: 'Meta mensal: 50 OS',
  },
  {
    id: 'disponibilidade',
    label: 'DISPONIBILIDADE',
    value: '92,4%',
    variation: '+1,8% no turno atual',
    variationDirection: 'up',
    accentColor: 'blue',
    caption: 'Meta da planta: 90,0%',
  },
]

// 7-day OS chart data
export const MOCK_DAILY_OS: DailyOSData[] = [
  { day: 'Qui', date: '29/08', opened: 6, completed: 8 },
  { day: 'Sex', date: '30/08', opened: 9, completed: 7 },
  { day: 'Sáb', date: '31/08', opened: 4, completed: 5 },
  { day: 'Dom', date: '01/09', opened: 2, completed: 3 },
  { day: 'Seg', date: '02/09', opened: 8, completed: 6 },
  { day: 'Ter', date: '03/09', opened: 7, completed: 9 },
  { day: 'Hoje', date: '04/09', opened: 12, completed: 5, isToday: true },
]

// Recent OS for Dashboard
export const MOCK_RECENT_OS: WorkOrder[] = [
  {
    id: '1',
    code: 'OS-2024-0147',
    equipment: 'Prensa 03',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia',
    relativeTime: 'há 2h',
    priority: 'Alta',
    status: 'Aberta',
    description: 'Vazamento hidráulico na válvula direcional principal',
  },
  {
    id: '2',
    code: 'OS-2024-0146',
    equipment: 'Compressor 04',
    equipmentCode: 'CMP-004',
    sector: 'Utilidades',
    relativeTime: 'há 3h',
    priority: 'Alta',
    status: 'Em Andamento',
    description: 'Temperatura de descarga acima do limite de segurança (94°C)',
    technician: 'Carlos M.',
  },
  {
    id: '3',
    code: 'OS-2024-0145',
    equipment: 'Torno CNC 02',
    equipmentCode: 'TNC-002',
    sector: 'Usinagem',
    relativeTime: 'há 5h',
    priority: 'Média',
    status: 'Aguardando Peça',
    description: 'Substituição do rolamento do fuso principal eixo Z',
    technician: 'Roberto S.',
  },
  {
    id: '4',
    code: 'OS-2024-0144',
    equipment: 'Esteira 07',
    equipmentCode: 'EST-007',
    sector: 'Linha de Montagem',
    relativeTime: 'há 6h',
    priority: 'Baixa',
    status: 'Concluída',
    description: 'Ajuste de tensão da correia motora e lubrificação',
    technician: 'Lucas P.',
  },
  {
    id: '5',
    code: 'OS-2024-0143',
    equipment: 'Caldeira 02',
    equipmentCode: 'CAL-002',
    sector: 'Utilidades',
    relativeTime: 'há 8h',
    priority: 'Média',
    status: 'Concluída',
    description: 'Inspeção preventiva do queimador de gás e purgador',
    technician: 'Carlos M.',
  },
]

// 4 Critical Equipments with availability
export const MOCK_CRITICAL_EQUIPMENT: Equipment[] = [
  {
    id: 'eq-1',
    code: 'CMP-004',
    name: 'Compressor 04',
    sector: 'Utilidades',
    criticality: 'Alta',
    availability: 78,
    status: 'Atenção',
    lastMaintenance: '28/08/2024',
  },
  {
    id: 'eq-2',
    code: 'EST-007',
    name: 'Esteira 07',
    sector: 'Linha de Montagem',
    criticality: 'Baixa',
    availability: 94,
    status: 'Operacional',
    lastMaintenance: '04/09/2024',
  },
  {
    id: 'eq-3',
    code: 'PRE-003',
    name: 'Prensa 03',
    sector: 'Estamparia',
    criticality: 'Alta',
    availability: 62,
    status: 'Em Manutenção',
    lastMaintenance: '01/09/2024',
  },
  {
    id: 'eq-4',
    code: 'CAL-002',
    name: 'Caldeira 02',
    sector: 'Utilidades',
    criticality: 'Média',
    availability: 89,
    status: 'Operacional',
    lastMaintenance: '03/09/2024',
  },
]

// Equipment List for /equipamentos
export const MOCK_EQUIPMENT_LIST: Equipment[] = [
  {
    id: 'eq-101',
    code: 'PRE-003',
    name: 'Prensa Hidráulica 300T',
    sector: 'Estamparia A',
    criticality: 'Alta',
    availability: 62,
    status: 'Em Manutenção',
    lastMaintenance: '01/09/2024',
    nextScheduled: '10/09/2024',
  },
  {
    id: 'eq-102',
    code: 'CMP-004',
    name: 'Compressor Parafuso 75CV',
    sector: 'Central de Ar / Utilidades',
    criticality: 'Alta',
    availability: 78,
    status: 'Atenção',
    lastMaintenance: '28/08/2024',
    nextScheduled: '08/09/2024',
  },
  {
    id: 'eq-103',
    code: 'EST-007',
    name: 'Esteira Transportadora Principal',
    sector: 'Linha de Montagem 02',
    criticality: 'Média',
    availability: 94,
    status: 'Operacional',
    lastMaintenance: '04/09/2024',
    nextScheduled: '18/09/2024',
  },
]

// Work Orders for /ordens-de-servico
export const MOCK_ORDERS_MODULE: WorkOrder[] = [
  {
    id: 'os-m-1',
    code: 'OS-2024-0147',
    equipment: 'Prensa Hidráulica 03',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    relativeTime: 'Aberta há 2h',
    priority: 'Alta',
    status: 'Aberta',
    technician: 'Pendente de atribuição',
    description: 'Vazamento de fluido hidráulico no bloco manifold principal.',
    openedAt: '04/09 08:30',
  },
  {
    id: 'os-m-2',
    code: 'OS-2024-0146',
    equipment: 'Compressor de Ar 04',
    equipmentCode: 'CMP-004',
    sector: 'Utilidades',
    relativeTime: 'Iniciada há 1h',
    priority: 'Alta',
    status: 'Em Andamento',
    technician: 'Carlos Mendes (Técnico Nível III)',
    description: 'Desarme por sobreaquecimento na descarga da unidade compressora.',
    openedAt: '04/09 07:45',
  },
  {
    id: 'os-m-3',
    code: 'OS-2024-0145',
    equipment: 'Torno CNC Usinagem 02',
    equipmentCode: 'TNC-002',
    sector: 'Usinagem Pesada',
    relativeTime: 'Pausada há 4h',
    priority: 'Média',
    status: 'Aguardando Peça',
    technician: 'Roberto Santos (Técnico Mecânico)',
    description: 'Aguardando chegada de rolamento de precisão 7008-C (Almoxarifado Dicorpo).',
    openedAt: '03/09 16:10',
  },
]

// Planning schedule for /planejamento
export const MOCK_SCHEDULE_DAYS = [
  {
    day: 'Segunda',
    date: '02/09',
    totalTasks: 4,
    preventiveCount: 3,
    correctiveCount: 1,
    allocatedHours: '7.5h',
    technicians: ['Carlos M.', 'Roberto S.'],
  },
  {
    day: 'Terça',
    date: '03/09',
    totalTasks: 5,
    preventiveCount: 4,
    correctiveCount: 1,
    allocatedHours: '8.0h',
    technicians: ['Lucas P.', 'Carlos M.'],
  },
  {
    day: 'Quarta (Hoje)',
    date: '04/09',
    totalTasks: 6,
    preventiveCount: 3,
    correctiveCount: 3,
    allocatedHours: '8.0h',
    technicians: ['Carlos M.', 'Roberto S.', 'Lucas P.'],
    isToday: true,
  },
  {
    day: 'Quinta',
    date: '05/09',
    totalTasks: 4,
    preventiveCount: 4,
    correctiveCount: 0,
    allocatedHours: '6.0h',
    technicians: ['Roberto S.', 'Lucas P.'],
  },
  {
    day: 'Sexta',
    date: '06/09',
    totalTasks: 5,
    preventiveCount: 5,
    correctiveCount: 0,
    allocatedHours: '7.0h',
    technicians: ['Carlos M.', 'Lucas P.'],
  },
]

// Metrics for /indicadores
export const MOCK_INDICATORS: IndicatorMetric[] = [
  {
    id: 'mtbf',
    name: 'MTBF (Tempo Médio Entre Falhas)',
    code: 'MTBF',
    value: '142,5 h',
    target: 'Meta: > 120 h',
    status: 'good',
    trend: '+12.4% vs mês anterior',
    history: [95, 110, 118, 125, 134, 142.5],
  },
  {
    id: 'mttr',
    name: 'MTTR (Tempo Médio Para Reparo)',
    code: 'MTTR',
    value: '1,8 h',
    target: 'Meta: < 2,0 h',
    status: 'good',
    trend: '-15% vs mês anterior',
    history: [2.6, 2.4, 2.1, 2.0, 1.9, 1.8],
  },
  {
    id: 'disp_global',
    name: 'Disponibilidade Global Operacional',
    code: 'DISP',
    value: '92,4%',
    target: 'Meta: > 90,0%',
    status: 'good',
    trend: '+1.8% no turno atual',
    history: [88.5, 89.2, 90.1, 91.0, 91.8, 92.4],
  },
  {
    id: 'custo_maint',
    name: 'Custo de Manutenção / Faturamento',
    code: 'CUSTO',
    value: '2,65%',
    target: 'Meta: < 3,00%',
    status: 'good',
    trend: 'Dentro do orçamento anual',
    history: [3.1, 2.9, 2.85, 2.75, 2.7, 2.65],
  },
]

// Navigation counter badge
export const MOCK_NAV_COUNTS = {
  '/': null,
  '/ordens-de-servico': 12,
  '/equipamentos': 3,
  '/planejamento': 6,
  '/indicadores': null,
  '/configuracoes': null,
} as Record<string, number | null>
