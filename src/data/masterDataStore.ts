// ============================================================================
// Store reativo em memória para Cadastros Mestres do PCM Dicorpo
// Centraliza Setores, Locais, Solicitantes, Tipos de Serviço, Modelos, Ativos,
// Peças, Categorias de Falha, Tipos de Manutenção, Planejamentos e Bloqueios de Agenda.
// ============================================================================

import {
  SectorMaster,
  LocationMaster,
  RequesterMaster,
  AdminUser,
  ServiceTypeMaster,
  MachineModelMaster,
  Equipment,
  StockItem,
  PreventivePlan,
  CalendarEvent,
  ModulePermission,
  RowLevelSecurityRule,
  RowLevelScope,
  MOCK_SECTORS_MASTER,
  MOCK_LOCATIONS_MASTER,
  MOCK_REQUESTERS_MASTER,
  MOCK_ADMIN_USERS,
  MOCK_SERVICE_TYPES_MASTER,
  MOCK_MACHINE_MODELS_MASTER,
  MOCK_EQUIPMENT_LIST,
  MOCK_STOCK_ITEMS,
  MOCK_PREVENTIVE_PLANS,
  MOCK_OPERATIONAL_EVENTS,
} from '@/data/mockData'

export interface FailureCategoryMaster {
  id: string
  code: string
  name: string
  description?: string
  color?: string
  typicalSymptom?: string
  standardResolutionTimeMinutes?: number
}

export interface MaintenanceTypeMaster {
  id: string
  code: string
  name: string
  description: string
  badgeVariant: 'red' | 'amber' | 'blue' | 'green' | 'purple' | 'slate'
  requiresPlan: boolean
  defaultPriority: 'Crítica' | 'Alta' | 'Média' | 'Baixa'
}

export interface AgendaBlockMaster {
  id: string
  code: string
  title: string
  category: string
  reason: string
  impactLevel:
    | 'Parada Total de Linha'
    | 'Parada Parcial'
    | 'Indisponibilidade de Pessoal'
    | 'Informativo'
  sector?: string
  responsible?: string
  duration?: string
  date?: string
  startTime?: string
  endTime?: string
  status?: string
}

export interface PlanningMaster {
  id: string
  code: string
  title: string
  equipment: string
  equipmentCode: string
  frequency: string
  assignedTeam: string
  checklistCount: number
  status: string
  estimatedDurationHours?: number
  lastExecuted?: string
  nextDue?: string
}

// Initial default failure categories
const INITIAL_FAILURE_CATEGORIES: FailureCategoryMaster[] = [
  {
    id: 'fc-1',
    code: 'CAT-HID',
    name: 'Hidráulica',
    description: 'Vazamentos, perda de pressão, válvulas proporcionais, mangueiras e bombas',
    color: '#E63946',
    typicalSymptom: 'Vazamento de fluido, perda de força na prensagem, óleo superaquecido',
    standardResolutionTimeMinutes: 120,
  },
  {
    id: 'fc-2',
    code: 'CAT-MEC',
    name: 'Mecânica',
    description: 'Rolamentos danificados, eixos descentralizados, desgaste de engrenagens e folgas',
    color: '#FFB020',
    typicalSymptom: 'Ruído metálico intenso, vibração em alta rotação, travamento mecânico',
    standardResolutionTimeMinutes: 180,
  },
  {
    id: 'fc-3',
    code: 'CAT-ELE',
    name: 'Elétrica / Automação',
    description:
      'Falhas em sensores indutivos/ópticos, CLPs, inversores de frequência e relés térmicos',
    color: '#4DA3FF',
    typicalSymptom: 'Desarme de disjuntor, alarme de sobrecorrente no drive, perda de sinal no CLP',
    standardResolutionTimeMinutes: 90,
  },
  {
    id: 'fc-4',
    code: 'CAT-PNE',
    name: 'Pneumática',
    description:
      'Vazamento de ar comprimido, cilindros travados, válvulas solenóides e filtros FRL',
    color: '#3DD68C',
    typicalSymptom: 'Queda de pressão de linha (< 6 bar), curso de atuador lento ou incompleto',
    standardResolutionTimeMinutes: 60,
  },
  {
    id: 'fc-5',
    code: 'CAT-TER',
    name: 'Térmica / NR-13',
    description:
      'Caldeiras, queimadores de gás, chillers industriais, trocadores de calor e vasos de pressão',
    color: '#FF5A67',
    typicalSymptom: 'Temperatura de descarga elevada, disparo de válvula de alívio, erro de chama',
    standardResolutionTimeMinutes: 240,
  },
  {
    id: 'fc-6',
    code: 'CAT-PRE',
    name: 'Predial / Infraestrutura',
    description:
      'Iluminação de galpão, pontes rolantes estruturais, utilidades de água e pisos industriais',
    color: '#8B949E',
    typicalSymptom: 'Goteiras sobre maquinário, falha em barramento blindado de ponte rolante',
    standardResolutionTimeMinutes: 150,
  },
  {
    id: 'fc-7',
    code: 'CAT-INS',
    name: 'Instrumentação & Calibração',
    description:
      'Transmissores de pressão, termopares, células de carga e manômetros rastreados RBC',
    color: '#A371F7',
    typicalSymptom: 'Leitura oscilante de pressão, desvio no valor de temperatura do processo',
    standardResolutionTimeMinutes: 75,
  },
]

