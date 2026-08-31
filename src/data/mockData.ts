// Centralized mock data for PCM Dicorpo platform

export type CalendarEventType =
  | 'OS Agendada'
  | 'Preventiva'
  | 'Preditiva'
  | 'Visita de Terceiro'
  | 'Bloqueio de Indisponibilidade'

export type CalendarEventStatus =
  | 'Programado'
  | 'Em Andamento'
  | 'Concluído'
  | 'Atrasado'
  | 'Cancelado'

export type UnavailabilityReasonCategory =
  | 'Trabalho Externo'
  | 'Parada Operacional'
  | 'Treinamento / Capacitação'
  | 'Manutenção de Infraestrutura'
  | 'Férias / Ausência'
  | 'Outros'

export interface CalendarEvent {
  id: string
  title: string
  type: CalendarEventType
  status: CalendarEventStatus
  date: string // YYYY-MM-DD (ISO)
  startTime: string // HH:mm
  endTime: string // HH:mm
  duration: string
  equipment?: string
  equipmentCode?: string
  sector?: string
  responsible?: string // Technician, Contractor name, or Operator
  responsibleType?: 'interno' | 'terceiro'
  company?: string
  workOrderId?: string // Direct reference to linked WorkOrder
  workOrderCode?: string
  workOrderStatus?: OSStatus
  preventivePlanId?: string
  priority?: 'Crítica' | 'Alta' | 'Média' | 'Baixa'
  description?: string
  location?: string
  tags?: string[]

  // Vínculos operacionais visíveis no Calendário
  hasLinks?: boolean
  linkCount?: number
  isAttentionPoint?: boolean
  parentOrderCode?: string
  linkedOrderCodes?: string[]

  // Fields specific to Unavailability Blocks (non-OS events)
  isUnavailabilityBlock?: boolean
  unavailabilityReason?: string // Free text reason (Motivo livre)
  unavailabilityCategory?: UnavailabilityReasonCategory
  impactLevel?:
    | 'Parada Total de Linha'
    | 'Parada Parcial'
    | 'Indisponibilidade de Pessoal'
    | 'Informativo'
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
  stockItemId?: string
  stockQuantityRemaining?: number
  withdrawnAt?: string
  withdrawnBy?: string
  equipmentUsed?: string
  notes?: string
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

export type OSLinkType = 'pai' | 'filha' | 'relacionada'

export interface OSLink {
  id: string
  sourceOrderId: string
  sourceOrderCode: string
  targetOrderId: string
  targetOrderCode: string
  type: OSLinkType
  description?: string
  isAttentionPoint?: boolean
  attentionReason?: string
  createdAt: string
  createdBy: string
}

export interface OSAttentionPoint {
  id: string
  linkId: string
  targetOrderId: string
  targetOrderCode: string
  targetOrderTitle: string
  targetOrderStatus?: OSStatus
  targetEquipment?: string
  reason: string
  direction: 'impacta' | 'depende_de'
  createdAt: string
  createdBy: string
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

  // Estrutura de Vínculos e Dependências entre OS
  links?: OSLink[]
  isAttentionPoint?: boolean // Indica se esta OS é ou possui um ponto de atenção crítico
  parentOrderId?: string // Referência direta para OS Pai
  parentOrderCode?: string
  childOrderIds?: string[] // IDs das subordens / OSs Filhas
}

// ==================== CADASTROS MESTRE DICORPO ====================

export type SectorType = 'setor' | 'celula' | 'departamento' | 'linha'

export interface ModulePermission {
  moduleId:
    | 'dashboard'
    | 'os'
    | 'equipamentos'
    | 'planejamento'
    | 'calendario'
    | 'estoque'
    | 'indicadores'
    | 'relatorios'
    | 'cadastros'
    | 'administracao'
    | 'qrcode'
  moduleName: string
  canView: boolean
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
  canApprove?: boolean
  canExport?: boolean
}

export type RowLevelScope = 'todos' | 'proprio_setor' | 'setor_e_subordinados' | 'apenas_proprios'

export interface RowLevelSecurityRule {
  entity: 'work_orders' | 'equipments' | 'revisoes' | 'estoque' | 'relatorios'
  scope: RowLevelScope
  allowedSectorIds?: string[]
  allowedShift?: string
}

export interface SectorPermissions {
  defaultModulePermissions: ModulePermission[]
  rowLevelRules: RowLevelSecurityRule[]
  allowCrossSectorView: boolean
  restrictedToAssignedLocations?: boolean
}

export interface SectorMaster {
  id: string
  code: string
  name: string
  description?: string
  type?: SectorType // 'setor' | 'celula' | 'departamento' | 'linha'
  parentId?: string // Setor pai na árvore hierárquica (ex: Costura é pai da Célula de Costura 01)
  parentName?: string
  // Responsável principal
  manager?: string // Nome textual ou fallback
  leadUserId?: string // ID do usuário administrativo principal
  leadUserName?: string
  leadUserRole?: string
  leadUserEmail?: string
  // Subordinados vinculados a este setor / responsável
  subordinateUserIds?: string[] // IDs de usuários administrativos subordinados
  subordinateRequesterIds?: string[] // IDs de solicitantes subordinados
  subordinateUsers?: {
    id: string
    name: string
    role: string
    email?: string
    isDirectSubordinate?: boolean
  }[]
  // Permissões herdadas / associadas ao setor
  permissions?: SectorPermissions
  // Contagens
  locationCount?: number
  assetCount?: number
  color?: string
  status: 'Ativo' | 'Inativo'
  shifts?: string[] // Turnos de atuação (Turno A, B, C, Administrativo)
}

export interface LocationMaster {
  id: string
  code: string
  name: string
  sectorId: string
  sectorName: string
  building?: string
  floor?: string
  assetCount?: number
  status: 'Ativo' | 'Inativo'
}

export type RequesterStatus = 'pendente' | 'convidado' | 'ativo' | 'inativo' | 'Ativo' | 'Inativo'

export interface UserDirectPermissionOverride {
  moduleId: string
  canView?: boolean
  canCreate?: boolean
  canEdit?: boolean
  canDelete?: boolean
  canApprove?: boolean
  canExport?: boolean
}

export interface AdminUser {
  id: string
  name: string
  email: string
  initials: string
  role: 'Administrador' | 'PCM' | 'Supervisor' | 'Operador' | 'Solicitante' | 'Líder de Célula'
  accessLevel: 'Master' | 'Operação' | 'Gestão' | 'Consulta'
  department: string
  shift: 'Turno A' | 'Turno B' | 'Turno C' | 'Administrativo' | 'Geral'
  status: 'Ativo' | 'Inativo'
  linkedRequesterId?: string
  avatarColor?: string
  // Hierarquia e permissões
  primarySectorId?: string
  primarySectorName?: string
  reportsToUserId?: string // Responsável superior direto
  reportsToUserName?: string
  permissionSource?: 'usuario_direto' | 'setor_vinculado' | 'hibrido'
  customModulePermissions?: ModulePermission[]
  customRowLevelRules?: RowLevelSecurityRule[]
  effectiveScopeSummary?: string
}

export interface RequesterMaster {
  id: string
  code: string
  name: string
  email?: string
  phone?: string
  sectorId: string
  sectorName: string
  role: string
  shift: 'Turno A' | 'Turno B' | 'Turno C' | 'Administrativo' | 'Geral'
  status: RequesterStatus
  // Vínculo explícito ao ecossistema de usuários administrativos
  linkedUserId?: string
  linkedUserName?: string
  linkedUserEmail?: string
  linkedUserRole?: string
  // Rastreamento do ciclo de convite por e-mail
  invitationSentAt?: string
  invitationLastSentAt?: string
  invitationCount?: number
  invitationToken?: string
  accessCompletedAt?: string
}

export interface ServiceTypeMaster {
  id: string
  code: string
  name: string
  category:
    | 'Corretiva'
    | 'Preventiva'
    | 'Preditiva'
    | 'Melhoria'
    | 'Terceiros'
    | 'Predial'
    | 'Inspeção'
  defaultPriority: OSPriority
  estimatedHours?: number
  requiresApproval?: boolean
  description?: string
  status: 'Ativo' | 'Inativo'
}

export interface ModelPart {
  id: string
  code: string
  name: string
  partNumber?: string
  category: 'Mecânica' | 'Elétrica' | 'Pneumática' | 'Hidráulica' | 'Vedações' | 'Consumíveis'
  standardQuantity: number
  unit: string
  stockItemId?: string
  stockQuantityAvailable?: number
  recommendedReplacementHours?: number
  notes?: string
}

export interface MachineModelMaster {
  id: string
  code: string
  name: string
  manufacturer: string
  category: string
  year?: number
  power?: string // ex: "45 kW / 60 CV"
  voltage?: string // ex: "380V Trifásico 60Hz"
  pressure?: string // ex: "210 bar / 3000 PSI"
  capacity?: string // ex: "300 Toneladas"
  weight?: string // ex: "14.500 kg"
  dimensions?: string // ex: "3200 x 2400 x 4100 mm"
  lubricantType?: string // ex: "Óleo Hidráulico ISO VG 68 (Cárter 400L)"
  pneumaticPressure?: string // ex: "6.0 a 8.0 bar seco"
  machineUnderstanding: string // Dados de entendimento da máquina, princípio de funcionamento e ciclo
  maintenanceNotes: string // Observações e cuidados especiais de manutenção
  safetyInstructions?: string // Normas aplicadas (NR-12, NR-10, NR-13), bloqueios LOTO
  parts: ModelPart[] // Peças padronizadas do modelo
  manualUrl?: string
  blueprintUrl?: string
  assetCount?: number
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
  sectorId?: string
  location?: string
  locationId?: string
  criticality: 'Alta' | 'Média' | 'Baixa'
  availability: number // Percentage 0-100
  status: 'Operacional' | 'Em Manutenção' | 'Atenção'
  lastMaintenance?: string
  nextScheduled?: string
  qrCode?: string
  category?: string
  serialNumber?: string
  installationDate?: string
  voltage?: string
  power?: string

  // Vínculo ao Modelo da Máquina
  modelId?: string
  modelName?: string
  modelManufacturer?: string
  model?: MachineModelMaster

  // Peças específicas do ativo ou herdadas do modelo
  parts?: ModelPart[]

