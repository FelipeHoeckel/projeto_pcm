// Centralized mock data for PCM Dicorpo platform

export type CalendarEventType = 'Preventiva' | 'OS Agendada' | 'Visita de Terceiro' | 'Preditiva'
export type CalendarEventStatus =
  | 'Programado'
  | 'Em Andamento'
  | 'Concluído'
  | 'Atrasado'
  | 'Cancelado'

export interface CalendarEvent {
  id: string
  title: string
  type: CalendarEventType
  status: CalendarEventStatus
  date: string // YYYY-MM-DD (ISO) or DD/MM for legacy
  startTime: string // HH:mm
  endTime: string // HH:mm
  duration: string
  equipment?: string
  equipmentCode?: string
  sector: string
  responsible: string // Technician or Contractor name
  responsibleType: 'interno' | 'terceiro'
  company?: string
  workOrderId?: string
  preventivePlanId?: string
  priority?: 'Crítica' | 'Alta' | 'Média' | 'Baixa'
  description?: string
  location?: string
  tags?: string[]
}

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

export type OSStatus =
  | 'Aberta'
  | 'Em Andamento'
  | 'Aguardando Peça / Terceiro'
  | 'Aguardando Validação'
  | 'Concluída'

export type OSPriority = 'Crítica' | 'Alta' | 'Média' | 'Baixa'
export type OSType =
  | 'Corretiva Emergencial'
  | 'Corretiva Programada'
  | 'Preventiva'
  | 'Preditiva'
  | 'Melhoria'
  | 'Serviço de Terceiros'

export type OSOrigin =
  | 'manual'
  | 'preventiva_programada'
  | 'preditiva_programada'
  | 'ativo_recorrente'

export interface ProgrammedOriginDetails {
  planId?: string
  planTitle?: string
  equipmentId?: string
  equipmentCode: string
  equipmentName: string
  frequency:
    | 'Diária'
    | 'Semanal'
    | 'Quinzenal'
    | 'Mensal'
    | 'Bimestral'
    | 'Trimestral'
    | 'Semestral'
    | 'Anual'
    | 'Por Horímetro'
  lastExecution?: string
  nextExecution?: string
  responsible: string
  technicalNotes?: string
  generatedAutomatically?: boolean
  checklistItemsCount?: number
}

export interface ThirdPartyServiceDetails {
  company: string // Empresa fornecedora
  externalTechnician: string // Nome do técnico externo
  visitReason: string // Motivo da visita
  internalResponsible: string // Responsável interno
  startTime?: string // Horário de início
  endTime?: string // Horário de fim
  technicalOpinion?: string // Parecer técnico final
  contractNumber?: string // Número do contrato / ART / Ordem externa (opcional)
  contactPhone?: string // Telefone do fornecedor (opcional)
}

export interface OSMaterial {
  id: string
  code: string
  name: string
  quantity: number
  unit: string
  cost: number
  status: 'Requisitado' | 'Separado' | 'Aplicado'
}

export interface OSTimeEntry {
  id: string
  technician: string
  role: string
  date: string
  startTime: string
  endTime: string
  durationMinutes: number
  notes?: string
}

export interface OSAttachment {
  id: string
  name: string
  size: string
  type: 'image' | 'pdf' | 'document'
  url: string
  uploadedAt: string
  uploadedBy: string
}

export interface OSHistoryEvent {
  id: string
  timestamp: string
  author: string
  authorRole: string
  action: string
  details?: string
  previousStatus?: OSStatus
  nextStatus?: OSStatus
}

export interface WorkOrder {
  id: string
  code: string
  equipment: string
  equipmentCode: string
  sector: string
  location: string
  category: string
  type: OSType
  origin?: OSOrigin // Origem rastreável: manual, preventiva_programada, preditiva_programada, ativo_recorrente
  priority: OSPriority
  status: OSStatus
  technician?: string
  requester: string
  requesterSector: string
  description: string
  symptom?: string
  cause?: string
  solution?: string
  openedAt: string
  dueAt: string
  scheduledFor?: string
  relativeTime: string
  isOverdue?: boolean
  isCritical?: boolean
  photoUrl?: string
  totalTimeMinutes: number
  thirdPartyDetails?: ThirdPartyServiceDetails
  programmedDetails?: ProgrammedOriginDetails
  materials: OSMaterial[]
  timeEntries: OSTimeEntry[]
  attachments: OSAttachment[]
  history: OSHistoryEvent[]
}