// Initial default maintenance types
const INITIAL_MAINTENANCE_TYPES: MaintenanceTypeMaster[] = [
  {
    id: 'mt-1',
    code: 'TP-COR-EME',
    name: 'Corretiva Emergencial',
    description:
      'Intervenção imediata de urgência decorrente de quebra com parada da produção ou risco de segurança.',
    badgeVariant: 'red',
    requiresPlan: false,
    defaultPriority: 'Crítica',
  },
  {
    id: 'mt-2',
    code: 'TP-COR-PROG',
    name: 'Corretiva Programada',
    description:
      'Correção de anomalia identificada com antecedência, agendada para janela de setup ou troca de turno.',
    badgeVariant: 'amber',
    requiresPlan: false,
    defaultPriority: 'Média',
  },
  {
    id: 'mt-3',
    code: 'TP-PREV',
    name: 'Preventiva Sistemática',
    description:
      'Revisão periódica programada por tempo ou ciclos conforme manual do fabricante Dicorpo.',
    badgeVariant: 'green',
    requiresPlan: true,
    defaultPriority: 'Média',
  },
  {
    id: 'mt-4',
    code: 'TP-PRED',
    name: 'Preditiva / Diagnóstico',
    description:
      'Medições técnicas de condição: análise de vibração FFT, termografia e análise de óleo lubrificante.',
    badgeVariant: 'blue',
    requiresPlan: true,
    defaultPriority: 'Média',
  },
  {
    id: 'mt-5',
    code: 'TP-TERC',
    name: 'Serviço de Terceiros',
    description:
      'Atendimento técnico especializado prestado por empresa fornecedora homologada com emissão de ART/laudo.',
    badgeVariant: 'purple',
    requiresPlan: false,
    defaultPriority: 'Alta',
  },
  {
    id: 'mt-6',
    code: 'TP-MELH',
    name: 'Melhoria / Adequação',
    description:
      'Modificação de engenharia, melhorias de ergonomia (NR-12/NR-17) ou otimização de confiabilidade.',
    badgeVariant: 'slate',
    requiresPlan: false,
    defaultPriority: 'Baixa',
  },
]

// Initial default plannings based on MOCK_PREVENTIVE_PLANS
const INITIAL_PLANNINGS: PlanningMaster[] = MOCK_PREVENTIVE_PLANS.map((p) => ({
  id: p.id,
  code: p.code,
  title: p.title,
  equipment: p.equipment,
  equipmentCode: p.equipment.match(/\((.*?)\)/)?.[1] || 'TAG-000',
  frequency: p.frequency,
  assignedTeam: p.assignedTeam,
  checklistCount: p.checklistCount,
  status: p.status,
  lastExecuted: p.lastExecuted,
  nextDue: p.nextDue,
  estimatedDurationHours: 3.5,
}))

// Initial default agenda blocks based on MOCK_OPERATIONAL_EVENTS (isUnavailabilityBlock)
const INITIAL_AGENDA_BLOCKS: AgendaBlockMaster[] = MOCK_OPERATIONAL_EVENTS.filter(
  (e) => e.isUnavailabilityBlock,
).map((b) => ({
  id: b.id,
  code: `BLK-${b.id.replace(/\D/g, '') || '001'}`,
  title: b.title,
  category: b.unavailabilityCategory || 'Parada Operacional',
  reason: b.unavailabilityReason || b.title,
  impactLevel: b.impactLevel || 'Parada Total de Linha',
  sector: b.sector || 'Planta Geral',
  responsible: b.responsible || 'Equipe Operacional',
  duration: b.duration || '2h',
  date: b.date || '2024-09-04',
  startTime: b.startTime || '08:00',
  endTime: b.endTime || '10:00',
  status: b.status || 'Programado',
}))

