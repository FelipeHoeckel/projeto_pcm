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
  type?: 'Corretiva' | 'Preventiva' | 'Preditiva'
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
  qrCode?: string
}

export interface DailyOSData {
  day: string
  date: string
  opened: number
  completed: number
  isToday?: boolean
}

export interface StockItem {
  id: string
  code: string
  name: string
  category: 'Rolamentos' | 'Vedações' | 'Elétrica' | 'Pneumática' | 'Lubrificantes'
  quantity: number
  minQuantity: number
  unit: string
  location: string
  status: 'normal' | 'low' | 'critical'
  lastRestock: string
}

export interface Contractor {
  id: string
  company: string
  specialty: string
  contactName: string
  phone: string
  activeContracts: number
  status: 'Homologado' | 'Em Avaliação' | 'Bloqueado'
  rating: number // 1 to 5
  lastService: string
}

export interface PreventivePlan {
  id: string
  code: string
  title: string
  equipment: string
  frequency: 'Semanal' | 'Quinzenal' | 'Mensal' | 'Trimestral' | 'Semestral'
  lastExecuted: string
  nextDue: string
  assignedTeam: string
  status: 'Em Dia' | 'Próximo do Vencimento' | 'Atrasado'
  checklistCount: number
}

export interface ReportItem {
  id: string
  code: string
  title: string
  category: 'Confiabilidade' | 'Custos' | 'Operacional' | 'Auditoria'
  period: string
  generatedAt: string
  author: string
  size: string
  type: 'PDF' | 'XLSX'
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

// Legacy alias for /planejamento page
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

// Recent OS for Dashboard & OS Module
export const MOCK_RECENT_OS: WorkOrder[] = [
  {
    id: '1',
    code: 'OS-2024-0147',
    equipment: 'Prensa 03',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    relativeTime: 'há 2h',
    priority: 'Alta',
    status: 'Aberta',
    description: 'Vazamento hidráulico na válvula direcional principal',
    openedAt: '04/09 08:30',
    type: 'Corretiva',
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
    technician: 'Carlos Mendes',
    openedAt: '04/09 07:45',
    type: 'Corretiva',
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
    technician: 'Roberto Santos',
    openedAt: '03/09 16:10',
    type: 'Corretiva',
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
    technician: 'Lucas Pereira',
    openedAt: '03/09 14:00',
    type: 'Preventiva',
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
    technician: 'Carlos Mendes',
    openedAt: '03/09 10:20',
    type: 'Preventiva',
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
    qrCode: 'PCM-QR-CMP004',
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
    qrCode: 'PCM-QR-EST007',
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
    qrCode: 'PCM-QR-PRE003',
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
    qrCode: 'PCM-QR-CAL002',
  },
]

// Orders alias for legacy /ordens-de-servico
export const MOCK_ORDERS_MODULE = MOCK_RECENT_OS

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
    qrCode: 'PCM-QR-PRE003',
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
    qrCode: 'PCM-QR-CMP004',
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
    qrCode: 'PCM-QR-EST007',
  },
  {
    id: 'eq-104',
    code: 'TNC-002',
    name: 'Torno CNC Usinagem 02',
    sector: 'Usinagem Pesada',
    criticality: 'Alta',
    availability: 71,
    status: 'Atenção',
    lastMaintenance: '25/08/2024',
    nextScheduled: '12/09/2024',
    qrCode: 'PCM-QR-TNC002',
  },
]

