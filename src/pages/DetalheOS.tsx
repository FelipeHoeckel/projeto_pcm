import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Wrench,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Printer,
  Share2,
  Check,
  ChevronRight,
  UserCheck,
  AlertCircle,
  FileCheck,
  Building2,
  CalendarDays,
  ShieldCheck,
  Activity,
  Cpu,
  History,
  Tag,
  Repeat,
  Info,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { OsDetailTabs } from '@/components/os/OsDetailTabs'
import { OsTimer } from '@/components/os/OsTimer'
import { MOCK_WORK_ORDERS, WorkOrder, OSStatus } from '@/data/mockData'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export default function DetalheOS() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()

  // Find order by id or code
  const [order, setOrder] = useState<WorkOrder | null>(null)
  const [isChangingStatus, setIsChangingStatus] = useState(false)

  useEffect(() => {
    const found = MOCK_WORK_ORDERS.find(
      (o) => o.id === id || o.code.toLowerCase() === id?.toLowerCase(),
    )
    if (found) {
      setOrder(found)
    } else {
      // Fallback: pick the first one if id doesn't match
      setOrder(MOCK_WORK_ORDERS[0])
    }
  }, [id])

  if (!order) {
    return (
      <div className="p-12 text-center text-muted-foreground">
        Carregando detalhes da Ordem de Serviço...
      </div>
    )
  }

  const isCritical = order.priority === 'Crítica' || order.isCritical
  const isOverdue = order.isOverdue
  const isThirdParty = order.type === 'Serviço de Terceiros' || Boolean(order.thirdPartyDetails)
  const isPreventiva = order.type === 'Preventiva'
  const isPreditiva = order.type === 'Preditiva'
  const isProgrammed =
    Boolean(order.programmedDetails) ||
    order.origin === 'preventiva_programada' ||
    order.origin === 'preditiva_programada' ||
    order.origin === 'ativo_recorrente'
  const isFromAsset =
    order.origin === 'ativo_recorrente' || Boolean(order.programmedDetails?.generatedAutomatically)

  // Status transition handler
  const handleStatusChange = (newStatus: OSStatus) => {
    const now = new Date()
    const nowStr = `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`

    const updatedOrder: WorkOrder = {
      ...order,
      status: newStatus,
      isOverdue: newStatus === 'Concluída' ? false : order.isOverdue,
      history: [
        {
          id: `hist-${Date.now()}`,
          timestamp: nowStr,
          author: 'Operador Dicorpo',
          authorRole: 'PCM / Operação',
          action: `Transição de Status: ${newStatus}`,
          details: `Status alterado de "${order.status}" para "${newStatus}".`,
          previousStatus: order.status,
          nextStatus: newStatus,
        },
        ...order.history,
      ],
    }

    setOrder(updatedOrder)
    setIsChangingStatus(false)
    toast({
      title: 'Status atualizado!',
      description: `A ${order.code} agora está com status "${newStatus}".`,
    })
  }

  const handleUpdateOrder = (updated: WorkOrder) => {
    setOrder(updated)
  }

  return (
    <div className="space-y-6">
      {/* 1. Breadcrumb & Back Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/chamados-os')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors min-h-[36px]"
          >
            <ArrowLeft size={15} />
            Voltar para Chamados / OS
          </button>

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground font-sans">
            <span>/</span>
            <span className="font-mono text-foreground font-bold">{order.code}</span>
          </div>
        </div>

        {/* Quick Utilities: Print / Share */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors min-h-[36px]"
            title="Imprimir ordem de serviço para chão de fábrica"
          >
            <Printer size={14} />
            Imprimir OS
          </button>
        </div>
      </div>

      {/* 2. Top Summary Card with Critical Alert Stripe */}
      <div
        className={cn(
          'bg-card text-card-foreground border rounded-[10px] p-5 sm:p-6 space-y-4 relative overflow-hidden transition-all',
          isCritical && 'border-l-4 border-l-[#E63946] bg-primary/[0.02]',
          isOverdue && 'border-amber-500/40 bg-amber-500/[0.02]',
          !isCritical && !isOverdue && 'border-border',
        )}
      >
        {/* Third Party Highlight Notice Banner if applicable */}
        {isThirdParty && (
          <div className="p-3.5 rounded-lg bg-[#FFB020]/10 border border-[#FFB020]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FFB020]/20 text-[#FFB020] flex items-center justify-center flex-shrink-0 font-bold">
                <Building2 size={16} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-condensed font-bold uppercase tracking-wider text-[#FFB020]">
                    Atendimento Externo • Serviço de Terceiros
                  </span>
                  {order.thirdPartyDetails?.contractNumber && (
                    <span className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.2 rounded bg-background border border-border">
                      {order.thirdPartyDetails.contractNumber}
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground text-[11px] font-sans mt-0.5">
                  Prestador:{' '}
                  <strong className="text-foreground">
                    {order.thirdPartyDetails?.company || 'Empresa Externa'}
                  </strong>{' '}
                  • Técnico:{' '}
                  <span className="text-foreground font-medium">
                    {order.thirdPartyDetails?.externalTechnician || 'Técnico Especialista'}
                  </span>{' '}
                  • Acompanhamento interno:{' '}
                  <span className="text-foreground">
                    {order.thirdPartyDetails?.internalResponsible || 'Equipe PCM'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 self-start sm:self-center">
              <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30">
                Atendimento Unificado na OS
              </span>
            </div>
          </div>
        )}

        {/* Main Header with Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/70">
          <div className="flex items-start gap-3.5">
            <div
              className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-white shadow-md',
                isCritical
                  ? 'bg-[#E63946] shadow-[#E63946]/30 animate-pulse'
                  : isThirdParty
                    ? 'bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30'
                    : 'bg-[#1D2128]',
              )}
            >
              {isCritical ? (
                <Flame size={24} />
              ) : isThirdParty ? (
                <Building2 size={24} className="text-[#FFB020]" />
              ) : (
                <Wrench size={24} className="text-[#E63946]" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-mono text-xl sm:text-2xl font-extrabold tracking-wide text-foreground">
                  {order.code}
                </h1>
                <PriorityBadge priority={order.priority} />
                <StatusBadge status={order.status} />
                {isThirdParty && (
                  <span className="px-2 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 text-[10px] font-condensed font-bold uppercase tracking-wider flex items-center gap-1">
                    <Building2 size={11} />
                    Terceiros
                  </span>
                )}
                {isOverdue && (
                  <span className="px-2 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 text-[10px] font-condensed font-bold uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle size={11} />
                    SLA Vencido
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-muted-foreground mt-1">
                {order.equipment} •{' '}
                <span className="font-mono text-foreground">{order.equipmentCode}</span> —{' '}
                {order.sector}
              </p>
            </div>
          </div>

          {/* Flow Transition Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {order.status === 'Aberta' && (
              <button
                type="button"
                onClick={() => handleStatusChange('Em Andamento')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[38px]"
              >
                <Wrench size={15} />
                Assumir & Iniciar Atendimento
              </button>
            )}

            {order.status === 'Em Andamento' && (
              <>
                <button
                  type="button"
                  onClick={() => handleStatusChange('Aguardando Peça / Terceiro')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-card border border-border hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors min-h-[38px]"
                >
                  <Clock size={14} className="text-[#4DA3FF]" />
                  Aguardar Peça
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange('Aguardando Validação')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C084FC] hover:bg-[#A855F7] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all min-h-[38px]"
                >
                  <FileCheck size={15} />
                  Concluir Reparo & Validar
                </button>
              </>
            )}

            {order.status === 'Aguardando Peça / Terceiro' && (
              <button
                type="button"
                onClick={() => handleStatusChange('Em Andamento')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4DA3FF] hover:bg-[#3B82F6] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all min-h-[38px]"
              >
                <Wrench size={15} />
                Peça Chegou — Retomar Atendimento
              </button>
            )}

            {order.status === 'Aguardando Validação' && (
              <button
                type="button"
                onClick={() => handleStatusChange('Concluída')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3DD68C] hover:bg-[#2EB875] text-black text-xs font-condensed font-bold uppercase tracking-wider transition-all min-h-[38px]"
              >
                <CheckCircle2 size={15} />
                Aprovar Laudo & Encerrar OS
              </button>
            )}

            {order.status === 'Concluída' && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 text-xs font-condensed font-bold uppercase">
                <CheckCircle2 size={16} />
                OS Encerrada com Sucesso
              </div>
            )}
          </div>
        </div>

        {/* Essential Metadata Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
          <div>
            <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
              TÉCNICO RESPONSÁVEL
            </span>
            <strong className="text-foreground">
              {order.technician ||
                (isThirdParty
                  ? `${order.thirdPartyDetails?.externalTechnician} (${order.thirdPartyDetails?.company})`
                  : 'Pendente de atribuição')}
            </strong>
          </div>
          <div>
            <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
              DATA / HORA ABERTURA
            </span>
            <span className="text-foreground font-mono">{order.openedAt}</span>
          </div>
          <div>
            <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
              TEMPO APONTADO TOTAL
            </span>
            <span className="font-mono font-bold text-[#E63946]">
              {Math.floor(order.totalTimeMinutes / 60)}h {order.totalTimeMinutes % 60}min
            </span>
          </div>
          <div>
            <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground block">
              SETOR & LOCAL
            </span>
            <span className="text-foreground truncate block">
              {order.sector} • {order.location}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Tabbed Sections (Abertura, Andamento, Tempo Apontado, Materiais, Anexos, Histórico) */}
      <OsDetailTabs order={order} onUpdateOrder={handleUpdateOrder} />
    </div>
  )
}
