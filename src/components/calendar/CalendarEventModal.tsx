import React, { useState, useEffect } from 'react'
import {
  CalendarEvent,
  CalendarEventType,
  CalendarEventStatus,
  UnavailabilityReasonCategory,
  MOCK_EQUIPMENT_LIST,
  MOCK_WORK_ORDERS,
  MOCK_SECTORS_MASTER,
  WorkOrder,
} from '@/data/mockData'
import {
  X,
  Calendar as CalendarIcon,
  Clock,
  Wrench,
  ShieldCheck,
  Users,
  Activity,
  Plus,
  Lock,
  CalendarOff,
  AlertTriangle,
  Link as LinkIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface CalendarEventModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (newEvent: CalendarEvent) => void
  initialDate?: string
  initialMode?: 'os_ou_intervencao' | 'bloqueio_indisponibilidade'
  existingWorkOrders?: WorkOrder[]
}

export const CalendarEventModal: React.FC<CalendarEventModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialDate,
  initialMode = 'os_ou_intervencao',
  existingWorkOrders = MOCK_WORK_ORDERS,
}) => {
  const defaultDate = initialDate || '2024-09-04'

  // Form mode: OS/Intervention vs Unavailability Block
  const [activeTab, setActiveTab] = useState<'os_ou_intervencao' | 'bloqueio_indisponibilidade'>(
    initialMode,
  )

  // OS / Intervention Form State
  const [title, setTitle] = useState('')
  const [type, setType] = useState<CalendarEventType>('OS Agendada')
  const [status, setStatus] = useState<CalendarEventStatus>('Programado')
  const [date, setDate] = useState(defaultDate)
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('11:00')
  const [selectedWorkOrderId, setSelectedWorkOrderId] = useState<string>('')
  const [equipmentId, setEquipmentId] = useState(MOCK_EQUIPMENT_LIST[0]?.id || '')
  const [responsibleType, setResponsibleType] = useState<'interno' | 'terceiro'>('interno')
  const [responsible, setResponsible] = useState('Carlos Mendes')
  const [company, setCompany] = useState('')
  const [sector, setSector] = useState('Estamparia A')
  const [location, setLocation] = useState('Galpão 02 - Linha 1')
  const [priority, setPriority] = useState<'Crítica' | 'Alta' | 'Média' | 'Baixa'>('Média')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')

  // Unavailability Block (Bloqueio) Form State
  const [blockTitle, setBlockTitle] = useState('')
  const [unavailabilityCategory, setUnavailabilityCategory] =
    useState<UnavailabilityReasonCategory>('Parada Operacional')
  const [unavailabilityReason, setUnavailabilityReason] = useState('')
  const [blockSector, setBlockSector] = useState('')
  const [blockResponsible, setBlockResponsible] = useState('')
  const [impactLevel, setImpactLevel] = useState<
    'Parada Total de Linha' | 'Parada Parcial' | 'Indisponibilidade de Pessoal' | 'Informativo'
  >('Parada Total de Linha')

  useEffect(() => {
    if (initialDate) {
      setDate(initialDate)
    }
  }, [initialDate])

  useEffect(() => {
    setActiveTab(initialMode)
  }, [initialMode, isOpen])

  // When a WorkOrder is chosen from selector, prefill info
  const handleSelectWorkOrder = (woId: string) => {
    setSelectedWorkOrderId(woId)
    if (!woId) return

    const wo = existingWorkOrders.find((w) => w.id === woId)
    if (wo) {
      setTitle(`${wo.code}: ${wo.description.slice(0, 50)}...`)
      setSector(wo.sector)
      setLocation(wo.location)
      setPriority(wo.priority)
      setDescription(wo.description)
      if (wo.technician) setResponsible(wo.technician)
      if (wo.type === 'Serviço de Terceiros') {
        setType('Visita de Terceiro')
        setResponsibleType('terceiro')
        if (wo.thirdPartyDetails?.company) setCompany(wo.thirdPartyDetails.company)
        if (wo.thirdPartyDetails?.externalTechnician)
          setResponsible(wo.thirdPartyDetails.externalTechnician)
      } else if (wo.type === 'Preventiva') {
        setType('Preventiva')
      } else if (wo.type === 'Preditiva') {
        setType('Preditiva')
      } else {
        setType('OS Agendada')
      }
    }
  }

  if (!isOpen) return null

  const calculateDuration = (start: string, end: string) => {
    try {
      const [sh, sm] = start.split(':').map(Number)
      const [eh, em] = end.split(':').map(Number)
      let diff = eh * 60 + em - (sh * 60 + sm)
      if (diff <= 0) diff = 60
      const hours = Math.floor(diff / 60)
      const mins = diff % 60
      if (mins === 0) return `${hours}h`
      if (hours === 0) return `${mins}min`
      return `${hours}h${mins}m`
    } catch {
      return '2h'
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (activeTab === 'bloqueio_indisponibilidade') {
      if (!unavailabilityReason.trim() && !blockTitle.trim()) return

      const finalTitle =
        blockTitle.trim() ||
        `Bloqueio: ${unavailabilityCategory} — ${unavailabilityReason.slice(0, 40)}`

      const newEvent: CalendarEvent = {
        id: `ev-blk-${Date.now()}`,
        title: finalTitle,
        type: 'Bloqueio de Indisponibilidade',
        status,
        date,
        startTime,
        endTime,
        duration: calculateDuration(startTime, endTime),
        sector: blockSector.trim() || 'Planta Geral',
        responsible: blockResponsible.trim() || 'Equipe Operacional',
        responsibleType: 'interno',
        isUnavailabilityBlock: true,
        unavailabilityCategory,
        unavailabilityReason: unavailabilityReason.trim(),
        impactLevel,
        priority: impactLevel === 'Parada Total de Linha' ? 'Alta' : 'Média',
        description: description.trim() || undefined,
        tags: [
          'Bloqueio de Agenda',
          unavailabilityCategory,
          ...(blockSector ? [blockSector] : []),
          ...(tags
            ? tags
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean)
            : []),
        ],
      }

      onSave(newEvent)
      onClose()
      return
    }

    // OS / Intervention planning mode
    if (!title.trim()) return

    const selectedEq = MOCK_EQUIPMENT_LIST.find((eq) => eq.id === equipmentId)
    const linkedWO = selectedWorkOrderId
      ? existingWorkOrders.find((w) => w.id === selectedWorkOrderId)
      : undefined

    const newEvent: CalendarEvent = {
      id: `ev-${Date.now()}`,
      title: title.trim(),
      type,
      status,
      date,
      startTime,
      endTime,
      duration: calculateDuration(startTime, endTime),
      equipment: linkedWO ? linkedWO.equipment : selectedEq ? selectedEq.name : 'Equipamento Geral',
      equipmentCode: linkedWO ? linkedWO.equipmentCode : selectedEq ? selectedEq.code : 'TAG-000',
      sector: linkedWO ? linkedWO.sector : selectedEq ? selectedEq.sector : sector,
      location: linkedWO ? linkedWO.location : location,
      responsible: responsible.trim() || 'Técnico PCM',
      responsibleType,
      company: responsibleType === 'terceiro' ? company.trim() : undefined,
      workOrderId: linkedWO ? linkedWO.id : undefined,
      workOrderCode: linkedWO ? linkedWO.code : undefined,
      workOrderStatus: linkedWO ? linkedWO.status : undefined,
      priority,
      description: description.trim() || undefined,
      tags: [
        ...(linkedWO ? [linkedWO.code] : []),
        ...(tags
          ? tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : []),
      ],
    }

    onSave(newEvent)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4 animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-card text-card-foreground border border-border rounded-xl shadow-2xl overflow-hidden my-6 animate-fade-in-up">
        {/* Header */}
        <div className="p-5 border-b border-border bg-muted/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center">
              <CalendarIcon size={20} />
            </div>
            <div>
              <h2 className="font-condensed text-lg font-bold uppercase tracking-wider text-foreground">
                Agendar Nova Intervenção
              </h2>
              <p className="text-xs text-muted-foreground font-sans">
                Planejamento de preventiva, OS agendada ou visita técnica de terceiro
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X size={16} />
          </button>
        </div>

        {/* Mode Selector Tabs (OS/Intervenção vs Bloqueio de Indisponibilidade) */}
        <div className="p-3 bg-muted/40 border-b border-border flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('os_ou_intervencao')}
            className={cn(
              'flex-1 py-2 px-3 rounded-lg text-xs font-condensed font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2',
              activeTab === 'os_ou_intervencao'
                ? 'bg-[#E63946] text-white shadow-xs'
                : 'bg-card text-muted-foreground hover:text-foreground border border-border',
            )}
          >
            <Wrench size={14} />
            <span>Planejar / Agendar Ordem de Serviço</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bloqueio_indisponibilidade')}
            className={cn(
              'flex-1 py-2 px-3 rounded-lg text-xs font-condensed font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2',
              activeTab === 'bloqueio_indisponibilidade'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-card text-muted-foreground hover:text-foreground border border-border',
            )}
          >
            <CalendarOff size={14} />
            <span>Bloqueio de Indisponibilidade (Não é OS)</span>
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-5 space-y-4 max-h-[75vh] overflow-y-auto scrollbar-thin"
        >
          {/* TAB 1: OS OR INTERVENTION PLANNING */}
          {activeTab === 'os_ou_intervencao' && (
            <>
              {/* Vínculo Opcional com Ordem de Serviço Existente */}
              <div className="p-3.5 rounded-xl bg-[#E63946]/5 border border-[#E63946]/20 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-condensed font-bold uppercase tracking-wider text-[#FF5A67] flex items-center gap-1.5">
                    <LinkIcon size={13} />
                    Vincular a uma Ordem de Serviço Existente (Opcional)
                  </label>
                  {selectedWorkOrderId && (
                    <button
                      type="button"
                      onClick={() => setSelectedWorkOrderId('')}
                      className="text-[11px] text-muted-foreground hover:text-[#E63946] underline font-sans"
                    >
                      Desvincular
                    </button>
                  )}
                </div>
                <select
                  value={selectedWorkOrderId}
                  onChange={(e) => handleSelectWorkOrder(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
                >
                  <option value="">-- Selecione uma OS para puxar dados automaticamente --</option>
                  {existingWorkOrders.map((wo) => (
                    <option key={wo.id} value={wo.id}>
                      {wo.code} • {wo.equipment} ({wo.priority}) - [{wo.status}]
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-muted-foreground font-sans">
                  Ao escolher uma OS, os dados de título, máquina, setor e prioridade são
                  preenchidos automaticamente e o evento no calendário ficará com link direto para o
                  detalhe da OS.
                </p>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-foreground mb-1">
                  Título da Intervenção *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Preventiva Semanal Prensa 03 / Troca de Rolamentos..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                />
              </div>

              {/* Type Selector (4 buttons) */}
              <div>
                <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Tipo de Evento *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setType('OS Agendada')
                      setResponsibleType('interno')
                    }}
                    className={cn(
                      'p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1',
                      type === 'OS Agendada'
                        ? 'border-[#E63946] bg-[#E63946]/15 text-[#FF5A67]'
                        : 'border-border bg-background/50 text-muted-foreground hover:bg-muted',
                    )}
                  >
                    <Wrench size={16} />
                    <span className="font-condensed text-xs font-bold uppercase tracking-wider">
                      OS Agendada
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setType('Preventiva')
                      setResponsibleType('interno')
                    }}
                    className={cn(
                      'p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1',
                      type === 'Preventiva'
                        ? 'border-[#3DD68C] bg-[#3DD68C]/15 text-[#3DD68C]'
                        : 'border-border bg-background/50 text-muted-foreground hover:bg-muted',
                    )}
                  >
                    <ShieldCheck size={16} />
                    <span className="font-condensed text-xs font-bold uppercase tracking-wider">
                      Preventiva
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setType('Visita de Terceiro')
                      setResponsibleType('terceiro')
                    }}
                    className={cn(
                      'p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1',
                      type === 'Visita de Terceiro'
                        ? 'border-[#FFB020] bg-[#FFB020]/15 text-[#FFB020]'
                        : 'border-border bg-background/50 text-muted-foreground hover:bg-muted',
                    )}
                  >
                    <Users size={16} />
                    <span className="font-condensed text-xs font-bold uppercase tracking-wider">
                      Visita Terceiro
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setType('Preditiva')
                      setResponsibleType('interno')
                    }}
                    className={cn(
                      'p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1',
                      type === 'Preditiva'
                        ? 'border-[#4DA3FF] bg-[#4DA3FF]/15 text-[#4DA3FF]'
                        : 'border-border bg-background/50 text-muted-foreground hover:bg-muted',
                    )}
                  >
                    <Activity size={16} />
                    <span className="font-condensed text-xs font-bold uppercase tracking-wider">
                      Preditiva
                    </span>
                  </button>
                </div>
              </div>
            </>
          )}
          {/* TAB 2: UNAVAILABILITY BLOCK (BLOQUEIO DE AGENDA COM MOTIVO LIVRE) */}
          {activeTab === 'bloqueio_indisponibilidade' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/30 text-xs text-purple-200">
                <div className="flex items-center gap-2 font-bold font-condensed uppercase tracking-wider text-purple-300 mb-1">
                  <Lock size={14} />
                  Cadastro de Indisponibilidade Operacional
                </div>
                <p className="font-sans leading-relaxed">
                  Utilize este formulário para bloquear horários da equipe ou do setor (ex: trabalho
                  externo, parada de setup, treinamento, manutenção predial).{' '}
                  <strong>Estes eventos não são tratados como OS</strong> e não geram chamados
                  técnicos.
                </p>
              </div>

              {/* Motivo Livre (Free text reason) */}
              <div>
                <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-foreground mb-1">
                  Motivo da Indisponibilidade (Texto Livre) *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Ex: Treinamento NR-12 em Porto Alegre / Parada da Linha 1 para troca de matrizes / Ausência médica..."
                  value={unavailabilityReason}
                  onChange={(e) => {
                    setUnavailabilityReason(e.target.value)
                    if (!blockTitle) {
                      setBlockTitle(`Bloqueio: ${e.target.value.slice(0, 45)}`)
                    }
                  }}
                  className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-sans resize-none"
                />
              </div>

              {/* Category and Impact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Categoria do Bloqueio *
                  </label>
                  <select
                    value={unavailabilityCategory}
                    onChange={(e) => setUnavailabilityCategory(e.target.value as any)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none font-sans"
                  >
                    <option value="Trabalho Externo">Trabalho Externo</option>
                    <option value="Parada Operacional">Parada Operacional (Linha)</option>
                    <option value="Treinamento / Capacitação">Treinamento / Capacitação</option>
                    <option value="Manutenção de Infraestrutura">
                      Manutenção de Infraestrutura
                    </option>
                    <option value="Férias / Ausência">Férias / Ausência de Técnico</option>
                    <option value="Outros">Outros Motivos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Nível de Impacto Operacional
                  </label>
                  <select
                    value={impactLevel}
                    onChange={(e) => setImpactLevel(e.target.value as any)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none font-sans"
                  >
                    <option value="Parada Total de Linha">Parada Total de Linha</option>
                    <option value="Parada Parcial">Parada Parcial / Redução</option>
                    <option value="Indisponibilidade de Pessoal">
                      Indisponibilidade de Pessoal
                    </option>
                    <option value="Informativo">Apenas Informativo / Sem Parada</option>
                  </select>
                </div>
              </div>

              {/* Setor & Responsável Opcionais */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Setor Impactado (Opcional)
                  </label>
                  <select
                    value={blockSector}
                    onChange={(e) => setBlockSector(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none font-sans"
                  >
                    <option value="">-- Todos os Setores / Fábrica Geral --</option>
                    {MOCK_SECTORS_MASTER.map((sec) => (
                      <option key={sec.id} value={sec.name}>
                        {sec.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Responsável / Colaborador (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Carlos Mendes / Equipe Turno A"
                    value={blockResponsible}
                    onChange={(e) => setBlockResponsible(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none font-sans"
                  />
                </div>
              </div>
            </div>
          )}
          {/* Date, Start Time, End Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Data *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Hora Início *
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Hora Término *
              </label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-mono"
              />
            </div>
          </div>
          {/* Equipment Selection & Sector (Only for OS mode) */}
          {activeTab === 'os_ou_intervencao' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Equipamento / Máquina
                  </label>
                  <select
                    value={equipmentId}
                    onChange={(e) => {
                      setEquipmentId(e.target.value)
                      const found = MOCK_EQUIPMENT_LIST.find((eq) => eq.id === e.target.value)
                      if (found) {
                        setSector(found.sector)
                      }
                    }}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
                  >
                    {MOCK_EQUIPMENT_LIST.map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        {eq.name} ({eq.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Prioridade
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
                  >
                    <option value="Baixa">Baixa</option>
                    <option value="Média">Média</option>
                    <option value="Alta">Alta</option>
                    <option value="Crítica">Crítica (Interdição)</option>
                  </select>
                </div>
              </div>

              {/* Responsible Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Responsável Técnico *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Carlos Mendes / Lucas Pereira..."
                    value={responsible}
                    onChange={(e) => setResponsible(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
                  />
                </div>

                {responsibleType === 'terceiro' ? (
                  <div>
                    <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Empresa Terceirizada
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Hidrotec / EletroPlanta..."
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Local / Linha
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Galpão 02 - Linha 1"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
                    />
                  </div>
                )}
              </div>
            </>
          )}
          {/* Description */}
          <div>
            <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Descrição e Observações
            </label>
            <textarea
              rows={3}
              placeholder="Descreva as instruções de parada, ferramentas necessárias ou escopo da intervenção..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans resize-none"
            />
          </div>
          {/* Tags */}
          <div>
            <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Tags (separadas por vírgula)
            </label>
            <input
              type="text"
              placeholder="Ex: Hidráulica, Parada de Linha, NR-12"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
            />
          </div>
          {/* Actions */}
          <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={cn(
                'px-4 py-2 rounded-lg text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all flex items-center gap-1.5',
                activeTab === 'bloqueio_indisponibilidade'
                  ? 'bg-purple-600 hover:bg-purple-700 shadow-sm shadow-purple-600/30'
                  : 'bg-[#E63946] hover:bg-[#F15460] shadow-sm shadow-[#E63946]/30',
              )}
            >
              <Plus size={14} />
              {activeTab === 'bloqueio_indisponibilidade'
                ? 'Registrar Bloqueio'
                : 'Confirmar Agendamento da OS'}
            </button>
          </div>{' '}
        </form>
      </div>
    </div>
  )
}
