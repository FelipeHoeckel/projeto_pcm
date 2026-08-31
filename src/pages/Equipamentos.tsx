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
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { Chip } from '@/components/common/Chip'
import {
  MOCK_EQUIPMENT_LIST,
  MOCK_WORK_ORDERS,
  Equipment,
  AssetMaintenanceSchedule,
  WorkOrder,
} from '@/data/mockData'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export default function Equipamentos() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { toast } = useToast()

  // Equipment data with local state for adding schedules / generating orders
  const [equipmentList, setEquipmentList] = useState<Equipment[]>(MOCK_EQUIPMENT_LIST)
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

  // Filter & Search
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get('code') || searchParams.get('search') || '',
  )
  const [sectorFilter, setSectorFilter] = useState('all')
  const [typeScheduleFilter, setTypeScheduleFilter] = useState<'all' | 'Preventiva' | 'Preditiva'>(
    'all',
  )

  // Modal / Drawer state for adding / editing schedule on asset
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
          (eq.category && eq.category.toLowerCase().includes(q))
        if (!matches) return false
      }

      if (sectorFilter !== 'all' && eq.sector !== sectorFilter) {
        return false
      }

      return true
    })
  }, [equipmentList, searchTerm, sectorFilter])

  // All schedules across all equipments or selected equipment
  const activeSchedulesCount = useMemo(() => {
    return equipmentList.reduce((acc, eq) => acc + (eq.schedules?.length || 0), 0)
  }, [equipmentList])

  const overdueSchedulesCount = useMemo(() => {
    return equipmentList.reduce(
      (acc, eq) => acc + (eq.schedules?.filter((s) => s.status === 'Atrasado').length || 0),
      0,
    )
  }, [equipmentList])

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

  return (
    <div className="space-y-6 animate-in fade-in pb-16">
      {/* 1. Page Header */}
      <PageHeader
        title="Equipamentos & Ativos Industriais"
        subtitle="Cadastro de máquinas, criticidade e rotinas preventivas / preditivas programadas"
        badgeText={`${equipmentList.length} Ativos Monitorados`}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (selectedEquipment) {
                  handleOpenNewSchedule(selectedEquipment)
                } else if (equipmentList[0]) {
                  handleOpenNewSchedule(equipmentList[0])
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
            >
              <Plus size={15} />
              Vincular Rotina Preventiva/Preditiva
            </button>
          </div>
        }
      />

      {/* 2. Top Metric Banner: Conexão Direta Ativos -> OS Preventivas */}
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
              CICLOS VENCIDOS (GERAM OS)
            </span>
            <span className="font-heading font-black text-xl text-foreground">
              {overdueSchedulesCount} Vencidos
            </span>
            <span className="text-[11px] text-[#FFB020] block">Disparo automático em OS</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-card border border-border flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#4DA3FF]/15 text-[#4DA3FF] flex items-center justify-center shrink-0 border border-[#4DA3FF]/30">
            <Zap size={22} />
          </div>
          <div>
            <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
              ORIGEM RASTREÁVEL
            </span>
            <span className="font-heading font-black text-xl text-foreground">100% Integrado</span>
            <span className="text-[11px] text-muted-foreground block">Sem tela duplicada</span>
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
            placeholder="Buscar ativo por tag (ex: PRE-003), nome da máquina ou setor..."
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
            <option value="Estamparia A">Estamparia A</option>
            <option value="Central de Ar / Utilidades">Central de Ar / Utilidades</option>
            <option value="Linha de Montagem 02">Linha de Montagem 02</option>
            <option value="Usinagem Pesada">Usinagem Pesada</option>
            <option value="Utilidades">Utilidades</option>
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

      {/* 4. Two-Column Layout: Equipment List (Left) + Detailed Asset Sheet & Linked Schedules (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Equipment List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <Factory size={16} className="text-[#E63946]" />
              Ativos Cadastrados ({filteredEquipment.length})
            </h3>
            <span className="text-xs text-muted-foreground font-sans">
              Selecione para gerenciar
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredEquipment.map((eq) => {
              const isSelected = selectedEquipment?.id === eq.id
              const schedulesCount = eq.schedules?.length || 0
              const hasOverdue = eq.schedules?.some((s) => s.status === 'Atrasado')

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

                  <div className="flex items-center justify-between text-[11px] text-muted-foreground font-sans pt-1 border-t border-border/40">
                    <span>{eq.sector}</span>
                    <div className="flex items-center gap-2">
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

        {/* Right: Selected Equipment Sheet with Linked Preventive / Predictive Plans */}
        <div className="lg:col-span-7 space-y-4">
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
                    <PriorityBadge priority={selectedEquipment.criticality} />
                  </div>
                  <h2 className="font-heading font-black text-xl sm:text-2xl text-foreground">
                    {selectedEquipment.name}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Setor: <strong className="text-foreground">{selectedEquipment.sector}</strong> •{' '}
                    Localização: {selectedEquipment.location || 'Galpão Geral'}
                  </p>
                </div>

                <div className="flex sm:flex-col items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenNewSchedule(selectedEquipment)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
                  >
                    <Plus size={14} />
                    Adicionar Rotina
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/chamados-os?equipment=${encodeURIComponent(selectedEquipment.code)}`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider transition-all"
                  >
                    <Wrench size={13} />
                    Ver Histórico de OS
                  </button>
                </div>
              </div>

              {/* Asset Specs Overview */}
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

              {/* Linked Preventive / Predictive Schedules */}
              <div className="space-y-3">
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
                  <span className="text-xs font-mono font-bold text-muted-foreground">
                    {(selectedEquipment.schedules || []).length} cadastradas
                  </span>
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

                            {/* Technical Details & Checklist */}
                            {sch.technicalNotes && (
                              <p className="text-xs text-muted-foreground font-sans bg-muted/30 p-2.5 rounded-lg border border-border/50 leading-relaxed">
                                <strong>Instruções Técnicas:</strong> {sch.technicalNotes}
                              </p>
                            )}

                            {/* Footer Information & Trigger Action */}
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
                    <p className="text-[11px]">
                      Cadastre periodicidades para gerar Ordens de Serviço automáticas e manter a
                      confiabilidade da linha.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleOpenNewSchedule(selectedEquipment)}
                      className="mt-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E63946] text-white text-xs font-condensed font-bold uppercase tracking-wider"
                    >
                      <Plus size={13} />
                      Cadastrar Primeira Rotina
                    </button>
                  </div>
                )}
              </div>

              {/* Informative notice on integrated architecture */}
              <div className="p-4 rounded-xl bg-muted/40 border border-border/80 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Cpu size={18} className="text-purple-400 shrink-0" />
                  <span className="font-sans">
                    <strong>Rastreabilidade Total:</strong> As ordens de serviço geradas por este
                    painel carregam a tag <em>[Ativo]</em> e alimentam diretamente o Kanban, a lista
                    geral e o Calendário de Paradas.
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground text-xs">
              Selecione um ativo ao lado para gerenciar seus planos de manutenção preventiva e
              preditiva.
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Cadastro de Rotina Preventiva / Preditiva Vinculada ao Ativo */}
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
              {/* Type and Frequency */}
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

              {/* Title */}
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

              {/* Last execution and Next execution */}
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

              {/* Responsible and Checklist count */}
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

              {/* Technical Notes */}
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

              {/* Modal Actions */}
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
