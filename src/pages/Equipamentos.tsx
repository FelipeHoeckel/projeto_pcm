import React, { useState, useMemo } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  Factory,
  Plus,
  Search,
  SlidersHorizontal,
  Calendar,
  Clock,
  ShieldCheck,
  Activity,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Wrench,
  Layers,
  FileText,
  User,
  ArrowUpRight,
  Info,
  X,
  Play,
  RotateCcw,
  Zap,
  Package,
  BookOpen,
  QrCode as QrIcon,
  Sliders,
  Edit,
  Trash2,
  ShieldAlert,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { Chip } from '@/components/common/Chip'
import {
  MOCK_EQUIPMENT_LIST,
  MOCK_WORK_ORDERS,
  MOCK_SECTORS_MASTER,
  MOCK_LOCATIONS_MASTER,
  MOCK_MACHINE_MODELS_MASTER,
  Equipment,
  AssetMaintenanceSchedule,
  WorkOrder,
  MachineModelMaster,
  ModelPart,
} from '@/data/mockData'
import { AssetModal } from '@/components/cadastros/AssetModal'
import { MachineModelModal } from '@/components/cadastros/MachineModelModal'
import { QrCodeDisplay } from '@/components/common/QrCodeDisplay'
import { ExportPdfButton } from '@/components/relatorios/ExportPdfButton'
import { exportReportToPdf, getEquipmentReportData } from '@/data/relatoriosService'
import { ImportExcelModal } from '@/components/common/ImportExcelModal'
import {
  EQUIPMENT_IMPORT_SCHEMA,
  MACHINE_MODEL_IMPORT_SCHEMA,
  EquipmentImportRow,
  MachineModelImportRow,
} from '@/lib/excelImporter'
import { masterDataStore } from '@/data/masterDataStore'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export default function Equipamentos() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { toast } = useToast()

  // Equipment and Master Data state
  const [equipmentList, setEquipmentList] = useState<Equipment[]>(MOCK_EQUIPMENT_LIST)
  const [modelsList, setModelsList] = useState<MachineModelMaster[]>(MOCK_MACHINE_MODELS_MASTER)
  const [sectorsList] = useState(MOCK_SECTORS_MASTER)
  const [locationsList] = useState(MOCK_LOCATIONS_MASTER)

  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(() => {
    const codeParam = searchParams.get('code') || searchParams.get('search')
    if (codeParam) {
      const match = MOCK_EQUIPMENT_LIST.find(
        (eq) => eq.code.toLowerCase() === codeParam.toLowerCase() || eq.id === codeParam,
      )
      if (match) return match
    }
    return MOCK_EQUIPMENT_LIST[0] || null
  })

  // Selected Equipment Detail Tab: 'resumo' | 'modelo_pecas' | 'dados_tecnicos' | 'preventivas' | 'historico_os'
  const [assetDetailTab, setAssetDetailTab] = useState<
    'resumo' | 'modelo_pecas' | 'dados_tecnicos' | 'preventivas' | 'historico_os'
  >('resumo')

  // Filter & Search
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get('code') || searchParams.get('search') || '',
  )
  const [sectorFilter, setSectorFilter] = useState('all')
  const [typeScheduleFilter, setTypeScheduleFilter] = useState<'all' | 'Preventiva' | 'Preditiva'>(
    'all',
  )

  // Asset CRUD modal state
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false)
  const [assetToEdit, setAssetToEdit] = useState<Equipment | null>(null)

  // Machine Model Modal state
  const [isModelModalOpen, setIsModelModalOpen] = useState(false)
  const [modelToEdit, setModelToEdit] = useState<MachineModelMaster | null>(null)

  // Import Excel Modals
  const [isImportAssetModalOpen, setIsImportAssetModalOpen] = useState(false)
  const [isImportModelModalOpen, setIsImportModelModalOpen] = useState(false)

  // Schedule Drawer/Modal state
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false)
  const [scheduleModalEquipment, setScheduleModalEquipment] = useState<Equipment | null>(null)

  // Form State for new Schedule
  const [formTitle, setFormTitle] = useState('')
  const [formType, setFormType] = useState<'Preventiva' | 'Preditiva'>('Preventiva')
  const [formFrequency, setFormFrequency] =
    useState<AssetMaintenanceSchedule['frequency']>('Mensal')
  const [formLastExecution, setFormLastExecution] = useState(new Date().toLocaleDateString('pt-BR'))
  const [formNextExecution, setFormNextExecution] = useState('04/09/2024')
  const [formResponsible, setFormResponsible] = useState('Lucas Pereira')
  const [formChecklistCount, setFormChecklistCount] = useState(10)
  const [formTechnicalNotes, setFormTechnicalNotes] = useState('')

  // Filtered Equipment List
  const filteredEquipment = useMemo(() => {
    return equipmentList.filter((eq) => {
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase()
        const matches =
          eq.code.toLowerCase().includes(q) ||
          eq.name.toLowerCase().includes(q) ||
          eq.sector.toLowerCase().includes(q) ||
          (eq.category && eq.category.toLowerCase().includes(q)) ||
          (eq.modelName && eq.modelName.toLowerCase().includes(q)) ||
          (eq.qrCode && eq.qrCode.toLowerCase().includes(q))
        if (!matches) return false
      }

      if (sectorFilter !== 'all' && eq.sector !== sectorFilter) {
        return false
      }

      return true
    })
  }, [equipmentList, searchTerm, sectorFilter])

  // All schedules metrics
  const activeSchedulesCount = useMemo(() => {
    return equipmentList.reduce((acc, eq) => acc + (eq.schedules?.length || 0), 0)
  }, [equipmentList])

  const overdueSchedulesCount = useMemo(() => {
    return equipmentList.reduce(
      (acc, eq) => acc + (eq.schedules?.filter((s) => s.status === 'Atrasado').length || 0),
      0,
    )
  }, [equipmentList])

  // Total parts across models/assets
  const totalModelPartsCount = useMemo(() => {
    return modelsList.reduce((acc, m) => acc + (m.parts?.length || 0), 0)
  }, [modelsList])

  // Open asset modal for create or edit
  const handleOpenNewAsset = () => {
    setAssetToEdit(null)
    setIsAssetModalOpen(true)
  }

  const handleOpenEditAsset = (eq: Equipment) => {
    setAssetToEdit(eq)
    setIsAssetModalOpen(true)
  }

  // Save asset
  const handleSaveAsset = (savedAsset: Equipment) => {
    const exists = equipmentList.some((e) => e.id === savedAsset.id)
    let updated: Equipment[]
    if (exists) {
      updated = equipmentList.map((e) => (e.id === savedAsset.id ? savedAsset : e))
      toast({
        title: 'Ativo atualizado!',
        description: `Dados do equipamento ${savedAsset.code} foram salvos com sucesso.`,
      })
    } else {
      updated = [savedAsset, ...equipmentList]
      toast({
        title: 'Novo Ativo cadastrado!',
        description: `Ativo ${savedAsset.code} - ${savedAsset.name} registrado no PCM.`,
      })
    }
    setEquipmentList(updated)
    setSelectedEquipment(savedAsset)
  }

  // Delete asset
  const handleDeleteAsset = (eq: Equipment) => {
    if (confirm(`Deseja realmente remover o ativo ${eq.code} - ${eq.name}?`)) {
      const updated = equipmentList.filter((e) => e.id !== eq.id)
      setEquipmentList(updated)
      if (selectedEquipment?.id === eq.id) {
        setSelectedEquipment(updated[0] || null)
      }
      toast({
        title: 'Ativo removido',
        description: `O ativo ${eq.code} foi excluído da listagem.`,
      })
    }
  }

  // Save model
  const handleSaveModel = (savedModel: MachineModelMaster) => {
    const exists = modelsList.some((m) => m.id === savedModel.id)
    let updated: MachineModelMaster[]
    if (exists) {
      updated = modelsList.map((m) => (m.id === savedModel.id ? savedModel : m))
    } else {
      updated = [savedModel, ...modelsList]
    }
    setModelsList(updated)
    toast({
      title: 'Modelo de Máquina salvo!',
      description: `Modelo ${savedModel.name} (${savedModel.parts.length} peças) atualizado.`,
    })
  }

  // Open modal for adding routine to specific equipment
  const handleOpenNewSchedule = (eq: Equipment) => {
    setScheduleModalEquipment(eq)
    setFormTitle(
      eq.category?.includes('Hidráulica')
        ? 'Inspeção e Troca de Filtros Hidráulicos'
        : eq.category?.includes('CNC')
          ? 'Análise Espectral de Vibração nos Mancais'
          : `Rotina Periódica — ${eq.name}`,
    )
    setFormType('Preventiva')
    setFormFrequency('Mensal')
    setFormLastExecution(new Date().toLocaleDateString('pt-BR'))
    setFormNextExecution(new Date(Date.now() + 30 * 86400000).toLocaleDateString('pt-BR'))
    setFormResponsible('Lucas Pereira (Mecânica)')
    setFormChecklistCount(8)
    setFormTechnicalNotes(
      'Checar folgas mecânicas, pontos de lubrificação, vedações e parâmetros elétricos operacionais.',
    )
    setIsScheduleModalOpen(true)
  }

  // Submit Schedule Form
  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault()
    if (!scheduleModalEquipment || !formTitle.trim()) return

    const newSchedule: AssetMaintenanceSchedule = {
      id: `sch-${Date.now()}`,
      equipmentId: scheduleModalEquipment.id,
      equipmentCode: scheduleModalEquipment.code,
      equipmentName: scheduleModalEquipment.name,
      title: formTitle.trim(),
      type: formType,
      frequency: formFrequency,
      lastExecution: formLastExecution,
      nextExecution: formNextExecution,
      responsible: formResponsible,
      technicalNotes: formTechnicalNotes,
      active: true,
      checklistCount: Number(formChecklistCount) || 5,
      status: 'Em Dia',
    }

    const updatedList = equipmentList.map((eq) => {
      if (eq.id === scheduleModalEquipment.id) {
        const existingSchedules = eq.schedules || []
        return {
          ...eq,
          schedules: [newSchedule, ...existingSchedules],
        }
      }
      return eq
    })

    setEquipmentList(updatedList)
    if (selectedEquipment?.id === scheduleModalEquipment.id) {
      setSelectedEquipment({
        ...selectedEquipment,
        schedules: [newSchedule, ...(selectedEquipment.schedules || [])],
      })
    }

    setIsScheduleModalOpen(false)
    toast({
      title: `Rotina ${formType} vinculada ao ativo!`,
      description: `${newSchedule.title} cadastrada no equipamento ${scheduleModalEquipment.code}.`,
    })
  }

  // Trigger manual generation of OS from overdue schedule or test
  const handleTriggerWorkOrder = (eq: Equipment, sch: AssetMaintenanceSchedule) => {
    const isOverdue = sch.status === 'Atrasado'
    const newOsCode = `OS-2024-${Math.floor(1000 + Math.random() * 9000)}`

    const newWorkOrder: WorkOrder = {
      id: `os-auto-${Date.now()}`,
      code: newOsCode,
      equipment: eq.name,
      equipmentCode: eq.code,
      sector: eq.sector,
      location: eq.location || 'Linha de Produção',
      category: eq.category || (sch.type === 'Preditiva' ? 'Preditiva' : 'Mecânica'),
      type: sch.type,
      origin: 'ativo_recorrente',
      priority: isOverdue ? 'Alta' : 'Média',
      status: 'Aberta',
      technician: sch.responsible,
      requester: `Disparo Programado do Ativo (${eq.code})`,
      requesterSector: 'Engenharia de Confiabilidade',
      description: `Rotina ${sch.type} [${sch.frequency}] gerada para ${eq.name}: ${sch.title}. ${sch.technicalNotes || ''}`,
      openedAt: `${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
      dueAt: `${new Date(Date.now() + 2 * 86400000).toLocaleDateString('pt-BR')} 18:00`,
      relativeTime: 'agora',
      isOverdue: false,
      photoUrl: 'https://img.usecurling.com/p/600/400?q=industrial%20machine%20maintenance',
      totalTimeMinutes: 0,
      programmedDetails: {
        planId: sch.id,
        planTitle: sch.title,
        equipmentId: eq.id,
        equipmentCode: eq.code,
        equipmentName: eq.name,
        frequency: sch.frequency,
        lastExecution: sch.lastExecution,
        nextExecution: sch.nextExecution,
        responsible: sch.responsible,
        technicalNotes: sch.technicalNotes,
        generatedAutomatically: true,
        checklistItemsCount: sch.checklistCount || 8,
      },
      materials: [],
      timeEntries: [],
      attachments: [],
      history: [
        {
          id: `hist-${Date.now()}`,
          timestamp: new Date().toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          author: `Programação no Ativo (${eq.code})`,
          authorRole: 'Sistema PCM Automático',
          action: `Geração Automática de OS ${sch.type}`,
          details: `Disparo automático com base na periodicidade ${sch.frequency} cadastrada na ficha do ativo ${eq.code}.`,
          nextStatus: 'Aberta',
        },
      ],
    }

    // Append to global mock array so navigating to it works
    MOCK_WORK_ORDERS.unshift(newWorkOrder)

    // Update schedule state with generated id
    const updatedList = equipmentList.map((item) => {
      if (item.id === eq.id) {
        return {
          ...item,
          schedules: (item.schedules || []).map((s) =>
            s.id === sch.id
              ? {
                  ...s,
                  lastGeneratedWorkOrderId: newWorkOrder.id,
                  status: 'Em Dia' as const,
                  lastExecution: new Date().toLocaleDateString('pt-BR'),
                }
              : s,
          ),
        }
      }
      return item
    })

    setEquipmentList(updatedList)
    if (selectedEquipment?.id === eq.id) {
      setSelectedEquipment(updatedList.find((e) => e.id === eq.id) || null)
    }

    toast({
      title: `⚡ OS ${newOsCode} gerada com sucesso!`,
      description: `Origem: Programação ${sch.type} no ativo ${eq.code}.`,
    })

    navigate(`/chamados-os/${newWorkOrder.id}`)
  }

  // Filter Work Orders for selected equipment
  const selectedEquipmentWorkOrders = useMemo(() => {
    if (!selectedEquipment) return []
    return MOCK_WORK_ORDERS.filter(
      (wo) =>
        wo.equipmentCode?.toLowerCase() === selectedEquipment.code.toLowerCase() ||
        wo.equipment?.toLowerCase() === selectedEquipment.name.toLowerCase(),
    )
  }, [selectedEquipment])

  return (
    <div className="space-y-6 animate-in fade-in pb-16">
      {/* 1. Page Header */}
      <PageHeader
        title="Equipamentos & Ativos Industriais"
        subtitle="Base mestre de máquinas, modelos vinculados, peças sobressalentes, dados técnicos e preventivas"
        badgeText={`${equipmentList.length} Ativos Monitorados`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsImportAssetModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-foreground border border-border text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]"
                title="Importar ativos/máquinas em lote via Excel (.xlsx)"
              >
                <FileText size={14} className="text-[#3DD68C]" />
                Importar Ativos (.xlsx)
              </button>
              <button
                type="button"
                onClick={() => setIsImportModelModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-foreground border border-border text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]"
                title="Importar modelos de máquinas em lote via Excel (.xlsx)"
              >
                <FileText size={14} className="text-[#9D4EDD]" />
                Importar Modelos (.xlsx)
              </button>
            </div>
            <ExportPdfButton
              variant="outline"
              label="Exportar Relatório PDF"
              onExport={() => {
                const reportItems = getEquipmentReportData({
                  sector: sectorFilter,
                  searchTerm,
                })
                const tableRows = reportItems
                  .map(
                    (row) => `
                    <tr>
                      <td class="mono bold" style="color: #E63946;">${row.equipment.code}</td>
                      <td>
                        <div class="bold">${row.equipment.name}</div>
                        <div style="font-size: 8.5px; color: #64748b;">${row.modelName}</div>
                      </td>
                      <td>${row.equipment.sector}</td>
                      <td><span class="badge ${row.equipment.criticality === 'Alta' ? 'badge-red' : 'badge-gray'}">${row.equipment.criticality}</span></td>
                      <td style="font-size: 8.5px;">${row.partsCount} peças vinculadas</td>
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
                    title: 'Relatório Oficial de Equipamentos & Ativos',
                    subtitle: 'Extração instantânea do parque de máquinas e status de manutenções',
                    code: `REL-EQP-${new Date().toISOString().slice(0, 10)}`,
                    filterSummary: [
                      sectorFilter !== 'all' ? `Setor: ${sectorFilter}` : 'Todos os Setores',
                      searchTerm ? `Filtro: "${searchTerm}"` : 'Sem busca textual',
                    ],
                  },
                  summaryKpis: [
                    { label: 'Total de Ativos', value: reportItems.length, color: '#0284c7' },
                    {
                      label: 'OS Atendidas',
                      value: reportItems.reduce((a, b) => a + b.osAtendidas, 0),
                      color: '#16a34a',
                    },
                    {
                      label: 'OS em Andamento',
                      value: reportItems.reduce((a, b) => a + b.osEmAndamento, 0),
                      color: '#d97706',
                    },
                    {
                      label: 'OS Abertas',
                      value: reportItems.reduce((a, b) => a + b.osAbertas, 0),
                      color: '#dc2626',
                    },
                  ],
                  htmlTableContent: `
                    <table>
                      <thead>
                        <tr>
                          <th>Tag</th>
                          <th>Equipamento / Modelo</th>
                          <th>Setor</th>
                          <th>Criticidade</th>
                          <th>Peças Homologadas</th>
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
              onClick={() => {
                setModelToEdit(null)
                setIsModelModalOpen(true)
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]"
            >
              <Cpu size={15} className="text-[#9D4EDD]" />
              Novo Modelo de Máquina
            </button>
            <button
              type="button"
              onClick={handleOpenNewAsset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
            >
              <Plus size={15} />
              Novo Cadastro de Ativo
            </button>
          </div>
        }
      />

      {/* 2. Top Metric Banner: Conexão Direta Ativos -> Modelos -> Peças -> OS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-card border border-border flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
            <Factory size={22} className="text-[#E63946]" />
          </div>
          <div>
            <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
              TOTAL DE ATIVOS
            </span>
            <span className="font-heading font-black text-xl text-foreground">
              {equipmentList.length} Máquinas
            </span>
            <span className="text-[11px] text-muted-foreground block">Dicorpo Planta 01</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-card border border-border flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#9D4EDD]/15 text-[#9D4EDD] flex items-center justify-center shrink-0 border border-[#9D4EDD]/30">
            <Cpu size={22} />
          </div>
          <div>
            <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
              MODELOS & PEÇAS
            </span>
            <span className="font-heading font-black text-xl text-foreground">
              {modelsList.length} Modelos
            </span>
            <span className="text-[11px] text-[#9D4EDD] font-semibold block">
              {totalModelPartsCount} peças padronizadas
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-card border border-border flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#3DD68C]/15 text-[#3DD68C] flex items-center justify-center shrink-0 border border-[#3DD68C]/30">
            <ShieldCheck size={22} />
          </div>
          <div>
            <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
              ROTINAS VINCULADAS
            </span>
            <span className="font-heading font-black text-xl text-foreground">
              {activeSchedulesCount} Programações
            </span>
            <span className="text-[11px] text-[#3DD68C] font-semibold block">
              Preventivas & Preditivas
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-card border border-border flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#FFB020]/15 text-[#FFB020] flex items-center justify-center shrink-0 border border-[#FFB020]/30">
            <Clock size={22} />
          </div>
          <div>
            <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
              ALERTAS / VENCIDAS
            </span>
            <span className="font-heading font-black text-xl text-foreground">
              {overdueSchedulesCount} Pendentes
            </span>
            <span className="text-[11px] text-[#FFB020] block">Disparo automático em OS</span>
          </div>
        </div>
      </div>

      {/* 3. Search and Sector Filters */}
      <div className="bg-card border border-border rounded-[10px] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            placeholder="Buscar ativo por tag (ex: PRE-003), modelo, QR Code ou setor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 pl-9 pr-8 text-xs rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#E63946] font-sans"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
          >
            <option value="all">Todos os Setores</option>
            {sectorsList.map((sec) => (
              <option key={sec.id} value={sec.name}>
                {sec.name}
              </option>
            ))}
          </select>

          <select
            value={typeScheduleFilter}
            onChange={(e) => setTypeScheduleFilter(e.target.value as any)}
            className="h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:outline-none focus:ring-1 focus:ring-[#E63946]"
          >
            <option value="all">Todas as Rotinas</option>
            <option value="Preventiva">🛡️ Apenas Preventivas</option>
            <option value="Preditiva">📊 Apenas Preditivas</option>
          </select>
        </div>
      </div>

      {/* 4. Two-Column Layout: Equipment List (Left) + Detailed Asset Sheet & Tabs (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Equipment List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <Factory size={16} className="text-[#E63946]" />
              Ativos Cadastrados ({filteredEquipment.length})
            </h3>
            <button
              type="button"
              onClick={handleOpenNewAsset}
              className="text-xs text-[#E63946] font-semibold hover:underline flex items-center gap-1 font-condensed uppercase tracking-wider"
            >
              <Plus size={13} /> Novo
            </button>
          </div>

          <div className="space-y-2.5">
            {filteredEquipment.map((eq) => {
              const isSelected = selectedEquipment?.id === eq.id
              const schedulesCount = eq.schedules?.length || 0
              const hasOverdue = eq.schedules?.some((s) => s.status === 'Atrasado')
              const partsCount = (eq.parts || eq.model?.parts || []).length

              return (
                <div
                  key={eq.id}
                  onClick={() => setSelectedEquipment(eq)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setSelectedEquipment(eq)
                  }}
                  className={cn(
                    'p-3.5 rounded-xl border text-left transition-all duration-150 cursor-pointer select-none outline-none group',
                    isSelected
                      ? 'bg-card border-[#E63946] shadow-md ring-1 ring-[#E63946]'
                      : 'bg-card border-border hover:border-border/90 hover:bg-muted/20',
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-muted text-foreground group-hover:bg-[#E63946]/10 group-hover:text-[#E63946] transition-colors">
                        {eq.code}
                      </span>
                      <PriorityBadge priority={eq.criticality} />
                    </div>
                    <StatusBadge status={eq.status} />
                  </div>

                  <h4 className="font-heading font-bold text-sm text-foreground mb-1 group-hover:text-[#E63946] transition-colors">
                    {eq.name}
                  </h4>

                  {eq.modelName && (
                    <div className="text-[11px] text-purple-400 font-mono mb-1.5 flex items-center gap-1">
                      <Cpu size={12} />
                      <span className="truncate">{eq.modelName}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-muted-foreground font-sans pt-1.5 border-t border-border/40">
                    <span className="truncate max-w-[120px]">{eq.sector}</span>
                    <div className="flex items-center gap-2">
                      {partsCount > 0 && (
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {partsCount} peças
                        </span>
                      )}
                      <span className="font-mono font-semibold text-foreground">
                        {schedulesCount} rotina{schedulesCount !== 1 ? 's' : ''}
                      </span>
                      {hasOverdue && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-[#FFB020]/20 text-[#FFB020] font-condensed font-bold text-[9px] uppercase">
                          <AlertTriangle size={9} /> Vencida
                        </span>
                      )}
                      <ChevronRight
                        size={14}
                        className={cn(
                          'transition-transform',
                          isSelected ? 'text-[#E63946] translate-x-1' : 'text-muted-foreground/60',
                        )}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right: Selected Equipment Detailed Sheet */}
        <div className="lg:col-span-8 space-y-4">
          {selectedEquipment ? (
            <div className="bg-card border border-border rounded-xl p-5 sm:p-6 space-y-6">
              {/* Asset Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-border">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-mono font-black text-sm px-2.5 py-1 rounded-md bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                      {selectedEquipment.code}
                    </span>
                    <span className="text-xs text-muted-foreground font-mono">
                      {selectedEquipment.category || 'Ativo Industrial'}
                    </span>
                    {selectedEquipment.qrCode && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] px-2 py-0.5 rounded bg-muted text-foreground border border-border">
                        <QrIcon size={11} /> {selectedEquipment.qrCode}
                      </span>
                    )}
                    <PriorityBadge priority={selectedEquipment.criticality} />
                  </div>
                  <h2 className="font-heading font-black text-xl sm:text-2xl text-foreground">
                    {selectedEquipment.name}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Setor: <strong className="text-foreground">{selectedEquipment.sector}</strong> •{' '}
                    Localização:{' '}
                    <strong className="text-foreground">
                      {selectedEquipment.location || 'Galpão Geral'}
                    </strong>
                    {selectedEquipment.serialNumber && (
                      <span> • NS: {selectedEquipment.serialNumber}</span>
                    )}
                  </p>
                </div>

                <div className="flex sm:flex-col items-end gap-2 shrink-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEditAsset(selectedEquipment)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider transition-all"
                    >
                      <Edit size={13} />
                      Editar Ativo
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAsset(selectedEquipment)}
                      className="p-1.5 rounded-lg border border-border hover:bg-[#E63946]/15 hover:text-[#E63946] text-muted-foreground transition-all"
                      title="Excluir Ativo"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenNewSchedule(selectedEquipment)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
                  >
                    <Plus size={14} />
                    Adicionar Rotina
                  </button>
                </div>
              </div>

              {/* Asset Navigation Subtabs */}
              <div className="flex border-b border-border gap-1 overflow-x-auto text-xs pb-1">
                <button
                  type="button"
                  onClick={() => setAssetDetailTab('resumo')}
                  className={cn(
                    'px-3 py-2 font-condensed font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap',
                    assetDetailTab === 'resumo'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  Visão Geral & KPIs
                </button>
                <button
                  type="button"
                  onClick={() => setAssetDetailTab('modelo_pecas')}
                  className={cn(
                    'px-3 py-2 font-condensed font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5',
                    assetDetailTab === 'modelo_pecas'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <Cpu size={13} />
                  Modelo & Peças (
                  {(selectedEquipment.parts || selectedEquipment.model?.parts || []).length})
                </button>
                <button
                  type="button"
                  onClick={() => setAssetDetailTab('dados_tecnicos')}
                  className={cn(
                    'px-3 py-2 font-condensed font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5',
                    assetDetailTab === 'dados_tecnicos'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <BookOpen size={13} />
                  Dados Técnicos & Entendimento
                </button>
                <button
                  type="button"
                  onClick={() => setAssetDetailTab('preventivas')}
                  className={cn(
                    'px-3 py-2 font-condensed font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5',
                    assetDetailTab === 'preventivas'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <ShieldCheck size={13} />
                  Preventivas ({(selectedEquipment.schedules || []).length})
                </button>
                <button
                  type="button"
                  onClick={() => setAssetDetailTab('historico_os')}
                  className={cn(
                    'px-3 py-2 font-condensed font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5',
                    assetDetailTab === 'historico_os'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <Wrench size={13} />
                  Histórico de OS ({selectedEquipmentWorkOrders.length})
                </button>
              </div>

              {/* TAB CONTENT 1: RESUMO GERAL */}
              {assetDetailTab === 'resumo' && (
                <div className="space-y-5 animate-in fade-in">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs p-3.5 rounded-lg bg-muted/30 border border-border/70">
                    <div>
                      <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                        DISPONIBILIDADE
                      </span>
                      <span
                        className={cn(
                          'font-heading font-bold text-base',
                          selectedEquipment.availability >= 85
                            ? 'text-[#3DD68C]'
                            : selectedEquipment.availability >= 70
                              ? 'text-[#FFB020]'
                              : 'text-[#FF5A67]',
                        )}
                      >
                        {selectedEquipment.availability}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                        STATUS OPERACIONAL
                      </span>
                      <div className="mt-0.5">
                        <StatusBadge status={selectedEquipment.status} />
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                        ÚLTIMA INTERVENÇÃO
                      </span>
                      <span className="font-mono text-foreground font-semibold">
                        {selectedEquipment.lastMaintenance || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                        PRÓXIMO CICLO
                      </span>
                      <span className="font-mono text-[#E63946] font-bold">
                        {selectedEquipment.nextScheduled || 'Programado'}
                      </span>
                    </div>
                  </div>

                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-card border border-border space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-condensed font-bold uppercase text-foreground flex items-center gap-1.5">
                          <Cpu size={14} className="text-purple-400" />
                          Modelo da Máquina Vinculado
                        </span>
                        {selectedEquipment.model && (
                          <span className="text-[10px] font-mono text-purple-400 font-bold px-2 py-0.5 rounded bg-purple-500/10">
                            {selectedEquipment.model.code}
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-foreground text-sm">
                        {selectedEquipment.modelName ||
                          selectedEquipment.model?.name ||
                          'Modelo não vinculado'}
                      </p>
                      <p className="text-muted-foreground text-[11px]">
                        Fabricante:{' '}
                        <strong>
                          {selectedEquipment.modelManufacturer ||
                            selectedEquipment.model?.manufacturer ||
                            'N/A'}
                        </strong>
                      </p>
                      <button
                        type="button"
                        onClick={() => setAssetDetailTab('modelo_pecas')}
                        className="text-[#E63946] font-semibold text-xs hover:underline flex items-center gap-1 font-condensed uppercase pt-1"
                      >
                        Ver detalhes do modelo & peças <ChevronRight size={12} />
                      </button>
                    </div>

                    <div className="p-4 rounded-xl bg-card border border-border space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-condensed font-bold uppercase text-foreground flex items-center gap-1.5">
                          <QrIcon size={14} className="text-[#3DD68C]" />
                          Identificação no Chão de Fábrica
                        </span>
                        <span className="text-[10px] font-mono text-[#3DD68C] font-bold px-2 py-0.5 rounded bg-[#3DD68C]/10 border border-[#3DD68C]/30">
                          QR Code Ativo
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-4 bg-muted/20 p-3 rounded-lg border border-border/70">
                        <QrCodeDisplay
                          value={selectedEquipment.qrCode || `PCM-QR-${selectedEquipment.code}`}
                          size={120}
                          showActions={false}
                          assetCode={selectedEquipment.code}
                          assetName={selectedEquipment.name}
                        />
                        <div className="space-y-1 text-xs">
                          <span className="font-mono text-foreground font-bold text-xs block">
                            {selectedEquipment.qrCode || `PCM-QR-${selectedEquipment.code}`}
                          </span>
                          <p className="text-muted-foreground text-[11px]">
                            Escaneável via smartphone para abertura imediata de chamados e consulta
                            técnica.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/qrcode?search=${selectedEquipment.code}`)}
                        className="text-[#3DD68C] font-semibold text-xs hover:underline flex items-center gap-1 font-condensed uppercase pt-0.5"
                      >
                        Abrir gerador de etiqueta QR Code <ArrowUpRight size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB CONTENT 2: MODELO E PECAS */}
              {assetDetailTab === 'modelo_pecas' && (
                <div className="space-y-4 animate-in fade-in text-xs">
                  {/* Model Header Info */}
                  <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
                          <Cpu size={16} />
                        </div>
                        <div>
                          <h4 className="font-heading font-bold text-sm text-foreground">
                            {selectedEquipment.modelName ||
                              selectedEquipment.model?.name ||
                              'Prensa Hidráulica Série H-300'}
                          </h4>
                          <span className="text-[11px] text-muted-foreground">
                            Fabricante:{' '}
                            {selectedEquipment.modelManufacturer ||
                              selectedEquipment.model?.manufacturer ||
                              'Schuler / Gutmann'}
                          </span>
                        </div>
                      </div>
                      {selectedEquipment.model && (
                        <button
                          type="button"
                          onClick={() => {
                            setModelToEdit(selectedEquipment.model || null)
                            setIsModelModalOpen(true)
                          }}
                          className="px-2.5 py-1 rounded bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 font-condensed font-bold uppercase text-[11px] flex items-center gap-1 self-start sm:self-auto"
                        >
                          <Edit size={12} /> Editar Modelo Mestre
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Model Parts List */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-condensed font-bold text-xs uppercase tracking-wider text-foreground flex items-center gap-2">
                        <Package size={15} className="text-purple-400" />
                        Peças Sobressalentes do Modelo (
                        {(selectedEquipment.parts || selectedEquipment.model?.parts || []).length})
                      </h4>
                      <span className="text-[11px] text-muted-foreground">
                        Disponíveis para requisição em chamados de OS
                      </span>
                    </div>

                    {(selectedEquipment.parts || selectedEquipment.model?.parts || []).length >
                    0 ? (
                      <div className="space-y-2">
                        {(selectedEquipment.parts || selectedEquipment.model?.parts || []).map(
                          (part) => (
                            <div
                              key={part.id}
                              className="p-3 rounded-xl border border-border bg-background flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-border/90 transition-all"
                            >
                              <div className="space-y-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded bg-muted text-foreground">
                                    {part.code}
                                  </span>
                                  <span className="font-semibold text-foreground">{part.name}</span>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 font-medium">
                                    {part.category}
                                  </span>
                                </div>
                                <p className="text-[11px] text-muted-foreground">
                                  PN:{' '}
                                  <strong className="text-foreground">
                                    {part.partNumber || '—'}
                                  </strong>{' '}
                                  • Qtd Padrão:{' '}
                                  <strong>
                                    {part.standardQuantity} {part.unit}
                                  </strong>
                                  {part.notes && <span> • Obs: {part.notes}</span>}
                                </p>
                              </div>

                              <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                                {part.stockQuantityAvailable !== undefined && (
                                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] font-semibold">
                                    Estoque: {part.stockQuantityAvailable} {part.unit}
                                  </span>
                                )}
                                {part.recommendedReplacementHours && (
                                  <span className="text-[10px] text-muted-foreground font-mono">
                                    Vida útil: {part.recommendedReplacementHours}h
                                  </span>
                                )}
                              </div>
                            </div>
                          ),
                        )}
                      </div>
                    ) : (
                      <div className="p-6 text-center border border-dashed border-border rounded-xl text-muted-foreground">
                        Nenhuma peça vinculada a este modelo. Edite o modelo para adicionar
                        componentes de reposição.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB CONTENT 3: DADOS TECNICOS E ENTENDIMENTO */}
              {assetDetailTab === 'dados_tecnicos' && (
                <div className="space-y-4 animate-in fade-in text-xs">
                  {/* Technical Specs Grid */}
                  <div className="p-4 rounded-xl bg-card border border-border space-y-3">
                    <h4 className="font-condensed font-bold text-xs uppercase tracking-wider text-foreground flex items-center gap-2">
                      <Sliders size={15} className="text-[#4DA3FF]" />
                      Especificações Técnicas de Operação
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
                        <span className="text-[10px] uppercase text-muted-foreground block font-condensed">
                          Potência Motor:
                        </span>
                        <strong className="text-foreground font-mono">
                          {selectedEquipment.technicalSpecs?.power ||
                            selectedEquipment.power ||
                            selectedEquipment.model?.power ||
                            '45 kW / 60 CV'}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
                        <span className="text-[10px] uppercase text-muted-foreground block font-condensed">
                          Alimentação Elétrica:
                        </span>
                        <strong className="text-foreground font-mono">
                          {selectedEquipment.technicalSpecs?.voltage ||
                            selectedEquipment.voltage ||
                            selectedEquipment.model?.voltage ||
                            '380V Trifásico 60Hz'}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
                        <span className="text-[10px] uppercase text-muted-foreground block font-condensed">
                          Pressão Nominal:
                        </span>
                        <strong className="text-foreground font-mono">
                          {selectedEquipment.technicalSpecs?.workingPressure ||
                            selectedEquipment.model?.pressure ||
                            '210 bar nominal'}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
                        <span className="text-[10px] uppercase text-muted-foreground block font-condensed">
                          Capacidade / Carga:
                        </span>
                        <strong className="text-foreground font-mono">
                          {selectedEquipment.technicalSpecs?.capacity ||
                            selectedEquipment.model?.capacity ||
                            '300 Toneladas'}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
                        <span className="text-[10px] uppercase text-muted-foreground block font-condensed">
                          Horímetro Acumulado:
                        </span>
                        <strong className="text-[#4DA3FF] font-mono">
                          {selectedEquipment.technicalSpecs?.operatingHours || 8420} Horas
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
                        <span className="text-[10px] uppercase text-muted-foreground block font-condensed">
                          Dimensões (C x L x A):
                        </span>
                        <strong className="text-foreground font-mono">
                          {selectedEquipment.technicalSpecs?.dimensions ||
                            selectedEquipment.model?.dimensions ||
                            '3400 x 2600 x 4300 mm'}
                        </strong>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
                      <span className="text-[10px] uppercase text-muted-foreground block font-condensed">
                        Lubrificante Principal & Capacidade:
                      </span>
                      <strong className="text-foreground font-mono text-xs">
                        {selectedEquipment.technicalSpecs?.lubricant ||
                          selectedEquipment.model?.lubricantType ||
                          'Óleo Hidráulico Mineral ISO VG 68 (Cárter 450 Litros)'}
                      </strong>
                    </div>
                  </div>

                  {/* Machine Understanding (Entendimento da Máquina) */}
                  <div className="p-4 rounded-xl bg-card border border-border space-y-2">
                    <h4 className="font-condensed font-bold text-xs uppercase tracking-wider text-purple-400 flex items-center gap-2">
                      <BookOpen size={15} />
                      Dados de Entendimento da Máquina (Princípio de Funcionamento)
                    </h4>
                    <p className="text-xs text-foreground font-sans leading-relaxed bg-muted/20 p-3 rounded-lg border border-border/60">
                      {selectedEquipment.machineUnderstanding ||
                        selectedEquipment.model?.machineUnderstanding ||
                        'Máquina de conformação a frio por pistão hidráulico duplo. Opera em ciclo contínuo ou simples com controle eletrônico via CLP Siemens e cortinas ópticas integradas.'}
                    </p>
                  </div>

                  {/* Maintenance Notes & Safety Guidelines */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-card border border-border space-y-2">
                      <h4 className="font-condensed font-bold text-xs uppercase tracking-wider text-[#FFB020] flex items-center gap-2">
                        <Wrench size={15} />
                        Observações e Cuidados de Manutenção
                      </h4>
                      <p className="text-xs text-muted-foreground font-sans leading-relaxed whitespace-pre-line bg-muted/20 p-3 rounded-lg border border-border/60">
                        {selectedEquipment.maintenanceNotes ||
                          selectedEquipment.model?.maintenanceNotes ||
                          '1. Verificar contaminação do óleo a cada 500h.\n2. Reapertar parafusos da mesa a cada 6 meses com torquímetro calibrado.\n3. Inspecionar vazamentos no manifold.'}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-card border border-border space-y-2">
                      <h4 className="font-condensed font-bold text-xs uppercase tracking-wider text-[#E63946] flex items-center gap-2">
                        <ShieldAlert size={15} />
                        Requisitos de Segurança & Bloqueio LOTO (NR-12)
                      </h4>
                      <p className="text-xs text-muted-foreground font-sans leading-relaxed bg-muted/20 p-3 rounded-lg border border-border/60">
                        {selectedEquipment.safetyGuidelines ||
                          selectedEquipment.model?.safetyInstructions ||
                          'Obrigatório bloqueio físico LOTO mecânico na descida do martelo e desenergização elétrica no disjuntor principal antes de adentrar a área das ferramentas.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB CONTENT 4: PREVENTIVAS */}
              {assetDetailTab === 'preventivas' && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                        <ShieldCheck size={17} className="text-[#3DD68C]" />
                        Rotinas Periódicas Vinculadas ao Ativo
                      </h3>
                      <p className="text-xs text-muted-foreground font-sans">
                        Preventivas sistemáticas e coletas preditivas geram Ordens de Serviço
                        automaticamente.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenNewSchedule(selectedEquipment)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E63946] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
                    >
                      <Plus size={13} /> Nova Rotina
                    </button>
                  </div>

                  {selectedEquipment.schedules && selectedEquipment.schedules.length > 0 ? (
                    <div className="space-y-3">
                      {selectedEquipment.schedules
                        .filter(
                          (sch) => typeScheduleFilter === 'all' || sch.type === typeScheduleFilter,
                        )
                        .map((sch) => {
                          const isPreventiva = sch.type === 'Preventiva'
                          const isOverdue = sch.status === 'Atrasado'

                          return (
                            <div
                              key={sch.id}
                              className={cn(
                                'p-4 rounded-xl border transition-all duration-150 space-y-3',
                                isOverdue
                                  ? 'bg-[#FFB020]/5 border-[#FFB020]/40 ring-1 ring-[#FFB020]/30'
                                  : 'bg-background/70 border-border hover:border-border/90',
                              )}
                            >
                              {/* Schedule Header */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span
                                    className={cn(
                                      'inline-flex items-center gap-1 text-[11px] font-condensed font-bold uppercase px-2 py-0.5 rounded border',
                                      isPreventiva
                                        ? 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30'
                                        : 'bg-[#4DA3FF]/15 text-[#4DA3FF] border-[#4DA3FF]/30',
                                    )}
                                  >
                                    {isPreventiva ? (
                                      <ShieldCheck size={12} />
                                    ) : (
                                      <Activity size={12} />
                                    )}
                                    {sch.type}
                                  </span>
                                  <span className="font-heading font-bold text-sm text-foreground">
                                    {sch.title}
                                  </span>
                                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                                    [{sch.frequency}]
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  {isOverdue ? (
                                    <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center gap-1">
                                      <AlertTriangle size={11} /> Vencido • Requer OS
                                    </span>
                                  ) : (
                                    <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C]">
                                      Em Dia
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Technical Details */}
                              {sch.technicalNotes && (
                                <p className="text-xs text-muted-foreground font-sans bg-muted/30 p-2.5 rounded-lg border border-border/50 leading-relaxed">
                                  <strong>Instruções Técnicas:</strong> {sch.technicalNotes}
                                </p>
                              )}

                              {/* Footer */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border/50 text-[11px] text-muted-foreground font-sans">
                                <div className="flex flex-wrap items-center gap-3">
                                  <span>
                                    Responsável:{' '}
                                    <strong className="text-foreground">{sch.responsible}</strong>
                                  </span>
                                  <span>•</span>
                                  <span>Última: {sch.lastExecution}</span>
                                  <span>•</span>
                                  <span
                                    className={cn(
                                      'font-semibold',
                                      isOverdue ? 'text-[#FF5A67]' : 'text-foreground',
                                    )}
                                  >
                                    Próxima: {sch.nextExecution}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  {sch.lastGeneratedWorkOrderId ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        navigate(`/chamados-os/${sch.lastGeneratedWorkOrderId}`)
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
                                    >
                                      <FileText size={12} />
                                      Ver OS Gerada
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleTriggerWorkOrder(selectedEquipment, sch)}
                                      className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
                                    >
                                      <Play size={11} />
                                      Gerar OS Agora
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                    </div>
                  ) : (
                    <div className="p-8 text-center border border-dashed border-border rounded-xl text-muted-foreground text-xs space-y-2">
                      <ShieldCheck size={28} className="mx-auto text-muted-foreground/60" />
                      <p className="font-medium text-foreground">
                        Nenhuma rotina preventiva ou preditiva vinculada a este ativo.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB CONTENT 5: HISTORICO DE OS */}
              {assetDetailTab === 'historico_os' && (
                <div className="space-y-4 animate-in fade-in text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-condensed font-bold text-sm uppercase tracking-wider text-foreground">
                        Histórico de Ordens de Serviço ({selectedEquipmentWorkOrders.length})
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        Intervenções corretivas, preventivas e melhorias realizadas neste ativo
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/chamados-os?equipment=${encodeURIComponent(selectedEquipment.code)}`,
                        )
                      }
                      className="text-xs text-[#E63946] font-semibold hover:underline flex items-center gap-1 font-condensed uppercase tracking-wider"
                    >
                      Ver no Kanban Geral <ArrowUpRight size={13} />
                    </button>
                  </div>

                  {selectedEquipmentWorkOrders.length > 0 ? (
                    <div className="space-y-2">
                      {selectedEquipmentWorkOrders.map((wo) => (
                        <div
                          key={wo.id}
                          onClick={() => navigate(`/chamados-os/${wo.id}`)}
                          className="p-3 rounded-xl border border-border bg-background hover:border-[#E63946] cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-xs text-[#E63946]">
                                {wo.code}
                              </span>
                              <StatusBadge status={wo.status} />
                              <PriorityBadge priority={wo.priority} />
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                                {wo.type}
                              </span>
                            </div>
                            <p className="font-semibold text-foreground">{wo.description}</p>
                            <p className="text-[11px] text-muted-foreground">
                              Aberto em: {wo.openedAt} • Solicitante: {wo.requester} • Técnico:{' '}
                              {wo.technician || 'A designar'}
                            </p>
                          </div>
                          <ChevronRight
                            size={16}
                            className="text-muted-foreground shrink-0 hidden sm:block"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center border border-dashed border-border rounded-xl text-muted-foreground text-xs">
                      Nenhuma ordem de serviço registrada para este ativo até o momento.
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground text-xs">
              Selecione um ativo ao lado para gerenciar sua ficha completa de modelo, peças e
              rotinas.
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: Cadastro / Edição de Ativo Completo */}
      <AssetModal
        isOpen={isAssetModalOpen}
        onClose={() => setIsAssetModalOpen(false)}
        onSave={handleSaveAsset}
        assetToEdit={assetToEdit}
        sectorsList={sectorsList}
        locationsList={locationsList}
        modelsList={modelsList}
      />

      {/* MODAL 2: Cadastro / Edição de Modelo de Máquina Mestre */}
      <MachineModelModal
        isOpen={isModelModalOpen}
        onClose={() => setIsModelModalOpen(false)}
        onSave={handleSaveModel}
        modelToEdit={modelToEdit}
      />

      {/* MODAL: IMPORTAR ATIVOS VIA EXCEL */}
      <ImportExcelModal
        isOpen={isImportAssetModalOpen}
        onClose={() => setIsImportAssetModalOpen(false)}
        schema={EQUIPMENT_IMPORT_SCHEMA}
        onConfirmImport={async (validRows) => {
          // Persistir no MasterDataStore e no estado local de Equipamentos
          masterDataStore.importAssets(validRows as EquipmentImportRow[])
          const updatedAssets = masterDataStore.getAssets()
          setEquipmentList(updatedAssets)
          if (!selectedEquipment && updatedAssets.length > 0) {
            setSelectedEquipment(updatedAssets[0])
          }
          return {
            success: true,
            message: `${validRows.length} ativos fabris importados com sucesso!`,
          }
        }}
        customSuccessMessage="Ativos importados e disponibilizados no mapa do chão de fábrica!"
      />

      {/* MODAL: IMPORTAR MODELOS DE MÁQUINAS VIA EXCEL */}
      <ImportExcelModal
        isOpen={isImportModelModalOpen}
        onClose={() => setIsImportModelModalOpen(false)}
        schema={MACHINE_MODEL_IMPORT_SCHEMA}
        onConfirmImport={async (validRows) => {
          masterDataStore.importModels(validRows as MachineModelImportRow[])
          const updatedModels = masterDataStore.getModels()
          setModelsList(updatedModels)
          return {
            success: true,
            message: `${validRows.length} modelos de engenharia cadastrados com sucesso!`,
          }
        }}
        customSuccessMessage="Modelos de máquinas integrados à biblioteca de engenharia e ativos!"
      />

      {/* MODAL 3: Cadastro de Rotina Preventiva / Preditiva */}
      {isScheduleModalOpen && scheduleModalEquipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setIsScheduleModalOpen(false)}
            aria-hidden="true"
          />

          <div className="relative w-full max-w-xl bg-card border border-border rounded-2xl shadow-2xl z-10 overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="p-5 border-b border-border flex items-center justify-between bg-muted/30">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#E63946]/15 text-[#E63946] flex items-center justify-center font-bold">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                    Nova Rotina no Ativo ({scheduleModalEquipment.code})
                  </h3>
                  <p className="text-xs text-muted-foreground font-sans">
                    {scheduleModalEquipment.name} • {scheduleModalEquipment.sector}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveSchedule} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Tipo de Atendimento *
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  >
                    <option value="Preventiva">🛡️ Preventiva (Checklist / Lubrificação)</option>
                    <option value="Preditiva">
                      📊 Preditiva (Vibração / Termografia / Análise)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Periodicidade do Ciclo *
                  </label>
                  <select
                    value={formFrequency}
                    onChange={(e) => setFormFrequency(e.target.value as any)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  >
                    <option value="Diária">Diária</option>
                    <option value="Semanal">Semanal (a cada 7 dias)</option>
                    <option value="Quinzenal">Quinzenal (a cada 15 dias)</option>
                    <option value="Mensal">Mensal (a cada 30 dias)</option>
                    <option value="Bimestral">Bimestral (a cada 60 dias)</option>
                    <option value="Trimestral">Trimestral (a cada 90 dias)</option>
                    <option value="Semestral">Semestral</option>
                    <option value="Anual">Anual</option>
                    <option value="Por Horímetro">Por Horímetro (Horas Operadas)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Título da Rotina Periódica *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ex: Inspeção Semanal do Sistema Hidráulico..."
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Última Execução Realizada
                  </label>
                  <input
                    type="text"
                    value={formLastExecution}
                    onChange={(e) => setFormLastExecution(e.target.value)}
                    placeholder="DD/MM/AAAA"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Próxima Execução Prevista (Vencimento) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formNextExecution}
                    onChange={(e) => setFormNextExecution(e.target.value)}
                    placeholder="DD/MM/AAAA"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-mono font-bold text-[#E63946]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Responsável Técnico / Equipe *
                  </label>
                  <input
                    type="text"
                    required
                    value={formResponsible}
                    onChange={(e) => setFormResponsible(e.target.value)}
                    placeholder="Ex: Lucas Pereira (Mecânica Turno A)"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Itens no Checklist Obrigatório
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={formChecklistCount}
                    onChange={(e) => setFormChecklistCount(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Observações Técnicas / Parâmetros Operacionais
                </label>
                <textarea
                  rows={3}
                  value={formTechnicalNotes}
                  onChange={(e) => setFormTechnicalNotes(e.target.value)}
                  placeholder="Instruções de segurança, tolerâncias de medição, pressão de trabalho, tipos de lubrificante..."
                  className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                />
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
                >
                  Salvar e Vincular ao Ativo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
