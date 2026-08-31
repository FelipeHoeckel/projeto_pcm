import React, { useState, useEffect } from 'react'
import {
  Database,
  Building2,
  MapPin,
  Users,
  Wrench,
  Cpu,
  Factory,
  Package,
  AlertOctagon,
  CalendarRange,
  CalendarOff,
  Plus,
  Search,
  Printer,
  QrCode as QrIcon,
  Copy,
  Edit,
  Trash2,
  ExternalLink,
  CheckCircle,
  Sparkles,
} from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { ExportPdfButton } from '@/components/relatorios/ExportPdfButton'
import { exportReportToPdf, getSectorReportData } from '@/data/relatoriosService'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { StatusBadge } from '@/components/common/StatusBadge'
import { LabelPrintModal, IndustrialLabelData } from '@/components/common/IndustrialLabel'
import { QrCodeDisplay } from '@/components/common/QrCodeDisplay'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

// Data types & store
import {
  masterDataStore,
  FailureCategoryMaster,
  MaintenanceTypeMaster,
  PlanningMaster,
  AgendaBlockMaster,
} from '@/data/masterDataStore'
import {
  SectorMaster,
  LocationMaster,
  RequesterMaster,
  ServiceTypeMaster,
  MachineModelMaster,
  Equipment,
  StockItem,
} from '@/data/mockData'

// Modals
import { SectorModal } from '@/components/cadastros/SectorModal'
import { SectorTreeView } from '@/components/cadastros/SectorTreeView'
import { PermissionsScopePanel } from '@/components/cadastros/PermissionsScopePanel'
import { LocationModal } from '@/components/cadastros/LocationModal'
import { RequesterModal } from '@/components/cadastros/RequesterModal'
import { RequesterStatusBadge } from '@/components/common/RequesterStatusBadge'
import { sendRequesterInvitationEmail } from '@/data/emailService'
import { Mail, Send, RotateCw, UserCheck, Shield, FileText } from 'lucide-react'
import { ServiceTypeModal } from '@/components/cadastros/ServiceTypeModal'
import { MachineModelModal } from '@/components/cadastros/MachineModelModal'
import { AssetModal } from '@/components/cadastros/AssetModal'
import { PartModal } from '@/components/cadastros/PartModal'
import { ImportExcelModal } from '@/components/common/ImportExcelModal'
import {
  EQUIPMENT_IMPORT_SCHEMA,
  MACHINE_MODEL_IMPORT_SCHEMA,
  STOCK_IMPORT_SCHEMA,
  EquipmentImportRow,
  MachineModelImportRow,
  StockImportRow,
} from '@/lib/excelImporter'
import { stockStore } from '@/data/estoqueStore'
import { FailureCategoryModal } from '@/components/cadastros/FailureCategoryModal'
import { MaintenanceTypeModal } from '@/components/cadastros/MaintenanceTypeModal'
import { PlanningModal } from '@/components/cadastros/PlanningModal'
import { AgendaBlockModal } from '@/components/cadastros/AgendaBlockModal'

type MasterTab =
  | 'setores'
  | 'permissoes'
  | 'locais'
  | 'falhas'
  | 'manutencao'
  | 'ativos'
  | 'modelos'
  | 'pecas'
  | 'servicos'
  | 'solicitantes'
  | 'planejamentos'
  | 'bloqueios'

