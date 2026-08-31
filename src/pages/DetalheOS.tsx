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
  Calendar as CalendarIcon,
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
    if (!id) return
    const found = MOCK_WORK_ORDERS.find(
      (o) => o.id === id || o.code.toLowerCase() === id.toLowerCase(),
    )
    if (found) {
      setOrder(found)
    }
  }, [id])

  if (!order) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/chamados-os')}
            className="p-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-muted"
          >
            <ArrowLeft size={18} />
          </button>
          <PageHeader
            title="Ordem de Serviço Não Encontrada"
            subtitle="A OS solicitada não existe ou foi removida."
          />
        </div>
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

  const getOriginLabel = () => {
    switch (order.origin) {
      case 'ativo_recorrente':
        return 'Programação no Ativo (Recorrente)'
      case 'preventiva_programada':
        return 'Preventiva Programada'
      case 'preditiva_programada':
        return 'Preditiva Programada'
      case 'manual':
      default:
        return 'Abertura Manual'
    }
  }

  const handleStatusChange = (newStatus: OSStatus) => {
    setIsChangingStatus(true)
    setTimeout(() => {
      const updatedOrder: WorkOrder = {
        ...order,
        status: newStatus,
        isOverdue: newStatus === 'Concluída' ? false : order.isOverdue,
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
            author: 'Você (Operador PCM)',
            authorRole: 'PCM Dicorpo',
            action: `Mudança de Status para ${newStatus}`,
            details: `Status alterado manualmente na página de detalhes da OS.`,
            previousStatus: order.status,
            nextStatus: newStatus,
          },
          ...order.history,
        ],
      }
      setOrder(updatedOrder)
      setIsChangingStatus(false)
      toast({
        title: 'Status atualizado com sucesso!',
        description: `A OS ${order.code} agora está com o status "${newStatus}".`,
      })
    }, 400)
  }

  const handleUpdateOrder = (updated: WorkOrder) => {
    setOrder(updated)
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in pb-16">
      {/* Top Bar Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/60">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-muted transition-colors border border-border/50"
            title="Voltar"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-heading font-black tracking-tight text-foreground font-mono">
                {order.code}
              </h1>
              <StatusBadge status={order.status} />
              <PriorityBadge priority={order.priority} />
              {isCritical && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 text-xs font-condensed font-bold uppercase tracking-wider">
                  <Flame size={12} />
                  Crítica
                </span>
              )}
              {isPreventiva && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 text-xs font-condensed font-bold uppercase tracking-wider">
                  <ShieldCheck size={12} />
                  Preventiva
                </span>
              )}
              {isPreditiva && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#4DA3FF]/15 text-[#4DA3FF] border border-[#4DA3FF]/30 text-xs font-condensed font-bold uppercase tracking-wider">
                  <Activity size={12} />
                  Preditiva
                </span>
              )}
              {isFromAsset && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/30 text-xs font-condensed font-bold uppercase tracking-wider">
                  <Cpu size={12} />
                  Programação no Ativo
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Criada em {order.openedAt} • Solicitante: {order.requester} ({order.requesterSector})
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to="/calendario"
            className="px-3 py-2 rounded-lg bg-[#E63946]/10 hover:bg-[#E63946]/20 text-[#FF5A67] border border-[#E63946]/30 text-xs font-condensed font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
          >
            <CalendarIcon size={14} />
            Ver no Calendário Operacional
          </Link>
          <button
            onClick={() => window.print()}
            className="px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
          >
            <Printer size={14} />
            Imprimir OS
          </button>
        </div>
      </div>

      {/* Programmed Origin / Asset Recurring Maintenance Banner */}
      {isProgrammed && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-[#3DD68C]/15 via-[#3DD68C]/10 to-transparent border border-[#3DD68C]/40 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm animate-in fade-in">
          <div className="flex items-start sm:items-center gap-3">
            <div
              className={cn(
                'w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border',
                isPreditiva
                  ? 'bg-[#4DA3FF]/20 border-[#4DA3FF]/40 text-[#4DA3FF]'
                  : 'bg-[#3DD68C]/20 border-[#3DD68C]/40 text-[#3DD68C]',
              )}
            >
              {isPreditiva ? <Activity size={22} /> : <ShieldCheck size={22} />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={cn(
                    'text-xs font-condensed font-bold uppercase tracking-wider',
                    isPreditiva ? 'text-[#4DA3FF]' : 'text-[#3DD68C]',
                  )}
                >
                  {isFromAsset
                    ? '⚡ OS Gerada Automaticamente por Programação no Ativo'
                    : `Ordem de Serviço ${order.type} Programada`}
                </span>
                {order.programmedDetails?.frequency && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-background/80 text-foreground border border-border">
                    Periodicidade: {order.programmedDetails.frequency}
                  </span>
                )}
                <Link
                  to={`/equipamentos?search=${encodeURIComponent(order.equipmentCode)}`}
                  className="text-[11px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 hover:bg-purple-500/30 inline-flex items-center gap-1 transition-colors"
                >
                  <Cpu size={11} />
                  Ver no Ativo ({order.equipmentCode})
                </Link>
              </div>
              <h3 className="font-heading font-bold text-base text-foreground mt-0.5">
                {order.programmedDetails?.planTitle ||
                  `${order.type} Recorrente — ${order.equipment}`}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Responsável Técnico:{' '}
                <strong className="text-foreground">
                  {order.programmedDetails?.responsible ||
                    order.technician ||
                    'Equipe Especialista'}
                </strong>
                {order.programmedDetails?.lastExecution && (
                  <>
                    {' • '}Última Execução:{' '}
                    <strong className="text-foreground">
                      {order.programmedDetails.lastExecution}
                    </strong>
                  </>
                )}
                {order.programmedDetails?.nextExecution && (
                  <>
                    {' • '}Ciclo Previsto:{' '}
                    <strong className="text-foreground">
                      {order.programmedDetails.nextExecution}
                    </strong>
                  </>
                )}
              </p>
            </div>
          </div>

          {order.programmedDetails?.technicalNotes && (
            <div className="md:max-w-xs text-xs bg-background/80 p-2.5 rounded-lg border border-border/80">
              <span className="font-condensed font-bold uppercase text-[10px] text-muted-foreground block mb-0.5">
                Notas Técnicas / Parâmetros
              </span>
              <p className="line-clamp-2 text-foreground font-mono text-[11px]">
                {order.programmedDetails.technicalNotes}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Third-Party Service Banner (Prominent highlight if applicable) */}
      {isThirdParty && (
        <div className="p-4 rounded-xl bg-[#FFB020]/10 border border-[#FFB020]/30 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FFB020]/20 border border-[#FFB020]/40 flex items-center justify-center text-[#FFB020] shrink-0">
              <Building2 size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-condensed font-bold uppercase tracking-wider text-[#FFB020]">
                  Atendimento Externo • Serviço de Terceiros
                </span>
                {order.thirdPartyDetails?.contractNumber && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30 font-semibold">
                    Contrato: {order.thirdPartyDetails.contractNumber}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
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
        </div>
      )}

      {/* Quick Overview Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Equipamento */}
        <div className="p-4 rounded-xl bg-card border border-border space-y-1">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground">
            Equipamento / Local
          </span>
          <p className="font-heading font-bold text-sm text-foreground">{order.equipment}</p>
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <span className="px-1.5 py-0.5 rounded bg-muted text-foreground">
              {order.equipmentCode}
            </span>
            <span>{order.sector}</span>
          </div>
        </div>

        {/* Tipo e Categoria */}
        <div className="p-4 rounded-xl bg-card border border-border space-y-1">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground">
            Tipo de Atendimento & Origem
          </span>
          <p className="font-heading font-bold text-sm text-foreground">{order.type}</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <span>{order.category}</span>
            <span>•</span>
            <span
              className={cn(
                'font-condensed font-bold uppercase text-[10px] px-1.5 py-0.2 rounded',
                isFromAsset
                  ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                  : isPreventiva
                    ? 'bg-[#3DD68C]/15 text-[#3DD68C]'
                    : isPreditiva
                      ? 'bg-[#4DA3FF]/15 text-[#4DA3FF]'
                      : 'bg-muted text-foreground',
              )}
            >
              {getOriginLabel()}
            </span>
          </p>
        </div>

        {/* Técnico / Responsável */}
        <div className="p-4 rounded-xl bg-card border border-border space-y-1">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground">
            Técnico / Executante
          </span>
          <p className="font-heading font-bold text-sm text-foreground">
            {order.technician || 'Aguardando Atribuição'}
          </p>
          <p className="text-xs text-muted-foreground">
            {order.scheduledFor
              ? `Agendamento: ${order.scheduledFor}`
              : 'Tempo corrido: ' + order.relativeTime}
          </p>
        </div>

        {/* Timer / Apontamento de Tempo */}
        <div className="p-4 rounded-xl bg-card border border-border flex flex-col justify-between">
          <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground">
            Controle de Execução
          </span>
          <div className="mt-2 flex flex-col justify-center">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-[#E63946]" />
              <span className="font-mono font-bold text-base text-foreground">
                {Math.floor(order.totalTimeMinutes / 60)}h {order.totalTimeMinutes % 60}min
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground mt-1">
              {order.timeEntries.length} apontamentos registrados
            </span>
          </div>
        </div>
      </div>

      {/* Main OS Workflow Details Tabs (Evidências, Peças, Apontamento de Horas, Histórico) */}
      <OsDetailTabs order={order} onUpdateOrder={handleUpdateOrder} />
    </div>
  )
}