class MasterDataStore {
  private sectors: SectorMaster[] = [...MOCK_SECTORS_MASTER]
  private locations: LocationMaster[] = [...MOCK_LOCATIONS_MASTER]
  private requesters: RequesterMaster[] = [...MOCK_REQUESTERS_MASTER]
  private adminUsers: AdminUser[] = [...MOCK_ADMIN_USERS]
  private serviceTypes: ServiceTypeMaster[] = [...MOCK_SERVICE_TYPES_MASTER]
  private models: MachineModelMaster[] = [...MOCK_MACHINE_MODELS_MASTER]
  private assets: Equipment[] = [...MOCK_EQUIPMENT_LIST]
  private parts: StockItem[] = [...MOCK_STOCK_ITEMS]
  private failureCategories: FailureCategoryMaster[] = [...INITIAL_FAILURE_CATEGORIES]
  private maintenanceTypes: MaintenanceTypeMaster[] = [...INITIAL_MAINTENANCE_TYPES]
  private plannings: PlanningMaster[] = [...INITIAL_PLANNINGS]
  private agendaBlocks: AgendaBlockMaster[] = [...INITIAL_AGENDA_BLOCKS]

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

  // --- SETORES HIERÁRQUICOS ---
  getSectors(): SectorMaster[] {
    return [...this.sectors]
  }

  getSectorById(id: string): SectorMaster | undefined {
    return this.sectors.find((s) => s.id === id)
  }

  /**
   * Retorna os setores raízes (que não possuem parentId)
   */
  getRootSectors(): SectorMaster[] {
    return this.sectors.filter((s) => !s.parentId)
  }

  /**
   * Retorna as células ou sub-setores vinculados a um setor pai
   */
  getChildSectors(parentId: string): SectorMaster[] {
    return this.sectors.filter((s) => s.parentId === parentId)
  }

  /**
   * Retorna todos os IDs do setor e suas células descendentes
   */
  getSectorAndDescendantIds(sectorId: string): string[] {
    const ids: string[] = [sectorId]
    const children = this.getChildSectors(sectorId)
    children.forEach((c) => {
      ids.push(...this.getSectorAndDescendantIds(c.id))
    })
    return ids
  }

  saveSector(sector: SectorMaster): SectorMaster {
    // Sincronizar nome do pai se houver parentId
    if (sector.parentId) {
      const parent = this.sectors.find((s) => s.id === sector.parentId)
      if (parent) {
        sector.parentName = parent.name
      }
    } else {
      sector.parentName = undefined
    }

    // Sincronizar dados do lead/responsável se informado
    if (sector.leadUserId) {
      const leadUser = this.adminUsers.find((u) => u.id === sector.leadUserId)
      if (leadUser) {
        sector.leadUserName = leadUser.name
        sector.leadUserRole = leadUser.role
        sector.leadUserEmail = leadUser.email
        if (!sector.manager) {
          sector.manager = leadUser.name
        }
      }
    }

    // Sincronizar lista expandida de subordinados
    if (sector.subordinateUserIds && sector.subordinateUserIds.length > 0) {
      sector.subordinateUsers = sector.subordinateUserIds
        .map((uid) => {
          const user = this.adminUsers.find((u) => u.id === uid)
          if (!user) return null
          return {
            id: user.id,
            name: user.name,
            role: user.role,
            email: user.email,
            isDirectSubordinate: true,
          }
        })
        .filter(Boolean) as any
    }

    const idx = this.sectors.findIndex((s) => s.id === sector.id)
    if (idx >= 0) {
      this.sectors[idx] = sector
    } else {
      this.sectors.push(sector)
    }
    this.notify()
    return sector
  }

  deleteSector(id: string): void {
    // Ao deletar um pai, limpa parentId dos filhos
    this.sectors = this.sectors
      .filter((s) => s.id !== id)
      .map((s) => {
        if (s.parentId === id) {
          return { ...s, parentId: undefined, parentName: undefined, type: 'setor' as const }
        }
        return s
      })
    this.notify()
  }