export default function CadastrosMestre() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { toast } = useToast()

  const tabParam = searchParams.get('tab') as MasterTab | null
  const [activeTab, setActiveTab] = useState<MasterTab>(tabParam || 'ativos')
  const [searchQuery, setSearchQuery] = useState('')

  // State from masterDataStore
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

  // Modals visibility state
  const [sectorModalOpen, setSectorModalOpen] = useState(false)
  const [sectorToEdit, setSectorToEdit] = useState<SectorMaster | null>(null)
  const [sectorViewMode, setSectorViewMode] = useState<'arvore' | 'tabela'>('arvore')

  const [locationModalOpen, setLocationModalOpen] = useState(false)
  const [locationToEdit, setLocationToEdit] = useState<LocationMaster | null>(null)

  const [requesterModalOpen, setRequesterModalOpen] = useState(false)
  const [requesterToEdit, setRequesterToEdit] = useState<RequesterMaster | null>(null)

  const [serviceTypeModalOpen, setServiceTypeModalOpen] = useState(false)
  const [serviceTypeToEdit, setServiceTypeToEdit] = useState<ServiceTypeMaster | null>(null)

  const [modelModalOpen, setModelModalOpen] = useState(false)
  const [modelToEdit, setModelToEdit] = useState<MachineModelMaster | null>(null)

  const [assetModalOpen, setAssetModalOpen] = useState(false)
  const [assetToEdit, setAssetToEdit] = useState<Equipment | null>(null)

  const [partModalOpen, setPartModalOpen] = useState(false)
  const [partToEdit, setPartToEdit] = useState<StockItem | null>(null)

  const [failureCategoryModalOpen, setFailureCategoryModalOpen] = useState(false)
  const [failureCategoryToEdit, setFailureCategoryToEdit] = useState<FailureCategoryMaster | null>(
    null,
  )

  const [maintenanceTypeModalOpen, setMaintenanceTypeModalOpen] = useState(false)
  const [maintenanceTypeToEdit, setMaintenanceTypeToEdit] = useState<MaintenanceTypeMaster | null>(
    null,
  )

  const [planningModalOpen, setPlanningModalOpen] = useState(false)
  const [planningToEdit, setPlanningToEdit] = useState<PlanningMaster | null>(null)

  const [agendaBlockModalOpen, setAgendaBlockModalOpen] = useState(false)
  const [agendaBlockToEdit, setAgendaBlockToEdit] = useState<AgendaBlockMaster | null>(null)

  // Direct Label Print Modal
  const [isLabelPrintOpen, setIsLabelPrintOpen] = useState(false)
  const [printLabelData, setPrintLabelData] = useState<IndustrialLabelData | null>(null)

  // Modais de Importação Excel nos Cadastros Mestres
  const [isImportAssetModalOpen, setIsImportAssetModalOpen] = useState(false)
  const [isImportModelModalOpen, setIsImportModelModalOpen] = useState(false)
  const [isImportPartModalOpen, setIsImportPartModalOpen] = useState(false)

  // Subscribe to store updates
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

  // Sync tab with URL search parameter
  useEffect(() => {
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam)
    }
  }, [tabParam])

  const handleTabChange = (tab: MasterTab) => {
    setActiveTab(tab)
    setSearchParams({ tab })
    setSearchQuery('')
  }

  // Quick direct print for asset
  const handlePrintAssetQr = (asset: Equipment) => {
    const modelObj = models.find((m) => m.id === asset.modelId || m.name === asset.modelName)
    const label: IndustrialLabelData = {
      code: asset.code,
      name: asset.name,
      modelName: asset.modelName || modelObj?.name || 'Dicorpo Industrial',
      modelManufacturer: modelObj?.manufacturer || 'Dicorpo Equipamentos',
      sector: asset.sector,
      location: asset.location || 'Galpão Principal',
      category: asset.category,
      qrCode: asset.qrCode || `PCM-QR-${asset.code}`,
      serialNumber: asset.serialNumber,
      voltage: asset.voltage,
      power: asset.power,
    }
    setPrintLabelData(label)
    setIsLabelPrintOpen(true)
  }

  const handleCopyQr = (qr: string) => {
    navigator.clipboard.writeText(qr)
    toast({
      title: 'QR Code copiado',
      description: `Código "${qr}" copiado para a área de transferência.`,
    })
  }

  // --- SAVE HANDLERS ---
  const handleSaveSector = (sector: SectorMaster) => {
    masterDataStore.saveSector(sector)
    toast({
      title: 'Setor salvo com sucesso!',
      description: `${sector.name} (${sector.code}) registrado.`,
    })
    setSectorModalOpen(false)
  }

  const handleDeleteSector = (id: string) => {
    masterDataStore.deleteSector(id)
    toast({ title: 'Setor removido' })
  }

  const handleSaveLocation = (loc: LocationMaster) => {
    masterDataStore.saveLocation(loc)
    toast({
      title: 'Localização salva com sucesso!',
      description: `${loc.name} vinculada a ${loc.sectorName}.`,
    })
    setLocationModalOpen(false)
  }

  const handleDeleteLocation = (id: string) => {
    masterDataStore.deleteLocation(id)
    toast({ title: 'Localização removida' })
  }

  const handleSaveRequester = (req: RequesterMaster) => {
    masterDataStore.saveRequester(req)
    toast({
      title: 'Solicitante salvo com sucesso!',
      description: `${req.name} (${req.role}) registrado no ecossistema Dicorpo.`,
    })
    setRequesterModalOpen(false)
  }

  const handleDeleteRequester = (id: string) => {
    masterDataStore.deleteRequester(id)
    toast({ title: 'Solicitante removido' })
  }

  // Ação rápida de envio / reenvio de convite por e-mail a partir da listagem
  const handleSendInviteFromList = async (req: RequesterMaster) => {
    if (!req.email || !req.email.includes('@')) {
      toast({
        title: 'E-mail não cadastrado',
        description: `Edite o cadastro de ${req.name} para informar um e-mail corporativo antes de enviar o convite.`,
        variant: 'destructive',
      })
      setRequesterToEdit(req)
      setRequesterModalOpen(true)
      return
    }

    try {
      const result = await sendRequesterInvitationEmail({
        requesterId: req.id,
        requesterName: req.name,
        email: req.email,
        role: req.role,
        sectorName: req.sectorName,
        linkedUserId: req.linkedUserId,
        inviterName: req.linkedUserName || 'Administrador Geral',
      })

      if (result.success) {
        masterDataStore.markInvitationSent(req.id, result.invitationCode)
        toast({
          title: 'Convite Enviado com Sucesso',
          description: `E-mail enviado para ${req.email}. O solicitante foi avisado para concluir o acesso à plataforma.`,
        })
      } else {
        toast({
          title: 'Falha no envio',
          description: result.message,
          variant: 'destructive',
        })
      }
    } catch {
      toast({
        title: 'Erro de comunicação',
        description: 'Não foi possível disparar o convite por e-mail.',
        variant: 'destructive',
      })
    }
  }

  const handleSaveServiceType = (st: ServiceTypeMaster) => {
    masterDataStore.saveServiceType(st)
    toast({
      title: 'Tipo de serviço salvo!',
      description: `${st.name} [${st.category}] registrado.`,
    })
    setServiceTypeModalOpen(false)
  }

  const handleDeleteServiceType = (id: string) => {
    masterDataStore.deleteServiceType(id)
    toast({ title: 'Tipo de serviço removido' })
  }

  const handleSaveModel = (mod: MachineModelMaster) => {
    masterDataStore.saveModel(mod)
    toast({
      title: 'Modelo de máquina salvo!',
      description: `${mod.name} (${mod.code}) registrado.`,
    })
    setModelModalOpen(false)
  }

  const handleDeleteModel = (id: string) => {
    masterDataStore.deleteModel(id)
    toast({ title: 'Modelo removido' })
  }

  const handleSaveAsset = (ast: Equipment) => {
    masterDataStore.saveAsset(ast)
    toast({ title: 'Ativo mestre salvo!', description: `${ast.code} — ${ast.name} atualizado.` })
    setAssetModalOpen(false)
  }

  const handleDeleteAsset = (id: string) => {
    masterDataStore.deleteAsset(id)
    toast({ title: 'Ativo removido' })
  }

  const handleSavePart = (part: StockItem) => {
    masterDataStore.savePart(part)
    toast({ title: 'Peça mestre salva!', description: `${part.code} — ${part.name} cadastrada.` })
    setPartModalOpen(false)
  }

  const handleDeletePart = (id: string) => {
    masterDataStore.deletePart(id)
    toast({ title: 'Peça removida' })
  }

  const handleSaveFailureCategory = (fc: FailureCategoryMaster) => {
    masterDataStore.saveFailureCategory(fc)
    toast({
      title: 'Categoria de falha salva!',
      description: `${fc.name} (${fc.code}) registrada.`,
    })
    setFailureCategoryModalOpen(false)
  }

  const handleDeleteFailureCategory = (id: string) => {
    masterDataStore.deleteFailureCategory(id)
    toast({ title: 'Categoria removida' })
  }

  const handleSaveMaintenanceType = (mt: MaintenanceTypeMaster) => {
    masterDataStore.saveMaintenanceType(mt)
    toast({
      title: 'Tipo de manutenção salvo!',
      description: `${mt.name} (${mt.code}) registrado.`,
    })
    setMaintenanceTypeModalOpen(false)
  }

  const handleDeleteMaintenanceType = (id: string) => {
    masterDataStore.deleteMaintenanceType(id)
    toast({ title: 'Tipo de manutenção removido' })
  }

  const handleSavePlanning = (plan: PlanningMaster) => {
    masterDataStore.savePlanning(plan)
    toast({ title: 'Planejamento salvo!', description: `${plan.title} (${plan.code}) registrado.` })
    setPlanningModalOpen(false)
  }

  const handleDeletePlanning = (id: string) => {
    masterDataStore.deletePlanning(id)
    toast({ title: 'Planejamento removido' })
  }

  const handleSaveAgendaBlock = (blk: AgendaBlockMaster) => {
    masterDataStore.saveAgendaBlock(blk)
    toast({ title: 'Bloqueio de agenda salvo!', description: `${blk.title} registrado.` })
    setAgendaBlockModalOpen(false)
  }

  const handleDeleteAgendaBlock = (id: string) => {
    masterDataStore.deleteAgendaBlock(id)
    toast({ title: 'Bloqueio removido' })
  }

  // --- FILTERED LISTS ---
  const q = searchQuery.toLowerCase().trim()

  const filteredSectors = sectors.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.manager.toLowerCase().includes(q),
  )
  const filteredLocations = locations.filter(
    (l) =>
      l.name.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q) ||
      l.sectorName.toLowerCase().includes(q),
  )
  const filteredRequesters = requesters.filter(
    (r) =>
      r.name.toLowerCase().includes(q) ||
      r.role.toLowerCase().includes(q) ||
      r.sectorName.toLowerCase().includes(q),
  )
  const filteredServices = serviceTypes.filter(
    (st) =>
      st.name.toLowerCase().includes(q) ||
      st.code.toLowerCase().includes(q) ||
      st.category.toLowerCase().includes(q),
  )
  const filteredModels = models.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.code.toLowerCase().includes(q) ||
      m.manufacturer.toLowerCase().includes(q),
  )
  const filteredAssets = assets.filter(
    (a) =>
      a.name.toLowerCase().includes(q) ||
      a.code.toLowerCase().includes(q) ||
      a.sector.toLowerCase().includes(q) ||
      (a.qrCode && a.qrCode.toLowerCase().includes(q)),
  )
  const filteredParts = parts.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q),
  )
  const filteredFailures = failureCategories.filter(
    (f) =>
      f.name.toLowerCase().includes(q) ||
      f.code.toLowerCase().includes(q) ||
      (f.description && f.description.toLowerCase().includes(q)),
  )
  const filteredMaintenanceTypes = maintenanceTypes.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.code.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q),
  )
  const filteredPlannings = plannings.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.equipment.toLowerCase().includes(q) ||
      p.frequency.toLowerCase().includes(q),
  )
  const filteredAgendaBlocks = agendaBlocks.filter(
    (b) =>
      b.title.toLowerCase().includes(q) ||
      b.code.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.reason.toLowerCase().includes(q),
  )

  // Master tabs config
  const TABS_CONFIG = [
    {
      id: 'setores' as MasterTab,
      label: 'Setores & Células',
      count: sectors.length,
      icon: Building2,
      desc: 'Hierarquia & Equipes',
    },
    {
      id: 'permissoes' as MasterTab,
      label: 'Permissões & Escopos',
      count: sectors.length,
      icon: Shield,
      desc: 'RBAC & Row-Level',
    },
    {
      id: 'locais' as MasterTab,
      label: 'Localizações',
      count: locations.length,
      icon: MapPin,
      desc: 'Postos e linhas',
    },
    {
      id: 'falhas' as MasterTab,
      label: 'Categorias de Falha',
      count: failureCategories.length,
      icon: AlertOctagon,
      desc: 'Tipos de defeito',
    },
    {
      id: 'manutencao' as MasterTab,
      label: 'Tipos de Manutenção',
      count: maintenanceTypes.length,
      icon: Wrench,
      desc: 'Corretiva, Prev, Pred',
    },
    {
      id: 'ativos' as MasterTab,
      label: 'Ativos',
      count: assets.length,
      icon: Factory,
      desc: 'Ficha & QR Code',
    },
    {
      id: 'modelos' as MasterTab,
      label: 'Modelos',
      count: models.length,
      icon: Cpu,
      desc: 'Famílias de máquinas',
    },
    {
      id: 'pecas' as MasterTab,
      label: 'Peças',
      count: parts.length,
      icon: Package,
      desc: 'Sobressalentes',
    },
    {
      id: 'servicos' as MasterTab,
      label: 'Tipos de Serviço',
      count: serviceTypes.length,
      icon: Wrench,
      desc: 'Serviços padrão',
    },
    {
      id: 'solicitantes' as MasterTab,
      label: 'Solicitantes',
      count: requesters.length,
      icon: Users,
      desc: 'Operadores líderes',
    },
    {
      id: 'planejamentos' as MasterTab,
      label: 'Planejamentos',
      count: plannings.length,
      icon: CalendarRange,
      desc: 'Rotinas periódicas',
    },
    {
      id: 'bloqueios' as MasterTab,
      label: 'Bloqueios de Agenda',
      count: agendaBlocks.length,
      icon: CalendarOff,
      desc: 'Indisponibilidade',
    },
  ]

  return (
    <div className="space-y-6 animate-in fade-in pb-12">
      {/* 1. Page Header */}
      <PageHeader
        title="Cadastros Mestres Dicorpo"
        subtitle="Área única centralizada de cadastros estruturais reutilizados em todo o sistema de manutenção"
        badgeText={`${assets.length} Ativos • ${sectors.length} Setores • 11 Módulos Mestres`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <ExportPdfButton
              variant="outline"
              label="Exportar PDF de Setores"
              onExport={() => {
                const reportItems = getSectorReportData({
                  searchTerm: searchQuery,
                })
                const tableRows = reportItems
                  .map(
                    (row) => `
                    <tr>
                      <td class="mono bold" style="color: #E63946;">${row.sectorCode}</td>
                      <td class="bold">${row.sectorName}</td>
                      <td>${row.manager}</td>
                      <td class="text-center bold">${row.assetsCount} máquinas</td>
                      <td class="text-center bold" style="color: #166534; background: #f0fdf4;">${row.osAtendidas}</td>
                      <td class="text-center bold" style="color: #92400e; background: #fffbeb;">${row.osEmAndamento}</td>
                      <td class="text-center bold" style="color: #991b1b; background: #fef2f2;">${row.osAbertas}</td>
                      <td class="text-center mono bold">${row.osTotal}</td>
                    </tr>
                  `,
                  )
                  .join('')

                exportReportToPdf({
                  meta: {
                    title: 'Relatório Oficial de Setores & Células Fabris',
                    subtitle:
                      'Estrutura operacional, gestão e volumetria de ordens de serviço por área',
                    code: `REL-SET-${new Date().toISOString().slice(0, 10)}`,
                    filterSummary: [searchQuery ? `Filtro: "${searchQuery}"` : 'Todos os Setores'],
                  },
                  summaryKpis: [
                    { label: 'Setores Mapeados', value: reportItems.length, color: '#0284c7' },
                    {
                      label: 'OS Atendidas',
                      value: reportItems.reduce((a, b) => a + b.osAtendidas, 0),
                      color: '#16a34a',
                    },
                    {
                      label: 'OS em Aberto',
                      value: reportItems.reduce((a, b) => a + b.osAbertas, 0),
                      color: '#dc2626',
                    },
                  ],
                  htmlTableContent: `
                    <table>
                      <thead>
                        <tr>
                          <th>Código</th>
                          <th>Setor Fabril</th>
                          <th>Responsável</th>
                          <th class="text-center">Máquinas</th>
                          <th class="text-center">OS Atendidas</th>
                          <th class="text-center">OS em Andamento</th>
                          <th class="text-center">OS Abertas</th>
                          <th class="text-center">Total OS</th>
                        </tr>
                      </thead>
                      <tbody>${tableRows}</tbody>
                    </table>
                  `,
                })
              }}
            />
            <button
              type="button"
              onClick={() => navigate('/qr-code?tab=etiquetas')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider transition-all"
            >
              <Printer size={14} className="text-[#3DD68C]" />
              Visualizar Todas as Etiquetas
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'setores') {
                  setSectorToEdit(null)
                  setSectorModalOpen(true)
                } else if (activeTab === 'locais') {
                  setLocationToEdit(null)
                  setLocationModalOpen(true)
                } else if (activeTab === 'solicitantes') {
                  setRequesterToEdit(null)
                  setRequesterModalOpen(true)
                } else if (activeTab === 'servicos') {
                  setServiceTypeToEdit(null)
                  setServiceTypeModalOpen(true)
                } else if (activeTab === 'modelos') {
                  setModelToEdit(null)
                  setModelModalOpen(true)
                } else if (activeTab === 'ativos') {
                  setAssetToEdit(null)
                  setAssetModalOpen(true)
                } else if (activeTab === 'pecas') {
                  setPartToEdit(null)
                  setPartModalOpen(true)
                } else if (activeTab === 'falhas') {
                  setFailureCategoryToEdit(null)
                  setFailureCategoryModalOpen(true)
                } else if (activeTab === 'manutencao') {
                  setMaintenanceTypeToEdit(null)
                  setMaintenanceTypeModalOpen(true)
                } else if (activeTab === 'planejamentos') {
                  setPlanningToEdit(null)
                  setPlanningModalOpen(true)
                } else if (activeTab === 'bloqueios') {
                  setAgendaBlockToEdit(null)
                  setAgendaBlockModalOpen(true)
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30"
            >
              <Plus size={15} />
              Novo {TABS_CONFIG.find((t) => t.id === activeTab)?.label}
            </button>
          </div>
        }
      />

      {/* 2. Top Info Banner */}
      <div className="p-4 rounded-xl bg-card border border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center shrink-0">
            <Database size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                Base Central de Dados Mestres (Single Source of Truth)
              </h2>
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/20 text-[#3DD68C] border border-[#3DD68C]/30 flex items-center gap-1">
                <CheckCircle size={10} /> Integrado nos Formulários de OS
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-sans mt-0.5">
              Todos os cadastros criados ou editados aqui alimentam instantaneamente os dropdowns
              com pesquisa interna nos formulários de Ordens de Serviço.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs text-muted-foreground font-sans">
          <span className="px-2.5 py-1 rounded-md bg-muted/60 border border-border">
            11 Módulos Conectados
          </span>
        </div>
      </div>

      {/* 3. Tab Grid Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {TABS_CONFIG.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={cn(
                'p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 relative overflow-hidden outline-none',
                isActive
                  ? 'border-[#E63946] bg-[#E63946]/10 shadow-sm'
                  : 'border-border bg-card hover:bg-muted/50 text-muted-foreground hover:text-foreground',
              )}
            >
              {isActive && <div className="absolute top-0 left-0 right-0 h-1 bg-[#E63946]" />}
              <div className="flex items-center justify-between gap-2">
                <Icon size={16} className={isActive ? 'text-[#E63946]' : 'text-muted-foreground'} />
                <span
                  className={cn(
                    'text-[10px] font-mono font-bold px-1.5 py-0.2 rounded',
                    isActive ? 'bg-[#E63946] text-white' : 'bg-muted text-muted-foreground',
                  )}
                >
                  {tab.count}
                </span>
              </div>
              <div>
                <div
                  className={cn(
                    'font-condensed text-xs font-bold uppercase tracking-wider truncate',
                    isActive ? 'text-[#E63946]' : 'text-foreground',
                  )}
                >
                  {tab.label}
                </div>
                <div className="text-[10px] text-muted-foreground truncate">{tab.desc}</div>
              </div>
            </button>
          )
        })}
      </div>

      {/* 4. Global Search Bar & Table Section */}
      <div className="space-y-4">
        {/* Search header for active tab */}
        <div className="bg-card border border-border rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Pesquisar em ${TABS_CONFIG.find((t) => t.id === activeTab)?.label.toLowerCase()}...`}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-border text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-mono">
              Mostrando {TABS_CONFIG.find((t) => t.id === activeTab)?.label}
            </span>
          </div>
        </div>

        {/* =========================================================================
            TAB 1: SETORES & CÉLULAS (ÁRVORE HIERÁRQUICA COM RESPONSÁVEIS E SUBORDINADOS)
           ========================================================================= */}
        {activeTab === 'setores' && (
          <div className="space-y-4">
            {/* Alternador de visualização Árvore vs Tabela */}
            <div className="flex items-center justify-between bg-card border border-border p-3 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground">
                  Modo de Exibição:
                </span>
                <div className="inline-flex rounded-lg bg-muted p-0.5 border border-border">
                  <button
                    type="button"
                    onClick={() => setSectorViewMode('arvore')}
                    className={cn(
                      'px-3 py-1 rounded-md text-xs font-condensed font-bold uppercase transition-all',
                      sectorViewMode === 'arvore'
                        ? 'bg-[#E63946] text-white shadow-sm'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    Árvore Hierárquica
                  </button>
                  <button
                    type="button"
                    onClick={() => setSectorViewMode('tabela')}
                    className={cn(
                      'px-3 py-1 rounded-md text-xs font-condensed font-bold uppercase transition-all',
                      sectorViewMode === 'tabela'
                        ? 'bg-[#E63946] text-white shadow-sm'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    Tabela Plana
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono">{sectors.length} setores e células</span>
              </div>
            </div>

            {sectorViewMode === 'arvore' ? (
              <SectorTreeView
                sectors={sectors}
                searchQuery={searchQuery}
                onEditSector={(sec) => {
                  setSectorToEdit(sec)
                  setSectorModalOpen(true)
                }}
                onDeleteSector={handleDeleteSector}
                onAddSubSector={(parent) => {
                  setSectorToEdit({
                    id: `sec-${Date.now()}`,
                    code: `${parent.code}-CEL`,
                    name: `Célula de ${parent.name}`,
                    type: 'celula',
                    parentId: parent.id,
                    parentName: parent.name,
                    status: 'Ativo',
                    color: parent.color,
                  })
                  setSectorModalOpen(true)
                }}
                onOpenNewSector={() => {
                  setSectorToEdit(null)
                  setSectorModalOpen(true)
                }}
              />
            ) : (
              <div className="overflow-x-auto bg-card border border-border rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                    <tr>
                      <th className="p-3">Código</th>
                      <th className="p-3">Tipo</th>
                      <th className="p-3">Setor / Célula</th>
                      <th className="p-3">Setor Pai</th>
                      <th className="p-3">Responsável Principal</th>
                      <th className="p-3 text-center">Subordinados</th>
                      <th className="p-3 text-center">Status</th>
                      <th className="p-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredSectors.map((sec) => (
                      <tr key={sec.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-mono font-bold text-[#E63946]">{sec.code}</td>
                        <td className="p-3">
                          <span
                            className={cn(
                              'text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold border',
                              sec.type === 'celula'
                                ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                                : 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/30',
                            )}
                          >
                            {sec.type || (sec.parentId ? 'Célula' : 'Setor')}
                          </span>
                        </td>
                        <td className="p-3 font-semibold text-foreground">{sec.name}</td>
                        <td className="p-3 text-muted-foreground">
                          {sec.parentName || (sec.parentId ? sec.parentId : '— (Nível Raiz)')}
                        </td>
                        <td className="p-3 text-foreground font-medium">
                          {sec.leadUserName || sec.manager || '—'}
                          {sec.leadUserRole && (
                            <span className="text-[10px] text-muted-foreground block font-mono">
                              {sec.leadUserRole}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sec.subordinateUsers && sec.subordinateUsers.length > 0 ? (
                            <span className="px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] font-bold">
                              {sec.subordinateUsers.length} vinculados
                            </span>
                          ) : (
                            <span className="text-muted-foreground">0</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30">
                            {sec.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setSectorToEdit(sec)
                                setSectorModalOpen(true)
                              }}
                              className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                              title="Editar"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSector(sec.id)}
                              className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                              title="Excluir"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB: GESTÃO DE PERMISSÕES & ESCOPO DE ACESSO (RBAC + ROW-LEVEL)
           ========================================================================= */}
        {activeTab === 'permissoes' && (
          <PermissionsScopePanel adminUsers={masterDataStore.getAdminUsers()} sectors={sectors} />
        )}

        {/* =========================================================================
            TAB 2: LOCAIS
           ========================================================================= */}
        {activeTab === 'locais' && (
          <div className="overflow-x-auto bg-card border border-border rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Posto / Linha de Trabalho</th>
                  <th className="p-3">Setor Vinculado</th>
                  <th className="p-3">Galpão / Área Física</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLocations.map((loc) => (
                  <tr key={loc.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#E63946]">{loc.code}</td>
                    <td className="p-3 font-semibold text-foreground">{loc.name}</td>
                    <td className="p-3 text-muted-foreground">{loc.sectorName}</td>
                    <td className="p-3 text-muted-foreground font-mono">{loc.building}</td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setLocationToEdit(loc)
                            setLocationModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLocation(loc.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* =========================================================================
            TAB 3: CATEGORIAS DE FALHA
           ========================================================================= */}
        {activeTab === 'falhas' && (
          <div className="overflow-x-auto bg-card border border-border rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Categoria</th>
                  <th className="p-3">Sintomas Típicos de Chão de Fábrica</th>
                  <th className="p-3">Tempo Padrão Resolução</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredFailures.map((fc) => (
                  <tr key={fc.id} className="hover:bg-muted/30 transition-colors">
                    <td
                      className="p-3 font-mono font-bold"
                      style={{ color: fc.color || '#E63946' }}
                    >
                      {fc.code}
                    </td>
                    <td className="p-3 font-semibold text-foreground">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: fc.color || '#E63946' }}
                        />
                        <span>{fc.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {fc.typicalSymptom || fc.description || '—'}
                    </td>
                    <td className="p-3 font-mono font-semibold text-foreground">
                      {fc.standardResolutionTimeMinutes
                        ? `${fc.standardResolutionTimeMinutes} min`
                        : '120 min'}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setFailureCategoryToEdit(fc)
                            setFailureCategoryModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFailureCategory(fc.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* =========================================================================
            TAB 4: TIPOS DE MANUTENÇÃO
           ========================================================================= */}
        {activeTab === 'manutencao' && (
          <div className="overflow-x-auto bg-card border border-border rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Tipo de Manutenção</th>
                  <th className="p-3">Descrição / Critério</th>
                  <th className="p-3 text-center">Prioridade Padrão</th>
                  <th className="p-3 text-center">Exige Plano?</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredMaintenanceTypes.map((mt) => (
                  <tr key={mt.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#E63946]">{mt.code}</td>
                    <td className="p-3 font-semibold text-foreground">{mt.name}</td>
                    <td className="p-3 text-muted-foreground max-w-md">{mt.description}</td>
                    <td className="p-3 text-center">
                      <PriorityBadge priority={mt.defaultPriority} />
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={cn(
                          'text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded border',
                          mt.requiresPlan
                            ? 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30'
                            : 'bg-muted text-muted-foreground border-border',
                        )}
                      >
                        {mt.requiresPlan ? 'Sim' : 'Não'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setMaintenanceTypeToEdit(mt)
                            setMaintenanceTypeModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMaintenanceType(mt.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* =========================================================================
            TAB 5: ATIVOS COMPLETOS COM QR CODE & IMPRESSÃO DIRETA
           ========================================================================= */}
        {activeTab === 'ativos' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <Factory size={18} className="text-[#E63946]" />
                  Cadastro Mestre de Ativos ({filteredAssets.length})
                </h3>
                <p className="text-xs text-muted-foreground font-sans">
                  Ativos estruturados com modelo, peças, QR Code e impressão direta de etiqueta
                  industrial
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsImportAssetModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
                >
                  <FileText size={13} className="text-[#3DD68C]" />
                  Importar Ativos (.xlsx)
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/equipamentos')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider"
                >
                  Painel Técnico <ExternalLink size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAssetToEdit(null)
                    setAssetModalOpen(true)
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
                >
                  <Plus size={14} /> Novo Ativo
                </button>
              </div>
            </div>

            <div className="overflow-x-auto bg-card border border-border rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                  <tr>
                    <th className="p-3">Tag / Código</th>
                    <th className="p-3">Nome do Ativo</th>
                    <th className="p-3">Setor & Local</th>
                    <th className="p-3">QR Code Tag</th>
                    <th className="p-3 text-center">Criticidade</th>
                    <th className="p-3 text-center">Disponibilidade</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-right">Ações & Impressão</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredAssets.map((asset) => {
                    const qrVal = asset.qrCode || `PCM-QR-${asset.code}`
                    return (
                      <tr key={asset.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-mono font-bold text-[#E63946]">{asset.code}</td>
                        <td className="p-3">
                          <strong className="text-foreground block">{asset.name}</strong>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {asset.modelName || asset.model?.name || 'Modelo Padrão'}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="block font-medium text-foreground">{asset.sector}</span>
                          <span className="text-[10px] text-muted-foreground">
                            {asset.location || '—'}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <QrIcon size={14} className="text-[#3DD68C] shrink-0" />
                            <span className="font-mono text-xs font-bold text-foreground">
                              {qrVal}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyQr(qrVal)}
                              className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                              title="Copiar código QR"
                            >
                              <Copy size={12} />
                            </button>
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <PriorityBadge priority={asset.criticality} />
                        </td>
                        <td className="p-3 text-center font-mono font-bold">
                          <span
                            className={
                              asset.availability >= 85
                                ? 'text-[#3DD68C]'
                                : asset.availability >= 70
                                  ? 'text-[#FFB020]'
                                  : 'text-[#FF5A67]'
                            }
                          >
                            {asset.availability}%
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <StatusBadge status={asset.status} />
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Direct print button in table */}
                            <button
                              type="button"
                              onClick={() => handlePrintAssetQr(asset)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#3DD68C]/15 text-[#3DD68C] hover:bg-[#3DD68C]/25 border border-[#3DD68C]/30 text-[11px] font-condensed font-bold uppercase tracking-wider"
                              title="Imprimir Etiqueta Industrial do Ativo"
                            >
                              <Printer size={13} />
                              Imprimir QR
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAssetToEdit(asset)
                                setAssetModalOpen(true)
                              }}
                              className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                              title="Editar Ativo"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAsset(asset.id)}
                              className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                              title="Excluir Ativo"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 6: MODELOS DE MÁQUINAS
           ========================================================================= */}
        {activeTab === 'modelos' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between bg-card border border-border p-3 rounded-xl">
              <div className="text-xs text-muted-foreground font-sans">
                Biblioteca com especificações de engenharia e procedimentos técnicos.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsImportModelModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary hover:bg-muted text-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider"
                >
                  <FileText size={13} className="text-[#9D4EDD]" />
                  Importar Modelos (.xlsx)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredModels.map((mod) => (
                <div
                  key={mod.id}
                  className="bg-card border border-border rounded-xl p-4 space-y-3 hover:border-purple-500/50 transition-all shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-purple-500/15 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold">
                        <Cpu size={18} />
                      </div>
                      <div>
                        <h4 className="font-condensed text-base font-bold uppercase tracking-wide text-foreground">
                          {mod.name}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                          <span>{mod.code}</span>
                          <span>•</span>
                          <span>{mod.manufacturer}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setModelToEdit(mod)
                          setModelModalOpen(true)
                        }}
                        className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteModel(mod.id)}
                        className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground font-sans line-clamp-2">
                    {mod.maintenanceNotes ||
                      mod.safetyInstructions ||
                      mod.machineUnderstanding ||
                      'Especificações de engenharia e manutenção cadastradas.'}
                  </div>

                  <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-mono">
                      {mod.parts?.length || 0} Peças homologadas
                    </span>
                    <span className="font-condensed font-bold uppercase text-[11px] text-purple-400">
                      {mod.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 7: PEÇAS E SOBRESSALENTES
           ========================================================================= */}
        {activeTab === 'pecas' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between bg-card border border-border p-3 rounded-xl">
              <div className="text-xs text-muted-foreground font-sans">
                Catálogo mestre de peças, saldos e endereçamento físico no almoxarifado.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsImportPartModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary hover:bg-muted text-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider"
                >
                  <FileText size={13} className="text-[#3DD68C]" />
                  Importar Peças (.xlsx)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto bg-card border border-border rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                  <tr>
                    <th className="p-3">Código</th>
                    <th className="p-3">Descrição da Peça</th>
                    <th className="p-3">Categoria</th>
                    <th className="p-3 font-mono">Saldo Físico</th>
                    <th className="p-3 font-mono">Saldo Mínimo</th>
                    <th className="p-3">Localização</th>
                    <th className="p-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredParts.map((part) => (
                    <tr key={part.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-3 font-mono font-bold text-foreground">
                        <span className="px-2 py-0.5 rounded bg-muted text-foreground">
                          {part.code}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-foreground">{part.name}</td>
                      <td className="p-3 text-muted-foreground">{part.category}</td>
                      <td className="p-3 font-mono font-bold">
                        <span
                          className={
                            part.quantity <= part.minQuantity
                              ? 'text-[#E63946] underline decoration-dotted'
                              : 'text-foreground'
                          }
                        >
                          {part.quantity} {part.unit}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-muted-foreground">
                        {part.minQuantity} {part.unit}
                      </td>
                      <td className="p-3 text-muted-foreground">{part.location}</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setPartToEdit(part)
                              setPartModalOpen(true)
                            }}
                            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                            title="Editar"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePart(part.id)}
                            className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                            title="Excluir"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 8: TIPOS DE SERVIÇO
           ========================================================================= */}
        {activeTab === 'servicos' && (
          <div className="overflow-x-auto bg-card border border-border rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Descrição do Serviço</th>
                  <th className="p-3">Especialidade</th>
                  <th className="p-3">Tempo Padrão</th>
                  <th className="p-3 text-center">Prioridade Padrão</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredServices.map((st) => (
                  <tr key={st.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#E63946]">{st.code}</td>
                    <td className="p-3 font-semibold text-foreground">{st.name}</td>
                    <td className="p-3 text-muted-foreground">{st.category}</td>
                    <td className="p-3 font-mono text-muted-foreground">{st.estimatedHours}h</td>
                    <td className="p-3 text-center">
                      <PriorityBadge priority={st.defaultPriority} />
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setServiceTypeToEdit(st)
                            setServiceTypeModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteServiceType(st.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* =========================================================================
            TAB 9: SOLICITANTES (VINCULADOS A USUÁRIOS COM GESTÃO DE CONVITE)
           ========================================================================= */}
        {activeTab === 'solicitantes' && (
          <div className="space-y-4 animate-in fade-in">
            {/* Context bar Solicitantes */}
            <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <Users size={18} className="text-[#E63946]" />
                  Solicitantes Vinculados ao Ecossistema de Usuários ({filteredRequesters.length})
                </h3>
                <p className="text-xs text-muted-foreground font-sans">
                  Solicitantes conectados aos perfis administrativos Dicorpo com controle de status
                  (pendente, convidado, ativo, inativo) e disparo de convite por e-mail
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/administracao')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider"
                >
                  <Shield size={13} className="text-[#E63946]" />
                  Ver Perfis de Administração
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRequesterToEdit(null)
                    setRequesterModalOpen(true)
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
                >
                  <Plus size={14} /> Novo Solicitante
                </button>
              </div>
            </div>

            <div className="overflow-x-auto bg-card border border-border rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                  <tr>
                    <th className="p-3">Matrícula</th>
                    <th className="p-3">Solicitante & Cargo</th>
                    <th className="p-3">Setor & Turno</th>
                    <th className="p-3">Usuário Administrativo Vinculado</th>
                    <th className="p-3 text-center">Status do Acesso</th>
                    <th className="p-3 text-center">Convite por E-mail</th>
                    <th className="p-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredRequesters.map((req) => (
                    <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-3 font-mono font-bold text-[#E63946]">{req.code}</td>
                      <td className="p-3">
                        <strong className="text-foreground block">{req.name}</strong>
                        <span className="text-[11px] text-muted-foreground">{req.role}</span>
                        {req.email && (
                          <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                            {req.email}
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <span className="block font-medium text-foreground">{req.sectorName}</span>
                        <span className="text-[10px] font-condensed uppercase px-1.5 py-0.2 rounded bg-muted text-muted-foreground">
                          {req.shift}
                        </span>
                      </td>
                      <td className="p-3">
                        {req.linkedUserName ? (
                          <div className="space-y-0.5">
                            <div className="font-semibold text-foreground flex items-center gap-1">
                              <Shield size={11} className="text-[#3DD68C]" />
                              <span>{req.linkedUserName}</span>
                            </div>
                            <div className="text-[10px] text-muted-foreground font-mono">
                              {req.linkedUserEmail || 'admin@dicorpo.ind.br'}
                            </div>
                            {req.linkedUserRole && (
                              <div className="text-[10px] text-[#3DD68C] font-semibold">
                                {req.linkedUserRole}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground italic">Pendente de vínculo</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <RequesterStatusBadge status={req.status} />
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex flex-col items-center justify-center gap-1">
                          {req.status === 'pendente' ? (
                            <button
                              type="button"
                              onClick={() => handleSendInviteFromList(req)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FFB020]/15 text-[#FFB020] hover:bg-[#FFB020]/25 border border-[#FFB020]/30 text-[10px] font-condensed font-bold uppercase tracking-wider"
                              title="Enviar convite por e-mail para concluir acesso"
                            >
                              <Send size={11} />
                              Enviar Convite
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSendInviteFromList(req)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#4DA3FF]/15 text-[#4DA3FF] hover:bg-[#4DA3FF]/25 border border-[#4DA3FF]/30 text-[10px] font-condensed font-bold uppercase tracking-wider"
                              title="Reenviar e-mail de convite de acesso"
                            >
                              <RotateCw size={11} />
                              Reenviar Convite
                            </button>
                          )}
                          {req.invitationLastSentAt && (
                            <span className="text-[9px] text-muted-foreground font-mono">
                              Último: {req.invitationLastSentAt.slice(0, 10)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setRequesterToEdit(req)
                              setRequesterModalOpen(true)
                            }}
                            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                            title="Editar Solicitante"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRequester(req.id)}
                            className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                            title="Excluir Solicitante"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 10: PLANEJAMENTOS PREVENTIVOS
           ========================================================================= */}
        {activeTab === 'planejamentos' && (
          <div className="overflow-x-auto bg-card border border-border rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Título da Rotina</th>
                  <th className="p-3">Equipamento</th>
                  <th className="p-3">Frequência</th>
                  <th className="p-3">Equipe</th>
                  <th className="p-3 font-mono text-center">Itens Checklist</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPlannings.map((plan) => (
                  <tr key={plan.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#E63946]">{plan.code}</td>
                    <td className="p-3 font-semibold text-foreground">{plan.title}</td>
                    <td className="p-3 text-muted-foreground">{plan.equipment}</td>
                    <td className="p-3">
                      <span className="font-condensed font-bold uppercase text-[11px] px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30">
                        {plan.frequency}
                      </span>
                    </td>
                    <td className="p-3 text-muted-foreground">{plan.assignedTeam}</td>
                    <td className="p-3 font-mono text-center font-bold">{plan.checklistCount}</td>
                    <td className="p-3 text-center">
                      <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-muted text-foreground border border-border">
                        {plan.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setPlanningToEdit(plan)
                            setPlanningModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePlanning(plan.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* =========================================================================
            TAB 11: BLOQUEIOS DE AGENDA
           ========================================================================= */}
        {activeTab === 'bloqueios' && (
          <div className="overflow-x-auto bg-card border border-border rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Título / Motivo do Bloqueio</th>
                  <th className="p-3">Categoria</th>
                  <th className="p-3">Setor</th>
                  <th className="p-3">Data / Janela</th>
                  <th className="p-3 text-center">Nível de Impacto</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAgendaBlocks.map((blk) => (
                  <tr key={blk.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-purple-400">{blk.code}</td>
                    <td className="p-3 font-semibold text-foreground">
                      <div>{blk.title}</div>
                      <div className="text-[10px] text-muted-foreground line-clamp-1">
                        {blk.reason}
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="font-condensed font-bold uppercase text-[10px] px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                        {blk.category}
                      </span>
                    </td>
                    <td className="p-3 text-muted-foreground">{blk.sector || 'Geral'}</td>
                    <td className="p-3 font-mono text-muted-foreground text-[11px]">
                      {blk.date
                        ? `${blk.date} (${blk.startTime || '08:00'} - ${blk.endTime || '10:00'})`
                        : blk.duration}
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={cn(
                          'text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded border',
                          blk.impactLevel === 'Parada Total de Linha'
                            ? 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/30'
                            : blk.impactLevel === 'Parada Parcial'
                              ? 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/30'
                              : 'bg-muted text-muted-foreground border-border',
                        )}
                      >
                        {blk.impactLevel}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAgendaBlockToEdit(blk)
                            setAgendaBlockModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAgendaBlock(blk.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* =========================================================================
          ALL REGISTRATION MODALS (CENTRALIZED)
         ========================================================================= */}
      <SectorModal
        isOpen={sectorModalOpen}
        onClose={() => setSectorModalOpen(false)}
        onSave={handleSaveSector}
        sectorToEdit={sectorToEdit}
        allSectors={sectors}
      />

      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onSave={handleSaveLocation}
        locationToEdit={locationToEdit}
        sectorsList={sectors}
      />

      <RequesterModal
        isOpen={requesterModalOpen}
        onClose={() => setRequesterModalOpen(false)}
        onSave={handleSaveRequester}
        requesterToEdit={requesterToEdit}
        sectorsList={sectors}
      />

      <ServiceTypeModal
        isOpen={serviceTypeModalOpen}
        onClose={() => setServiceTypeModalOpen(false)}
        onSave={handleSaveServiceType}
        serviceTypeToEdit={serviceTypeToEdit}
      />

      <MachineModelModal
        isOpen={modelModalOpen}
        onClose={() => setModelModalOpen(false)}
        onSave={handleSaveModel}
        modelToEdit={modelToEdit}
      />

      <AssetModal
        isOpen={assetModalOpen}
        onClose={() => setAssetModalOpen(false)}
        onSave={handleSaveAsset}
        assetToEdit={assetToEdit}
        sectorsList={sectors}
        locationsList={locations}
        modelsList={models}
      />

      <PartModal
        isOpen={partModalOpen}
        onClose={() => setPartModalOpen(false)}
        onSave={handleSavePart}
        partToEdit={partToEdit}
      />

      <FailureCategoryModal
        isOpen={failureCategoryModalOpen}
        onClose={() => setFailureCategoryModalOpen(false)}
        onSave={handleSaveFailureCategory}
        categoryToEdit={failureCategoryToEdit}
      />

      <MaintenanceTypeModal
        isOpen={maintenanceTypeModalOpen}
        onClose={() => setMaintenanceTypeModalOpen(false)}
        onSave={handleSaveMaintenanceType}
        typeToEdit={maintenanceTypeToEdit}
      />

      <PlanningModal
        isOpen={planningModalOpen}
        onClose={() => setPlanningModalOpen(false)}
        onSave={handleSavePlanning}
        planningToEdit={planningToEdit}
        assetsList={assets}
      />

      <AgendaBlockModal
        isOpen={agendaBlockModalOpen}
        onClose={() => setAgendaBlockModalOpen(false)}
        onSave={handleSaveAgendaBlock}
        blockToEdit={agendaBlockToEdit}
        sectorsList={sectors}
      />

      {/* MODAL DE IMPORTAÇÃO DE ATIVOS VIA EXCEL */}
      <ImportExcelModal
        isOpen={isImportAssetModalOpen}
        onClose={() => setIsImportAssetModalOpen(false)}
        schema={EQUIPMENT_IMPORT_SCHEMA}
        onConfirmImport={async (validRows: any[]) => {
          masterDataStore.importAssets(validRows)
          return {
            success: true,
            message: `${validRows.length} ativos importados para os Cadastros Mestres!`,
          }
        }}
        customSuccessMessage="Ativos importados com sucesso para a base mestre!"
      />

      {/* MODAL DE IMPORTAÇÃO DE MODELOS DE MÁQUINAS VIA EXCEL */}
      <ImportExcelModal
        isOpen={isImportModelModalOpen}
        onClose={() => setIsImportModelModalOpen(false)}
        schema={MACHINE_MODEL_IMPORT_SCHEMA}
        onConfirmImport={async (validRows: any[]) => {
          masterDataStore.importModels(validRows)
          return {
            success: true,
            message: `${validRows.length} modelos de engenharia importados!`,
          }
        }}
        customSuccessMessage="Modelos importados com sucesso para a base mestre!"
      />

      {/* MODAL DE IMPORTAÇÃO DE PEÇAS VIA EXCEL */}
      <ImportExcelModal
        isOpen={isImportPartModalOpen}
        onClose={() => setIsImportPartModalOpen(false)}
        schema={STOCK_IMPORT_SCHEMA}
        onConfirmImport={async (validRows: any[]) => {
          const res = stockStore.importStockItems(validRows)
          validRows.forEach((r) => {
            const existing = masterDataStore
              .getParts()
              .find((p) => p.code.toLowerCase() === r.code.toLowerCase())
            if (existing) {
              masterDataStore.savePart({
                ...existing,
                name: r.name,
                category: r.category,
                quantity: r.quantity,
                minQuantity: r.minQuantity,
                unit: r.unit,
                location: r.location,
              })
            } else {
              masterDataStore.savePart({
                id: `st-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                code: r.code.toUpperCase(),
                name: r.name,
                category: r.category,
                quantity: r.quantity,
                minQuantity: r.minQuantity,
                unit: r.unit,
                location: r.location,
                status:
                  r.quantity <= r.minQuantity ? (r.quantity === 0 ? 'critical' : 'low') : 'normal',
                lastRestock: r.lastRestock || new Date().toLocaleDateString('pt-BR'),
              })
            }
          })
          return {
            success: true,
            message: `${res.importedCount} novas peças e ${res.updatedCount} atualizadas com sucesso!`,
          }
        }}
        customSuccessMessage="Catálogo de peças mestre atualizado via Excel!"
      />

      {/* Direct Label Print Modal */}
      {printLabelData && (
        <LabelPrintModal
          isOpen={isLabelPrintOpen}
          onClose={() => {
            setIsLabelPrintOpen(false)
            setPrintLabelData(null)
          }}
          data={printLabelData}
        />
      )}
    </div>
  )
}