// Stock Items for /estoque
export const MOCK_STOCK_ITEMS: StockItem[] = [
  {
    id: 'st-1',
    code: 'ROL-7008-C',
    name: 'Rolamento de Contato Angular 7008-C',
    category: 'Rolamentos',
    quantity: 3,
    minQuantity: 5,
    unit: 'un',
    location: 'Prateleira A-04',
    status: 'critical',
    lastRestock: '12/08/2024',
  },
  {
    id: 'st-2',
    code: 'LUB-ISO-68',
    name: 'Óleo Hidráulico ISO VG 68 (Tambor)',
    category: 'Lubrificantes',
    quantity: 4,
    minQuantity: 2,
    unit: 'tambores',
    location: 'Depósito Químico',
    status: 'normal',
    lastRestock: '28/08/2024',
  },
  {
    id: 'st-3',
    code: 'VALV-DIR-24V',
    name: 'Válvula Direcional Solenoide 24V DC',
    category: 'Pneumática',
    quantity: 2,
    minQuantity: 4,
    unit: 'un',
    location: 'Prateleira B-02',
    status: 'low',
    lastRestock: '05/08/2024',
  },
  {
    id: 'st-4',
    code: 'DISJ-3P-63A',
    name: 'Disjuntor Motor Tripolar 63A',
    category: 'Elétrica',
    quantity: 8,
    minQuantity: 4,
    unit: 'un',
    location: 'Armário Eletro-01',
    status: 'normal',
    lastRestock: '01/09/2024',
  },
  {
    id: 'st-5',
    code: 'VED-ORING-KIT',
    name: 'Kit O-Rings NBR Diversos Tamanhos',
    category: 'Vedações',
    quantity: 12,
    minQuantity: 6,
    unit: 'kits',
    location: 'Gaveteiro G-08',
    status: 'normal',
    lastRestock: '20/08/2024',
  },
]

// Contractors for /terceirizados
export const MOCK_CONTRACTORS: Contractor[] = [
  {
    id: 'cnt-1',
    company: 'Hidrotec Automação & Hidráulica',
    specialty: 'Sistemas Hidráulicos de Alta Pressão',
    contactName: 'Marcos Vinicius',
    phone: '(54) 99876-1234',
    activeContracts: 2,
    status: 'Homologado',
    rating: 4.8,
    lastService: '02/09/2024',
  },
  {
    id: 'cnt-2',
    company: 'EletroPlanta Serviços Técnicos',
    specialty: 'Subestações, Painéis e CLP Siemens',
    contactName: 'André Silveira',
    phone: '(54) 99123-5678',
    activeContracts: 1,
    status: 'Homologado',
    rating: 4.9,
    lastService: '29/08/2024',
  },
  {
    id: 'cnt-3',
    company: 'RefrigeraSul Manutenção Térmica',
    specialty: 'Chillers e Torres de Resfriamento',
    contactName: 'Juliana Costa',
    phone: '(54) 98844-3322',
    activeContracts: 0,
    status: 'Em Avaliação',
    rating: 4.2,
    lastService: '15/07/2024',
  },
  {
    id: 'cnt-4',
    company: 'Caldearia & Solda Gaúcha',
    specialty: 'Inspeção NR-13 e Solda Tig Especial',
    contactName: 'Paulo Fernando',
    phone: '(54) 99777-8899',
    activeContracts: 1,
    status: 'Homologado',
    rating: 4.6,
    lastService: '03/09/2024',
  },
]

// Preventive Plans for /preventivas
export const MOCK_PREVENTIVE_PLANS: PreventivePlan[] = [
  {
    id: 'prev-1',
    code: 'PLN-PREN-SEM',
    title: 'Inspeção Semanal do Sistema Hidráulico',
    equipment: 'Prensa Hidráulica 300T (PRE-003)',
    frequency: 'Semanal',
    lastExecuted: '28/08/2024',
    nextDue: '05/09/2024 (Amanhã)',
    assignedTeam: 'Mecânica Turno A',
    status: 'Próximo do Vencimento',
    checklistCount: 14,
  },
  {
    id: 'prev-2',
    code: 'PLN-COMP-MEN',
    title: 'Troca de Filtros e Lubrificação Geral',
    equipment: 'Compressor Parafuso 75CV (CMP-004)',
    frequency: 'Mensal',
    lastExecuted: '08/08/2024',
    nextDue: '08/09/2024',
    assignedTeam: 'Utilidades Dicorpo',
    status: 'Em Dia',
    checklistCount: 22,
  },
  {
    id: 'prev-3',
    code: 'PLN-EST-QUIN',
    title: 'Verificação de Rolamentos e Tensionamento',
    equipment: 'Esteira Transportadora Principal (EST-007)',
    frequency: 'Quinzenal',
    lastExecuted: '18/08/2024',
    nextDue: '02/09/2024',
    assignedTeam: 'Mecânica Turno B',
    status: 'Atrasado',
    checklistCount: 8,
  },
  {
    id: 'prev-4',
    code: 'PLN-CALD-TRI',
    title: 'Calibração de Válvulas de Alívio e Queimador',
    equipment: 'Caldeira 02 (CAL-002)',
    frequency: 'Trimestral',
    lastExecuted: '05/06/2024',
    nextDue: '15/09/2024',
    assignedTeam: 'Técnico Especialista NR-13',
    status: 'Em Dia',
    checklistCount: 30,
  },
]