  /**
   * Calcula o escopo de acesso efetivo de um usuário administrativo
   */
  getUserEffectivePermissions(userId: string) {
    const user = this.adminUsers.find((u) => u.id === userId)
    if (!user) return null

    // Usuário Master tem acesso total
    if (user.accessLevel === 'Master') {
      return {
        scope: 'todos' as const,
        allowedSectorIds: this.sectors.map((s) => s.id),
        allowedSectors: this.sectors,
        isGlobalAdmin: true,
        summary: 'Acesso Global Ilimitado a todos os módulos e linhas.',
      }
    }

    // Setor primário do usuário
    const userSector = this.sectors.find(
      (s) => s.id === user.primarySectorId || s.name === user.department,
    )

    let allowedSectorIds: string[] = []
    let scopeDesc = ''

    if (userSector) {
      // Se é gestor/supervisor ou líder, inclui o setor e todos os filhos
      if (user.accessLevel === 'Gestão' || user.role === 'Supervisor') {
        allowedSectorIds = this.getSectorAndDescendantIds(userSector.id)
        scopeDesc = `${userSector.name} e células/subordinados dependentes`
      } else {
        // Operador comum: somente o setor/célula onde está lotado
        allowedSectorIds = [userSector.id]
        scopeDesc = `Apenas ${userSector.name}`
      }
    } else {
      allowedSectorIds = []
      scopeDesc = 'Sem setor vinculado (restrito aos próprios registros)'
    }

    const allowedSectors = this.sectors.filter((s) => allowedSectorIds.includes(s.id))

    const computedScope: RowLevelScope =
      user.accessLevel === 'Gestão' ? 'setor_e_subordinados' : 'proprio_setor'

    return {
      scope: computedScope,
      allowedSectorIds,
      allowedSectors,
      isGlobalAdmin: false,
      summary: scopeDesc,
    }
  }

  // --- LOCAIS ---
  getLocations(): LocationMaster[] {
    return [...this.locations]
  }

  saveLocation(loc: LocationMaster): LocationMaster {
    const idx = this.locations.findIndex((l) => l.id === loc.id)
    if (idx >= 0) {
      this.locations[idx] = loc
    } else {
      this.locations.push(loc)
    }
    this.notify()
    return loc
  }

  deleteLocation(id: string): void {
    this.locations = this.locations.filter((l) => l.id !== id)
    this.notify()
  }

  // --- USUÁRIOS ADMINISTRATIVOS ---
  getAdminUsers(): AdminUser[] {
    return [...this.adminUsers]
  }

  saveAdminUser(user: AdminUser): AdminUser {
    const idx = this.adminUsers.findIndex((u) => u.id === user.id)
    if (idx >= 0) {
      this.adminUsers[idx] = user
    } else {
      this.adminUsers.push(user)
    }
    this.notify()
    return user
  }

  // --- SOLICITANTES ---
  getRequesters(): RequesterMaster[] {
    return [...this.requesters]
  }

  getRequesterById(id: string): RequesterMaster | undefined {
    return this.requesters.find((r) => r.id === id)
  }

  saveRequester(req: RequesterMaster): RequesterMaster {
    // Garantir integridade do vínculo se linkedUserId foi informado
    if (req.linkedUserId) {
      const user = this.adminUsers.find((u) => u.id === req.linkedUserId)
      if (user) {
        req.linkedUserName = user.name
        req.linkedUserEmail = user.email
        req.linkedUserRole = `${user.role} (${user.accessLevel})`
        // Atualiza o vínculo recíproco no usuário
        user.linkedRequesterId = req.id
      }
    }

    const idx = this.requesters.findIndex((r) => r.id === req.id)
    if (idx >= 0) {
      this.requesters[idx] = { ...this.requesters[idx], ...req }
    } else {
      this.requesters.push(req)
    }
    this.notify()
    return req
  }

  deleteRequester(id: string): void {
    const target = this.requesters.find((r) => r.id === id)
    if (target?.linkedUserId) {
      const user = this.adminUsers.find((u) => u.id === target.linkedUserId)
      if (user && user.linkedRequesterId === id) {
        delete user.linkedRequesterId
      }
    }
    this.requesters = this.requesters.filter((r) => r.id !== id)
    this.notify()
  }

