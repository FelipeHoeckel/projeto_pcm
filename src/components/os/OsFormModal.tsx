import React, { useState, useEffect } from 'react'
import {
  X,
  PlusCircle,
  Upload,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Wrench,
  Flame,
  Building2,
  UserCheck,
  Clock,
  FileCheck2,
  ShieldCheck,
  Activity,
  CalendarDays,
  UserCheck as UserCheckIcon,
  Link2,
  AlertTriangle,
  GitBranch,
  Search,
} from 'lucide-react'
import {
  WorkOrder,
  OSType,
  OSPriority,
  OSOrigin,
  OSLinkType,
  MOCK_CONTRACTORS,
  SectorMaster,
  LocationMaster,
  RequesterMaster,
  ServiceTypeMaster,
  MachineModelMaster,
  Equipment,
  StockItem,
} from '@/data/mockData'
import {
  masterDataStore,
  FailureCategoryMaster,
  MaintenanceTypeMaster,
  PlanningMaster,
  AgendaBlockMaster,
} from '@/data/masterDataStore'
import { SearchableSelect, SearchableOption } from '@/components/common/SearchableSelect'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

// Submodals for instant creation from dropdowns
import { SectorModal } from '@/components/cadastros/SectorModal'
import { LocationModal } from '@/components/cadastros/LocationModal'
import { AssetModal } from '@/components/cadastros/AssetModal'
import { RequesterModal } from '@/components/cadastros/RequesterModal'
import { ServiceTypeModal } from '@/components/cadastros/ServiceTypeModal'
import { FailureCategoryModal } from '@/components/cadastros/FailureCategoryModal'
import { MaintenanceTypeModal } from '@/components/cadastros/MaintenanceTypeModal'
import { PlanningModal } from '@/components/cadastros/PlanningModal'
import { AgendaBlockModal } from '@/components/cadastros/AgendaBlockModal'
import { MachineModelModal } from '@/components/cadastros/MachineModelModal'
import { PartModal } from '@/components/cadastros/PartModal'

interface OsFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (newOrder: WorkOrder) => void
  initialStatus?: string
  initialType?: OSType
  initialEquipmentCode?: string
  initialParentOrderId?: string
  initialParentOrderCode?: string
  initialLinkType?: OSLinkType
}