  // Dados técnicos e de entendimento específicos do ativo
  technicalSpecs?: {
    power?: string
    voltage?: string
    workingPressure?: string
    lubricant?: string
    capacity?: string
    operatingHours?: number
    dimensions?: string
  }
  machineUnderstanding?: string // Princípio de operação do ativo
  maintenanceNotes?: string // Cuidados e procedimentos de manutenção
  safetyGuidelines?: string // Requisitos de segurança LOTO / NR-12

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

// ==================== MASTER DATA SEEDS ====================

// 1. Setores Mestres Hierárquicos (Setores Pais, Células, Responsáveis e Subordinados)
export const MOCK_SECTORS_MASTER: SectorMaster[] = [
  // --- SETOR DE COSTURA (PAI) ---
  {
    id: 'sec-costura',
    code: 'COS-00',
    name: 'Setor de Costura & Confecção',
    description:
      'Área fabril têxtil e montagem de vestuário industrial Dicorpo com linhas de pesponto e overlock',
    type: 'setor',
    manager: 'Helena Ribeiro (Supervisora Geral de Costura)',
    leadUserId: 'usr-sup-costura',
    leadUserName: 'Helena Ribeiro',
    leadUserRole: 'Supervisora de Costura',
    leadUserEmail: 'helena.costura@dicorpo.ind.br',
    subordinateUserIds: ['usr-cel-cost1', 'usr-cel-cost2', 'usr-op-cost3'],
    subordinateRequesterIds: ['req-cost-1', 'req-cost-2'],
    subordinateUsers: [
      {
        id: 'usr-cel-cost1',
        name: 'Carla Silveira',
        role: 'Líder Célula Costura 01',
        email: 'carla.costura@dicorpo.ind.br',
        isDirectSubordinate: true,
      },
      {
        id: 'usr-cel-cost2',
        name: 'Patrícia Prado',
        role: 'Líder Célula Costura 02',
        email: 'patricia.costura@dicorpo.ind.br',
        isDirectSubordinate: true,
      },
      {
        id: 'usr-op-cost3',
        name: 'Renata Souza',
        role: 'Operadora Costureira Especialista',
        email: 'renata.costura@dicorpo.ind.br',
        isDirectSubordinate: true,
      },
    ],
    permissions: {
      defaultModulePermissions: [
        {
          moduleId: 'os',
          moduleName: 'Ordens de Serviço',
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: false,
          canApprove: true,
        },
        {
          moduleId: 'equipamentos',
          moduleName: 'Equipamentos',
          canView: true,
          canCreate: false,
          canEdit: true,
          canDelete: false,
        },
        {
          moduleId: 'planejamento',
          moduleName: 'Planejamento',
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: false,
        },
        {
          moduleId: 'indicadores',
          moduleName: 'Indicadores',
          canView: true,
          canCreate: false,
          canEdit: false,
          canDelete: false,
          canExport: true,
        },
      ],
      rowLevelRules: [
        { entity: 'work_orders', scope: 'setor_e_subordinados' },
        { entity: 'equipments', scope: 'setor_e_subordinados' },
      ],
      allowCrossSectorView: false,
    },
    locationCount: 3,
    assetCount: 8,
    color: '#E63946',
    status: 'Ativo',
    shifts: ['Turno A', 'Turno B'],
  },
  // --- CÉLULAS DO SETOR DE COSTURA (FILHAS) ---
  {
    id: 'sec-costura-cel1',
    code: 'COS-CEL-01',
    name: 'Célula de Costura 01 - Linha Reta & Overlock',
    description: 'Bancadas de máquinas pespontadeiras e overlock 5 fios para peças técnicas',
    type: 'celula',
    parentId: 'sec-costura',
    parentName: 'Setor de Costura & Confecção',
    manager: 'Carla Silveira (Líder de Célula)',
    leadUserId: 'usr-cel-cost1',
    leadUserName: 'Carla Silveira',
    leadUserRole: 'Líder de Célula de Costura',
    leadUserEmail: 'carla.costura@dicorpo.ind.br',
    subordinateUserIds: ['usr-op-cost3'],
    subordinateRequesterIds: ['req-cost-1'],
    subordinateUsers: [
      {
        id: 'usr-op-cost3',
        name: 'Renata Souza',
        role: 'Operadora Costureira',
        email: 'renata.costura@dicorpo.ind.br',
        isDirectSubordinate: true,
      },
    ],
    permissions: {
      defaultModulePermissions: [
        {
          moduleId: 'os',
          moduleName: 'Ordens de Serviço',
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: false,
          canApprove: false,
        },
        {
          moduleId: 'equipamentos',
          moduleName: 'Equipamentos',
          canView: true,
          canCreate: false,
          canEdit: false,
          canDelete: false,
        },
      ],
      rowLevelRules: [
        { entity: 'work_orders', scope: 'proprio_setor' },
        { entity: 'equipments', scope: 'proprio_setor' },
      ],
      allowCrossSectorView: false,
    },
    locationCount: 1,
    assetCount: 4,
    color: '#E63946',
    status: 'Ativo',
    shifts: ['Turno A'],
  },
  {
    id: 'sec-costura-cel2',
    code: 'COS-CEL-02',
    name: 'Célula de Costura 02 - Acabamento & Travete',
    description:
      'Máquinas de casear eletrônicas, travete automático e prensas térmicas de etiquetas',
    type: 'celula',
    parentId: 'sec-costura',
    parentName: 'Setor de Costura & Confecção',
    manager: 'Patrícia Prado (Líder de Célula)',
    leadUserId: 'usr-cel-cost2',
    leadUserName: 'Patrícia Prado',
    leadUserRole: 'Líder de Célula de Acabamento',
    leadUserEmail: 'patricia.costura@dicorpo.ind.br',
    subordinateUserIds: [],
    subordinateRequesterIds: ['req-cost-2'],
    subordinateUsers: [],
    permissions: {
      defaultModulePermissions: [
        {
          moduleId: 'os',
          moduleName: 'Ordens de Serviço',
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: false,
          canApprove: false,
        },
      ],
      rowLevelRules: [{ entity: 'work_orders', scope: 'proprio_setor' }],
      allowCrossSectorView: false,
    },
    locationCount: 1,
    assetCount: 4,
    color: '#E63946',
    status: 'Ativo',
    shifts: ['Turno B'],
  },

  // --- SETOR ESTAMPARIA A (PAI) ---
  {
    id: 'sec-1',
    code: 'EST-A',
    name: 'Estamparia A',
    description: 'Linha pesada de prensas hidráulicas, conformação e corte de chapas',
    type: 'setor',
    manager: 'Marcos Almeida (Supervisor de Estamparia)',
    leadUserId: 'usr-op',
    leadUserName: 'Marcos Almeida',
    leadUserRole: 'Supervisor / Operador Líder',
    leadUserEmail: 'marcos.almeida@dicorpo.ind.br',
    subordinateUserIds: ['usr-op-est2'],
    subordinateRequesterIds: ['req-1', 'req-7'],
    subordinateUsers: [
      {
        id: 'usr-op-est2',
        name: 'Thiago Faria',
        role: 'Operador Prensa Hidráulica',
        email: 'thiago.estamparia@dicorpo.ind.br',
        isDirectSubordinate: true,
      },
    ],
    permissions: {
      defaultModulePermissions: [
        {
          moduleId: 'os',
          moduleName: 'Ordens de Serviço',
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: false,
          canApprove: true,
        },
        {
          moduleId: 'equipamentos',
          moduleName: 'Equipamentos',
          canView: true,
          canCreate: false,
          canEdit: true,
          canDelete: false,
        },
        {
          moduleId: 'estoque',
          moduleName: 'Estoque de Peças',
          canView: true,
          canCreate: false,
          canEdit: false,
          canDelete: false,
        },
      ],
      rowLevelRules: [
        { entity: 'work_orders', scope: 'setor_e_subordinados' },
        { entity: 'equipments', scope: 'setor_e_subordinados' },
      ],
      allowCrossSectorView: false,
    },
    locationCount: 3,
    assetCount: 4,
    color: '#E63946',
    status: 'Ativo',
    shifts: ['Turno A', 'Turno B'],
  },
  // --- CÉLULA DE ESTAMPARIA (FILHA) ---
  {
    id: 'sec-1-cel1',
    code: 'EST-CEL-01',
    name: 'Célula de Prensagem Rápida 300T',
    description: 'Prensas Schuler com alimentação automatizada por robô transfer',
    type: 'celula',
    parentId: 'sec-1',
    parentName: 'Estamparia A',
    manager: 'Thiago Faria',
    leadUserId: 'usr-op-est2',
    leadUserName: 'Thiago Faria',
    leadUserRole: 'Operador Responsável de Prensa',
    subordinateUserIds: [],
    subordinateRequesterIds: ['req-1'],
    subordinateUsers: [],
    locationCount: 1,
    assetCount: 2,
    color: '#E63946',
    status: 'Ativo',
    shifts: ['Turno A'],
  },

  // --- SETOR USINAGEM PESADA (PAI) ---
  {
    id: 'sec-2',
    code: 'USI-01',
    name: 'Usinagem Pesada',
    description: 'Células CNC, tornos automáticos, fresadoras e retíficas industriais',
    type: 'setor',
    manager: 'Lucas Silva (Supervisor de Usinagem)',
    leadUserId: 'usr-sup-usi',
    leadUserName: 'Lucas Silva',
    leadUserRole: 'Supervisor de Usinagem & CNC',
    leadUserEmail: 'lucas.silva@dicorpo.ind.br',
    subordinateUserIds: ['usr-op-cnc1', 'usr-op-cnc2'],
    subordinateRequesterIds: ['req-2', 'req-8'],
    subordinateUsers: [
      {
        id: 'usr-op-cnc1',
        name: 'Diego Ferreira',
        role: 'Programador Torno CNC',
        email: 'diego.cnc@dicorpo.ind.br',
        isDirectSubordinate: true,
      },
      {
        id: 'usr-op-cnc2',
        name: 'Gabriel Moura',
        role: 'Operador Centro de Usinagem 5 Eixos',
        email: 'gabriel.cnc@dicorpo.ind.br',
        isDirectSubordinate: true,
      },
    ],
    permissions: {
      defaultModulePermissions: [
        {
          moduleId: 'os',
          moduleName: 'Ordens de Serviço',
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: false,
          canApprove: true,
        },
        {
          moduleId: 'equipamentos',
          moduleName: 'Equipamentos',
          canView: true,
          canCreate: false,
          canEdit: true,
          canDelete: false,
        },
        {
          moduleId: 'planejamento',
          moduleName: 'Planejamento',
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: false,
        },
      ],
      rowLevelRules: [
        { entity: 'work_orders', scope: 'setor_e_subordinados' },
        { entity: 'equipments', scope: 'setor_e_subordinados' },
      ],
      allowCrossSectorView: false,
    },
    locationCount: 4,
    assetCount: 6,
    color: '#4DA3FF',
    status: 'Ativo',
    shifts: ['Turno A', 'Turno B', 'Turno C'],
  },
  // --- CÉLULA USINAGEM (FILHA) ---
  {
    id: 'sec-2-cel1',
    code: 'USI-CEL-01',
    name: 'Célula de Centros de Usinagem 5 Eixos',
    description: 'Usinagem de blocos e moldes com comando Fanuc e Siemens 840D',
    type: 'celula',
    parentId: 'sec-2',
    parentName: 'Usinagem Pesada',
    manager: 'Diego Ferreira',
    leadUserId: 'usr-op-cnc1',
    leadUserName: 'Diego Ferreira',
    leadUserRole: 'Líder Técnico CNC',
    subordinateUserIds: ['usr-op-cnc2'],
    subordinateRequesterIds: ['req-2'],
    subordinateUsers: [
      {
        id: 'usr-op-cnc2',
        name: 'Gabriel Moura',
        role: 'Operador CNC',
        email: 'gabriel.cnc@dicorpo.ind.br',
        isDirectSubordinate: true,
      },
    ],
    locationCount: 2,
    assetCount: 3,
    color: '#4DA3FF',
    status: 'Ativo',
    shifts: ['Turno A', 'Turno B'],
  },

  // --- SETOR LINHA DE MONTAGEM (PAI) ---
  {
    id: 'sec-3',
    code: 'MON-02',
    name: 'Linha de Montagem',
    description: 'Esteiras de transporte, postos de montagem final e embalagem',
    type: 'setor',
    manager: 'Roberto Santos',
    leadUserId: 'usr-pcm',
    leadUserName: 'Roberto Santos',
    leadUserRole: 'Líder Geral de Montagem',
    subordinateUserIds: [],
    subordinateRequesterIds: ['req-8'],
    subordinateUsers: [],
    locationCount: 2,
    assetCount: 5,
    color: '#3DD68C',
    status: 'Ativo',
    shifts: ['Turno A', 'Turno B'],
  },

  // --- SETOR UTILIDADES (PAI) ---
  {
    id: 'sec-4',
    code: 'UTI-01',
    name: 'Utilidades & Infraestrutura',
    description: 'Central de ar comprimido, caldeiras a vapor, subestação e chillers',
    type: 'setor',
    manager: 'Robson Silva',
    leadUserId: 'usr-admin',
    leadUserName: 'Robson Silva',
    leadUserRole: 'Supervisor de Manutenção & Utilidades',
    subordinateUserIds: ['usr-pcm'],
    subordinateRequesterIds: ['req-3', 'req-6'],
    subordinateUsers: [
      {
        id: 'usr-pcm',
        name: 'Planejador PCM Dicorpo',
        role: 'Planejador PCM',
        email: 'pcm@dicorpo.ind.br',
        isDirectSubordinate: true,
      },
    ],
    locationCount: 4,
    assetCount: 7,
    color: '#FFB020',
    status: 'Ativo',
    shifts: ['Turno A', 'Turno B', 'Turno C'],
  },

  // --- SETOR INJEÇÃO PLÁSTICA (PAI) ---
  {
    id: 'sec-5',
    code: 'INJ-01',
    name: 'Injeção Plástica',
    description: 'Termoplásticos, moldes de injeção e periféricos de aquecimento',
    type: 'setor',
    manager: 'Juliana Costa',
    leadUserId: 'usr-eng-proc',
    leadUserName: 'Juliana Costa',
    leadUserRole: 'Engenheira de Processos & Injeção',
    subordinateUserIds: [],
    subordinateRequesterIds: ['req-4'],
    subordinateUsers: [],
    locationCount: 2,
    assetCount: 3,
    color: '#9D4EDD',
    status: 'Ativo',
    shifts: ['Administrativo', 'Turno A'],
  },

  // --- SETOR ALMOXARIFADO GERAL (PAI) ---
  {
    id: 'sec-6',
    code: 'ALM-01',
    name: 'Almoxarifado Geral',
    description: 'Estoque de matéria-prima, peças de reposição e pontes rolantes',
    type: 'setor',
    manager: 'Valdir Santos',
    leadUserId: 'usr-op',
    leadUserName: 'Valdir Santos',
    leadUserRole: 'Supervisor de Logística & Elevação',
    subordinateUserIds: [],
    subordinateRequesterIds: ['req-5'],
    subordinateUsers: [],
    locationCount: 2,
    assetCount: 2,
    color: '#64748B',
    status: 'Ativo',
    shifts: ['Turno A', 'Turno B'],
  },
]

// 2. Locais Mestres
export const MOCK_LOCATIONS_MASTER: LocationMaster[] = [
  {
    id: 'loc-1',
    code: 'GALP-02-L1',
    name: 'Galpão 02 - Linha 1',
    sectorId: 'sec-1',
    sectorName: 'Estamparia A',
    building: 'Galpão Principal 02',
    floor: 'Térreo Industrial',
    assetCount: 2,
    status: 'Ativo',
  },
  {
    id: 'loc-2',
    code: 'GALP-02-L2',
    name: 'Galpão 02 - Linha 2 (Corte)',
    sectorId: 'sec-1',
    sectorName: 'Estamparia A',
    building: 'Galpão Principal 02',
    floor: 'Térreo Industrial',
    assetCount: 2,
    status: 'Ativo',
  },
  {
    id: 'loc-3',
    code: 'BLOC-C-CEL3',
    name: 'Bloco C - Célula 03',
    sectorId: 'sec-2',
    sectorName: 'Usinagem Pesada',
    building: 'Prédio de Usinagem C',
    floor: 'Piso Reforçado',
    assetCount: 3,
    status: 'Ativo',
  },
  {
    id: 'loc-4',
    code: 'CENT-AR-01',
    name: 'Central de Ar Comprimido',
    sectorId: 'sec-4',
    sectorName: 'Utilidades',
    building: 'Casa de Compressores',
    floor: 'Térreo Externo',
    assetCount: 2,
    status: 'Ativo',
  },
  {
    id: 'loc-5',
    code: 'CASA-CALD-01',
    name: 'Casa de Caldeiras',
    sectorId: 'sec-4',
    sectorName: 'Utilidades',
    building: 'Prédio Térmico NR-13',
    floor: 'Térreo',
    assetCount: 2,
    status: 'Ativo',
  },
  {
    id: 'loc-6',
    code: 'PATIO-ELET-01',
    name: 'Pátio Elétrico Externo',
    sectorId: 'sec-4',
    sectorName: 'Utilidades',
    building: 'Subestação 13.8kV',
    floor: 'Pátio Cercado',
    assetCount: 1,
    status: 'Ativo',
  },
  {
    id: 'loc-7',
    code: 'CASA-MAQ-01',
    name: 'Casa de Máquinas / HVAC',
    sectorId: 'sec-4',
    sectorName: 'Utilidades',
    building: 'Prédio Central',
    floor: 'Subsolo Técnico',
    assetCount: 2,
    status: 'Ativo',
  },
  {
    id: 'loc-8',
    code: 'LIN-02-MONT',
    name: 'Linha 02 - Montagem Final',
    sectorId: 'sec-3',
    sectorName: 'Linha de Montagem',
    building: 'Galpão 03',
    floor: 'Térreo',
    assetCount: 3,
    status: 'Ativo',
  },
  {
    id: 'loc-9',
    code: 'GALP-01-L2',
    name: 'Galpão 01 - Linha 2',
    sectorId: 'sec-5',
    sectorName: 'Injeção Plástica',
    building: 'Galpão 01',
    floor: 'Térreo',
    assetCount: 3,
    status: 'Ativo',
  },
  {
    id: 'loc-10',
    code: 'ARM-MAT-PRIMA',
    name: 'Armazém de Matéria-Prima',
    sectorId: 'sec-6',
    sectorName: 'Almoxarifado Geral',
    building: 'Galpão Logístico',
    floor: 'Térreo',
    assetCount: 2,
    status: 'Ativo',
  },
]

// Usuários Administrativos e Operadores do Sistema Dicorpo (com Hierarquia & Permissões)
export const MOCK_ADMIN_USERS: AdminUser[] = [
  {
    id: 'usr-admin',
    name: 'Administrador Geral Dicorpo',
    email: 'admin@dicorpo.ind.br',
    initials: 'AD',
    role: 'Administrador',
    accessLevel: 'Master',
    department: 'Diretoria / PCM Central',
    shift: 'Administrativo',
    status: 'Ativo',
    avatarColor: '#E63946',
    permissionSource: 'usuario_direto',
    primarySectorId: 'sec-4',
    primarySectorName: 'Utilidades & Infraestrutura',
    effectiveScopeSummary: 'Acesso Global Ilimitado (Master) a todos os setores e módulos',
  },
  {
    id: 'usr-sup-costura',
    name: 'Helena Ribeiro',
    email: 'helena.costura@dicorpo.ind.br',
    initials: 'HR',
    role: 'Supervisor',
    accessLevel: 'Gestão',
    department: 'Setor de Costura & Confecção',
    shift: 'Turno A',
    status: 'Ativo',
    avatarColor: '#E63946',
    primarySectorId: 'sec-costura',
    primarySectorName: 'Setor de Costura & Confecção',
    permissionSource: 'setor_vinculado',
    reportsToUserId: 'usr-admin',
    reportsToUserName: 'Administrador Geral Dicorpo',
    effectiveScopeSummary:
      'Setor de Costura + Células vinculadas (Linha Reta, Acabamento e Subordinados)',
  },
  {
    id: 'usr-cel-cost1',
    name: 'Carla Silveira',
    email: 'carla.costura@dicorpo.ind.br',
    initials: 'CS',
    role: 'Líder de Célula',
    accessLevel: 'Operação',
    department: 'Célula de Costura 01',
    shift: 'Turno A',
    status: 'Ativo',
    avatarColor: '#FF5A67',
    primarySectorId: 'sec-costura-cel1',
    primarySectorName: 'Célula de Costura 01 - Linha Reta & Overlock',
    permissionSource: 'setor_vinculado',
    reportsToUserId: 'usr-sup-costura',
    reportsToUserName: 'Helena Ribeiro',
    effectiveScopeSummary: 'Escopo restrito à Célula 01 e subordinadas operacionais diretas',
  },
  {
    id: 'usr-cel-cost2',
    name: 'Patrícia Prado',
    email: 'patricia.costura@dicorpo.ind.br',
    initials: 'PP',
    role: 'Líder de Célula',
    accessLevel: 'Operação',
    department: 'Célula de Costura 02',
    shift: 'Turno B',
    status: 'Ativo',
    avatarColor: '#9D4EDD',
    primarySectorId: 'sec-costura-cel2',
    primarySectorName: 'Célula de Costura 02 - Acabamento & Travete',
    permissionSource: 'setor_vinculado',
    reportsToUserId: 'usr-sup-costura',
    reportsToUserName: 'Helena Ribeiro',
    effectiveScopeSummary: 'Escopo restrito à Célula 02 (Acabamento)',
  },
  {
    id: 'usr-op-cost3',
    name: 'Renata Souza',
    email: 'renata.costura@dicorpo.ind.br',
    initials: 'RS',
    role: 'Operador',
    accessLevel: 'Operação',
    department: 'Costura - Chão de Fábrica',
    shift: 'Turno A',
    status: 'Ativo',
    avatarColor: '#3DD68C',
    primarySectorId: 'sec-costura-cel1',
    primarySectorName: 'Célula de Costura 01 - Linha Reta & Overlock',
    permissionSource: 'setor_vinculado',
    reportsToUserId: 'usr-cel-cost1',
    reportsToUserName: 'Carla Silveira',
    effectiveScopeSummary: 'Apenas abertura e acompanhamento das próprias OSs na Célula 01',
  },
  {
    id: 'usr-op',
    name: 'Operador Dicorpo (Marcos Almeida)',
    email: 'operador@dicorpo.ind.br',
    initials: 'OP',
    role: 'Supervisor',
    accessLevel: 'Operação',
    department: 'Estamparia A',
    shift: 'Turno A',
    status: 'Ativo',
    linkedRequesterId: 'req-1',
    avatarColor: '#3DD68C',
    primarySectorId: 'sec-1',
    primarySectorName: 'Estamparia A',
    permissionSource: 'hibrido',
    reportsToUserId: 'usr-admin',
    reportsToUserName: 'Administrador Geral Dicorpo',
    effectiveScopeSummary: 'Estamparia A + Célula de Prensagem 300T e seus subordinados',
  },
  {
    id: 'usr-pcm',
    name: 'Planejador PCM Dicorpo',
    email: 'pcm@dicorpo.ind.br',
    initials: 'PC',
    role: 'PCM',
    accessLevel: 'Gestão',
    department: 'Engenharia de Manutenção',
    shift: 'Turno A',
    status: 'Ativo',
    linkedRequesterId: 'req-7',
    avatarColor: '#4DA3FF',
    permissionSource: 'usuario_direto',
    effectiveScopeSummary: 'Gestão de ordens, planos preventivos e indicadores de todas as linhas',
  },
  {
    id: 'usr-sup-usi',
    name: 'Lucas Silva',
    email: 'lucas.silva@dicorpo.ind.br',
    initials: 'LS',
    role: 'Supervisor',
    accessLevel: 'Operação',
    department: 'Usinagem Pesada',
    shift: 'Turno A',
    status: 'Ativo',
    linkedRequesterId: 'req-2',
    avatarColor: '#A371F7',
    primarySectorId: 'sec-2',
    primarySectorName: 'Usinagem Pesada',
    permissionSource: 'setor_vinculado',
    reportsToUserId: 'usr-admin',
    reportsToUserName: 'Administrador Geral Dicorpo',
    effectiveScopeSummary: 'Usinagem Pesada + Células CNC e operadores subordinados',
  },
  {
    id: 'usr-eng-proc',
    name: 'Juliana Costa',
    email: 'juliana.costa@dicorpo.ind.br',
    initials: 'JC',
    role: 'Supervisor',
    accessLevel: 'Gestão',
    department: 'Engenharia de Processos',
    shift: 'Administrativo',
    status: 'Ativo',
    linkedRequesterId: 'req-4',
    avatarColor: '#FFB020',
    primarySectorId: 'sec-5',
    primarySectorName: 'Injeção Plástica',
    permissionSource: 'setor_vinculado',
    reportsToUserId: 'usr-admin',
    reportsToUserName: 'Administrador Geral Dicorpo',
    effectiveScopeSummary: 'Setor de Injeção Plástica e aprovação técnica de serviços',
  },
]

// 3. Solicitantes Mestres (Vinculados ao ecossistema de usuários administrativos)
export const MOCK_REQUESTERS_MASTER: RequesterMaster[] = [
  {
    id: 'req-cost-1',
    code: 'REQ-COS-01',
    name: 'Carla Silveira',
    email: 'carla.costura@dicorpo.ind.br',
    phone: '(54) 99123-4567',
    sectorId: 'sec-costura-cel1',
    sectorName: 'Célula de Costura 01 - Linha Reta & Overlock',
    role: 'Líder de Célula de Costura',
    shift: 'Turno A',
    status: 'ativo',
    linkedUserId: 'usr-cel-cost1',
    linkedUserName: 'Carla Silveira',
    linkedUserEmail: 'carla.costura@dicorpo.ind.br',
    linkedUserRole: 'Líder de Célula (Turno A)',
    invitationSentAt: '2024-08-10 08:00',
    invitationLastSentAt: '2024-08-10 08:00',
    invitationCount: 1,
    accessCompletedAt: '2024-08-10 08:20',
  },
  {
    id: 'req-cost-2',
    code: 'REQ-COS-02',
    name: 'Patrícia Prado',
    email: 'patricia.costura@dicorpo.ind.br',
    phone: '(54) 99123-8899',
    sectorId: 'sec-costura-cel2',
    sectorName: 'Célula de Costura 02 - Acabamento & Travete',
    role: 'Líder de Célula de Acabamento',
    shift: 'Turno B',
    status: 'ativo',
    linkedUserId: 'usr-cel-cost2',
    linkedUserName: 'Patrícia Prado',
    linkedUserEmail: 'patricia.costura@dicorpo.ind.br',
    linkedUserRole: 'Líder de Célula (Turno B)',
    invitationSentAt: '2024-08-12 14:00',
    invitationLastSentAt: '2024-08-12 14:00',
    invitationCount: 1,
    accessCompletedAt: '2024-08-12 14:30',
  },
  {
    id: 'req-1',
    code: 'REQ-001',
    name: 'Marcos Almeida',
    email: 'marcos.almeida@dicorpo.ind.br',
    phone: '(54) 99111-2233',
    sectorId: 'sec-1',
    sectorName: 'Estamparia A',
    role: 'Operador Líder / Produção',
    shift: 'Turno A',
    status: 'ativo',
    linkedUserId: 'usr-op',
    linkedUserName: 'Operador Dicorpo',
    linkedUserEmail: 'operador@dicorpo.ind.br',
    linkedUserRole: 'Operador (Turno A)',
    invitationSentAt: '2024-08-15 08:30',
    invitationLastSentAt: '2024-08-15 08:30',
    invitationCount: 1,
    accessCompletedAt: '2024-08-15 09:10',
  },
  {
    id: 'req-2',
    code: 'REQ-002',
    name: 'Lucas Silva',
    email: 'lucas.silva@dicorpo.ind.br',
    phone: '(54) 99222-3344',
    sectorId: 'sec-2',
    sectorName: 'Usinagem Pesada',
    role: 'Operador Especialista CNC',
    shift: 'Turno A',
    status: 'ativo',
    linkedUserId: 'usr-sup-usi',
    linkedUserName: 'Lucas Silva (Usinagem)',
    linkedUserEmail: 'lucas.silva@dicorpo.ind.br',
    linkedUserRole: 'Operador',
    invitationSentAt: '2024-08-20 09:00',
    invitationLastSentAt: '2024-08-20 09:00',
    invitationCount: 1,
    accessCompletedAt: '2024-08-20 09:40',
  },
  {
    id: 'req-3',
    code: 'REQ-003',
    name: 'Robson Silva',
    email: 'robson.silva@dicorpo.ind.br',
    phone: '(54) 99333-4455',
    sectorId: 'sec-4',
    sectorName: 'Utilidades',
    role: 'Supervisor de Manutenção & Utilidades',
    shift: 'Turno A',
    status: 'convidado',
    linkedUserId: 'usr-admin',
    linkedUserName: 'Administrador Geral Dicorpo',
    linkedUserEmail: 'admin@dicorpo.ind.br',
    linkedUserRole: 'Administrador Master',
    invitationSentAt: '2024-09-02 14:15',
    invitationLastSentAt: '2024-09-02 14:15',
    invitationCount: 1,
    invitationToken: 'INV-ROBSON-7841',
  },
  {
    id: 'req-4',
    code: 'REQ-004',
    name: 'Juliana Costa',
    email: 'juliana.costa@dicorpo.ind.br',
    phone: '(54) 99444-5566',
    sectorId: 'sec-5',
    sectorName: 'Injeção Plástica',
    role: 'Engenheira de Processos',
    shift: 'Administrativo',
    status: 'ativo',
    linkedUserId: 'usr-eng-proc',
    linkedUserName: 'Juliana Costa (Processos)',
    linkedUserEmail: 'juliana.costa@dicorpo.ind.br',
    linkedUserRole: 'Supervisor / Gestão',
    invitationSentAt: '2024-08-18 11:00',
    invitationLastSentAt: '2024-08-18 11:00',
    invitationCount: 1,
    accessCompletedAt: '2024-08-18 11:25',
  },
  {
    id: 'req-5',
    code: 'REQ-005',
    name: 'Valdir Santos',
    email: 'valdir.santos@dicorpo.ind.br',
    phone: '(54) 99555-6677',
    sectorId: 'sec-6',
    sectorName: 'Almoxarifado Geral',
    role: 'Operador de Logística & Elevação',
    shift: 'Turno B',
    status: 'pendente',
    linkedUserId: 'usr-op',
    linkedUserName: 'Operador Dicorpo (Supervisor)',
    linkedUserEmail: 'operador@dicorpo.ind.br',
    linkedUserRole: 'Operação',
    invitationCount: 0,
  },
  {
    id: 'req-6',
    code: 'REQ-006',
    name: 'Lucas Pereira',
    email: 'lucas.pereira@dicorpo.ind.br',
    phone: '(54) 99666-7788',
    sectorId: 'sec-4',
    sectorName: 'Utilidades',
    role: 'Eletrotécnico Especialista PCM',
    shift: 'Turno A',
    status: 'ativo',
    linkedUserId: 'usr-pcm',
    linkedUserName: 'Planejador PCM Dicorpo',
    linkedUserEmail: 'pcm@dicorpo.ind.br',
    linkedUserRole: 'PCM / Gestão',
    invitationSentAt: '2024-08-10 07:30',
    invitationLastSentAt: '2024-08-10 07:30',
    invitationCount: 1,
    accessCompletedAt: '2024-08-10 08:00',
  },
  {
    id: 'req-7',
    code: 'REQ-007',
    name: 'Carlos Mendes',
    email: 'carlos.mendes@dicorpo.ind.br',
    phone: '(54) 99777-8800',
    sectorId: 'sec-1',
    sectorName: 'Estamparia A',
    role: 'Mecânico Sênior / Supervisor PCM',
    shift: 'Turno A',
    status: 'ativo',
    linkedUserId: 'usr-admin',
    linkedUserName: 'Administrador Geral Dicorpo',
    linkedUserEmail: 'admin@dicorpo.ind.br',
    linkedUserRole: 'Administrador Master',
    invitationSentAt: '2024-08-01 08:00',
    invitationLastSentAt: '2024-08-01 08:00',
    invitationCount: 1,
    accessCompletedAt: '2024-08-01 08:15',
  },
  {
    id: 'req-8',
    code: 'REQ-008',
    name: 'Roberto Santos',
    email: 'roberto.santos@dicorpo.ind.br',
    phone: '(54) 99888-9911',
    sectorId: 'sec-2',
    sectorName: 'Usinagem Pesada',
    role: 'Técnico Mecatrônico & Preditiva',
    shift: 'Turno B',
    status: 'inativo',
    linkedUserId: 'usr-pcm',
    linkedUserName: 'Planejador PCM Dicorpo',
    linkedUserEmail: 'pcm@dicorpo.ind.br',
    linkedUserRole: 'PCM / Gestão',
    invitationSentAt: '2024-07-15 10:00',
    invitationLastSentAt: '2024-07-15 10:00',
    invitationCount: 1,
    accessCompletedAt: '2024-07-15 10:30',
  },
]

// 4. Tipos de Serviço Realizado
export const MOCK_SERVICE_TYPES_MASTER: ServiceTypeMaster[] = [
  {
    id: 'srv-1',
    code: 'CORR-EMERG',
    name: 'Corretiva Emergencial (Parada de Linha)',
    category: 'Corretiva',
    defaultPriority: 'Crítica',
    estimatedHours: 2.5,
    requiresApproval: false,
    description: 'Atendimento imediato para reestabelecer máquina parada com perda produtiva',
    status: 'Ativo',
  },
  {
    id: 'srv-2',
    code: 'CORR-PROG',
    name: 'Corretiva Programada / Agendada',
    category: 'Corretiva',
    defaultPriority: 'Média',
    estimatedHours: 4.0,
    requiresApproval: true,
    description: 'Substituição de componentes desgastados sem parada imediata da produção',
    status: 'Ativo',
  },
  {
    id: 'srv-3',
    code: 'PREV-SIST',
    name: 'Manutenção Preventiva Sistemática',
    category: 'Preventiva',
    defaultPriority: 'Média',
    estimatedHours: 3.0,
    requiresApproval: false,
    description:
      'Checklist periódico de lubrificação, reaperto, trocas de filtro e ajustes conforme plano',
    status: 'Ativo',
  },
  {
    id: 'srv-4',
    code: 'PRED-ANAL',
    name: 'Inspeção Preditiva (Vibração / Termografia)',
    category: 'Preditiva',
    defaultPriority: 'Média',
    estimatedHours: 1.5,
    requiresApproval: false,
    description:
      'Coleta espectral FFT, medição infravermelha e análise de óleo isolante/hidráulico',
    status: 'Ativo',
  },
  {
    id: 'srv-5',
    code: 'TERC-ESPEC',
    name: 'Serviço Especializado de Terceiros',
    category: 'Terceiros',
    defaultPriority: 'Alta',
    estimatedHours: 4.5,
    requiresApproval: true,
    description: 'Intervenção técnica de fabricante ou fornecedor homologado (NR-10, NR-13, ART)',
    status: 'Ativo',
  },
  {
    id: 'srv-6',
    code: 'MELH-KAIZEN',
    name: 'Melhoria / Adequação NR-12 / Kaizen',
    category: 'Melhoria',
    defaultPriority: 'Baixa',
    estimatedHours: 8.0,
    requiresApproval: true,
    description: 'Projetos de adequação ergonômica, proteções fixas e otimização de setup',
    status: 'Ativo',
  },
  {
    id: 'srv-7',
    code: 'INSP-SEG',
    name: 'Inspeção de Segurança & Calibração',
    category: 'Inspeção',
    defaultPriority: 'Alta',
    estimatedHours: 2.0,
    requiresApproval: false,
    description:
      'Aferição de pressostatos, válvulas de alívio e dispositivos de intertravamento LOTO',
    status: 'Ativo',
  },
]

// 5. Modelos de Máquinas Mestres com Peças, Informações Técnicas e Entendimento
export const MOCK_MACHINE_MODELS_MASTER: MachineModelMaster[] = [
  {
    id: 'mod-1',
    code: 'MOD-SCHULER-300T',
    name: 'Prensa Hidráulica Série H-300',
    manufacturer: 'Schuler / Gutmann',
    category: 'Prensas & Estamparia',
    year: 2021,
    power: '45 kW / 60 CV',
    voltage: '380V Trifásico 60Hz',
    pressure: '210 bar (Máxima 250 bar)',
    capacity: '300 Toneladas Métricas',
    weight: '16.800 kg',
    dimensions: '3400 x 2600 x 4300 mm',
    lubricantType: 'Óleo Hidráulico ISO VG 68 (Volume Cárter: 450 Litros)',
    pneumaticPressure: '6.0 a 7.5 bar seco e filtrado',
    machineUnderstanding:
      'Máquina de conformação a frio por pistão duplo de alta pressão. Opera em ciclo contínuo ou simples com controle eletrônico via CLP Siemens S7-1500 e cortinas de luz ópticas integradas para proteção do operador. A descida rápida ocorre por gravidade e pré-enchimento do cilindro superior, com pressurização nos últimos 15mm de curso.',
    maintenanceNotes:
      '1. Verificar contaminação do óleo a cada 500h (ISO 4406 alvo: 16/14/11).\n2. Reapertar parafusos da mesa de fixação e cabeçote a cada 6 meses com torquímetro calibrado (torque: 420 Nm).\n3. Inspecionar vazamentos no manifold e gaxetas do cilindro mestre.\n4. Bloqueio LOTO mecânico obrigatório na descida do martelo para qualquer intervenção.',
    safetyInstructions:
      'Conforme NR-12 Anexo VIII: bi-manual com simultaneidade e cortinas de luz cat. 4. Válvula de segurança hidráulica monitorada com canal duplo.',
    parts: [
      {
        id: 'prt-101',
        code: 'VALV-DIR-24V',
        name: 'Válvula Direcional Solenoide 4/3 Vias 24V DC',
        partNumber: 'REXROTH-4WE6D6X/EG24N9K4',
        category: 'Hidráulica',
        standardQuantity: 2,
        unit: 'un',
        stockItemId: 'st-3',
        stockQuantityAvailable: 2,
        recommendedReplacementHours: 8000,
        notes: 'Válvula mestre de comando do avanço e retorno do pistão principal',
      },
      {
        id: 'prt-102',
        code: 'VED-ORING-KIT',
        name: 'Kit de Vedações e Anéis O-Ring NBR 90 Shore',
        partNumber: 'KIT-SEAL-H300-NBR',
        category: 'Vedações',
        standardQuantity: 1,
        unit: 'kit',
        stockItemId: 'st-5',
        stockQuantityAvailable: 12,
        recommendedReplacementHours: 4000,
        notes: 'Kit completo para vedação do manifold de válvulas e flanges',
      },
      {
        id: 'prt-103',
        code: 'LUB-ISO-68',
        name: 'Óleo Hidráulico Mineral Antidesgaste ISO VG 68',
        partNumber: 'SHELL-TELLUS-S2-MX68',
        category: 'Consumíveis',
        standardQuantity: 450,
        unit: 'litros',
        stockItemId: 'st-2',
        stockQuantityAvailable: 4,
        recommendedReplacementHours: 2000,
        notes: 'Cárter principal com filtro de retorno de 10 micras',
      },
      {
        id: 'prt-104',
        code: 'MAN-DIG-400B',
        name: 'Transmissor de Pressão 0-400 bar 4-20mA',
        partNumber: 'WIKA-S10-400BAR',
        category: 'Elétrica',
        standardQuantity: 2,
        unit: 'un',
        recommendedReplacementHours: 12000,
        notes: 'Monitora pressão do circuito principal e alívio de segurança',
      },
      {
        id: 'prt-105',
        code: 'GAX-POL-180',
        name: 'Gaxeta Poliuretano 180x200x15 mm Martelo',
        partNumber: 'PARKER-B3-180',
        category: 'Vedações',
        standardQuantity: 2,
        unit: 'un',
        recommendedReplacementHours: 6000,
        notes: 'Vedação dinâmica principal do êmbolo 300T',
      },
    ],
    assetCount: 1,
  },
  {
    id: 'mod-2',
    code: 'MOD-ATLAS-GA75',
    name: 'Compressor Rotativo de Parafuso GA 75 VSD',
    manufacturer: 'Atlas Copco',
    category: 'Compressores & Ar Comprimido',
    year: 2020,
    power: '55 kW / 75 CV',
    voltage: '380V Trifásico 60Hz',
    pressure: '8.5 bar efetivo (123 PSI)',
    capacity: '12.8 m³/min (FAD)',
    weight: '1.450 kg',
    dimensions: '2200 x 1100 x 1950 mm',
    lubricantType: 'Óleo Sintético Roto-Inject Fluid (Volume: 28 Litros)',
    pneumaticPressure: 'Auto-gerado',
    machineUnderstanding:
      'Compressor industrial de ar comprimido com tecnologia de parafuso rotativo assimétrico lubrificado e inversor de frequência (VSD). O ar aspirado é comprimido progressivamente nos lóbulos e resfriado por radiador aletado ar/óleo. O sistema eletrônico Elektronikon monitora pressão de rede, temperatura de descarga e horas de carga/alívio.',
    maintenanceNotes:
      '1. Alarme térmico ajustado em 95°C e corte por segurança em 105°C.\n2. Limpeza quinzenal por ar comprimido do trocador de calor e radiador externo.\n3. Troca do elemento separador ar/óleo a cada 4.000h ou dP > 0.8 bar.\n4. Drenagem automática do vaso condensador inspecionada semanalmente.',
    safetyInstructions:
      'Válvula de segurança calibrada em 10 bar conforme NR-13. Bloqueio elétrico LOTO no disjuntor principal antes de abrir painéis acústicos.',
    parts: [
      {
        id: 'prt-201',
        code: 'FILT-AR-GA75',
        name: 'Elemento Filtrante de Admissão de Ar Heavy Duty',
        partNumber: 'AC-1613-8720-00',
        category: 'Consumíveis',
        standardQuantity: 1,
        unit: 'un',
        recommendedReplacementHours: 2000,
        notes: 'Filtragem inicial de partículas atmosféricas',
      },
      {
        id: 'prt-202',
        code: 'FILT-OLEO-GA75',
        name: 'Filtro de Óleo Lubrificante Rosqueável',
        partNumber: 'AC-1625-7525-00',
        category: 'Consumíveis',
        standardQuantity: 1,
        unit: 'un',
        recommendedReplacementHours: 2000,
        notes: 'Retém partículas sólidas do circuito lubrificante',
      },
      {
        id: 'prt-203',
        code: 'ELEM-SEP-GA75',
        name: 'Elemento Separador Ar/Óleo Spin-On',
        partNumber: 'AC-1622-0871-00',
        category: 'Consumíveis',
        standardQuantity: 1,
        unit: 'un',
        recommendedReplacementHours: 4000,
        notes: 'Garante residual de óleo < 3 ppm no ar comprimido',
      },
      {
        id: 'prt-204',
        code: 'DISJ-3P-63A',
        name: 'Disjuntor Motor Tripolar 63A Curva D',
        partNumber: 'SIEMENS-3RV2031-4JA10',
        category: 'Elétrica',
        standardQuantity: 1,
        unit: 'un',
        stockItemId: 'st-4',
        stockQuantityAvailable: 8,
        recommendedReplacementHours: 20000,
        notes: 'Proteção contra sobrecarga do motor WEG IE4 75CV',
      },
    ],
    assetCount: 1,
  },
  {
    id: 'mod-3',
    code: 'MOD-ROMI-GL280',
    name: 'Torno CNC de Produção GL 280M',
    manufacturer: 'Indústrias Romi S.A.',
    category: 'Usinagem & CNC',
    year: 2022,
    power: '18.5 kW / 25 CV',
    voltage: '220/380V Trifásico 60Hz',
    pressure: 'Hidráulica de placa 40 bar / Pneumática 6 bar',
    capacity: 'Diâmetro torneável 280 mm x Comprimento 540 mm',
    weight: '4.800 kg',
    dimensions: '2650 x 1850 x 1900 mm',
    lubricantType: 'Óleo Barramento ISO VG 68 e Fluido Solúvel Sintético 7%',
    pneumaticPressure: '5.5 a 6.5 bar constante',
    machineUnderstanding:
      'Torno CNC de alta rigidez com barramento inclinado a 30°, torre porta-ferramentas de 12 posições com acionamento para ferramentas rotativas (eixo C) e comando Fanuc 0i-TF Plus. Possui guias lineares de rolos nos eixos X e Z, fuso de esferas recirculantes retificado e cabeçote com rolamentos de superprecisão angulares.',
    maintenanceNotes:
      '1. Coleta preditiva de vibração no fuso a cada 30 dias (limite alerta: 2.8 mm/s RMS).\n2. Nível da central de lubrificação automática de barramento inspecionado diariamente.\n3. Checar estanqueidade dos protetores telescópicos em inox contra cavacos.\n4. Calibrar alinhamento da placa hidráulica e contra-ponto trimestralmente.',
    safetyInstructions:
      'Porta automática blindada com vidro de policarbonato 12mm e trava de segurança por chave codificada RFID conforme NR-12.',
    parts: [
      {
        id: 'prt-301',
        code: 'ROL-7008-C',
        name: 'Rolamento de Contato Angular Superprecisão 7008-C',
        partNumber: 'NSK-7008-CTYNSULP4',
        category: 'Mecânica',
        standardQuantity: 2,
        unit: 'un',
        stockItemId: 'st-1',
        stockQuantityAvailable: 3,
        recommendedReplacementHours: 10000,
        notes: 'Par casado do fuso eixo Z com pré-carga leve',
      },
      {
        id: 'prt-302',
        code: 'RASP-GUIA-X',
        name: 'Kit Raspadores de Cavaco Guias Lineares Eixo X/Z',
        partNumber: 'ROMI-RASP-GL280-SET',
        category: 'Vedações',
        standardQuantity: 1,
        unit: 'kit',
        recommendedReplacementHours: 3000,
        notes: 'Impede penetração de cavacos finos nos patins de rolos',
      },
      {
        id: 'prt-303',
        code: 'BOMB-LUB-AUTO',
        name: 'Bomba Automática de Lubrificação Barramento 24V',
        partNumber: 'LUBE-MDR-02-24V',
        category: 'Elétrica',
        standardQuantity: 1,
        unit: 'un',
        recommendedReplacementHours: 15000,
        notes: 'Dosagem volumétrica programada a cada 15 min de usinagem',
      },
    ],
    assetCount: 1,
  },
  {
    id: 'mod-4',
    code: 'MOD-EST-CORR-20M',
    name: 'Esteira Transportadora Industrial Modular 20m',
    manufacturer: 'Dicorpo Equipamentos & Automação',
    category: 'Movimentação & Logística',
    year: 2019,
    power: '4.0 kW / 5.5 CV',
    voltage: '380V Trifásico',
    capacity: 'Carga contínua até 500 kg/m linear',
    weight: '2.100 kg',
    dimensions: '20000 x 800 x 950 mm',
    lubricantType: 'Graxa Complexo de Lítio EP2 nos Mancais Oscilantes',
    machineUnderstanding:
      'Transportador contínuo de lona emborrachada reforçada com 3 lonas sintéticas, acionado por moto-redutor de engrenagens helicoidais Sew-Eurodrive e inversor Weg CFW500. Estrutura em perfil de aço carbono estrutural com roletes de carga e retorno montados em mancais de ferro fundido.',
    maintenanceNotes:
      '1. Lubrificação quinzenal com bico graxeiro nos mancais UCFL 206.\n2. Checagem visual de alinhamento e centragem da correia nos tambores motriz e tensor.\n3. Teste dos cabos de emergência puxáveis instalados em toda a extensão da linha.',
    safetyInstructions:
      'Cabo de emergência contínuo com chave parada total e proteção física de partes móveis e tambores conforme NR-12.',
    parts: [
      {
        id: 'prt-401',
        code: 'GRX-EP2-LUB',
        name: 'Graxa Complexo de Lítio EP2 Alta Aderência',
        partNumber: 'LUBRAX-LITH-EP2',
        category: 'Consumíveis',
        standardQuantity: 2,
        unit: 'kg',
        recommendedReplacementHours: 500,
        notes: 'Engraxamento de 16 mancais oscilantes',
      },
      {
        id: 'prt-402',
        code: 'MANC-UCFL-206',
        name: 'Mancal Flange Oval com Rolamento UCFL 206 30mm',
        partNumber: 'FAG-UCFL206-J7',
        category: 'Mecânica',
        standardQuantity: 4,
        unit: 'un',
        recommendedReplacementHours: 8000,
        notes: 'Apoio dos tambores de tração e retorno',
      },
      {
        id: 'prt-403',
        code: 'CHAV-PULL-CORD',
        name: 'Chave de Emergência por Cabo com Reset Manual',
        partNumber: 'SCHMERSAL-ZQ900-22',
        category: 'Elétrica',
        standardQuantity: 2,
        unit: 'un',
        recommendedReplacementHours: 20000,
        notes: 'Dispositivo de segurança ao longo dos 20 metros',
      },
    ],
    assetCount: 1,
  },
]

// Equipment List for /equipamentos with linked recurring maintenance schedules and rich machine model connection
export const MOCK_EQUIPMENT_LIST: Equipment[] = [
  {
    id: 'eq-101',
    code: 'PRE-003',
    name: 'Prensa Hidráulica 300T',
    sector: 'Estamparia A',
    sectorId: 'sec-1',
    location: 'Galpão 02 - Linha 1',
    locationId: 'loc-1',
    category: 'Hidráulica Pesada',
    criticality: 'Alta',
    availability: 62,
    status: 'Em Manutenção',
    lastMaintenance: '01/09/2024',
    nextScheduled: '04/09/2024 (Hoje)',
    qrCode: 'PCM-QR-PRE003',
    serialNumber: 'SCH-300T-2021-089',
    installationDate: '15/03/2021',
    voltage: '380V Trifásico 60Hz',
    power: '45 kW / 60 CV',
    modelId: 'mod-1',
    modelName: 'Prensa Hidráulica Série H-300',
    modelManufacturer: 'Schuler / Gutmann',
    model: MOCK_MACHINE_MODELS_MASTER[0],
    parts: MOCK_MACHINE_MODELS_MASTER[0].parts,
    technicalSpecs: {
      power: '45 kW / 60 CV',
      voltage: '380V Trifásico 60Hz',
      workingPressure: '210 bar nominal (250 bar máx)',
      lubricant: 'Óleo Hidráulico Mineral ISO VG 68 (450 Litros)',
      capacity: '300 Toneladas',
      operatingHours: 8420,
      dimensions: '3400 x 2600 x 4300 mm',
    },
    machineUnderstanding:
      'Prensa principal da Linha 1 de estampagem de chapas grossas. O ciclo opera com pressurização rápida em circuito fechado regenerativo, atuando em conjunto com alimentador automático de bobinas.',
    maintenanceNotes:
      'Atenção especial ao aperto da válvula proporcional e verificação diária de temperatura do trocador ar/óleo. Substituir gaxetas em paradas programadas de fim de ano.',
    safetyGuidelines:
      'Conforme NR-12: Obrigatório bloqueio físico LOTO com pino de retenção mecânica do martelo antes de adentrar a área interna das ferramentas.',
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
    sector: 'Utilidades',
    sectorId: 'sec-4',
    location: 'Central de Ar Comprimido',
    locationId: 'loc-4',
    category: 'Mecânica / Térmica',
    criticality: 'Alta',
    availability: 78,
    status: 'Atenção',
    lastMaintenance: '28/08/2024',
    nextScheduled: '08/09/2024',
    qrCode: 'PCM-QR-CMP004',
    serialNumber: 'AC-GA75-2020-4412',
    installationDate: '10/06/2020',
    voltage: '380V Trifásico 60Hz',
    power: '55 kW / 75 CV',
    modelId: 'mod-2',
    modelName: 'Compressor Rotativo de Parafuso GA 75 VSD',
    modelManufacturer: 'Atlas Copco',
    model: MOCK_MACHINE_MODELS_MASTER[1],
    parts: MOCK_MACHINE_MODELS_MASTER[1].parts,
    technicalSpecs: {
      power: '55 kW / 75 CV',
      voltage: '380V Trifásico',
      workingPressure: '8.5 bar efetivo',
      lubricant: 'Óleo Sintético Roto-Inject (28L)',
      capacity: '12.8 m³/min (FAD)',
      operatingHours: 14200,
      dimensions: '2200 x 1100 x 1950 mm',
    },
    machineUnderstanding:
      'Gera ar comprimido filtrado e desumidificado para toda a planta fabril da Dicorpo. Modula a rotação via inversor conforme demanda de consumo dos galpões.',
    maintenanceNotes:
      'Limpeza de aletas do radiador a cada 15 dias. Se a temperatura de descarga ultrapassar 92°C, inspecionar válvula termostática de expansão.',
    safetyGuidelines:
      'Vaso de pressão categoria IV enquadrado na NR-13. Válvula de segurança calibrada com certificado rastreado RBC.',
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
    sector: 'Linha de Montagem',
    sectorId: 'sec-3',
    location: 'Linha 02 - Montagem Final',
    locationId: 'loc-8',
    category: 'Mecânica / Movimentação',
    criticality: 'Média',
    availability: 94,
    status: 'Operacional',
    lastMaintenance: '04/09/2024',
    nextScheduled: '18/09/2024',
    qrCode: 'PCM-QR-EST007',
    serialNumber: 'EST-MOD-2019-012',
    installationDate: '22/01/2019',
    voltage: '380V Trifásico',
    power: '4.0 kW / 5.5 CV',
    modelId: 'mod-4',
    modelName: 'Esteira Transportadora Industrial Modular 20m',
    modelManufacturer: 'Dicorpo Equipamentos & Automação',
    model: MOCK_MACHINE_MODELS_MASTER[3],
    parts: MOCK_MACHINE_MODELS_MASTER[3].parts,
    technicalSpecs: {
      power: '4.0 kW / 5.5 CV',
      voltage: '380V Trifásico',
      workingPressure: 'N/A',
      lubricant: 'Graxa Complexo de Lítio EP2',
      capacity: '500 kg/m',
      operatingHours: 18900,
      dimensions: '20000 x 800 x 950 mm',
    },
    machineUnderstanding:
      'Transporta conjuntos semi-acabados através dos postos de montagem com velocidade ajustada de 0.2 a 0.8 m/s.',
    maintenanceNotes:
      'Revisão quinzenal de tensionamento mecânico e engraxamento dos mancais oscilantes com bicos tipo graxeira.',
    safetyGuidelines:
      'Cabos de segurança vermelhos em ambos os lados interligados a relés de segurança de parada instantânea.',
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
    sectorId: 'sec-2',
    location: 'Bloco C - Célula 03',
    locationId: 'loc-3',
    category: 'Usinagem / CNC',
    criticality: 'Alta',
    availability: 71,
    status: 'Atenção',
    lastMaintenance: '25/08/2024',
    nextScheduled: '04/09/2024 (Hoje)',
    qrCode: 'PCM-QR-TNC002',
    serialNumber: 'ROMI-GL280-2022-774',
    installationDate: '18/04/2022',
    voltage: '380V Trifásico 60Hz',
    power: '18.5 kW / 25 CV',
    modelId: 'mod-3',
    modelName: 'Torno CNC de Produção GL 280M',
    modelManufacturer: 'Indústrias Romi S.A.',
    model: MOCK_MACHINE_MODELS_MASTER[2],
    parts: MOCK_MACHINE_MODELS_MASTER[2].parts,
    technicalSpecs: {
      power: '18.5 kW / 25 CV',
      voltage: '380V Trifásico',
      workingPressure: '40 bar hidráulico',
      lubricant: 'Óleo Barramento ISO 68 / Graxa de fuso Klüber',
      capacity: 'Diâmetro 280mm x 540mm',
      operatingHours: 6100,
      dimensions: '2650 x 1850 x 1900 mm',
    },
    machineUnderstanding:
      'Executa desbaste e acabamento dimensional em eixos de alta precisão (tolerância IT6). Trabalha com rotações até 5000 RPM.',
    maintenanceNotes:
      'Monitorar espectro de vibração FFT no mancal dianteiro do fuso para evitar desvios micrométricos e quebra de ferramentas.',
    safetyGuidelines:
      'Intertravamento de segurança de porta e frenagem dinâmica eletrônica imediata em caso de abertura.',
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
// Features all Work Orders, Preventives, Predictives, and Unavailability / Agenda Blocks
export const MOCK_OPERATIONAL_EVENTS: CalendarEvent[] = [
  // 1. OS-2024-0147 (Corretiva Emergencial Crítica na Prensa)
  {
    id: 'ev-os-147',
    title: 'OS-2024-0147: Reparo de Vazamento Hidráulico Válvula Direcional',
    type: 'OS Agendada',
    status: 'Em Andamento',
    date: '2024-09-04',
    startTime: '08:30',
    endTime: '11:30',
    duration: '3h',
    equipment: 'Prensa Hidráulica 300T',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    location: 'Galpão 02 - Linha 1',
    responsible: 'Marcos Almeida / Carlos Mendes',
    responsibleType: 'interno',
    workOrderId: 'os-147',
    workOrderCode: 'OS-2024-0147',
    workOrderStatus: 'Aberta',
    priority: 'Crítica',
    hasLinks: true,
    linkCount: 1,
    isAttentionPoint: true,
    linkedOrderCodes: ['OS-2024-0153 (Filha)'],
    description:
      'Vazamento hidráulico severo na válvula direcional principal do cilindro mestre. Substituição de solenóide e kit de O-Rings NBR.',
    tags: ['OS-2024-0147', 'Emergencial', 'Crítica', 'Hidráulica', 'OS-Pai'],
  },
  // 2. OS-2024-0146 (Corretiva Compressor Parafuso 75CV)
  {
    id: 'ev-os-146',
    title: 'OS-2024-0146: Desobstrução Radiador de Óleo & Alarme Térmico',
    type: 'OS Agendada',
    status: 'Em Andamento',
    date: '2024-09-04',
    startTime: '07:45',
    endTime: '10:00',
    duration: '2h15m',
    equipment: 'Compressor Parafuso 75CV',
    equipmentCode: 'CMP-004',
    sector: 'Utilidades',
    location: 'Central de Ar Comprimido',
    responsible: 'Carlos Mendes',
    responsibleType: 'interno',
    workOrderId: 'os-146',
    workOrderCode: 'OS-2024-0146',
    workOrderStatus: 'Em Andamento',
    priority: 'Alta',
    description:
      'Temperatura de descarga acima do limite de segurança (94°C) com alarme contínuo. Limpeza de aletas e verificação de óleo ISO VG 68.',
    tags: ['OS-2024-0146', 'Térmica', 'Ar Comprimido'],
  },
  // 3. OS-2024-0145 (Corretiva Programada Torno CNC 02)
  {
    id: 'ev-os-145',
    title: 'OS-2024-0145: Substituição do Rolamento 7008-C Eixo Z',
    type: 'OS Agendada',
    status: 'Programado',
    date: '2024-09-05',
    startTime: '15:00',
    endTime: '18:00',
    duration: '3h',
    equipment: 'Torno CNC 02',
    equipmentCode: 'TNC-002',
    sector: 'Usinagem Pesada',
    location: 'Bloco C - Célula 03',
    responsible: 'Roberto Santos',
    responsibleType: 'interno',
    workOrderId: 'os-145',
    workOrderCode: 'OS-2024-0145',
    workOrderStatus: 'Aguardando Peça / Terceiro',
    priority: 'Média',
    hasLinks: true,
    linkCount: 1,
    isAttentionPoint: true,
    linkedOrderCodes: ['OS-2024-0155 (Filha)'],
    description:
      'Substituição do rolamento de precisão do fuso principal eixo Z devido a vibração metálica em alta rotação.',
    tags: ['OS-2024-0145', 'Usinagem', 'Rolamento', 'OS-Pai'],
  },
  // 4. OS-2024-0148 (Injetora Termoplástica 01)
  {
    id: 'ev-os-148',
    title: 'OS-2024-0148: Validação do Sensor Indutivo M12 Molde',
    type: 'OS Agendada',
    status: 'Em Andamento',
    date: '2024-09-04',
    startTime: '11:00',
    endTime: '12:30',
    duration: '1.5h',
    equipment: 'Injetora Termoplástica 01',
    equipmentCode: 'INJ-001',
    sector: 'Injeção Plástica',
    location: 'Galpão 01 - Linha 2',
    responsible: 'Lucas Pereira',
    responsibleType: 'interno',
    workOrderId: 'os-148',
    workOrderCode: 'OS-2024-0148',
    workOrderStatus: 'Aguardando Validação',
    priority: 'Alta',
    description:
      'Falha intermitente no sensor indutivo de fechamento do molde. Recalibração e teste de 20 ciclos.',
    tags: ['OS-2024-0148', 'Automação', 'Validação'],
  },
  // 5. OS-2024-0144 (Preventiva Concluída Esteira)
  {
    id: 'ev-os-144',
    title: 'OS-2024-0144: Revisão Quinzenal de Correia e Mancais',
    type: 'Preventiva',
    status: 'Concluído',
    date: '2024-09-03',
    startTime: '14:00',
    endTime: '15:30',
    duration: '1.5h',
    equipment: 'Esteira Transportadora Principal',
    equipmentCode: 'EST-007',
    sector: 'Linha de Montagem',
    location: 'Linha 02 - Montagem Final',
    responsible: 'Lucas Pereira',
    responsibleType: 'interno',
    workOrderId: 'os-144',
    workOrderCode: 'OS-2024-0144',
    workOrderStatus: 'Concluída',
    priority: 'Baixa',
    description:
      'Ajuste de tensão da correia motora, reaperto de mancais e lubrificação com Graxa EP2.',
    tags: ['OS-2024-0144', 'Preventiva', 'Concluída'],
  },
  // 6. OS-2024-0143 (Caldeira 02 Concluída)
  {
    id: 'ev-os-143',
    title: 'OS-2024-0143: Calibração Trimestral Queimador e Válvulas NR-13',
    type: 'Preventiva',
    status: 'Concluído',
    date: '2024-09-03',
    startTime: '10:20',
    endTime: '13:30',
    duration: '3h10m',
    equipment: 'Caldeira a Gás 02',
    equipmentCode: 'CAL-002',
    sector: 'Utilidades',
    location: 'Casa de Caldeiras',
    responsible: 'Carlos Mendes',
    responsibleType: 'interno',
    workOrderId: 'os-143',
    workOrderCode: 'OS-2024-0143',
    workOrderStatus: 'Concluída',
    priority: 'Média',
    description:
      'Inspeção preventiva do queimador de gás, teste de purgador e laudo de conformidade NR-13.',
    tags: ['OS-2024-0143', 'NR-13', 'Térmica'],
  },
  // 7. OS-2024-0154 (Preventiva Prensa Programada)
  {
    id: 'ev-os-154',
    title: 'OS-2024-0154: Inspeção Semanal do Sistema Hidráulico',
    type: 'Preventiva',
    status: 'Programado',
    date: '2024-09-05',
    startTime: '08:00',
    endTime: '11:00',
    duration: '3h',
    equipment: 'Prensa Hidráulica 300T',
    equipmentCode: 'PRE-003',
    sector: 'Estamparia A',
    location: 'Galpão 02 - Linha 1',
    responsible: 'Lucas Pereira',
    responsibleType: 'interno',
    workOrderId: 'os-154',
    workOrderCode: 'OS-2024-0154',
    workOrderStatus: 'Aberta',
    preventivePlanId: 'prev-1',
    priority: 'Alta',
    description:
      'Checklist de 14 itens: checagem de pressão em 210 bar, reaperto de flanges e análise visual.',
    tags: ['OS-2024-0154', 'Preventiva', 'Hidráulica'],
  },
  // 8. OS-2024-0155 (Preditiva Vibração Torno CNC 02)
  {
    id: 'ev-os-155',
    title: 'OS-2024-0155: Coleta Espectral FFT de Vibração & Termografia',
    type: 'Preditiva',
    status: 'Programado',
    date: '2024-09-04',
    startTime: '14:00',
    endTime: '16:00',
    duration: '2h',
    equipment: 'Torno CNC Usinagem 02',
    equipmentCode: 'TNC-002',
    sector: 'Usinagem Pesada',
    location: 'Bloco C - Célula 03',
    responsible: 'Roberto Santos',
    responsibleType: 'interno',
    workOrderId: 'os-155',
    workOrderCode: 'OS-2024-0155',
    workOrderStatus: 'Em Andamento',
    priority: 'Média',
    description:
      'Análise de vibração espectral FFT e termografia nos rolamentos do fuso eixo Z e motor de avanço.',
    tags: ['OS-2024-0155', 'Preditiva', 'Vibração', 'FFT'],
  },
  // 9. OS-2024-0149 (Serviço de Terceiros Subestação)
  {
    id: 'ev-os-149',
    title: 'OS-2024-0149: Termografia de Subestação 13.8kV (EletroPlanta)',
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
    workOrderCode: 'OS-2024-0149',
    workOrderStatus: 'Aberta',
    priority: 'Alta',
    description:
      'Inspeção termográfica dos barramentos primários, transformador T1 e emissão de laudo técnico NR-10.',
    tags: ['OS-2024-0149', 'Terceirizado', 'NR-10', 'EletroPlanta'],
  },
  // 10. OS-2024-0151 (Serviço de Terceiros Válvulas NR-13)
  {
    id: 'ev-os-151',
    title: 'OS-2024-0151: Calibração de Válvulas NR-13 (Caldearia Gaúcha)',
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
    workOrderCode: 'OS-2024-0151',
    workOrderStatus: 'Aguardando Peça / Terceiro',
    priority: 'Alta',
    description:
      'Calibração de válvulas de segurança e estanqueidade com bancada móvel rastreada RBC em conformidade NR-13.',
    tags: ['OS-2024-0151', 'Terceirizado', 'NR-13'],
  },
  // 11. OS-2024-0152 (Serviço de Terceiros Chiller RefrigeraSul)
  {
    id: 'ev-os-152',
    title: 'OS-2024-0152: Higienização Química & Gás Chiller 50TR',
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
    responsible: 'Juliana Costa (RefrigeraSul)',
    responsibleType: 'terceiro',
    company: 'RefrigeraSul Manutenção Térmica',
    workOrderId: 'os-152',
    workOrderCode: 'OS-2024-0152',
    workOrderStatus: 'Aberta',
    priority: 'Média',
    description:
      'Inspeção semestral do chiller, limpeza química de serpentinas e reposição de carga de gás R-410A.',
    tags: ['OS-2024-0152', 'Terceirizado', 'HVAC'],
  },
  // 12. OS-2024-0153 (Serviço de Terceiros Hidrotec)
  {
    id: 'ev-os-153',
    title: 'OS-2024-0153: Auditoria Hidráulica 250 Bar (Hidrotec)',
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
    responsible: 'Marcos Vinicius (Hidrotec)',
    responsibleType: 'terceiro',
    company: 'Hidrotec Automação & Hidráulica',
    workOrderId: 'os-153',
    workOrderCode: 'OS-2024-0153',
    workOrderStatus: 'Aberta',
    priority: 'Alta',
    hasLinks: true,
    linkCount: 1,
    parentOrderCode: 'OS-2024-0147',
    isAttentionPoint: true,
    description:
      'Auditoria técnica especializada em sistema de alta pressão (250 bar) e revisão de acumuladores de nitrogênio.',
    tags: ['OS-2024-0153', 'Terceirizado', 'Alta Pressão', 'OS-Filha'],
  },
  // 13. OS-2024-0150 (Emergencial Ponte Rolante Interditada)
  {
    id: 'ev-os-150',
    title: 'OS-2024-0150: Troca Cabo de Aço 16mm & Fim de Curso',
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
    responsible: 'Valdir Santos / Lucas Pereira',
    responsibleType: 'interno',
    workOrderId: 'os-150',
    workOrderCode: 'OS-2024-0150',
    workOrderStatus: 'Aberta',
    priority: 'Crítica',
    description:
      'Cabo de aço de içamento com sinais de desgaste e arames rompidos na ponta. Máquina interditada para segurança.',
    tags: ['OS-2024-0150', 'Elevação', 'Interdição'],
  },

  // ==================== BLOQUEIOS DE AGENDA / INDISPONIBILIDADES (NÃO SÃO OS) ====================
  // 14. Bloqueio: Parada Operacional Programada Linha 1 (Estamparia)
  {
    id: 'ev-blk-1',
    title: 'Bloqueio: Parada Operacional Programada Linha de Estamparia A',
    type: 'Bloqueio de Indisponibilidade',
    status: 'Programado',
    date: '2024-09-04',
    startTime: '12:00',
    endTime: '13:30',
    duration: '1.5h',
    sector: 'Estamparia A',
    location: 'Galpão 02',
    responsible: 'Marcos Almeida (Produção)',
    responsibleType: 'interno',
    isUnavailabilityBlock: true,
    unavailabilityCategory: 'Parada Operacional',
    unavailabilityReason:
      'Troca de matrizes pesadas, higienização de canaletas de cavaco e setup de bobina de aço inoxidável para o lote B.',
    impactLevel: 'Parada Total de Linha',
    priority: 'Alta',
    description:
      'Indisponibilidade operacional programada com a gerência industrial. Nenhuma OS corretiva deve ser agendada sem liberação do supervisor.',
    tags: ['Bloqueio de Agenda', 'Parada Operacional', 'Estamparia A', 'Setup'],
  },
  // 15. Bloqueio: Trabalho Externo / Treinamento NR-12 em Porto Alegre
  {
    id: 'ev-blk-2',
    title: 'Bloqueio: Trabalho Externo — Reciclagem Técnica NR-12 no Senai',
    type: 'Bloqueio de Indisponibilidade',
    status: 'Programado',
    date: '2024-09-06',
    startTime: '08:00',
    endTime: '17:00',
    duration: '9h',
    sector: 'Utilidades',
    responsible: 'Carlos Mendes',
    responsibleType: 'interno',
    isUnavailabilityBlock: true,
    unavailabilityCategory: 'Trabalho Externo',
    unavailabilityReason:
      'Técnico Carlos Mendes ausente da planta para certificação avançada de segurança em sistemas eletro-hidráulicos NR-12.',
    impactLevel: 'Indisponibilidade de Pessoal',
    priority: 'Média',
    description:
      'Técnico indisponível para atendimentos no galpão durante todo o expediente de sexta-feira. Substituição emergencial por Lucas Pereira.',
    tags: ['Bloqueio de Agenda', 'Trabalho Externo', 'Carlos Mendes', 'NR-12'],
  },
  // 16. Bloqueio: Manutenção Predial e Desligamento Programado Subestação
  {
    id: 'ev-blk-3',
    title: 'Bloqueio: Desligamento de Energia Elétrica para Manutenção Predial',
    type: 'Bloqueio de Indisponibilidade',
    status: 'Programado',
    date: '2024-09-07',
    startTime: '13:00',
    endTime: '17:00',
    duration: '4h',
    sector: 'Utilidades',
    location: 'Subestação & Pátio Geral',
    responsible: 'Robson Silva (Supervisor Manutenção)',
    responsibleType: 'interno',
    isUnavailabilityBlock: true,
    unavailabilityCategory: 'Manutenção de Infraestrutura',
    unavailabilityReason:
      'Interrupção programada de fornecimento elétrico pela concessionária RGE para adequação de barramentos do transformador geral.',
    impactLevel: 'Parada Total de Linha',
    priority: 'Crítica',
    description:
      'Toda a fábrica estará sem energia primária. Apenas gerador de emergência suprirá SESMT e servidores.',
    tags: ['Bloqueio de Agenda', 'Corte de Energia', 'Infraestrutura'],
  },
  // 17. Bloqueio: Parada Operacional para Inventário Físico do Almoxarifado
  {
    id: 'ev-blk-4',
    title: 'Bloqueio: Inventário Físico Semestral do Almoxarifado Central',
    type: 'Bloqueio de Indisponibilidade',
    status: 'Programado',
    date: '2024-09-09',
    startTime: '07:30',
    endTime: '12:00',
    duration: '4.5h',
    sector: 'Almoxarifado Geral',
    location: 'Armazém de Matéria-Prima',
    responsible: 'Valdir Santos',
    responsibleType: 'interno',
    isUnavailabilityBlock: true,
    unavailabilityCategory: 'Parada Operacional',
    unavailabilityReason:
      'Fechamento das gavetas e prateleiras para contagem cíclica e auditoria contábil de rolamentos, peças sobressalentes e lubrificantes.',
    impactLevel: 'Parada Parcial',
    priority: 'Média',
    description:
      'Retiradas de peças apenas em casos de OS de prioridade Crítica autorizadas expressamente pelo Supervisor PCM.',
    tags: ['Bloqueio de Agenda', 'Inventário', 'Almoxarifado'],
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
  '/qr-code': null,
  '/relatorios': null,
  '/administracao': null,
  '/configuracoes': null,
  '/equipamentos': 4,
  '/ativos': 4,
  '/indicadores': null,
}