  /**
   * Atualiza o estado de convite de um solicitante (pendente -> convidado -> ativo)
   */
  markInvitationSent(requesterId: string, token: string): RequesterMaster | undefined {
    const idx = this.requesters.findIndex((r) => r.id === requesterId)
    if (idx >= 0) {
      const current = this.requesters[idx]
      const now = new Date().toISOString().replace('T', ' ').substring(0, 16)
      const updated: RequesterMaster = {
        ...current,
        status: current.status === 'ativo' ? 'ativo' : 'convidado',
        invitationToken: token,
        invitationLastSentAt: now,
        invitationSentAt: current.invitationSentAt || now,
        invitationCount: (current.invitationCount || 0) + 1,
      }
      this.requesters[idx] = updated
      this.notify()
      return updated
    }
    return undefined
  }

  // --- TIPOS DE SERVIÇO ---
  getServiceTypes(): ServiceTypeMaster[] {
    return [...this.serviceTypes]
  }

  saveServiceType(srv: ServiceTypeMaster): ServiceTypeMaster {
    const idx = this.serviceTypes.findIndex((s) => s.id === srv.id)
    if (idx >= 0) {
      this.serviceTypes[idx] = srv
    } else {
      this.serviceTypes.push(srv)
    }
    this.notify()
    return srv
  }

  deleteServiceType(id: string): void {
    this.serviceTypes = this.serviceTypes.filter((s) => s.id !== id)
    this.notify()
  }

  // --- MODELOS ---
  getModels(): MachineModelMaster[] {
    return [...this.models]
  }

  saveModel(model: MachineModelMaster): MachineModelMaster {
    const idx = this.models.findIndex((m) => m.id === model.id)
    if (idx >= 0) {
      this.models[idx] = model
    } else {
      this.models.push(model)
    }
    this.notify()
    return model
  }

  deleteModel(id: string): void {
    this.models = this.models.filter((m) => m.id !== id)
    this.notify()
  }