// Reports for /relatorios
export const MOCK_REPORTS: ReportItem[] = [
  {
    id: 'rep-1',
    code: 'REL-CONF-2024-08',
    title: 'Relatório Mensal de Confiabilidade & MTBF/MTTR',
    category: 'Confiabilidade',
    period: 'Agosto / 2024',
    generatedAt: '01/09/2024',
    author: 'Eng. Manutenção Dicorpo',
    size: '2.4 MB',
    type: 'PDF',
  },
  {
    id: 'rep-2',
    code: 'REL-CUST-2024-Q2',
    title: 'Balanço de Custos de Manutenção vs Faturamento',
    category: 'Custos',
    period: '2º Trimestre 2024',
    generatedAt: '15/07/2024',
    author: 'Controladoria PCM',
    size: '1.8 MB',
    type: 'XLSX',
  },
  {
    id: 'rep-3',
    code: 'REL-PREV-2024-W35',
    title: 'Aderência ao Cronograma de Preventivas',
    category: 'Operacional',
    period: 'Semana 35 / 2024',
    generatedAt: '02/09/2024',
    author: 'Planejador PCM',
    size: '890 KB',
    type: 'PDF',
  },
  {
    id: 'rep-4',
    code: 'REL-AUDIT-NR12',
    title: 'Laudo de Conformidade NR-12 Prensas e Injetoras',
    category: 'Auditoria',
    period: 'Ano 2024',
    generatedAt: '20/08/2024',
    author: 'Segurança do Trabalho',
    size: '5.1 MB',
    type: 'PDF',
  },
]

// Calendar items for /calendario
export const MOCK_CALENDAR_EVENTS = [
  {
    id: 'ev-1',
    date: '04/09',
    time: '09:00',
    title: 'Parada Programada Prensa 03',
    type: 'Corretiva',
    badgeColor: 'red',
    technicians: 'Carlos Mendes',
    duration: '2h',
  },
  {
    id: 'ev-2',
    date: '04/09',
    time: '14:30',
    title: 'Inspeção Termográfica Painel Geral',
    type: 'Preditiva',
    badgeColor: 'blue',
    technicians: 'EletroPlanta Terceirizada',
    duration: '1.5h',
  },
  {
    id: 'ev-3',
    date: '05/09',
    time: '07:30',
    title: 'Preventiva Semanal Prensa Hidráulica',
    type: 'Preventiva',
    badgeColor: 'green',
    technicians: 'Lucas Pereira',
    duration: '3h',
  },
  {
    id: 'ev-4',
    date: '06/09',
    time: '10:00',
    title: 'Troca de Óleo Compressor 04',
    type: 'Preventiva',
    badgeColor: 'green',
    technicians: 'Roberto Santos',
    duration: '2h',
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

// Navigation counter badge for all 9 modules
export const MOCK_NAV_COUNTS: Record<string, number | null> = {
  '/': null,
  '/chamados-os': 12,
  '/ordens-de-servico': 12,
  '/calendario': 4,
  '/planejamento': 4,
  '/estoque': 3,
  '/terceirizados': null,
  '/preventivas': 3,
  '/qr-code': null,
  '/relatorios': null,
  '/administracao': null,
  '/configuracoes': null,
  '/equipamentos': null,
  '/indicadores': null,
}
