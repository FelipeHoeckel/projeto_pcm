import React, { useState } from 'react'
import {
  FileText,
  Activity,
  Clock,
  Package,
  Paperclip,
  History,
  Plus,
  CheckCircle2,
  AlertTriangle,
  User,
  Calendar,
  Layers,
  MapPin,
  ExternalLink,
  Download,
  Trash2,
  Building2,
  Phone,
  ShieldCheck,
  FileCheck2,
  UserCheck,
} from 'lucide-react'
import {
  WorkOrder,
  OSMaterial,
  OSTimeEntry,
  OSAttachment,
  OSHistoryEvent,
  ThirdPartyServiceDetails,
} from '@/data/mockData'
import { OsTimer } from '@/components/os/OsTimer'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface OsDetailTabsProps {
  order: WorkOrder
  onUpdateOrder?: (updated: WorkOrder) => void
}

export const OsDetailTabs: React.FC<OsDetailTabsProps> = ({ order, onUpdateOrder }) => {
  const [activeTab, setActiveTab] = useState<
    'abertura' | 'andamento' | 'tempo' | 'materiais' | 'anexos' | 'historico'
  >('abertura')

  const { toast } = useToast()

  // Sub-forms local states
  const [newMaterialCode, setNewMaterialCode] = useState('ROL-7008-C')
  const [newMaterialName, setNewMaterialName] = useState('Rolamento de Contato Angular 7008-C')
  const [newMaterialQty, setNewMaterialQty] = useState(1)
  const [newMaterialUnit, setNewMaterialUnit] = useState('un')

  const [andamentoNote, setAndamentoNote] = useState('')
  const [solutionText, setSolutionText] = useState(order.solution || '')

  // Third party details editing
  const [technicalOpinionInput, setTechnicalOpinionInput] = useState(
    order.thirdPartyDetails?.technicalOpinion || '',
  )
  const isThirdParty = order.type === 'Serviço de Terceiros' || Boolean(order.thirdPartyDetails)

  // Handle adding time from timer or manual entry
  const handleSaveTimerEntry = (durationSec: number, notesText: string) => {
    const mins = Math.round(durationSec / 60) || 1
    const newEntry: OSTimeEntry = {
      id: `time-${Date.now()}`,
      technician: order.technician || 'Operador Dicorpo',
      role: 'Técnico Manutenção',
      date: new Date().toLocaleDateString('pt-BR'),
      startTime: 'Agora',
      endTime: 'Agora',
      durationMinutes: mins,
      notes: notesText || 'Apontamento via cronômetro visual em tempo real',
    }

    const updatedHistory: OSHistoryEvent = {
      id: `hist-${Date.now()}`,
      timestamp: `${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
      author: order.technician || 'Operador Dicorpo',
      authorRole: 'Técnico',
      action: 'Apontamento de Horas',
      details: `${mins} min adicionados: ${notesText || 'Trabalho executado no equipamento.'}`,
    }

    const updatedOrder: WorkOrder = {
      ...order,
      totalTimeMinutes: order.totalTimeMinutes + mins,
      timeEntries: [newEntry, ...order.timeEntries],
      history: [updatedHistory, ...order.history],
    }

    if (onUpdateOrder) {
      onUpdateOrder(updatedOrder)
    }
  }

  // Handle adding material
  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault()
    const newMat: OSMaterial = {
      id: `mat-${Date.now()}`,
      code: newMaterialCode,
      name: newMaterialName,
      quantity: Number(newMaterialQty) || 1,
      unit: newMaterialUnit,
      cost: 150 * (Number(newMaterialQty) || 1),
      status: 'Requisitado',
    }

    const updatedHistory: OSHistoryEvent = {
      id: `hist-${Date.now()}`,
      timestamp: `${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
      author: 'Almoxarifado PCM',
      authorRole: 'Logística',
      action: 'Requisição de Peça',
      details: `Requisitado item ${newMat.code} (${newMat.quantity} ${newMat.unit}) para a OS.`,
    }

    const updatedOrder: WorkOrder = {
      ...order,
      materials: [...order.materials, newMat],
      history: [updatedHistory, ...order.history],
    }

    if (onUpdateOrder) {
      onUpdateOrder(updatedOrder)
    }

    toast({
      title: 'Material requisitado!',
      description: `${newMat.quantity}x ${newMat.name} lançado na OS.`,
    })
  }

  // Handle saving technical opinion from third-party contractor
  const handleSaveTechnicalOpinion = (e: React.FormEvent) => {
    e.preventDefault()
    if (!technicalOpinionInput.trim()) return

    const nowStr = `${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`

    const updatedThirdParty: ThirdPartyServiceDetails | undefined = order.thirdPartyDetails
      ? {
          ...order.thirdPartyDetails,
          technicalOpinion: technicalOpinionInput.trim(),
        }
      : undefined

    const updatedHistory: OSHistoryEvent = {
      id: `hist-${Date.now()}`,
      timestamp: nowStr,
      author: order.thirdPartyDetails?.externalTechnician || 'Técnico Externo',
      authorRole: order.thirdPartyDetails?.company || 'Prestador Terceirizado',
      action: 'Parecer Técnico Registrado',
      details: `Parecer técnico do prestador: "${technicalOpinionInput.trim()}".`,
    }

    const updatedOrder: WorkOrder = {
      ...order,
      thirdPartyDetails: updatedThirdParty,
      solution: solutionText || technicalOpinionInput.trim(),
      history: [updatedHistory, ...order.history],
    }

    if (onUpdateOrder) {
      onUpdateOrder(updatedOrder)
    }

    toast({
      title: 'Parecer técnico salvo!',
      description: 'Parecer do prestador registrado no laudo da OS.',
    })
  }

  // Handle adding progress note / solution
  const handleSaveProgress = (e: React.FormEvent) => {
    e.preventDefault()
    if (!andamentoNote.trim()) return

    const updatedHistory: OSHistoryEvent = {
      id: `hist-${Date.now()}`,
      timestamp: `${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
      author: order.technician || 'Técnico Dicorpo',
      authorRole: 'Manutenção',
      action: 'Registro de Andamento',
      details: andamentoNote,
    }

    const updatedOrder: WorkOrder = {
      ...order,
      solution: solutionText,
      history: [updatedHistory, ...order.history],
    }

    if (onUpdateOrder) {
      onUpdateOrder(updatedOrder)
    }

    setAndamentoNote('')
    toast({
      title: 'Andamento registrado',
      description: 'Nota adicionada com sucesso ao laudo e histórico.',
    })
  }

  // Tab definitions
  const TABS = [
    { id: 'abertura', label: '1. Dados da Abertura', icon: FileText },
    { id: 'andamento', label: '2. Andamento & Laudo', icon: Activity },
    {
      id: 'tempo',
      label: `3. Tempo Apontado (${Math.round(order.totalTimeMinutes / 60)}h${order.totalTimeMinutes % 60}m)`,
      icon: Clock,
    },
    { id: 'materiais', label: `4. Materiais (${order.materials.length})`, icon: Package },
    { id: 'anexos', label: `5. Anexos (${order.attachments.length})`, icon: Paperclip },
    { id: 'historico', label: `6. Histórico (${order.history.length})`, icon: History },
  ] as const

  return (
    <div className="bg-card text-card-foreground border border-border rounded-[10px] overflow-hidden">
      {/* Tab Navigation Header */}
      <div className="flex border-b border-border bg-muted/40 overflow-x-auto scrollbar-none px-2 pt-2">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative flex items-center gap-2 px-4 py-3 text-xs font-condensed font-bold uppercase tracking-wider transition-all whitespace-nowrap min-h-[44px] rounded-t-lg outline-none select-none',
                isActive
                  ? 'bg-card text-[#E63946] border-t-2 border-t-[#E63946] border-x border-border shadow-sm -mb-[1px]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
              )}
            >
              <Icon size={15} className={isActive ? 'text-[#E63946]' : 'text-muted-foreground'} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab Content Body */}
      <div className="p-4 sm:p-6">
        {/* TAB 1: DADOS DA ABERTURA */}
        {activeTab === 'abertura' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Overview Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg bg-muted/30 border border-border/70">
              <div>
                <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                  CÓDIGO DA OS
                </span>
                <span className="font-mono font-bold text-base text-foreground">{order.code}</span>
              </div>
              <div>
                <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                  PRIORIDADE
                </span>
                <div className="mt-0.5">
                  <PriorityBadge priority={order.priority} />
                </div>
              </div>
              <div>
                <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                  STATUS ATUAL
                </span>
                <div className="mt-0.5">
                  <StatusBadge status={order.status} />
                </div>
              </div>
              <div>
                <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                  TIPO DE ATENDIMENTO & ORIGEM
                </span>
                <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                  <span className="text-xs font-semibold text-foreground">{order.type}</span>
                  {isThirdParty && (
                    <span className="text-[10px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded bg-[#FFB020]/20 text-[#FFB020]">
                      Terceiros
                    </span>
                  )}
                  {order.origin && (
                    <span
                      className={cn(
                        'text-[10px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded',
                        order.origin === 'ativo_recorrente'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : order.origin === 'preventiva_programada'
                            ? 'bg-[#3DD68C]/20 text-[#3DD68C]'
                            : order.origin === 'preditiva_programada'
                              ? 'bg-[#4DA3FF]/20 text-[#4DA3FF]'
                              : 'bg-muted text-muted-foreground',
                      )}
                    >
                      Origem: {order.origin.replace('_', ' ')}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Dedicated Box: Third-Party Service Details if type === 'Serviço de Terceiros' */}
            {isThirdParty && order.thirdPartyDetails && (
              <div className="p-4 sm:p-5 rounded-lg bg-[#FFB020]/5 border border-[#FFB020]/30 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#FFB020]/20">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#FFB020]/20 text-[#FFB020] flex items-center justify-center font-bold">
                      <Building2 size={16} />
                    </div>
                    <div>
                      <h4 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
                        Dados de Acompanhamento — Serviço de Terceiros
                      </h4>
                      <p className="text-[11px] text-muted-foreground font-sans">
                        Atendimento técnico prestado por equipe externa especializada
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30">
                    Prestador Vinculado
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                  <div className="p-3 rounded-md bg-background/60 border border-border space-y-1">
                    <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <Building2 size={12} className="text-[#FFB020]" />
                      EMPRESA FORNECEDORA
                    </span>
                    <strong className="text-foreground text-sm block">
                      {order.thirdPartyDetails.company}
                    </strong>
                    {order.thirdPartyDetails.contractNumber && (
                      <span className="text-[10px] font-mono text-muted-foreground block">
                        Contrato: {order.thirdPartyDetails.contractNumber}
                      </span>
                    )}
                  </div>

                  <div className="p-3 rounded-md bg-background/60 border border-border space-y-1">
                    <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <UserCheck size={12} className="text-[#FFB020]" />
                      TÉCNICO EXTERNO
                    </span>
                    <strong className="text-foreground text-sm block">
                      {order.thirdPartyDetails.externalTechnician}
                    </strong>
                    {order.thirdPartyDetails.contactPhone && (
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Phone size={11} />
                        {order.thirdPartyDetails.contactPhone}
                      </span>
                    )}
                  </div>

                  <div className="p-3 rounded-md bg-background/60 border border-border space-y-1">
                    <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <ShieldCheck size={12} className="text-[#3DD68C]" />
                      RESPONSÁVEL INTERNO (ACOMPANHANTE)
                    </span>
                    <strong className="text-foreground text-sm block">
                      {order.thirdPartyDetails.internalResponsible}
                    </strong>
                    <span className="text-[10px] text-muted-foreground block">
                      Supervisão e aceite da Planta Dicorpo
                    </span>
                  </div>
                </div>

                {/* Motivo da Visita & Horários */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 text-xs">
                  <div className="lg:col-span-2 p-3 rounded-md bg-background/60 border border-border space-y-1">
                    <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground">
                      MOTIVO DA VISITA TÉCNICA
                    </span>
                    <p className="text-foreground font-medium font-sans leading-relaxed">
                      {order.thirdPartyDetails.visitReason}
                    </p>
                  </div>

                  <div className="p-3 rounded-md bg-background/60 border border-border space-y-1">
                    <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <Clock size={12} className="text-[#FFB020]" />
                      HORÁRIOS DE ATENDIMENTO
                    </span>
                    <div className="font-mono text-xs font-bold text-foreground">
                      {order.thirdPartyDetails.startTime || '08:00'} às{' '}
                      {order.thirdPartyDetails.endTime || '17:00'}
                    </div>
                    <span className="text-[10px] text-muted-foreground block">
                      Janela autorizada para entrada na planta
                    </span>
                  </div>
                </div>

                {/* Parecer Técnico Final */}
                {order.thirdPartyDetails.technicalOpinion && (
                  <div className="p-3.5 rounded-md bg-[#3DD68C]/10 border border-[#3DD68C]/30 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 text-[#3DD68C] font-condensed font-bold uppercase text-[11px]">
                      <FileCheck2 size={14} />
                      PARECER TÉCNICO FINAL DO PRESTADOR
                    </div>
                    <p className="text-foreground/90 font-sans leading-relaxed">
                      {order.thirdPartyDetails.technicalOpinion}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Asset and Location Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Layers size={14} className="text-[#E63946]" />
                  Identificação do Equipamento
                </h4>
                <div className="p-4 rounded-lg border border-border bg-background/50 space-y-2 text-xs">
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Nome do Ativo:</span>
                    <strong className="text-foreground">{order.equipment}</strong>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Tag / Código:</span>
                    <strong className="font-mono text-[#E63946]">{order.equipmentCode}</strong>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Setor Industrial:</span>
                    <span className="text-foreground">{order.sector}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Localização Físca:</span>
                    <span className="text-foreground">{order.location}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <User size={14} className="text-[#E63946]" />
                  Solicitante e Prazos
                </h4>
                <div className="p-4 rounded-lg border border-border bg-background/50 space-y-2 text-xs">
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Solicitante:</span>
                    <strong className="text-foreground">{order.requester}</strong>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Setor de Origem:</span>
                    <span className="text-foreground">{order.requesterSector}</span>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">Data/Hora Abertura:</span>
                    <span className="text-foreground">{order.openedAt}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Prazo Limite (SLA):</span>
                    <strong
                      className={cn(
                        'font-medium',
                        order.isOverdue ? 'text-[#FF5A67]' : 'text-foreground',
                      )}
                    >
                      {order.dueAt} {order.isOverdue && '(VENCIDO)'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Description and Symptoms */}
            <div className="space-y-3">
              <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Descrição da Não-Conformidade / Anomalia
              </h4>
              <div className="p-4 rounded-lg border border-border bg-background/50 text-xs text-foreground/90 leading-relaxed font-sans">
                {order.description}
              </div>

              {order.symptom && (
                <div className="p-3.5 rounded-lg border border-[#FFB020]/30 bg-[#FFB020]/5 text-xs text-foreground/90 space-y-1">
                  <span className="font-condensed font-bold uppercase text-[10px] text-[#FFB020] block">
                    Sintoma Observado na Linha:
                  </span>
                  <p>{order.symptom}</p>
                </div>
              )}
            </div>

            {/* Attached Photo preview if present */}
            {order.photoUrl && (
              <div className="space-y-3">
                <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Evidência Visual Capturada
                </h4>
                <div className="rounded-lg border border-border overflow-hidden max-w-md">
                  <img
                    src={order.photoUrl}
                    alt="Evidência da OS"
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-2 bg-muted/50 text-[11px] text-muted-foreground font-sans">
                    Foto anexada no momento da abertura do chamado
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ANDAMENTO & LAUDO */}
        {activeTab === 'andamento' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Register progress */}
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                    Registro de Andamento e Diagnóstico Técnico
                  </h3>
                  <p className="text-xs text-muted-foreground font-sans mt-0.5">
                    Adicione apontamentos técnicos, diagnóstico de causa-raiz e solução aplicada.
                  </p>
                </div>

                <form onSubmit={handleSaveProgress} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Novo Apontamento Técnico
                    </label>
                    <textarea
                      rows={3}
                      value={andamentoNote}
                      onChange={(e) => setAndamentoNote(e.target.value)}
                      placeholder="Descreva a ação realizada (ex: desmontagem da bomba, troca de retentor, medição de pressão)..."
                      className="w-full p-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Laudo Final / Solução Aplicada
                    </label>
                    <textarea
                      rows={2}
                      value={solutionText}
                      onChange={(e) => setSolutionText(e.target.value)}
                      placeholder="Solução definitiva para encerramento da OS..."
                      className="w-full p-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                    />
                  </div>

                  {/* Form to submit/update third-party technical opinion if this is a third-party OS */}
                  {isThirdParty && (
                    <div className="p-3.5 rounded-lg bg-[#FFB020]/10 border border-[#FFB020]/30 space-y-2 mt-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-[#FFB020] flex items-center gap-1">
                          <Building2 size={13} />
                          Parecer Técnico do Prestador Terceirizado
                        </label>
                        <span className="text-[10px] text-muted-foreground">
                          {order.thirdPartyDetails?.company}
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={technicalOpinionInput}
                        onChange={(e) => setTechnicalOpinionInput(e.target.value)}
                        placeholder="Parecer técnico final emitido pelo especialista externo..."
                        className="w-full p-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none font-sans"
                      />
                      <button
                        type="button"
                        onClick={handleSaveTechnicalOpinion}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FFB020] hover:bg-[#FFA000] text-black text-xs font-condensed font-bold uppercase tracking-wider transition-all"
                      >
                        <FileCheck2 size={13} />
                        Salvar Parecer Técnico de Terceiros
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all min-h-[36px]"
                  >
                    <Plus size={14} />
                    Salvar Andamento no Laudo
                  </button>
                </form>
              </div>

              {/* Right Column: Status Summary & Current Diagnosis */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 rounded-lg border border-border bg-muted/20 space-y-3 text-xs">
                  <h4 className="font-condensed font-bold uppercase tracking-wider text-foreground text-sm">
                    Status do Atendimento
                  </h4>

                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Responsável Atual:</span>
                    <strong className="text-foreground">
                      {order.technician || 'Pendente de atribuição'}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Status do Fluxo:</span>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total de Horas:</span>
                    <strong className="font-mono text-foreground">
                      {Math.floor(order.totalTimeMinutes / 60)}h {order.totalTimeMinutes % 60}min
                    </strong>
                  </div>
                </div>

                {order.solution && (
                  <div className="p-4 rounded-lg border border-[#3DD68C]/30 bg-[#3DD68C]/5 space-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5 text-[#3DD68C] font-condensed font-bold uppercase">
                      <CheckCircle2 size={15} />
                      Solução Registrada
                    </div>
                    <p className="text-foreground/90 font-sans">{order.solution}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TEMPO APONTADO & CRONÔMETRO */}
        {activeTab === 'tempo' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Visual Stopwatch Timer */}
              <div className="lg:col-span-5">
                <OsTimer
                  osCode={order.code}
                  technicianName={order.technician || 'Operador Dicorpo'}
                  onSaveEntry={handleSaveTimerEntry}
                />
              </div>

              {/* Right Column: Time Entries Table */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                      Lançamentos de Horas de Manutenção
                    </h3>
                    <p className="text-xs text-muted-foreground font-sans">
                      Histórico acumulado de intervenções neste chamado
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
                      TEMPO TOTAL
                    </span>
                    <span className="font-mono font-bold text-base text-[#E63946]">
                      {Math.floor(order.totalTimeMinutes / 60)}h {order.totalTimeMinutes % 60}m
                    </span>
                  </div>
                </div>

                {order.timeEntries.length > 0 ? (
                  <div className="border border-border rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-muted/50 border-b border-border font-condensed uppercase text-[10px] text-muted-foreground">
                        <tr>
                          <th className="p-3">Técnico</th>
                          <th className="p-3">Data</th>
                          <th className="p-3">Horário</th>
                          <th className="p-3">Duração</th>
                          <th className="p-3">Observações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {order.timeEntries.map((t) => (
                          <tr key={t.id} className="hover:bg-muted/30">
                            <td className="p-3 font-semibold text-foreground">{t.technician}</td>
                            <td className="p-3 text-muted-foreground">{t.date}</td>
                            <td className="p-3 font-mono text-muted-foreground">
                              {t.startTime} - {t.endTime}
                            </td>
                            <td className="p-3 font-mono font-bold text-foreground">
                              {Math.floor(t.durationMinutes / 60)}h {t.durationMinutes % 60}m
                            </td>
                            <td className="p-3 text-muted-foreground max-w-[200px] truncate">
                              {t.notes || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center border border-dashed border-border rounded-lg text-muted-foreground text-xs">
                    Nenhum tempo lançado ainda. Utilize o cronômetro ao lado para apontar horas.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MATERIAIS */}
        {activeTab === 'materiais' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Material Requisition Form */}
              <div className="lg:col-span-5 space-y-3">
                <div>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                    Requisitar Peça ao Almoxarifado
                  </h3>
                  <p className="text-xs text-muted-foreground font-sans">
                    Vincular insumo ou componente substituído
                  </p>
                </div>

                <form
                  onSubmit={handleAddMaterial}
                  className="p-4 rounded-lg border border-border bg-muted/20 space-y-3 text-xs"
                >
                  <div>
                    <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Componente / Peça
                    </label>
                    <select
                      value={newMaterialCode}
                      onChange={(e) => {
                        setNewMaterialCode(e.target.value)
                        if (e.target.value.includes('ROL'))
                          setNewMaterialName('Rolamento de Contato Angular 7008-C')
                        else if (e.target.value.includes('LUB'))
                          setNewMaterialName('Óleo Hidráulico ISO VG 68')
                        else if (e.target.value.includes('VALV'))
                          setNewMaterialName('Válvula Direcional Solenoide 24V')
                        else if (e.target.value.includes('DISJ'))
                          setNewMaterialName('Disjuntor Motor Tripolar 63A')
                        else setNewMaterialName('Kit O-Rings NBR Diversos Tamanhos')
                      }}
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                    >
                      <option value="ROL-7008-C">ROL-7008-C (Rolamento Angular)</option>
                      <option value="LUB-ISO-68">LUB-ISO-68 (Óleo Hidráulico ISO 68)</option>
                      <option value="VALV-DIR-24V">VALV-DIR-24V (Válvula Direcional 24V)</option>
                      <option value="DISJ-3P-63A">DISJ-3P-63A (Disjuntor 63A)</option>
                      <option value="VED-ORING-KIT">VED-ORING-KIT (Kit O-Rings)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Quantidade
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={newMaterialQty}
                        onChange={(e) => setNewMaterialQty(Number(e.target.value))}
                        className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Unidade
                      </label>
                      <input
                        type="text"
                        value={newMaterialUnit}
                        onChange={(e) => setNewMaterialUnit(e.target.value)}
                        className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all min-h-[36px]"
                  >
                    <Plus size={14} />
                    Adicionar Material à OS
                  </button>
                </form>
              </div>

              {/* Right Column: Materials list */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                    Materiais & Peças Requisitadas
                  </h3>
                  <span className="text-xs text-muted-foreground font-sans">
                    {order.materials.length} itens registrados
                  </span>
                </div>

                {order.materials.length > 0 ? (
                  <div className="border border-border rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-muted/50 border-b border-border font-condensed uppercase text-[10px] text-muted-foreground">
                        <tr>
                          <th className="p-3">Código</th>
                          <th className="p-3">Descrição da Peça</th>
                          <th className="p-3">Quantidade</th>
                          <th className="p-3">Status Almoxarifado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {order.materials.map((m) => (
                          <tr key={m.id} className="hover:bg-muted/30">
                            <td className="p-3 font-mono font-bold text-foreground">{m.code}</td>
                            <td className="p-3 text-foreground font-medium">{m.name}</td>
                            <td className="p-3 font-mono">
                              {m.quantity} {m.unit}
                            </td>
                            <td className="p-3">
                              <span
                                className={cn(
                                  'inline-block px-2 py-0.5 rounded text-[10px] font-condensed font-bold uppercase',
                                  m.status === 'Aplicado'
                                    ? 'bg-[#3DD68C]/15 text-[#3DD68C]'
                                    : m.status === 'Separado'
                                      ? 'bg-[#FFB020]/15 text-[#FFB020]'
                                      : 'bg-[#4DA3FF]/15 text-[#4DA3FF]',
                                )}
                              >
                                {m.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center border border-dashed border-border rounded-lg text-muted-foreground text-xs">
                    Nenhum material vinculado a esta ordem de serviço.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ANEXOS */}
        {activeTab === 'anexos' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                  Anexos, Laudos e Documentos da OS
                </h3>
                <p className="text-xs text-muted-foreground font-sans">
                  Fotos de evidência, relatórios de teste e manuais técnicos
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  toast({
                    title: 'Upload mockado',
                    description: 'Selecione fotos ou laudos para anexar à OS.',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-foreground text-xs font-condensed font-bold uppercase tracking-wider border border-border transition-colors"
              >
                <Plus size={14} />
                Adicionar Arquivo
              </button>
            </div>

            {order.attachments.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {order.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="p-3 rounded-lg border border-border bg-background/60 hover:bg-muted/30 transition-colors flex items-start gap-3"
                  >
                    <div className="w-10 h-10 rounded-lg bg-muted text-muted-foreground flex items-center justify-center flex-shrink-0">
                      <Paperclip size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <strong className="text-xs text-foreground truncate block">{att.name}</strong>
                      <span className="text-[10px] text-muted-foreground block">
                        {att.size} • {att.uploadedAt}
                      </span>
                      <span className="text-[10px] text-muted-foreground/70 block truncate">
                        Por: {att.uploadedBy}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center border border-dashed border-border rounded-lg text-muted-foreground text-xs">
                Nenhum documento ou anexo vinculado.
              </div>
            )}
          </div>
        )}

        {/* TAB 6: HISTÓRICO / AUDITORIA */}
        {activeTab === 'historico' && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                Trilha de Auditoria & Histórico de Eventos
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Rastreabilidade completa de todas as alterações nesta ordem
              </p>
            </div>

            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-border">
              {order.history.map((ev, index) => (
                <div key={ev.id} className="relative group">
                  {/* Timeline dot */}
                  <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-[#E63946] ring-4 ring-card" />

                  <div className="p-3 rounded-lg border border-border bg-background/50 hover:bg-muted/30 transition-colors text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <strong className="text-foreground font-semibold">{ev.action}</strong>
                        {ev.nextStatus && (
                          <span className="text-[10px] font-condensed uppercase px-1.5 py-0.2 rounded bg-muted text-foreground">
                            {ev.nextStatus}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {ev.timestamp}
                      </span>
                    </div>

                    {ev.details && (
                      <p className="text-muted-foreground font-sans text-[11px] leading-relaxed">
                        {ev.details}
                      </p>
                    )}

                    <div className="text-[10px] text-muted-foreground/80 font-sans pt-1">
                      Responsável: <span className="text-foreground">{ev.author}</span> (
                      {ev.authorRole})
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