  // Importação em lote de Modelos de Máquinas
  importModels(
    rows: Array<{
      code: string
      name: string
      manufacturer: string
      category: string
      year?: number
      power?: string
      voltage?: string
      pressure?: string
      capacity?: string
      lubricantType?: string
      machineUnderstanding?: string
      maintenanceNotes?: string
      safetyInstructions?: string
    }>,
  ): { importedCount: number; updatedCount: number } {
    let importedCount = 0
    let updatedCount = 0

    rows.forEach((row) => {
      const cleanCode = row.code.trim().toUpperCase()
      const existingIdx = this.models.findIndex((m) => m.code.trim().toUpperCase() === cleanCode)

      if (existingIdx >= 0) {
        const existing = this.models[existingIdx]
        this.models[existingIdx] = {
          ...existing,
          name: row.name.trim(),
          manufacturer: row.manufacturer.trim(),
          category: row.category.trim(),
          year: row.year || existing.year,
          power: row.power || existing.power,
          voltage: row.voltage || existing.voltage,
          pressure: row.pressure || existing.pressure,
          capacity: row.capacity || existing.capacity,
          lubricantType: row.lubricantType || existing.lubricantType,
          machineUnderstanding: row.machineUnderstanding || existing.machineUnderstanding,
          maintenanceNotes: row.maintenanceNotes || existing.maintenanceNotes,
          safetyInstructions: row.safetyInstructions || existing.safetyInstructions,
        }
        updatedCount++
      } else {
        const newModel: MachineModelMaster = {
          id: `mod-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          code: cleanCode,
          name: row.name.trim(),
          manufacturer: row.manufacturer.trim(),
          category: row.category.trim(),
          year: row.year || 2023,
          power: row.power,
          voltage: row.voltage || '380V Trifásico 60Hz',
          pressure: row.pressure,
          capacity: row.capacity,
          lubricantType: row.lubricantType,
          machineUnderstanding: row.machineUnderstanding || 'Princípio operacional industrial.',
          maintenanceNotes: row.maintenanceNotes || 'Manutenções periódicas conforme manual.',
          safetyInstructions: row.safetyInstructions,
          assetCount: 0,
          parts: [],
        }
        this.models.push(newModel)
        importedCount++
      }
    })

    this.notify()
    return { importedCount, updatedCount }
  }

  // --- ATIVOS ---
  getAssets(): Equipment[] {
    return [...this.assets]
  }

  saveAsset(asset: Equipment): Equipment {
    const idx = this.assets.findIndex((a) => a.id === asset.id)
    if (idx >= 0) {
      this.assets[idx] = asset
    } else {
      this.assets.unshift(asset)
    }
    this.notify()
    return asset
  }

  deleteAsset(id: string): void {
    this.assets = this.assets.filter((a) => a.id !== id)
    this.notify()
  }

  // Importação em lote de Ativos / Equipamentos
  importAssets(
    rows: Array<{
      code: string
      name: string
      sector: string
      location: string
      category: string
      criticality: 'Alta' | 'Média' | 'Baixa'
      status: 'Operacional' | 'Em Manutenção' | 'Atenção'
      modelCodeOrName?: string
      serialNumber?: string
      voltage?: string
      power?: string
      operatingHours?: number
      safetyGuidelines?: string
    }>,
  ): { importedCount: number; updatedCount: number } {
    let importedCount = 0
    let updatedCount = 0

    rows.forEach((row) => {
      const cleanCode = row.code.trim().toUpperCase()
      const existingIdx = this.assets.findIndex((a) => a.code.trim().toUpperCase() === cleanCode)

      // Resolver setor correspondente ou criar se não existir
      let sectorObj = this.sectors.find(
        (s) => s.name.toLowerCase() === row.sector.trim().toLowerCase(),
      )
      if (!sectorObj) {
        sectorObj = {
          id: `sec-${Date.now()}-${Math.random().toString(36).substr(2, 3)}`,
          name: row.sector.trim(),
          description: `Setor criado via importação de planilha`,
          code: `SEC-${Date.now().toString().slice(-4)}`,
          status: 'Ativo',
          manager: 'Gestão Fabril',
        }
        this.sectors.push(sectorObj)
      }

      // Resolver local correspondente ou criar se não existir
      let locObj = this.locations.find(
        (l) => l.name.toLowerCase() === row.location.trim().toLowerCase(),
      )
      if (!locObj) {
        locObj = {
          id: `loc-${Date.now()}-${Math.random().toString(36).substr(2, 3)}`,
          name: row.location.trim(),
          sectorId: sectorObj.id,
          sectorName: sectorObj.name,
          code: `LOC-${Date.now().toString().slice(-4)}`,
          building: 'Galpão Principal',
          status: 'Ativo',
        }
        this.locations.push(locObj)
      }

      // Resolver modelo correspondente se fornecido
      let modelObj: MachineModelMaster | undefined
      if (row.modelCodeOrName) {
        const term = row.modelCodeOrName.trim().toLowerCase()
        modelObj = this.models.find(
          (m) => m.code.toLowerCase() === term || m.name.toLowerCase() === term,
        )
      }

      const qrCode = `PCM-QR-${cleanCode.replace(/[^A-Z0-9]/gi, '')}`

      if (existingIdx >= 0) {
        const existing = this.assets[existingIdx]
        this.assets[existingIdx] = {
          ...existing,
          name: row.name.trim(),
          sector: sectorObj.name,
          sectorId: sectorObj.id,
          location: locObj.name,
          locationId: locObj.id,
          category: row.category.trim(),
          criticality: row.criticality,
          status: row.status,
          serialNumber: row.serialNumber?.trim() || existing.serialNumber,
          voltage: row.voltage?.trim() || existing.voltage,
          power: row.power?.trim() || existing.power,
          modelId: modelObj?.id || existing.modelId,
          modelName: modelObj?.name || existing.modelName,
          modelManufacturer: modelObj?.manufacturer || existing.modelManufacturer,
          model: modelObj || existing.model,
          safetyGuidelines: row.safetyGuidelines?.trim() || existing.safetyGuidelines,
          technicalSpecs: {
            ...existing.technicalSpecs,
            power: row.power?.trim() || existing.technicalSpecs?.power,
            voltage: row.voltage?.trim() || existing.technicalSpecs?.voltage,
            operatingHours:
              row.operatingHours !== undefined
                ? Number(row.operatingHours)
                : existing.technicalSpecs?.operatingHours || 0,
          },
        }
        updatedCount++
      } else {
        const newAsset: Equipment = {
          id: `eq-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          code: cleanCode,
          name: row.name.trim(),
          sector: sectorObj.name,
          sectorId: sectorObj.id,
          location: locObj.name,
          locationId: locObj.id,
          category: row.category.trim(),
          criticality: row.criticality,
          status: row.status,
          availability: 100,
          qrCode,
          serialNumber: row.serialNumber?.trim() || undefined,
          installationDate: new Date().toLocaleDateString('pt-BR'),
          voltage: row.voltage?.trim() || '380V Trifásico 60Hz',
          power: row.power?.trim() || undefined,
          modelId: modelObj?.id,
          modelName: modelObj?.name,
          modelManufacturer: modelObj?.manufacturer,
          model: modelObj,
          parts: modelObj?.parts || [],
          technicalSpecs: {
            power: row.power?.trim(),
            voltage: row.voltage?.trim() || '380V Trifásico 60Hz',
            operatingHours: Number(row.operatingHours) || 0,
            lubricant: modelObj?.lubricantType,
            capacity: modelObj?.capacity,
            workingPressure: modelObj?.pressure,
            dimensions: modelObj?.dimensions,
          },
          machineUnderstanding:
            modelObj?.machineUnderstanding || 'Equipamento em linha de produção.',
          maintenanceNotes:
            modelObj?.maintenanceNotes || 'Realizar manutenções preventivas programadas.',
          safetyGuidelines:
            row.safetyGuidelines?.trim() ||
            modelObj?.safetyInstructions ||
            'Cumprir normas de segurança NR-12/LOTO.',
          schedules: [],
          lastMaintenance: '01/09/2024',
          nextScheduled: '15/09/2024',
        }

        this.assets.unshift(newAsset)
        importedCount++
      }
    })

    this.notify()
    return { importedCount, updatedCount }
  }