export interface AssetMaintenanceSchedule {
  id: string
  equipmentId: string
  equipmentCode: string
  equipmentName: string
  title: string
  type: 'Preventiva' | 'Preditiva'
  frequency:
    | 'Diária'
    | 'Semanal'
    | 'Quinzenal'
    | 'Mensal'
    | 'Bimestral'
    | 'Trimestral'
    | 'Semestral'
    | 'Anual'
    | 'Por Horímetro'
  lastExecution: string // DD/MM/AAAA ou YYYY-MM-DD
  nextExecution: string // DD/MM/AAAA ou YYYY-MM-DD
  responsible: string
  technicalNotes?: string
  active: boolean
  checklistCount?: number
  lastGeneratedWorkOrderId?: string
  status: 'Em Dia' | 'Próximo do Vencimento' | 'Atrasado'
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
  location?: string
  category?: string
  schedules?: AssetMaintenanceSchedule[] // Programações vinculadas diretamente ao ativo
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

// Full list of Work Orders (OS) for Dashboard and OS Module
export const MOCK_WORK_ORDERS: WorkOrder[] = [
  {
    id: 'os-147',
    code: 'OS-2024-0147',
    equipment: 'Prensa Hidráulica 300T',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    location: 'Galpão 02 - Linha 1',
    category: 'Hidráulica',
    type: 'Corretiva Emergencial',
    origin: 'manual',
    priority: 'Crítica',
    status: 'Aberta',
    requester: 'Marcos Almeida',
    requesterSector: 'Produção Turno A',
    description: 'Vazamento hidráulico severo na válvula direcional principal do cilindro mestre.',
    symptom: 'Perda de pressão no ciclo de estampagem e poça de óleo acumulada na base.',
    openedAt: '04/09/2024 08:30',
    dueAt: '04/09/2024 11:30',
    relativeTime: 'há 2h',
    isOverdue: false,
    isCritical: true,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=hydraulic%20leak&color=crimson',
    totalTimeMinutes: 0,
    materials: [
      {
        id: 'mat-1',
        code: 'VALV-DIR-24V',
        name: 'Válvula Direcional Solenoide 24V DC',
        quantity: 1,
        unit: 'un',
        cost: 650,
        status: 'Requisitado',
      },
      {
        id: 'mat-2',
        code: 'VED-ORING-KIT',
        name: 'Kit O-Rings NBR Diversos Tamanhos',
        quantity: 2,
        unit: 'kits',
        cost: 45,
        status: 'Requisitado',
      },
    ],
    timeEntries: [],
    attachments: [
      {
        id: 'att-1',
        name: 'foto_vazamento_valvula.jpg',
        size: '1.8 MB',
        type: 'image',
        url: 'https://img.usecurling.com/p/600/400?q=hydraulic%20leak',
        uploadedAt: '04/09/2024 08:32',
        uploadedBy: 'Marcos Almeida',
      },
    ],
    history: [
      {
        id: 'hist-1',
        timestamp: '04/09/2024 08:30',
        author: 'Marcos Almeida',
        authorRole: 'Operador / Produção',
        action: 'Abertura de Chamado',
        details: 'Chamado aberto com prioridade Crítica via terminal móvel do galpão.',
        nextStatus: 'Aberta',
      },
    ],
  },
  {
    id: 'os-146',
    code: 'OS-2024-0146',
    equipment: 'Compressor Parafuso 75CV',
    equipmentCode: 'CMP-004',
    sector: 'Utilidades',
    location: 'Central de Ar Comprimido',
    category: 'Mecânica / Térmica',
    type: 'Corretiva Emergencial',
    origin: 'manual',
    priority: 'Alta',
    status: 'Em Andamento',
    technician: 'Carlos Mendes',
    requester: 'Robson Silva',
    requesterSector: 'Manutenção Geral',
    description: 'Temperatura de descarga acima do limite de segurança (94°C) com alarme contínuo.',
    symptom: 'Disparo intermitente do alarme térmico no painel eletrônico.',
    openedAt: '04/09/2024 07:45',
    dueAt: '04/09/2024 10:00',
    relativeTime: 'há 3h',
    isOverdue: true,
    isCritical: true,
    photoUrl:
      'https://img.usecurling.com/p/600/400?q=air%20compressor%20industrial&color=darkslategray',
    totalTimeMinutes: 105,
    materials: [
      {
        id: 'mat-3',
        code: 'LUB-ISO-68',
        name: 'Óleo Hidráulico ISO VG 68',
        quantity: 20,
        unit: 'litros',
        cost: 320,
        status: 'Separado',
      },
    ],
    timeEntries: [
      {
        id: 'time-1',
        technician: 'Carlos Mendes',
        role: 'Mecânico Sênior',
        date: '04/09/2024',
        startTime: '08:00',
        endTime: '09:45',
        durationMinutes: 105,
        notes: 'Verificação do radiador de óleo e limpeza de aletas obstruídas por poeira.',
      },
    ],
    attachments: [
      {
        id: 'att-2',
        name: 'termografia_compressor.jpg',
        size: '2.4 MB',
        type: 'image',
        url: 'https://img.usecurling.com/p/600/400?q=thermal%20inspection',
        uploadedAt: '04/09/2024 08:15',
        uploadedBy: 'Carlos Mendes',
      },
      {
        id: 'att-3',
        name: 'manual_cmp004_ar.pdf',
        size: '4.1 MB',
        type: 'pdf',
        url: '#',
        uploadedAt: '04/09/2024 07:46',
        uploadedBy: 'Sistema PCM',
      },
    ],
    history: [
      {
        id: 'hist-2',
        timestamp: '04/09/2024 07:45',
        author: 'Robson Silva',
        authorRole: 'Supervisor PCM',
        action: 'Abertura de OS',
        nextStatus: 'Aberta',
      },
      {
        id: 'hist-3',
        timestamp: '04/09/2024 08:00',
        author: 'Carlos Mendes',
        authorRole: 'Mecânico Sênior',
        action: 'Início do Atendimento',
        details: 'Assumiu a OS e iniciou inspeção de temperatura no bloco de parafuso.',
        previousStatus: 'Aberta',
        nextStatus: 'Em Andamento',
      },
    ],
  },
  {
    id: 'os-145',
    code: 'OS-2024-0145',
    equipment: 'Torno CNC 02',
    equipmentCode: 'TNC-002',
    sector: 'Usinagem Pesada',
    location: 'Bloco C - Célula 03',
    category: 'Mecânica',
    type: 'Corretiva Programada',
    origin: 'manual',
    priority: 'Média',
    status: 'Aguardando Peça / Terceiro',
    technician: 'Roberto Santos',
    requester: 'Lucas Silva',
    requesterSector: 'Usinagem',
    description:
      'Substituição do rolamento de precisão do fuso principal eixo Z devido a vibração.',
    symptom: 'Ruído metálico em alta rotação (>3500 RPM) e desvio dimensional nas peças.',
    openedAt: '03/09/2024 16:10',
    dueAt: '05/09/2024 18:00',
    relativeTime: 'há 18h',
    isOverdue: false,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=cnc%20lathe%20spindle',
    totalTimeMinutes: 60,
    materials: [
      {
        id: 'mat-4',
        code: 'ROL-7008-C',
        name: 'Rolamento de Contato Angular 7008-C',
        quantity: 2,
        unit: 'un',
        cost: 890,
        status: 'Requisitado',
      },
    ],
    timeEntries: [
      {
        id: 'time-2',
        technician: 'Roberto Santos',
        role: 'Técnico Mecatrônico',
        date: '03/09/2024',
        startTime: '16:30',
        endTime: '17:30',
        durationMinutes: 60,
        notes: 'Desmontagem da flange frontal do fuso e constatação de folga axial.',
      },
    ],
    attachments: [
      {
        id: 'att-4',
        name: 'laudo_vibracao_eixoZ.pdf',
        size: '1.2 MB',
        type: 'pdf',
        url: '#',
        uploadedAt: '03/09/2024 17:35',
        uploadedBy: 'Roberto Santos',
      },
    ],
    history: [
      {
        id: 'hist-4',
        timestamp: '03/09/2024 16:10',
        author: 'Lucas Silva',
        authorRole: 'Operador CNC',
        action: 'Chamado Aberto',
        nextStatus: 'Aberta',
      },
      {
        id: 'hist-5',
        timestamp: '03/09/2024 16:25',
        author: 'Roberto Santos',
        authorRole: 'Técnico Mecatrônico',
        action: 'Em Execução',
        previousStatus: 'Aberta',
        nextStatus: 'Em Andamento',
      },
      {
        id: 'hist-6',
        timestamp: '03/09/2024 17:40',
        author: 'Roberto Santos',
        authorRole: 'Técnico Mecatrônico',
        action: 'Aguardando Peça',
        details: 'Requisitado rolamento 7008-C com almoxarifado/fornecedor NSK. Previsão 05/09.',
        previousStatus: 'Em Andamento',
        nextStatus: 'Aguardando Peça / Terceiro',
      },
    ],
  },
  {
    id: 'os-148',
    code: 'OS-2024-0148',
    equipment: 'Injetora Termoplástica 01',
    equipmentCode: 'INJ-001',
    sector: 'Injeção Plástica',
    location: 'Galpão 01 - Linha 2',
    category: 'Elétrica / Automação',
    type: 'Corretiva Programada',
    origin: 'manual',
    priority: 'Alta',
    status: 'Aguardando Validação',
    technician: 'Lucas Pereira',
    requester: 'Juliana Costa',
    requesterSector: 'Engenharia de Processos',
    description: 'Falha intermitente no sensor indutivo de fechamento do molde.',
    symptom: 'Parada súbita no ciclo automático indicando erro 402 no CLP.',
    solution:
      'Substituição do cabo do sensor indutivo M12 e recalibração da distância de aproximação.',
    openedAt: '03/09/2024 11:00',
    dueAt: '04/09/2024 12:00',
    relativeTime: 'há 22h',
    isOverdue: false,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=industrial%20sensor%20cable',
    totalTimeMinutes: 140,
    materials: [
      {
        id: 'mat-5',
        code: 'SENS-IND-M12',
        name: 'Sensor Indutivo PNP M12 Faceado',
        quantity: 1,
        unit: 'un',
        cost: 180,
        status: 'Aplicado',
      },
    ],
    timeEntries: [
      {
        id: 'time-3',
        technician: 'Lucas Pereira',
        role: 'Eletrotécnico',
        date: '03/09/2024',
        startTime: '13:00',
        endTime: '15:20',
        durationMinutes: 140,
        notes: 'Passagem de nova fiação na esteira porta-cabos e teste em 20 ciclos sem falha.',
      },
    ],
    attachments: [
      {
        id: 'att-5',
        name: 'relatorio_teste_20ciclos.pdf',
        size: '640 KB',
        type: 'pdf',
        url: '#',
        uploadedAt: '03/09/2024 15:30',
        uploadedBy: 'Lucas Pereira',
      },
    ],
    history: [
      {
        id: 'hist-7',
        timestamp: '03/09/2024 11:00',
        author: 'Juliana Costa',
        authorRole: 'Engenheira de Processo',
        action: 'Abertura de OS',
        nextStatus: 'Aberta',
      },
      {
        id: 'hist-8',
        timestamp: '03/09/2024 13:00',
        author: 'Lucas Pereira',
        authorRole: 'Eletrotécnico',
        action: 'Início dos Reparos',
        previousStatus: 'Aberta',
        nextStatus: 'Em Andamento',
      },
      {
        id: 'hist-9',
        timestamp: '03/09/2024 15:35',
        author: 'Lucas Pereira',
        authorRole: 'Eletrotécnico',
        action: 'Submetido para Validação',
        details: 'Serviço finalizado com sucesso técnico. Aguardando aceite formal da supervisão.',
        previousStatus: 'Em Andamento',
        nextStatus: 'Aguardando Validação',
      },
    ],
  },
  {
    id: 'os-144',
    code: 'OS-2024-0144',
    equipment: 'Esteira Transportadora Principal',
    equipmentCode: 'EST-007',
    sector: 'Linha de Montagem',
    location: 'Linha 02 - Montagem Final',
    category: 'Mecânica',
    type: 'Preventiva',
    origin: 'ativo_recorrente',
    priority: 'Baixa',
    status: 'Concluída',
    technician: 'Lucas Pereira',
    requester: 'Programação de Ativo (EST-007)',
    requesterSector: 'PCM Dicorpo / Ativos',
    description:
      'Ajuste de tensão da correia motora, reaperto de mancais e lubrificação preventiva quinzenal.',
    solution:
      'Correia alinhada e tensionada conforme manual. Mancais engraxados com Graxa Azul EP2.',
    openedAt: '03/09/2024 14:00',
    dueAt: '03/09/2024 18:00',
    relativeTime: 'há 1 dia',
    isOverdue: false,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=conveyor%20belt%20motor',
    totalTimeMinutes: 75,
    programmedDetails: {
      planId: 'sch-est-01',
      planTitle: 'Revisão Quinzenal de Correia e Mancais',
      equipmentId: 'eq-103',
      equipmentCode: 'EST-007',
      equipmentName: 'Esteira Transportadora Principal',
      frequency: 'Quinzenal',
      lastExecution: '18/08/2024',
      nextExecution: '02/09/2024',
      responsible: 'Lucas Pereira (Mecânica Turno B)',
      technicalNotes:
        'Checar tensão mecânica da correia motora e temperatura dos rolamentos de apoio.',
      generatedAutomatically: true,
      checklistItemsCount: 8,
    },
    materials: [
      {
        id: 'mat-6',
        code: 'GRX-EP2-LUB',
        name: 'Graxa Complexo de Lítio EP2',
        quantity: 0.5,
        unit: 'kg',
        cost: 35,
        status: 'Aplicado',
      },
    ],
    timeEntries: [
      {
        id: 'time-4',
        technician: 'Lucas Pereira',
        role: 'Eletrotécnico',
        date: '03/09/2024',
        startTime: '14:15',
        endTime: '15:30',
        durationMinutes: 75,
        notes: 'Manutenção preventiva executada sem interferência na linha.',
      },
    ],
    attachments: [
      {
        id: 'att-6',
        name: 'checklist_preventiva_est007.pdf',
        size: '890 KB',
        type: 'pdf',
        url: '#',
        uploadedAt: '03/09/2024 15:45',
        uploadedBy: 'Lucas Pereira',
      },
    ],
    history: [
      {
        id: 'hist-10',
        timestamp: '03/09/2024 14:00',
        author: 'Sistema PCM Automático',
        authorRole: 'Sistema',
        action: 'Geração Automática do Plano',
        nextStatus: 'Aberta',
      },
      {
        id: 'hist-11',
        timestamp: '03/09/2024 14:15',
        author: 'Lucas Pereira',
        authorRole: 'Eletrotécnico',
        action: 'Início da Execução',
        previousStatus: 'Aberta',
        nextStatus: 'Em Andamento',
      },
      {
        id: 'hist-12',
        timestamp: '03/09/2024 15:45',
        author: 'Supervisor Manutenção',
        authorRole: 'Supervisão',
        action: 'Encerramento com Laudo Aprovado',
        details: 'Checklist 100% preenchido e assinado digitalmente.',
        previousStatus: 'Aguardando Validação',
        nextStatus: 'Concluída',
      },
    ],
  },
  {
    id: 'os-143',
    code: 'OS-2024-0143',
    equipment: 'Caldeira a Gás 02',
    equipmentCode: 'CAL-002',
    sector: 'Utilidades',
    location: 'Casa de Caldeiras',
    category: 'Térmica / NR-13',
    type: 'Preventiva',
    origin: 'preventiva_programada',
    priority: 'Média',
    status: 'Concluída',
    technician: 'Carlos Mendes',
    requester: 'Plano Periódico Trimestral',
    requesterSector: 'SESMT / PCM Dicorpo',
    description:
      'Inspeção preventiva do queimador de gás, teste de purgador e checagem de manômetro conforme plano sistemático.',
    solution: 'Regulagem da chama, desobstrução do purgador de vapor e calibração do pressostato.',
    openedAt: '03/09/2024 10:20',
    dueAt: '03/09/2024 15:00',
    relativeTime: 'há 1 dia',
    isOverdue: false,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=industrial%20boiler',
    totalTimeMinutes: 180,
    programmedDetails: {
      planId: 'sch-cal-01',
      planTitle: 'Calibração Trimestral Queimador e Válvulas NR-13',
      equipmentId: 'eq-105',
      equipmentCode: 'CAL-002',
      equipmentName: 'Caldeira a Gás 02',
      frequency: 'Trimestral',
      lastExecution: '05/06/2024',
      nextExecution: '03/09/2024',
      responsible: 'Carlos Mendes (Técnico Especialista NR-13)',
      technicalNotes: 'Teste estanqueidade e aferição das pressões de trabalho e alívio.',
      generatedAutomatically: true,
      checklistItemsCount: 30,
    },
    materials: [
      {
        id: 'mat-7',
        code: 'VED-FLG-3POL',
        name: 'Junta de Vedação Espiralada 3 pol',
        quantity: 2,
        unit: 'un',
        cost: 110,
        status: 'Aplicado',
      },
    ],
    timeEntries: [
      {
        id: 'time-5',
        technician: 'Carlos Mendes',
        role: 'Mecânico Sênior',
        date: '03/09/2024',
        startTime: '10:30',
        endTime: '13:30',
        durationMinutes: 180,
        notes: 'Inspeção com laudo emitido em conformidade com a NR-13.',
      },
    ],
    attachments: [
      {
        id: 'att-7',
        name: 'laudo_nr13_caldeira02.pdf',
        size: '3.2 MB',
        type: 'pdf',
        url: '#',
        uploadedAt: '03/09/2024 14:00',
        uploadedBy: 'Carlos Mendes',
      },
    ],
    history: [
      {
        id: 'hist-13',
        timestamp: '03/09/2024 10:20',
        author: 'Sistema PCM',
        authorRole: 'Sistema',
        action: 'Abertura Programada',
        nextStatus: 'Aberta',
      },
      {
        id: 'hist-14',
        timestamp: '03/09/2024 14:05',
        author: 'Carlos Mendes',
        authorRole: 'Mecânico Sênior',
        action: 'OS Finalizada',
        previousStatus: 'Em Andamento',
        nextStatus: 'Concluída',
      },
    ],
  },
  {
    id: 'os-154',
    code: 'OS-2024-0154',
    equipment: 'Prensa Hidráulica 300T',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    location: 'Galpão 02 - Linha 1',
    category: 'Hidráulica',
    type: 'Preventiva',
    origin: 'ativo_recorrente',
    priority: 'Alta',
    status: 'Aberta',
    technician: 'Lucas Pereira',
    requester: 'Programação Automática do Ativo',
    requesterSector: 'Engenharia de Confiabilidade',
    description:
      'Inspeção Semanal do Sistema Hidráulico: checagem de pressão em 210 bar, reaperto de conexões e checagem de contaminação de óleo.',
    openedAt: '04/09/2024 07:00',
    dueAt: '05/09/2024 17:00',
    scheduledFor: '05/09 às 08:00',
    relativeTime: 'há 4h',
    isOverdue: false,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=hydraulic%20valves%20manifold',
    totalTimeMinutes: 0,
    programmedDetails: {
      planId: 'sch-pre-01',
      planTitle: 'Inspeção Semanal do Sistema Hidráulico',
      equipmentId: 'eq-101',
      equipmentCode: 'PRE-003',
      equipmentName: 'Prensa Hidráulica 300T',
      frequency: 'Semanal',
      lastExecution: '28/08/2024',
      nextExecution: '04/09/2024',
      responsible: 'Lucas Pereira (Mecânica Turno A)',
      technicalNotes: 'Checklist obrigatório de 14 itens antes do início da produção pesada.',
      generatedAutomatically: true,
      checklistItemsCount: 14,
    },
    materials: [],
    timeEntries: [],
    attachments: [],
    history: [
      {
        id: 'hist-154-1',
        timestamp: '04/09/2024 07:00',
        author: 'Disparo Programado de Ativo',
        authorRole: 'Sistema PCM Automático',
        action: 'Geração Automática de OS Preventiva',
        details:
          'Ordem de serviço gerada a partir da programação recorrente semanal do ativo Prensa Hidráulica 300T (PRE-003). Vencimento do ciclo de 7 dias atingido.',
        nextStatus: 'Aberta',
      },
    ],
  },
  {
    id: 'os-155',
    code: 'OS-2024-0155',
    equipment: 'Torno CNC Usinagem 02',
    equipmentCode: 'TNC-002',
    sector: 'Usinagem Pesada',
    location: 'Bloco C - Célula 03',
    category: 'Preditiva / Vibração',
    type: 'Preditiva',
    origin: 'preditiva_programada',
    priority: 'Média',
    status: 'Em Andamento',
    technician: 'Roberto Santos',
    requester: 'Programação Preditiva (TNC-002)',
    requesterSector: 'Engenharia de Manutenção',
    description:
      'Análise de vibração espectral FFT e termografia nos rolamentos do fuso eixo Z e motor de avanço.',
    openedAt: '04/09/2024 08:00',
    dueAt: '04/09/2024 16:00',
    scheduledFor: 'Hoje às 14:00',
    relativeTime: 'há 3h',
    isOverdue: false,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=cnc%20lathe%20spindle',
    totalTimeMinutes: 45,
    programmedDetails: {
      planId: 'sch-tnc-01',
      planTitle: 'Coleta Espectral de Vibração FFT e Termografia',
      equipmentId: 'eq-104',
      equipmentCode: 'TNC-002',
      equipmentName: 'Torno CNC Usinagem 02',
      frequency: 'Mensal',
      lastExecution: '04/08/2024',
      nextExecution: '04/09/2024',
      responsible: 'Roberto Santos (Mecatrônica)',
      technicalNotes:
        'Aferir velocidade RMS (mm/s) e aceleração de pico nos mancais dianteiro e traseiro do fuso.',
      generatedAutomatically: true,
      checklistItemsCount: 6,
    },
    materials: [],
    timeEntries: [
      {
        id: 'time-pred-1',
        technician: 'Roberto Santos',
        role: 'Técnico Mecatrônico',
        date: '04/09/2024',
        startTime: '08:30',
        endTime: '09:15',
        durationMinutes: 45,
        notes: 'Posicionamento de acelerômetros triaxiais magnéticos e coleta em 4500 RPM.',
      },
    ],
    attachments: [
      {
        id: 'att-pred-1',
        name: 'espectro_fft_eixoZ_0409.pdf',
        size: '1.6 MB',
        type: 'pdf',
        url: '#',
        uploadedAt: '04/09/2024 09:15',
        uploadedBy: 'Roberto Santos',
      },
    ],
    history: [
      {
        id: 'hist-155-1',
        timestamp: '04/09/2024 08:00',
        author: 'Disparo Programado de Ativo',
        authorRole: 'Sistema PCM Automático',
        action: 'Geração Automática de OS Preditiva',
        details:
          'Ordem de serviço gerada automaticamente pelo vencimento da periodicidade mensal do ativo Torno CNC 02.',
        nextStatus: 'Aberta',
      },
      {
        id: 'hist-155-2',
        timestamp: '04/09/2024 08:30',
        author: 'Roberto Santos',
        authorRole: 'Técnico Mecatrônico',
        action: 'Início da Coleta de Dados',
        details: 'Assumiu a ordem preditiva e iniciou coleta de dados espectrais.',
        previousStatus: 'Aberta',
        nextStatus: 'Em Andamento',
      },
    ],
  },
  {
    id: 'os-149',
    code: 'OS-2024-0149',
    equipment: 'Subestação Principal 13.8kV',
    equipmentCode: 'SUB-001',
    sector: 'Utilidades',
    location: 'Pátio Elétrico Externo',
    category: 'Elétrica / Média Tensão',
    type: 'Serviço de Terceiros',
    origin: 'manual',
    priority: 'Alta',
    status: 'Aberta',
    technician: 'André Silveira (EletroPlanta)',
    requester: 'Planejador PCM',
    requesterSector: 'PCM Dicorpo',
    description:
      'Inspeção termográfica periódica e reaperto nos barramentos do transformador 01 por especialista externo NR-10.',
    symptom: 'Agendamento programado de rotina de termografia em média tensão.',
    openedAt: '04/09/2024 09:00',
    dueAt: '04/09/2024 17:00',
    scheduledFor: 'Hoje às 14:00',
    relativeTime: 'há 1h',
    isOverdue: false,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=electrical%20substation%20panel',
    totalTimeMinutes: 0,
    thirdPartyDetails: {
      company: 'EletroPlanta Serviços Técnicos',
      externalTechnician: 'André Silveira',
      visitReason: 'Inspeção termográfica de barramentos primários e emissão de laudo NR-10 / ART',
      internalResponsible: 'Lucas Pereira (PCM Dicorpo)',
      startTime: '14:00',
      endTime: '16:30',
      technicalOpinion: 'Aguardando início da inspeção em campo programada para o turno da tarde.',
      contractNumber: 'CTR-2024-ELP01',
      contactPhone: '(54) 99123-5678',
    },
    materials: [],
    timeEntries: [],
    attachments: [],
    history: [
      {
        id: 'hist-15',
        timestamp: '04/09/2024 09:00',
        author: 'Planejador PCM',
        authorRole: 'PCM',
        action: 'Abertura de OS - Serviço de Terceiros',
        details:
          'Ordem de serviço aberta com empresa EletroPlanta vinculada para termografia de subestação.',
        nextStatus: 'Aberta',
      },
    ],
  },
  {
    id: 'os-151',
    code: 'OS-2024-0151',
    equipment: 'Caldeira a Gás 02',
    equipmentCode: 'CAL-002',
    sector: 'Utilidades',
    location: 'Casa de Caldeiras',
    category: 'Térmica / NR-13',
    type: 'Serviço de Terceiros',
    origin: 'manual',
    priority: 'Alta',
    status: 'Aguardando Peça / Terceiro',
    technician: 'Paulo Fernando (Caldearia & Solda)',
    requester: 'Eng. Segurança SESMT',
    requesterSector: 'SESMT / PCM',
    description:
      'Calibração de válvulas de segurança e estanqueidade com bancada móvel rastreada RBC em conformidade NR-13.',
    symptom: 'Vencimento do ciclo de calibração anual das válvulas de alívio.',
    openedAt: '03/09/2024 14:00',
    dueAt: '05/09/2024 18:00',
    scheduledFor: '05/09 às 13:30',
    relativeTime: 'há 1 dia',
    isOverdue: false,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=boiler%20valve%20gauge',
    totalTimeMinutes: 60,
    thirdPartyDetails: {
      company: 'Caldearia & Solda Gaúcha',
      externalTechnician: 'Paulo Fernando',
      visitReason:
        'Auditoria e calibração de válvulas de segurança e alívio com emissão de certificado RBC',
      internalResponsible: 'Carlos Mendes (Supervisor)',
      startTime: '13:30',
      endTime: '17:00',
      technicalOpinion:
        'Válvula PSV-01 aprovada com pressão de abertura em 8.5 bar. Aguardando montagem da PSV-02.',
      contractNumber: 'CTR-2024-CSG04',
      contactPhone: '(54) 99777-8899',
    },
    materials: [],
    timeEntries: [
      {
        id: 'time-tp-1',
        technician: 'Paulo Fernando (Externo)',
        role: 'Eng. Inspeção NR-13',
        date: '03/09/2024',
        startTime: '15:00',
        endTime: '16:00',
        durationMinutes: 60,
        notes: 'Verificação dimensional e calibração preliminar da bancada de teste.',
      },
    ],
    attachments: [],
    history: [
      {
        id: 'hist-tp-1',
        timestamp: '03/09/2024 14:00',
        author: 'SESMT / PCM',
        authorRole: 'Engenharia',
        action: 'Abertura de OS Terceirizada',
        details: 'Acionamento do prestador Caldearia & Solda Gaúcha para calibração NR-13.',
        nextStatus: 'Aberta',
      },
      {
        id: 'hist-tp-2',
        timestamp: '03/09/2024 15:00',
        author: 'Carlos Mendes',
        authorRole: 'Supervisor PCM',
        action: 'Acompanhamento de Terceiro',
        details: 'Liberada permissão de trabalho PT-048 e iniciado teste em bancada.',
        previousStatus: 'Aberta',
        nextStatus: 'Aguardando Peça / Terceiro',
      },
    ],
  },
  {
    id: 'os-152',
    code: 'OS-2024-0152',
    equipment: 'Chiller Central 50TR',
    equipmentCode: 'CHL-001',
    sector: 'Utilidades',
    location: 'Casa de Máquinas',
    category: 'Térmica / Refrigeração',
    type: 'Serviço de Terceiros',
    origin: 'manual',
    priority: 'Média',
    status: 'Aberta',
    technician: 'Juliana Costa (RefrigeraSul)',
    requester: 'Lucas Pereira',
    requesterSector: 'PCM Dicorpo',
    description:
      'Inspeção semestral do chiller, limpeza química de serpentinas e reposição de carga de gás R-410A.',
    symptom: 'Perda gradual de rendimento térmico no circuito de água gelada.',
    openedAt: '04/09/2024 07:30',
    dueAt: '06/09/2024 18:00',
    scheduledFor: '06/09 às 08:30',
    relativeTime: 'há 4h',
    isOverdue: false,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=industrial%20chiller%20hvac',
    totalTimeMinutes: 0,
    thirdPartyDetails: {
      company: 'RefrigeraSul Manutenção Térmica',
      externalTechnician: 'Juliana Costa',
      visitReason:
        'Higienização química das serpentinas condensadoras e checagem de sobreaquecimento/sub-resfriamento',
      internalResponsible: 'Carlos Mendes (Supervisor)',
      startTime: '08:30',
      endTime: '12:00',
      technicalOpinion:
        'Visita agendada para 06/09 com equipe técnica externa e produtos químicos autorizados.',
      contractNumber: 'CTR-2024-RFS03',
      contactPhone: '(54) 98844-3322',
    },
    materials: [],
    timeEntries: [],
    attachments: [],
    history: [
      {
        id: 'hist-tp-3',
        timestamp: '04/09/2024 07:30',
        author: 'Lucas Pereira',
        authorRole: 'PCM',
        action: 'Abertura de Chamado',
        details: 'Programada visita técnica com prestador homologado RefrigeraSul.',
        nextStatus: 'Aberta',
      },
    ],
  },
  {
    id: 'os-153',
    code: 'OS-2024-0153',
    equipment: 'Prensa Hidráulica 300T',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    location: 'Galpão 02 - Linha 1',
    category: 'Hidráulica',
    type: 'Serviço de Terceiros',
    origin: 'manual',
    priority: 'Alta',
    status: 'Aberta',
    technician: 'Marcos Vinicius (Hidrotec)',
    requester: 'Supervisor Estamparia',
    requesterSector: 'Produção',
    description:
      'Auditoria técnica especializada em sistema de alta pressão (250 bar) e revisão de acumuladores de nitrogênio.',
    symptom: 'Variação na pressão de retenção durante o ciclo de estampagem.',
    openedAt: '04/09/2024 08:00',
    dueAt: '10/09/2024 18:00',
    scheduledFor: '10/09 às 10:00',
    relativeTime: 'há 3h',
    isOverdue: false,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=hydraulic%20valves%20manifold',
    totalTimeMinutes: 0,
    thirdPartyDetails: {
      company: 'Hidrotec Automação & Hidráulica',
      externalTechnician: 'Marcos Vinicius',
      visitReason:
        'Revisão e recarga de acumuladores de nitrogênio e teste de vazamento em blocos manifold 250 bar',
      internalResponsible: 'Carlos Mendes (Supervisor)',
      startTime: '10:00',
      endTime: '15:00',
      technicalOpinion:
        'Aguardando data programada (10/09) para parada técnica e intervenção especializada.',
      contractNumber: 'CTR-2024-HDT02',
      contactPhone: '(54) 99876-1234',
    },
    materials: [],
    timeEntries: [],
    attachments: [],
    history: [
      {
        id: 'hist-tp-4',
        timestamp: '04/09/2024 08:00',
        author: 'Supervisor PCM',
        authorRole: 'PCM',
        action: 'Emissão de Ordem Especializada',
        details: 'Ordem vinculada ao fornecedor Hidrotec para auditoria do circuito 250 bar.',
        nextStatus: 'Aberta',
      },
    ],
  },
  {
    id: 'os-150',
    code: 'OS-2024-0150',
    equipment: 'Ponte Rolante 10T',
    equipmentCode: 'PON-010',
    sector: 'Almoxarifado Geral',
    location: 'Armazém de Matéria-Prima',
    category: 'Mecânica / Elevação',
    type: 'Corretiva Emergencial',
    origin: 'manual',
    priority: 'Crítica',
    status: 'Aberta',
    requester: 'Valdir Santos',
    requesterSector: 'Logística',
    description: 'Cabo de aço de içamento com sinais de desgaste e arames rompidos na ponta.',
    symptom: 'Alarme sonoro de fim de curso descalibrado e risco iminente de queda de carga.',
    openedAt: '04/09/2024 06:15',
    dueAt: '04/09/2024 09:00',
    relativeTime: 'há 4h',
    isOverdue: true,
    isCritical: true,
    photoUrl: 'https://img.usecurling.com/p/600/400?q=steel%20wire%20rope%20crane',
    totalTimeMinutes: 0,
    materials: [
      {
        id: 'mat-8',
        code: 'CAB-ACO-16MM',
        name: 'Cabo de Aço Polido 16mm Alma de Fibra (40m)',
        quantity: 1,
        unit: 'rolo',
        cost: 1450,
        status: 'Requisitado',
      },
    ],
    timeEntries: [],
    attachments: [],
    history: [
      {
        id: 'hist-16',
        timestamp: '04/09/2024 06:15',
        author: 'Valdir Santos',
        authorRole: 'Operador Logística',
        action: 'Chamado Aberto com Máquina Interditada',
        nextStatus: 'Aberta',
      },
    ],
  },
]

// Backward compatibility alias for legacy references
export const MOCK_RECENT_OS: WorkOrder[] = MOCK_WORK_ORDERS.slice(0, 5)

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

// Equipment List for /equipamentos with linked recurring maintenance schedules
export const MOCK_EQUIPMENT_LIST: Equipment[] = [
  {
    id: 'eq-101',
    code: 'PRE-003',
    name: 'Prensa Hidráulica 300T',
    sector: 'Estamparia A',
    location: 'Galpão 02 - Linha 1',
    category: 'Hidráulica Pesada',
    criticality: 'Alta',
    availability: 62,
    status: 'Em Manutenção',
    lastMaintenance: '01/09/2024',
    nextScheduled: '04/09/2024 (Hoje)',
    qrCode: 'PCM-QR-PRE003',
    schedules: [
      {
        id: 'sch-pre-01',
        equipmentId: 'eq-101',
        equipmentCode: 'PRE-003',
        equipmentName: 'Prensa Hidráulica 300T',
        title: 'Inspeção Semanal do Sistema Hidráulico',
        type: 'Preventiva',
        frequency: 'Semanal',
        lastExecution: '28/08/2024',
        nextExecution: '04/09/2024',
        responsible: 'Lucas Pereira',
        technicalNotes:
          'Checar pressão no manômetro principal (210 bar), folga de guias e reaperto de mangueiras flexíveis.',
        active: true,
        checklistCount: 14,
        lastGeneratedWorkOrderId: 'os-154',
        status: 'Atrasado',
      },
      {
        id: 'sch-pre-02',
        equipmentId: 'eq-101',
        equipmentCode: 'PRE-003',
        equipmentName: 'Prensa Hidráulica 300T',
        title: 'Termografia e Análise de Óleo Hidráulico',
        type: 'Preditiva',
        frequency: 'Mensal',
        lastExecution: '15/08/2024',
        nextExecution: '15/09/2024',
        responsible: 'Roberto Santos',
        technicalNotes:
          'Coleta de amostra de 500ml de óleo para contagem de partículas ISO 4406 e medição infravermelha.',
        active: true,
        checklistCount: 5,
        status: 'Em Dia',
      },
    ],
  },
  {
    id: 'eq-102',
    code: 'CMP-004',
    name: 'Compressor Parafuso 75CV',
    sector: 'Central de Ar / Utilidades',
    location: 'Central de Ar Comprimido',
    category: 'Mecânica / Térmica',
    criticality: 'Alta',
    availability: 78,
    status: 'Atenção',
    lastMaintenance: '28/08/2024',
    nextScheduled: '08/09/2024',
    qrCode: 'PCM-QR-CMP004',
    schedules: [
      {
        id: 'sch-cmp-01',
        equipmentId: 'eq-102',
        equipmentCode: 'CMP-004',
        equipmentName: 'Compressor Parafuso 75CV',
        title: 'Troca de Filtros e Lubrificação Geral',
        type: 'Preventiva',
        frequency: 'Mensal',
        lastExecution: '08/08/2024',
        nextExecution: '08/09/2024',
        responsible: 'Carlos Mendes',
        technicalNotes:
          'Substituição de filtro de ar, filtro de óleo e elemento separador ar/óleo.',
        active: true,
        checklistCount: 22,
        status: 'Próximo do Vencimento',
      },
      {
        id: 'sch-cmp-02',
        equipmentId: 'eq-102',
        equipmentCode: 'CMP-004',
        equipmentName: 'Compressor Parafuso 75CV',
        title: 'Inspeção Ultrassônica de Mancais',
        type: 'Preditiva',
        frequency: 'Bimestral',
        lastExecution: '10/07/2024',
        nextExecution: '10/09/2024',
        responsible: 'Carlos Mendes',
        technicalNotes:
          'Ultrassom acústico na unidade compressora para detectar atrito preliminar.',
        active: true,
        checklistCount: 4,
        status: 'Em Dia',
      },
    ],
  },
  {
    id: 'eq-103',
    code: 'EST-007',
    name: 'Esteira Transportadora Principal',
    sector: 'Linha de Montagem 02',
    location: 'Linha 02 - Montagem Final',
    category: 'Mecânica / Movimentação',
    criticality: 'Média',
    availability: 94,
    status: 'Operacional',
    lastMaintenance: '04/09/2024',
    nextScheduled: '18/09/2024',
    qrCode: 'PCM-QR-EST007',
    schedules: [
      {
        id: 'sch-est-01',
        equipmentId: 'eq-103',
        equipmentCode: 'EST-007',
        equipmentName: 'Esteira Transportadora Principal',
        title: 'Revisão Quinzenal de Correia e Mancais',
        type: 'Preventiva',
        frequency: 'Quinzenal',
        lastExecution: '18/08/2024',
        nextExecution: '02/09/2024',
        responsible: 'Lucas Pereira',
        technicalNotes:
          'Aferição de estiramento da correia e engraxamento dos mancais oscilantes com Graxa EP2.',
        active: true,
        checklistCount: 8,
        lastGeneratedWorkOrderId: 'os-144',
        status: 'Atrasado',
      },
    ],
  },
  {
    id: 'eq-104',
    code: 'TNC-002',
    name: 'Torno CNC Usinagem 02',
    sector: 'Usinagem Pesada',
    location: 'Bloco C - Célula 03',
    category: 'Usinagem / CNC',
    criticality: 'Alta',
    availability: 71,
    status: 'Atenção',
    lastMaintenance: '25/08/2024',
    nextScheduled: '04/09/2024 (Hoje)',
    qrCode: 'PCM-QR-TNC002',
    schedules: [
      {
        id: 'sch-tnc-01',
        equipmentId: 'eq-104',
        equipmentCode: 'TNC-002',
        equipmentName: 'Torno CNC Usinagem 02',
        title: 'Coleta Espectral de Vibração FFT e Termografia',
        type: 'Preditiva',
        frequency: 'Mensal',
        lastExecution: '04/08/2024',
        nextExecution: '04/09/2024',
        responsible: 'Roberto Santos',
        technicalNotes: 'Medição nos eixos X, Y, Z do cabeçote e placa de fixação.',
        active: true,
        checklistCount: 6,
        lastGeneratedWorkOrderId: 'os-155',
        status: 'Próximo do Vencimento',
      },
      {
        id: 'sch-tnc-02',
        equipmentId: 'eq-104',
        equipmentCode: 'TNC-002',
        equipmentName: 'Torno CNC Usinagem 02',
        title: 'Revisão de Guias Lineares e Barramento',
        type: 'Preventiva',
        frequency: 'Trimestral',
        lastExecution: '01/06/2024',
        nextExecution: '12/09/2024',
        responsible: 'Roberto Santos',
        technicalNotes:
          'Limpeza de raspadores de cavaco e recarga da bomba automática de óleo de barramento ISO 68.',
        active: true,
        checklistCount: 12,
        status: 'Em Dia',
      },
    ],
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

// Enriched Calendar items for /calendario Operational Planning
export const MOCK_OPERATIONAL_EVENTS: CalendarEvent[] = [
  {
    id: 'ev-1',
    title: 'Preventiva Semanal Sistema Hidráulico',
    type: 'Preventiva',
    status: 'Programado',
    date: '2024-09-04',
    startTime: '08:00',
    endTime: '11:00',
    duration: '3h',
    equipment: 'Prensa Hidráulica 300T',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    location: 'Galpão 02 - Linha 1',
    responsible: 'Lucas Pereira',
    responsibleType: 'interno',
    preventivePlanId: 'prev-1',
    priority: 'Alta',
    description:
      'Checklist de 14 itens: checagem de pressão, reaperto de flanges, análise visual de vazamentos.',
    tags: ['Hidráulica', 'Checklist 14 itens', 'Parada Linha 1'],
  },
  {
    id: 'ev-2',
    title: 'Substituição Válvula Direcional Cilindro',
    type: 'OS Agendada',
    status: 'Em Andamento',
    date: '2024-09-04',
    startTime: '09:00',
    endTime: '11:30',
    duration: '2.5h',
    equipment: 'Prensa Hidráulica 300T',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    location: 'Galpão 02 - Linha 1',
    responsible: 'Carlos Mendes',
    responsibleType: 'interno',
    workOrderId: 'os-147',
    priority: 'Crítica',
    description:
      'Troca da válvula solenoide 24V e kit de anéis O-Ring para sanar vazamento mestre.',
    tags: ['OS-2024-0147', 'Emergencial', 'Crítica'],
  },
  {
    id: 'ev-3',
    title: 'Visita Técnica: Termografia em Subestação 13.8kV',
    type: 'Visita de Terceiro',
    status: 'Programado',
    date: '2024-09-04',
    startTime: '14:00',
    endTime: '16:30',
    duration: '2.5h',
    equipment: 'Subestação Principal 13.8kV',
    equipmentCode: 'SUB-001',
    sector: 'Utilidades',
    location: 'Pátio Elétrico Externo',
    responsible: 'André Silveira',
    responsibleType: 'terceiro',
    company: 'EletroPlanta Serviços Técnicos',
    workOrderId: 'os-149',
    priority: 'Alta',
    description:
      'Inspeção termográfica dos barramentos primários, transformador T1 e emissão de laudo técnico NR-10.',
    tags: ['Especialista NR-10', 'Contrato Terceirizado', 'Termografia'],
  },
  {
    id: 'ev-4',
    title: 'Aferição de Vibração do Fuso Eixo Z',
    type: 'Preditiva',
    status: 'Programado',
    date: '2024-09-04',
    startTime: '16:00',
    endTime: '17:30',
    duration: '1.5h',
    equipment: 'Torno CNC 02',
    equipmentCode: 'TNC-002',
    sector: 'Usinagem Pesada',
    location: 'Bloco C - Célula 03',
    responsible: 'Roberto Santos',
    responsibleType: 'interno',
    workOrderId: 'os-145',
    priority: 'Média',
    description: 'Coleta de dados de vibração FFT com acelerômetro triaxial pós-ajuste.',
    tags: ['Preditiva', 'FFT', 'Análise Vibração'],
  },
  {
    id: 'ev-5',
    title: 'Preventiva: Troca de Filtros e Lubrificação',
    type: 'Preventiva',
    status: 'Programado',
    date: '2024-09-05',
    startTime: '07:30',
    endTime: '10:30',
    duration: '3h',
    equipment: 'Compressor Parafuso 75CV',
    equipmentCode: 'CMP-004',
    sector: 'Utilidades',
    location: 'Central de Ar Comprimido',
    responsible: 'Carlos Mendes',
    responsibleType: 'interno',
    preventivePlanId: 'prev-2',
    priority: 'Média',
    description:
      'Substituição do elemento separador de ar/óleo, filtros de admissão e reposição ISO VG 68.',
    tags: ['Lubrificação', 'Ar Comprimido', 'Checklist 22 itens'],
  },
  {
    id: 'ev-6',
    title: 'Visita: Calibração de Válvulas NR-13',
    type: 'Visita de Terceiro',
    status: 'Programado',
    date: '2024-09-05',
    startTime: '13:30',
    endTime: '17:00',
    duration: '3.5h',
    equipment: 'Caldeira a Gás 02',
    equipmentCode: 'CAL-002',
    sector: 'Utilidades',
    location: 'Casa de Caldeiras',
    responsible: 'Paulo Fernando',
    responsibleType: 'terceiro',
    company: 'Caldearia & Solda Gaúcha',
    workOrderId: 'os-151',
    priority: 'Alta',
    description:
      'Teste de estanqueidade e calibração das válvulas de alívio e segurança com bancada móvel rastreada RBC.',
    tags: ['OS-2024-0151', 'Auditoria NR-13', 'Segurança', 'Válvula Alívio'],
  },
  {
    id: 'ev-7',
    title: 'Instalação Cabo de Aço e Fim de Curso',
    type: 'OS Agendada',
    status: 'Programado',
    date: '2024-09-05',
    startTime: '10:00',
    endTime: '12:30',
    duration: '2.5h',
    equipment: 'Ponte Rolante 10T',
    equipmentCode: 'PON-010',
    sector: 'Almoxarifado Geral',
    location: 'Armazém de Matéria-Prima',
    responsible: 'Lucas Pereira',
    responsibleType: 'interno',
    workOrderId: 'os-150',
    priority: 'Crítica',
    description: 'Troca do cabo de aço 16mm e reaperto de sapatas do freio eletromagnético.',
    tags: ['OS-2024-0150', 'Elevação de Carga', 'Interdição'],
  },
  {
    id: 'ev-8',
    title: 'Inspeção Semestral Chiller e Torres de Resfriamento',
    type: 'Visita de Terceiro',
    status: 'Programado',
    date: '2024-09-06',
    startTime: '08:30',
    endTime: '12:00',
    duration: '3.5h',
    equipment: 'Chiller Central 50TR',
    equipmentCode: 'CHL-001',
    sector: 'Utilidades',
    location: 'Casa de Máquinas',
    responsible: 'Juliana Costa',
    responsibleType: 'terceiro',
    company: 'RefrigeraSul Manutenção Térmica',
    workOrderId: 'os-152',
    priority: 'Média',
    description:
      'Limpeza química das serpentinas condensadoras e verificação de carga de gás refrigerante R-410A.',
    tags: ['OS-2024-0152', 'Refrigeração', 'HVAC', 'Química'],
  },
  {
    id: 'ev-9',
    title: 'Preventiva Quinzenal: Alinhamento de Esteira',
    type: 'Preventiva',
    status: 'Programado',
    date: '2024-09-06',
    startTime: '14:00',
    endTime: '16:00',
    duration: '2h',
    equipment: 'Esteira Transportadora Principal',
    equipmentCode: 'EST-007',
    sector: 'Linha de Montagem',
    location: 'Linha 02 - Montagem Final',
    responsible: 'Roberto Santos',
    responsibleType: 'interno',
    preventivePlanId: 'prev-3',
    priority: 'Baixa',
    description:
      'Revisão do conjunto moto-redutor, lubrificação de roletes e tensionamento pneumático.',
    tags: ['Linha de Montagem', 'Rolamentos'],
  },
  {
    id: 'ev-10',
    title: 'Manutenção Preditiva Ultrassom em Mancais',
    type: 'Preditiva',
    status: 'Programado',
    date: '2024-09-07',
    startTime: '09:00',
    endTime: '11:00',
    duration: '2h',
    equipment: 'Compressor Parafuso 75CV',
    equipmentCode: 'CMP-004',
    sector: 'Utilidades',
    location: 'Central de Ar Comprimido',
    responsible: 'Carlos Mendes',
    responsibleType: 'interno',
    priority: 'Baixa',
    description:
      'Inspeção por ultrassom acústico para detecção antecipada de microfissuras em pistas de rolamento.',
    tags: ['Ultrassom', 'Preditiva'],
  },
  {
    id: 'ev-11',
    title: 'Preventiva Mensal Injetora de Plástico',
    type: 'Preventiva',
    status: 'Programado',
    date: '2024-09-09',
    startTime: '08:00',
    endTime: '12:00',
    duration: '4h',
    equipment: 'Injetora Termoplástica 01',
    equipmentCode: 'INJ-001',
    sector: 'Injeção Plástica',
    location: 'Galpão 01 - Linha 2',
    responsible: 'Lucas Pereira',
    responsibleType: 'interno',
    priority: 'Alta',
    description:
      'Revisão do grupo injetor, resistências elétricas de aquecimento e troca de filtros de sucção hidráulica.',
    tags: ['Injeção', 'Hidráulica', 'Termopar'],
  },
  {
    id: 'ev-12',
    title: 'Visita Técnica: Auditoria Hidráulica Hidrotec',
    type: 'Visita de Terceiro',
    status: 'Programado',
    date: '2024-09-10',
    startTime: '10:00',
    endTime: '15:00',
    duration: '5h',
    equipment: 'Prensa Hidráulica 300T',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    location: 'Galpão 02 - Linha 1',
    responsible: 'Marcos Vinicius',
    responsibleType: 'terceiro',
    company: 'Hidrotec Automação & Hidráulica',
    workOrderId: 'os-153',
    priority: 'Alta',
    description:
      'Revisão de acumuladores de nitrogênio, blocos manifold e testes de estanqueidade sob 250 bar.',
    tags: ['OS-2024-0153', 'Hidrotec', '250 Bar', 'Alta Pressão'],
  },
  {
    id: 'ev-13',
    title: 'Revisão Geral e Limpeza de Painéis CLP',
    type: 'Preventiva',
    status: 'Programado',
    date: '2024-09-11',
    startTime: '13:00',
    endTime: '16:00',
    duration: '3h',
    equipment: 'Torno CNC 02',
    equipmentCode: 'TNC-002',
    sector: 'Usinagem Pesada',
    location: 'Bloco C - Célula 03',
    responsible: 'Lucas Pereira',
    responsibleType: 'interno',
    priority: 'Média',
    description:
      'Aspiração de resíduos metálicos no painel elétrico, reaperto de bornes e teste das fontes chaveadas 24V.',
    tags: ['CLP', 'Elétrica', 'Painel'],
  },
  {
    id: 'ev-14',
    title: 'OS Agendada: Calibração de Células de Carga',
    type: 'OS Agendada',
    status: 'Programado',
    date: '2024-09-12',
    startTime: '09:00',
    endTime: '11:00',
    duration: '2h',
    equipment: 'Esteira Transportadora Principal',
    equipmentCode: 'EST-007',
    sector: 'Linha de Montagem',
    location: 'Linha 02 - Montagem Final',
    responsible: 'Carlos Mendes',
    responsibleType: 'interno',
    priority: 'Média',
    description:
      'Aferição com pesos-padrão aferidos pelo IPEM nas balanças de pesagem dinâmica da linha.',
    tags: ['Metrologia', 'Balança'],
  },
  {
    id: 'ev-15',
    title: 'Preventiva Trimestral: Sistema de Combustão',
    type: 'Preventiva',
    status: 'Programado',
    date: '2024-09-15',
    startTime: '07:00',
    endTime: '12:00',
    duration: '5h',
    equipment: 'Caldeira a Gás 02',
    equipmentCode: 'CAL-002',
    sector: 'Utilidades',
    location: 'Casa de Caldeiras',
    responsible: 'Paulo Fernando',
    responsibleType: 'terceiro',
    company: 'Caldearia & Solda Gaúcha',
    preventivePlanId: 'prev-4',
    priority: 'Alta',
    description:
      'Descarbonização do bico injetor, teste de fotocélula de chama e regulagem ar/gás.',
    tags: ['NR-13', 'Queimador', 'Trimestral'],
  },
  {
    id: 'ev-16',
    title: 'Inspeção de Barramento e Disjuntores 63A',
    type: 'Preventiva',
    status: 'Concluído',
    date: '2024-09-02',
    startTime: '10:00',
    endTime: '12:00',
    duration: '2h',
    equipment: 'Quadro Geral QG-01',
    equipmentCode: 'QDG-001',
    sector: 'Estamparia A',
    location: 'Galpão 02',
    responsible: 'Lucas Pereira',
    responsibleType: 'interno',
    priority: 'Média',
    description: 'Reaperto geral com torquímetro calibrado e limpeza por sopro ionizado.',
    tags: ['Elétrica', 'Concluído'],
  },
  {
    id: 'ev-17',
    title: 'OS Agendada: Troca de Rolamento Eixo Secundário',
    type: 'OS Agendada',
    status: 'Concluído',
    date: '2024-09-03',
    startTime: '14:00',
    endTime: '17:00',
    duration: '3h',
    equipment: 'Torno CNC 02',
    equipmentCode: 'TNC-002',
    sector: 'Usinagem Pesada',
    location: 'Bloco C - Célula 03',
    responsible: 'Roberto Santos',
    responsibleType: 'interno',
    priority: 'Média',
    description: 'Substituição do rolamento 7008-C com montagem térmica controlada por indução.',
    tags: ['Rolamento', 'Usinagem'],
  },
  {
    id: 'ev-18',
    title: 'Revisão dos Sensores de Segurança Óptica',
    type: 'Preditiva',
    status: 'Programado',
    date: '2024-09-18',
    startTime: '08:30',
    endTime: '10:30',
    duration: '2h',
    equipment: 'Prensa Hidráulica 300T',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    location: 'Galpão 02 - Linha 1',
    responsible: 'Lucas Pereira',
    responsibleType: 'interno',
    priority: 'Alta',
    description:
      'Teste de tempo de resposta da cortina óptica de segurança NR-12 com medidor optoeletrônico.',
    tags: ['NR-12', 'Segurança', 'Cortina de Luz'],
  },
]

// Legacy compatibility alias
export const MOCK_CALENDAR_EVENTS = MOCK_OPERATIONAL_EVENTS.slice(0, 4).map((ev) => ({
  id: ev.id,
  date: '04/09',
  time: ev.startTime,
  title: ev.title,
  type: ev.type === 'OS Agendada' ? 'Corretiva' : ev.type,
  badgeColor:
    ev.type === 'Preventiva'
      ? 'green'
      : ev.type === 'Visita de Terceiro'
        ? 'amber'
        : ev.type === 'Preditiva'
          ? 'blue'
          : 'red',
  technicians: ev.responsible,
  duration: ev.duration,
}))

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

// Navigation counter badge for system modules
export const MOCK_NAV_COUNTS: Record<string, number | null> = {
  '/': null,
  '/chamados-os': 14,
  '/ordens-de-servico': 14,
  '/calendario': 4,
  '/planejamento': 4,
  '/estoque': 3,
  '/preventivas': null,
  '/qr-code': null,
  '/relatorios': null,
  '/administracao': null,
  '/configuracoes': null,
  '/equipamentos': 4,
  '/indicadores': null,
}