export const OsFormModal: React.FC<OsFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialStatus = 'Aberta',
  initialType,
  initialEquipmentCode,
  initialParentOrderId,
  initialParentOrderCode,
  initialLinkType = 'filha',
}) => {
  const { toast } = useToast()

  // Reactive master data states
  const [sectors, setSectors] = useState<SectorMaster[]>(masterDataStore.getSectors())
  const [locations, setLocations] = useState<LocationMaster[]>(masterDataStore.getLocations())
  const [requesters, setRequesters] = useState<RequesterMaster[]>(masterDataStore.getRequesters())
  const [serviceTypes, setServiceTypes] = useState<ServiceTypeMaster[]>(
    masterDataStore.getServiceTypes(),
  )
  const [models, setModels] = useState<MachineModelMaster[]>(masterDataStore.getModels())
  const [assets, setAssets] = useState<Equipment[]>(masterDataStore.getAssets())
  const [parts, setParts] = useState<StockItem[]>(masterDataStore.getParts())
  const [failureCategories, setFailureCategories] = useState<FailureCategoryMaster[]>(
    masterDataStore.getFailureCategories(),
  )
  const [maintenanceTypes, setMaintenanceTypes] = useState<MaintenanceTypeMaster[]>(
    masterDataStore.getMaintenanceTypes(),
  )
  const [plannings, setPlannings] = useState<PlanningMaster[]>(masterDataStore.getPlannings())
  const [agendaBlocks, setAgendaBlocks] = useState<AgendaBlockMaster[]>(
    masterDataStore.getAgendaBlocks(),
  )

  // Subscribe to store changes
  useEffect(() => {
    const unsub = masterDataStore.subscribe(() => {
      setSectors(masterDataStore.getSectors())
      setLocations(masterDataStore.getLocations())
      setRequesters(masterDataStore.getRequesters())
      setServiceTypes(masterDataStore.getServiceTypes())
      setModels(masterDataStore.getModels())
      setAssets(masterDataStore.getAssets())
      setParts(masterDataStore.getParts())
      setFailureCategories(masterDataStore.getFailureCategories())
      setMaintenanceTypes(masterDataStore.getMaintenanceTypes())
      setPlannings(masterDataStore.getPlannings())
      setAgendaBlocks(masterDataStore.getAgendaBlocks())
    })
    return unsub
  }, [])

  // Form states
  const [type, setType] = useState<OSType>(initialType || 'Corretiva Emergencial')
  const [originType, setOriginType] = useState<OSOrigin>('manual')
  const [sector, setSector] = useState(sectors[0]?.name || 'Estamparia A')
  const [location, setLocation] = useState(locations[0]?.name || 'Galpão 02 - Linha 1')
  const [equipmentCode, setEquipmentCode] = useState(
    initialEquipmentCode || assets[0]?.code || 'PRE-003',
  )
  const [equipmentName, setEquipmentName] = useState(assets[0]?.name || 'Prensa Hidráulica 300T')
  const [category, setCategory] = useState('Hidráulica')
  const [requesterName, setRequesterName] = useState(
    requesters[0]
      ? `${requesters[0].name} (${requesters[0].role})`
      : 'Marcos Almeida (Operador Líder)',
  )
  const [selectedServiceTypeId, setSelectedServiceTypeId] = useState<string>('')
  const [priority, setPriority] = useState<OSPriority>('Alta')
  const [description, setDescription] = useState('')
  const [symptom, setSymptom] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Link with parent OS
  const [isLinked, setIsLinked] = useState<boolean>(Boolean(initialParentOrderId))
  const [parentCode, setParentCode] = useState<string>(initialParentOrderCode || '')
  const [relationType, setRelationType] = useState<OSLinkType>(initialLinkType)
  const [isAttentionPoint, setIsAttentionPoint] = useState<boolean>(Boolean(initialParentOrderId))

  // Specific fields for Preventiva / Preditiva
  const [frequency, setFrequency] = useState<
    'Semanal' | 'Quinzenal' | 'Mensal' | 'Trimestral' | 'Semestral' | 'Anual' | 'Por Horímetro'
  >('Mensal')
  const [planTitle, setPlanTitle] = useState('')
  const [responsibleName, setResponsibleName] = useState('Carlos Mendes (Técnico Mecânico)')
  const [technicalNotes, setTechnicalNotes] = useState('')
  const [checklistItemsCount, setChecklistItemsCount] = useState<number>(10)
  const [scheduledExecutionDate, setScheduledExecutionDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0],
  )

  // Third party fields
  const [company, setCompany] = useState(
    MOCK_CONTRACTORS[0]?.company || 'Hidrotec Automação & Hidráulica',
  )
  const [customCompany, setCustomCompany] = useState('')
  const [externalTechnician, setExternalTechnician] = useState('Marcos Vinicius')
  const [visitReason, setVisitReason] = useState('')
  const [internalResponsible, setInternalResponsible] = useState('Carlos Mendes (Supervisor PCM)')
  const [startTime, setStartTime] = useState('08:30')
  const [endTime, setEndTime] = useState('12:00')
  const [technicalOpinion, setTechnicalOpinion] = useState('')

  // Submodals on-the-fly state
  const [modalQuickSector, setModalQuickSector] = useState(false)
  const [modalQuickLocation, setModalQuickLocation] = useState(false)
  const [modalQuickAsset, setModalQuickAsset] = useState(false)
  const [modalQuickRequester, setModalQuickRequester] = useState(false)
  const [modalQuickServiceType, setModalQuickServiceType] = useState(false)
  const [modalQuickCategory, setModalQuickCategory] = useState(false)
  const [modalQuickMaintenanceType, setModalQuickMaintenanceType] = useState(false)
  const [modalQuickPlanning, setModalQuickPlanning] = useState(false)
  const [modalQuickAgendaBlock, setModalQuickAgendaBlock] = useState(false)
  const [modalQuickModel, setModalQuickModel] = useState(false)
  const [modalQuickPart, setModalQuickPart] = useState(false)

  const [initialQueryString, setInitialQueryString] = useState('')

  // Auto-sync equipment if initialEquipmentCode is provided
  useEffect(() => {
    if (initialEquipmentCode) {
      setEquipmentCode(initialEquipmentCode)
      const matched = assets.find(
        (e) =>
          e.code.toLowerCase() === initialEquipmentCode.toLowerCase() ||
          (e.qrCode && e.qrCode.toLowerCase() === initialEquipmentCode.toLowerCase()),
      )
      if (matched) {
        setEquipmentName(matched.name)
        setSector(matched.sector)
        if (matched.location) setLocation(matched.location)
        if (matched.category) setCategory(matched.category)
      }
    }
  }, [initialEquipmentCode, assets, isOpen])

  if (!isOpen) return null

  // --- Searchable Options Builders ---

  // 1. Maintenance Types Options
  const maintenanceTypeOptions: SearchableOption[] = maintenanceTypes.map((mt) => ({
    value: mt.name,
    label: mt.name,
    sublabel: mt.description,
    badge: mt.code,
    badgeColor:
      mt.badgeVariant === 'red'
        ? 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/30'
        : mt.badgeVariant === 'green'
          ? 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30'
          : mt.badgeVariant === 'blue'
            ? 'bg-[#4DA3FF]/15 text-[#4DA3FF] border-[#4DA3FF]/30'
            : mt.badgeVariant === 'purple'
              ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
              : 'bg-muted text-muted-foreground border-border',
    meta: mt,
  }))

  // 2. Sector Options
  const sectorOptions: SearchableOption[] = sectors.map((s) => ({
    value: s.name,
    label: s.name,
    sublabel: `Gestor: ${s.manager} • ${s.shift}`,
    badge: s.code,
  }))

  // 3. Location Options
  const locationOptions: SearchableOption[] = locations.map((l) => ({
    value: l.name,
    label: l.name,
    sublabel: `Setor: ${l.sectorName} • ${l.building}`,
    badge: l.code,
  }))

  // 4. Failure Category Options
  const categoryOptions: SearchableOption[] = failureCategories.map((fc) => ({
    value: fc.name,
    label: fc.name,
    sublabel: fc.typicalSymptom || fc.description,
    badge: fc.code,
  }))

  // 5. Requester Options
  const requesterOptions: SearchableOption[] = requesters.map((req) => ({
    value: `${req.name} (${req.role})`,
    label: req.name,
    sublabel: `${req.role} • Setor ${req.sectorName} • ${req.phone || req.email}`,
    badge: req.matricula,
  }))

  // 6. Service Type Options
  const serviceTypeOptions: SearchableOption[] = serviceTypes.map((st) => ({
    value: st.id,
    label: st.name,
    sublabel: `Especialidade: ${st.category} • Duração: ${st.estimatedHours}h`,
    badge: st.code,
    meta: st,
  }))

  // 7. Assets Options
  const assetOptions: SearchableOption[] = assets.map((ast) => ({
    value: ast.code,
    label: `${ast.name} (${ast.code})`,
    sublabel: `Setor: ${ast.sector} • Local: ${ast.location || '—'} • QR: ${ast.qrCode || `PCM-QR-${ast.code}`}`,
    badge: ast.criticality || 'Média',
    badgeColor:
      ast.criticality === 'Crítica'
        ? 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/30'
        : ast.criticality === 'Alta'
          ? 'bg-[#FF5A67]/15 text-[#FF5A67] border-[#FF5A67]/30'
          : 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30',
    meta: ast,
  }))

  // --- Handlers for on-the-fly saves with auto-select ---

  const handleSavedSector = (newSec: SectorMaster) => {
    masterDataStore.saveSector(newSec)
    setSector(newSec.name)
    toast({
      title: 'Setor criado com sucesso!',
      description: `${newSec.name} adicionado e selecionado automaticamente.`,
    })
    setModalQuickSector(false)
  }

  const handleSavedLocation = (newLoc: LocationMaster) => {
    masterDataStore.saveLocation(newLoc)
    setLocation(newLoc.name)
    if (newLoc.sectorName) setSector(newLoc.sectorName)
    toast({
      title: 'Localização criada com sucesso!',
      description: `${newLoc.name} adicionada e selecionada automaticamente.`,
    })
    setModalQuickLocation(false)
  }

  const handleSavedAsset = (newAst: Equipment) => {
    masterDataStore.saveAsset(newAst)
    setEquipmentCode(newAst.code)
    setEquipmentName(newAst.name)
    setSector(newAst.sector)
    if (newAst.location) setLocation(newAst.location)
    if (newAst.category) setCategory(newAst.category)
    toast({
      title: 'Ativo criado e selecionado!',
      description: `${newAst.code} (${newAst.name}) selecionado no chamado.`,
    })
    setModalQuickAsset(false)
  }

  const handleSavedRequester = (newReq: RequesterMaster) => {
    masterDataStore.saveRequester(newReq)
    setRequesterName(`${newReq.name} (${newReq.role})`)
    toast({
      title: 'Solicitante cadastrado!',
      description: `${newReq.name} selecionado automaticamente.`,
    })
    setModalQuickRequester(false)
  }

  const handleSavedServiceType = (newSt: ServiceTypeMaster) => {
    masterDataStore.saveServiceType(newSt)
    setSelectedServiceTypeId(newSt.id)
    setPriority(newSt.defaultPriority)
    if (!description) setDescription(`Atendimento padronizado: ${newSt.name}.`)
    toast({
      title: 'Tipo de serviço criado!',
      description: `${newSt.name} selecionado automaticamente.`,
    })
    setModalQuickServiceType(false)
  }

  const handleSavedFailureCategory = (newCat: FailureCategoryMaster) => {
    masterDataStore.saveFailureCategory(newCat)
    setCategory(newCat.name)
    toast({
      title: 'Categoria de falha cadastrada!',
      description: `${newCat.name} selecionada automaticamente.`,
    })
    setModalQuickCategory(false)
  }

  const handleSavedMaintenanceType = (newMt: MaintenanceTypeMaster) => {
    masterDataStore.saveMaintenanceType(newMt)
    setType(newMt.name as OSType)
    setPriority(newMt.defaultPriority)
    toast({
      title: 'Tipo de manutenção cadastrado!',
      description: `${newMt.name} selecionado no chamado.`,
    })
    setModalQuickMaintenanceType(false)
  }

  const handleSavedPlanning = (newPlan: PlanningMaster) => {
    masterDataStore.savePlanning(newPlan)
    setPlanTitle(newPlan.title)
    setFrequency(newPlan.frequency as any)
    setChecklistItemsCount(newPlan.checklistCount)
    toast({
      title: 'Planejamento preventivo salvo!',
      description: `${newPlan.title} vinculado ao chamado.`,
    })
    setModalQuickPlanning(false)
  }

  const handleSavedAgendaBlock = (newBlock: AgendaBlockMaster) => {
    masterDataStore.saveAgendaBlock(newBlock)
    toast({
      title: 'Bloqueio de agenda registrado!',
      description: `${newBlock.title} salvo com sucesso no calendário.`,
    })
    setModalQuickAgendaBlock(false)
  }

  const handleSavedModel = (newMod: MachineModelMaster) => {
    masterDataStore.saveModel(newMod)
    toast({
      title: 'Modelo de máquina cadastrado!',
      description: `${newMod.name} (${newMod.code}) registrado na base.`,
    })
    setModalQuickModel(false)
  }

  const handleSavedPart = (newPart: StockItem) => {
    masterDataStore.savePart(newPart)
    toast({
      title: 'Peça mestre cadastrada!',
      description: `${newPart.name} (${newPart.code}) salva no almoxarifado.`,
    })
    setModalQuickPart(false)
  }

  // File upload handlers
  const handlePhotoUploadMock = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      const previewUrl = URL.createObjectURL(file)
      setPhotoPreview(previewUrl)
      toast({
        title: 'Foto anexada',
        description: `Arquivo ${file.name} preparado para envio.`,
      })
    }
  }

  const handleUseMockPhoto = () => {
    setFileName('evidencia_falha_campo.jpg')
    setPhotoPreview('https://img.usecurling.com/p/600/400?q=machinery%20failure&color=crimson')
    toast({
      title: 'Foto mockada carregada',
      description: 'Imagem de evidência adicionada ao chamado.',
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!description.trim()) {
      toast({
        title: 'Campo obrigatório',
        description: 'Por favor, descreva o problema ou o escopo da solicitação.',
        variant: 'destructive',
      })
      return
    }

    const isThirdParty = type === 'Serviço de Terceiros'
    const isPreventiva = type === 'Preventiva' || type === 'Preventiva Sistemática'
    const isPreditiva = type === 'Preditiva' || type === 'Preditiva / Diagnóstico'
    const finalCompany = company === 'outro' ? customCompany.trim() : company

    if (isThirdParty) {
      if (!finalCompany) {
        toast({
          title: 'Empresa fornecedora obrigatória',
          description: 'Informe o nome da empresa prestadora de serviço.',
          variant: 'destructive',
        })
        return
      }
      if (!externalTechnician.trim()) {
        toast({
          title: 'Técnico externo obrigatório',
          description: 'Informe o nome do técnico ou especialista externo.',
          variant: 'destructive',
        })
        return
      }
      if (!visitReason.trim()) {
        toast({
          title: 'Motivo da visita obrigatório',
          description: 'Informe a justificativa ou motivo da visita externa.',
          variant: 'destructive',
        })
        return
      }
    }

    setIsSubmitting(true)

    const randomNum = Math.floor(Math.random() * 900) + 151
    const newCode = `OS-2024-0${randomNum}`
    const now = new Date()
    const openedAtStr = `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`

    let calculatedOrigin: OSOrigin = originType
    if (originType === 'manual') {
      if (isPreventiva) calculatedOrigin = 'preventiva_programada'
      else if (isPreditiva) calculatedOrigin = 'preditiva_programada'
      else calculatedOrigin = 'manual'
    }

    const linkRelationText =
      isLinked && parentCode
        ? ` [Vínculo com ${parentCode} como ${relationType.toUpperCase()}${isAttentionPoint ? ' - PONTO DE ATENÇÃO' : ''}]`
        : ''

    const newWorkOrder: WorkOrder = {
      id: `os-${randomNum}`,
      code: newCode,
      equipment: equipmentName,
      equipmentCode: equipmentCode,
      sector: sector,
      location: location,
      category: category,
      type: type,
      origin: calculatedOrigin,
      priority: priority,
      status: 'Aberta',
      technician: isThirdParty
        ? `${externalTechnician} (${finalCompany})`
        : (isPreventiva || isPreditiva) && responsibleName
          ? responsibleName.split('(')[0].trim()
          : undefined,
      requester: requesterName || 'Operador Dicorpo',
      requesterSector: sector || 'Produção / Chão de Fábrica',
      description: description,
      symptom:
        symptom ||
        (isThirdParty
          ? 'Atendimento técnico especializado externo'
          : isPreventiva
            ? `Rotina preventiva [${frequency}] programada para o equipamento ${equipmentCode}`
            : isPreditiva
              ? `Inspeção preditiva [${frequency}] com medição e análise técnica no ativo ${equipmentCode}`
              : 'Falha reportada na linha'),
      openedAt: openedAtStr,
      dueAt: '04/09/2024 18:00',
      scheduledFor: isThirdParty
        ? `Hoje às ${startTime}`
        : isPreventiva || isPreditiva
          ? `Agendado para ${scheduledExecutionDate}`
          : undefined,
      relativeTime: 'Agora mesmo',
      isOverdue: false,
      isCritical: priority === 'Crítica',
      photoUrl: photoPreview || undefined,
      totalTimeMinutes: 0,
      isAttentionPoint: isLinked ? isAttentionPoint : false,
      parentOrderId: isLinked && relationType === 'filha' ? initialParentOrderId : undefined,
      parentOrderCode: isLinked && relationType === 'filha' ? parentCode : undefined,
      thirdPartyDetails: isThirdParty
        ? {
            company: finalCompany,
            externalTechnician: externalTechnician.trim(),
            visitReason: visitReason.trim(),
            internalResponsible: internalResponsible.trim() || 'Equipe PCM Dicorpo',
            startTime: startTime || undefined,
            endTime: endTime || undefined,
            technicalOpinion: technicalOpinion.trim() || undefined,
          }
        : undefined,
      programmedDetails:
        isPreventiva || isPreditiva || originType !== 'manual'
          ? {
              planId: `pln-${Date.now()}`,
              planTitle: planTitle.trim() || `${type} Programada — ${equipmentName}`,
              equipmentId: `eq-${equipmentCode}`,
              equipmentCode: equipmentCode,
              equipmentName: equipmentName,
              frequency: frequency,
              lastExecution: now.toLocaleDateString('pt-BR'),
              nextExecution: scheduledExecutionDate,
              responsible: responsibleName,
              technicalNotes: technicalNotes.trim() || undefined,
              generatedAutomatically: originType === 'ativo_recorrente',
              checklistItemsCount: checklistItemsCount,
            }
          : undefined,
      materials: [],
      timeEntries: [],
      attachments: photoPreview
        ? [
            {
              id: `att-${Date.now()}`,
              name: fileName || 'foto_evidencia.jpg',
              size: '1.4 MB',
              type: 'image',
              url: photoPreview,
              uploadedAt: openedAtStr,
              uploadedBy: 'Operador Dicorpo',
            },
          ]
        : [],
      history: [
        {
          id: `hist-${Date.now()}`,
          timestamp: openedAtStr,
          author: 'Operador Dicorpo',
          authorRole: 'Operação / PCM',
          action: `Abertura de OS (${type})${linkRelationText}`,
          details: isThirdParty
            ? `Chamado de Serviço de Terceiros registrado com a empresa ${finalCompany} (Técnico: ${externalTechnician}). Motivo: ${visitReason}.${linkRelationText}`
            : isPreventiva || isPreditiva
              ? `OS do tipo ${type} aberta no fluxo principal. Origem: ${originType === 'ativo_recorrente' ? 'Programação no Ativo' : 'Criação Manual'}. Periodicidade: ${frequency}.${linkRelationText}`
              : `Chamado registrado com prioridade ${priority} via formulário de OS.${linkRelationText}`,
          nextStatus: 'Aberta',
        },
      ],
    }

    setTimeout(() => {
      setIsSubmitting(false)
      onSubmit(newWorkOrder)
      toast({
        title: 'Ordem de Serviço criada!',
        description: `${newCode} gerada e incluída no fluxo de atendimento.`,
      })
      onClose()
    }, 400)
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />

        {/* Modal Dialog */}
        <div className="relative bg-card border border-border text-card-foreground rounded-xl w-full max-w-3xl shadow-2xl z-10 overflow-hidden my-6 animate-fade-in-up">
          {/* Top Accent Line */}
          <div className="h-1 bg-[#E63946] w-full" />

          {/* Modal Header */}
          <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center shrink-0">
                <Wrench size={20} />
              </div>
              <div>
                <h2 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wider text-foreground">
                  Abertura / Edição de Ordem de Serviço
                </h2>
                <p className="text-xs text-muted-foreground font-sans">
                  Campos de seleção integrados com pesquisa e criação rápida nos Cadastros Mestres
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Form Body */}
          <form
            onSubmit={handleSubmit}
            className="p-4 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto"
          >
            {/* Bloco de Vínculo com OS Existente */}
            {isLinked && (
              <div className="p-3.5 rounded-lg bg-[#E63946]/10 border border-[#E63946]/30 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between pb-2 border-b border-[#E63946]/20">
                  <div className="flex items-center gap-2">
                    <Link2 size={16} className="text-[#E63946]" />
                    <h3 className="font-condensed text-xs font-bold uppercase tracking-wider text-foreground">
                      Vínculo Operacional com OS de Origem
                    </h3>
                  </div>
                  <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#E63946]/20 text-[#E63946]">
                    {parentCode ? `Vinculada a ${parentCode}` : 'Vínculo Ativo'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Tipo de Relação com {parentCode || 'a OS Origem'} *
                    </label>
                    <select
                      value={relationType}
                      onChange={(e) => setRelationType(e.target.value as OSLinkType)}
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                    >
                      <option value="filha">Esta OS é Filha (Subordem Dependente)</option>
                      <option value="pai">Esta OS é Pai (Origem da Outra)</option>
                      <option value="relacionada">OS Relacionada (Trabalho Complementar)</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="flex items-center gap-2 cursor-pointer select-none mt-4 sm:mt-0 p-2 rounded-md bg-background/70 border border-border w-full">
                      <input
                        type="checkbox"
                        checked={isAttentionPoint}
                        onChange={(e) => setIsAttentionPoint(e.target.checked)}
                        className="w-4 h-4 rounded border-border text-[#E63946] focus:ring-[#E63946]"
                      />
                      <span className="font-condensed font-bold uppercase text-[11px] text-[#FFB020] flex items-center gap-1">
                        <AlertTriangle size={13} />
                        Marcar como Ponto de Atenção
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Row 1: Tipo de Manutenção & Prioridade */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SearchableSelect
                label="Tipo de Manutenção"
                required
                placeholder="Pesquisar ou selecionar tipo de manutenção..."
                options={maintenanceTypeOptions}
                value={type}
                onChange={(val, opt) => {
                  setType(val as OSType)
                  if (opt?.meta) {
                    const mt = opt.meta as MaintenanceTypeMaster
                    setPriority(mt.defaultPriority)
                  }
                  if (val.includes('Preventiva')) {
                    setCategory('Mecânica')
                    if (!description) {
                      setDescription(
                        'Revisão preventiva periódica com inspeção de desgaste, reaperto e lubrificação.',
                      )
                    }
                  } else if (val.includes('Preditiva')) {
                    setCategory('Elétrica / Automação')
                    if (!description) {
                      setDescription(
                        'Coleta de vibração FFT e termografia de mancais/painéis para diagnóstico.',
                      )
                    }
                  }
                }}
                onAddNew={(q) => {
                  setInitialQueryString(q)
                  setModalQuickMaintenanceType(true)
                }}
                addNewLabel="+ Cadastrar Novo Tipo de Manutenção"
                addNewModuleTitle="tipos de manutenção"
              />

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center justify-between">
                  <span>Prioridade *</span>
                  {priority === 'Crítica' && (
                    <span className="text-[#FF5A67] text-[10px] flex items-center gap-1 font-bold">
                      <Flame size={12} /> Alerta Máximo
                    </span>
                  )}
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['Baixa', 'Média', 'Alta', 'Crítica'] as OSPriority[]).map((p) => {
                    const isActive = priority === p
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={cn(
                          'h-9 rounded-md text-xs font-condensed font-bold uppercase transition-all flex items-center justify-center border',
                          isActive
                            ? p === 'Crítica'
                              ? 'bg-[#E63946] text-white border-[#E63946] shadow-sm shadow-[#E63946]/40'
                              : p === 'Alta'
                                ? 'bg-[#E63946]/20 text-[#FF5A67] border-[#E63946]'
                                : p === 'Média'
                                  ? 'bg-[#FFB020]/20 text-[#FFB020] border-[#FFB020]'
                                  : 'bg-muted text-foreground border-border'
                            : 'bg-background text-muted-foreground border-border hover:bg-muted/50',
                        )}
                      >
                        {p}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Row 2: Ativo Vinculado (Searchable with quick asset creation) */}
            <div className="p-3.5 rounded-xl bg-muted/20 border border-border space-y-3">
              <SearchableSelect
                label="Equipamento / Ativo Vinculado"
                required
                placeholder="Pesquisar por nome, TAG (ex: PRE-003) ou QR Code..."
                options={assetOptions}
                value={equipmentCode}
                onChange={(val, opt) => {
                  setEquipmentCode(val)
                  if (opt?.meta) {
                    const ast = opt.meta as Equipment
                    setEquipmentName(ast.name)
                    setSector(ast.sector)
                    if (ast.location) setLocation(ast.location)
                    if (ast.category) setCategory(ast.category)
                  }
                }}
                onAddNew={(q) => {
                  setInitialQueryString(q)
                  setModalQuickAsset(true)
                }}
                addNewLabel="+ Cadastrar Novo Ativo na Base Mestre"
                addNewModuleTitle="módulo de ativos"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border/60">
                <SearchableSelect
                  label="Setor Fabril"
                  required
                  placeholder="Pesquisar setor..."
                  options={sectorOptions}
                  value={sector}
                  onChange={(val) => {
                    setSector(val)
                    const matchingLocs = locations.filter((l) => l.sectorName === val)
                    if (matchingLocs.length > 0) setLocation(matchingLocs[0].name)
                  }}
                  onAddNew={(q) => {
                    setInitialQueryString(q)
                    setModalQuickSector(true)
                  }}
                  addNewLabel="+ Cadastrar Novo Setor Fabril"
                  addNewModuleTitle="módulo de setores"
                />

                <SearchableSelect
                  label="Localização / Posto"
                  required
                  placeholder="Pesquisar posto..."
                  options={locationOptions}
                  value={location}
                  onChange={(val) => setLocation(val)}
                  onAddNew={(q) => {
                    setInitialQueryString(q)
                    setModalQuickLocation(true)
                  }}
                  addNewLabel="+ Cadastrar Nova Localização"
                  addNewModuleTitle="módulo de localizações"
                />

                <SearchableSelect
                  label="Categoria da Falha"
                  required
                  placeholder="Pesquisar categoria..."
                  options={categoryOptions}
                  value={category}
                  onChange={(val) => setCategory(val)}
                  onAddNew={(q) => {
                    setInitialQueryString(q)
                    setModalQuickCategory(true)
                  }}
                  addNewLabel="+ Cadastrar Nova Categoria"
                  addNewModuleTitle="categorias de falha"
                />
              </div>
            </div>

            {/* Row 3: Solicitante & Tipo de Serviço */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SearchableSelect
                label="Solicitante do Chamado"
                required
                placeholder="Pesquisar operador ou matrícula..."
                options={requesterOptions}
                value={requesterName}
                onChange={(val) => setRequesterName(val)}
                onAddNew={(q) => {
                  setInitialQueryString(q)
                  setModalQuickRequester(true)
                }}
                addNewLabel="+ Cadastrar Novo Solicitante"
                addNewModuleTitle="módulo de solicitantes"
              />

              <SearchableSelect
                label="Tipo de Serviço Homologado"
                placeholder="Pesquisar serviço padrão Dicorpo..."
                options={serviceTypeOptions}
                value={selectedServiceTypeId}
                clearable
                onChange={(val, opt) => {
                  setSelectedServiceTypeId(val)
                  if (opt?.meta) {
                    const srv = opt.meta as ServiceTypeMaster
                    setPriority(srv.defaultPriority)
                    if (!description) setDescription(`Atendimento padronizado: ${srv.name}.`)
                  }
                }}
                onAddNew={(q) => {
                  setInitialQueryString(q)
                  setModalQuickServiceType(true)
                }}
                addNewLabel="+ Cadastrar Novo Tipo de Serviço"
                addNewModuleTitle="tipos de serviço"
              />
            </div>

            {/* Preventiva / Preditiva Specific Fields */}
            {(type === 'Preventiva' ||
              type === 'Preventiva Sistemática' ||
              type === 'Preditiva' ||
              type === 'Preditiva / Diagnóstico') && (
              <div className="p-4 rounded-lg bg-[#3DD68C]/5 border border-[#3DD68C]/30 space-y-3.5 animate-in fade-in">
                <div className="flex items-center justify-between pb-2 border-b border-[#3DD68C]/20">
                  <div className="flex items-center gap-2">
                    {type.includes('Preventiva') ? (
                      <ShieldCheck size={16} className="text-[#3DD68C]" />
                    ) : (
                      <Activity size={16} className="text-[#4DA3FF]" />
                    )}
                    <h3 className="font-condensed text-xs font-bold uppercase tracking-wider text-foreground">
                      Programação de {type} vinculada ao Ativo
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setInitialQueryString(equipmentName)
                      setModalQuickPlanning(true)
                    }}
                    className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/20 hover:bg-[#3DD68C]/30 text-[#3DD68C] border border-[#3DD68C]/30 flex items-center gap-1"
                  >
                    + Criar no Planejamento
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Periodicidade Recorrente *
                    </label>
                    <select
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value as any)}
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
                    >
                      <option value="Diária">Diária</option>
                      <option value="Semanal">Semanal (7 dias)</option>
                      <option value="Quinzenal">Quinzenal (15 dias)</option>
                      <option value="Mensal">Mensal (30 dias)</option>
                      <option value="Trimestral">Trimestral (90 dias)</option>
                      <option value="Semestral">Semestral (180 dias)</option>
                      <option value="Anual">Anual (365 dias)</option>
                      <option value="Por Horímetro">Por Horímetro (Horas de Uso)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Próxima Execução Prevista
                    </label>
                    <input
                      type="date"
                      value={scheduledExecutionDate}
                      onChange={(e) => setScheduledExecutionDate(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#3DD68C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Itens no Checklist Digital
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={checklistItemsCount}
                      onChange={(e) => setChecklistItemsCount(Number(e.target.value) || 1)}
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#3DD68C] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Responsável / Equipe Técnica
                    </label>
                    <input
                      type="text"
                      value={responsibleName}
                      onChange={(e) => setResponsibleName(e.target.value)}
                      placeholder="Ex: Carlos Mendes / Roberto Santos"
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Título do Plano / Rotina
                    </label>
                    <input
                      type="text"
                      value={planTitle}
                      onChange={(e) => setPlanTitle(e.target.value)}
                      placeholder="Ex: Inspeção de Prensagem e Guia Linear..."
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Instruções Técnicas de Execução
                  </label>
                  <textarea
                    rows={2}
                    value={technicalNotes}
                    onChange={(e) => setTechnicalNotes(e.target.value)}
                    placeholder="Instruções de segurança, EPIs necessários, ferramentas especiais..."
                    className="w-full p-2.5 rounded-md bg-background border border-border text-foreground text-xs placeholder:text-muted-foreground focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans resize-none"
                  />
                </div>
              </div>
            )}

            {/* Third Party Service Specific Fields */}
            {type === 'Serviço de Terceiros' && (
              <div className="p-4 rounded-lg bg-[#FFB020]/5 border border-[#FFB020]/30 space-y-3.5 animate-in fade-in">
                <div className="flex items-center justify-between pb-2 border-b border-[#FFB020]/20">
                  <div className="flex items-center gap-2">
                    <Building2 size={16} className="text-[#FFB020]" />
                    <h3 className="font-condensed text-xs font-bold uppercase tracking-wider text-foreground">
                      Dados Específicos do Atendimento de Terceiros
                    </h3>
                  </div>
                  <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30">
                    Integração Terceiros na OS
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Empresa Fornecedora / Prestador *
                    </label>
                    <select
                      value={company}
                      onChange={(e) => {
                        setCompany(e.target.value)
                        const found = MOCK_CONTRACTORS.find((c) => c.company === e.target.value)
                        if (found) {
                          setExternalTechnician(found.contactName)
                        }
                      }}
                      className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                    >
                      {MOCK_CONTRACTORS.map((c) => (
                        <option key={c.id} value={c.company}>
                          {c.company} ({c.specialty})
                        </option>
                      ))}
                      <option value="outro">+ Outro Prestador / Fornecedor</option>
                    </select>

                    {company === 'outro' && (
                      <input
                        type="text"
                        required
                        placeholder="Nome da empresa fornecedora..."
                        value={customCompany}
                        onChange={(e) => setCustomCompany(e.target.value)}
                        className="w-full h-8 px-2.5 mt-1.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Nome do Técnico Externo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Marcos Vinicius / André Silveira"
                      value={externalTechnician}
                      onChange={(e) => setExternalTechnician(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Motivo da Visita Técnica *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Auditoria em válvulas de segurança NR-13, recarga de nitrogênio..."
                    value={visitReason}
                    onChange={(e) => setVisitReason(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Responsável Interno *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Carlos Mendes"
                      value={internalResponsible}
                      onChange={(e) => setInternalResponsible(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Início
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Fim
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Descrição & Sintoma */}
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Descrição do Escopo / Problema *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva o que ocorreu, ruídos anormais, vazamentos, paradas ou escopo do atendimento..."
                className="w-full p-3 rounded-lg bg-background border border-border text-foreground text-xs placeholder:text-muted-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans leading-relaxed resize-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Sintoma Observado no Chão de Fábrica (Opcional)
              </label>
              <input
                type="text"
                value={symptom}
                onChange={(e) => setSymptom(e.target.value)}
                placeholder="Ex: Ruído metálico intenso, vazamento de óleo no cilindro primário..."
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              />
            </div>

            {/* Foto / Evidência Upload Mock */}
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Foto / Evidência Visual da Falha
              </label>

              {photoPreview ? (
                <div className="relative rounded-lg border border-border p-2 bg-background flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={photoPreview}
                      alt="Pré-visualização"
                      className="w-14 h-14 object-cover rounded-md border border-border"
                    />
                    <div>
                      <span className="text-xs font-semibold text-foreground block truncate max-w-[200px]">
                        {fileName || 'evidencia.jpg'}
                      </span>
                      <span className="text-[10px] text-muted-foreground">Foto carregada</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoPreview(null)
                      setFileName(null)
                    }}
                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:bg-muted/30 transition-colors">
                  <input
                    type="file"
                    id="os-photo-upload"
                    accept="image/*"
                    onChange={handlePhotoUploadMock}
                    className="hidden"
                  />
                  <label
                    htmlFor="os-photo-upload"
                    className="cursor-pointer flex flex-col items-center justify-center gap-1.5"
                  >
                    <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                      <Upload size={16} />
                    </div>
                    <span className="text-xs font-semibold text-foreground">
                      Clique para selecionar foto da câmera ou galeria
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      PNG, JPG ou WEBP até 10MB
                    </span>
                  </label>

                  <div className="mt-2 pt-2 border-t border-border/50">
                    <button
                      type="button"
                      onClick={handleUseMockPhoto}
                      className="text-[11px] font-condensed uppercase tracking-wider text-[#E63946] hover:underline font-bold"
                    >
                      + Ou usar foto de demonstração industrial
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors min-h-[38px]"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[38px] disabled:opacity-50"
              >
                <PlusCircle size={15} />
                {isSubmitting ? 'Gerando OS...' : 'Salvar Ordem de Serviço'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* =========================================================================
          EMBEDDED QUICK CREATION SUBMODALS (AUTO RETURN & SELECT)
         ========================================================================= */}
      <SectorModal
        isOpen={modalQuickSector}
        onClose={() => setModalQuickSector(false)}
        onSave={handleSavedSector}
        initialName={initialQueryString}
      />

      <LocationModal
        isOpen={modalQuickLocation}
        onClose={() => setModalQuickLocation(false)}
        onSave={handleSavedLocation}
        sectorsList={sectors}
        initialName={initialQueryString}
      />

      <AssetModal
        isOpen={modalQuickAsset}
        onClose={() => setModalQuickAsset(false)}
        onSave={handleSavedAsset}
        sectorsList={sectors}
        locationsList={locations}
        modelsList={models}
        initialName={initialQueryString}
      />

      <RequesterModal
        isOpen={modalQuickRequester}
        onClose={() => setModalQuickRequester(false)}
        onSave={handleSavedRequester}
        sectorsList={sectors}
        initialName={initialQueryString}
      />

      <ServiceTypeModal
        isOpen={modalQuickServiceType}
        onClose={() => setModalQuickServiceType(false)}
        onSave={handleSavedServiceType}
        initialName={initialQueryString}
      />

      <FailureCategoryModal
        isOpen={modalQuickCategory}
        onClose={() => setModalQuickCategory(false)}
        onSave={handleSavedFailureCategory}
        initialName={initialQueryString}
      />

      <MaintenanceTypeModal
        isOpen={modalQuickMaintenanceType}
        onClose={() => setModalQuickMaintenanceType(false)}
        onSave={handleSavedMaintenanceType}
        initialName={initialQueryString}
      />

      <PlanningModal
        isOpen={modalQuickPlanning}
        onClose={() => setModalQuickPlanning(false)}
        onSave={handleSavedPlanning}
        assetsList={assets}
        initialTitle={initialQueryString}
      />

      <AgendaBlockModal
        isOpen={modalQuickAgendaBlock}
        onClose={() => setModalQuickAgendaBlock(false)}
        onSave={handleSavedAgendaBlock}
        sectorsList={sectors}
        initialTitle={initialQueryString}
      />

      <MachineModelModal
        isOpen={modalQuickModel}
        onClose={() => setModalQuickModel(false)}
        onSave={handleSavedModel}
        initialName={initialQueryString}
      />

      <PartModal
        isOpen={modalQuickPart}
        onClose={() => setModalQuickPart(false)}
        onSave={handleSavedPart}
        initialName={initialQueryString}
      />
    </>
  )
}