  // --- PEÇAS / SOBRESSALENTES ---
  getParts(): StockItem[] {
    return [...this.parts]
  }

  savePart(part: StockItem): StockItem {
    const idx = this.parts.findIndex((p) => p.id === part.id)
    if (idx >= 0) {
      this.parts[idx] = part
    } else {
      this.parts.unshift(part)
    }
    this.notify()
    return part
  }

  deletePart(id: string): void {
    this.parts = this.parts.filter((p) => p.id !== id)
    this.notify()
  }

  // --- CATEGORIAS DE FALHA ---
  getFailureCategories(): FailureCategoryMaster[] {
    return [...this.failureCategories]
  }

  saveFailureCategory(fc: FailureCategoryMaster): FailureCategoryMaster {
    const idx = this.failureCategories.findIndex((c) => c.id === fc.id)
    if (idx >= 0) {
      this.failureCategories[idx] = fc
    } else {
      this.failureCategories.push(fc)
    }
    this.notify()
    return fc
  }

  deleteFailureCategory(id: string): void {
    this.failureCategories = this.failureCategories.filter((c) => c.id !== id)
    this.notify()
  }

  // --- TIPOS DE MANUTENÇÃO ---
  getMaintenanceTypes(): MaintenanceTypeMaster[] {
    return [...this.maintenanceTypes]
  }

  saveMaintenanceType(mt: MaintenanceTypeMaster): MaintenanceTypeMaster {
    const idx = this.maintenanceTypes.findIndex((m) => m.id === mt.id)
    if (idx >= 0) {
      this.maintenanceTypes[idx] = mt
    } else {
      this.maintenanceTypes.push(mt)
    }
    this.notify()
    return mt
  }

  deleteMaintenanceType(id: string): void {
    this.maintenanceTypes = this.maintenanceTypes.filter((m) => m.id !== id)
    this.notify()
  }

  // --- PLANEJAMENTOS ---
  getPlannings(): PlanningMaster[] {
    return [...this.plannings]
  }

  savePlanning(plan: PlanningMaster): PlanningMaster {
    const idx = this.plannings.findIndex((p) => p.id === plan.id)
    if (idx >= 0) {
      this.plannings[idx] = plan
    } else {
      this.plannings.unshift(plan)
    }
    this.notify()
    return plan
  }

  deletePlanning(id: string): void {
    this.plannings = this.plannings.filter((p) => p.id !== id)
    this.notify()
  }

  // --- BLOQUEIOS DE AGENDA ---
  getAgendaBlocks(): AgendaBlockMaster[] {
    return [...this.agendaBlocks]
  }

  saveAgendaBlock(block: AgendaBlockMaster): AgendaBlockMaster {
    const idx = this.agendaBlocks.findIndex((b) => b.id === block.id)
    if (idx >= 0) {
      this.agendaBlocks[idx] = block
    } else {
      this.agendaBlocks.unshift(block)
    }
    this.notify()
    return block
  }

  deleteAgendaBlock(id: string): void {
    this.agendaBlocks = this.agendaBlocks.filter((b) => b.id !== id)
    this.notify()
  }
}

export const masterDataStore = new MasterDataStore()
