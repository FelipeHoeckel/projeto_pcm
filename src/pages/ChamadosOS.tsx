import React from 'react'
import {
  Wrench,
  PlusCircle,
  Clock,
  User,
  Filter,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { Chip } from '@/components/common/Chip'
import { MOCK_RECENT_OS } from '@/data/mockData'
import { useToast } from '@/hooks/use-toast'

export default function ChamadosOS() {
  const { toast } = useToast()

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Chamados / OS"
        subtitle="Abertura, execução, apontamento de horas e histórico de ordens de serviço"
        badgeText="12 Abertas"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                toast({
                  title: 'Abertura de Chamado',
                  description: 'Novo chamado/OS pronto para preenchimento de tag e sintoma.',
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
            >
              <PlusCircle size={15} />
              Nova Ordem de Serviço
            </button>
          </div>
        }
      />

      {/* 2. Main Module Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header with Wrench Icon in Red Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63946] text-white flex items-center justify-center shadow-md shadow-[#E63946]/25 flex-shrink-0">
              <Wrench size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Gestão Completa de Chamados e Ordens de Serviço
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Módulo 2 • Shell Ativo
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Acompanhamento em tempo real desde a solicitação inicial até o encerramento com
                laudo técnico.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            RECURSOS DO MÓDULO CHAMADOS / OS
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<PlusCircle size={13} />}>
              Abertura rápida pelo operador
            </Chip>
            <Chip variant="default" icon={<Clock size={13} />}>
              Apontamento de horas & técnicos
            </Chip>
            <Chip variant="default" icon={<FileSpreadsheet size={13} />}>
              Baixa de peças do almoxarifado
            </Chip>
            <Chip variant="outline" icon={<Filter size={13} />}>
              Filtro por prioridade / linha
            </Chip>
          </div>
        </div>

        {/* Mock Orders List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Ordens de Serviço em Aberto / Execução (Planta Dicorpo)
            </h3>
            <span className="text-xs text-muted-foreground font-sans">5 registros em destaque</span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {MOCK_RECENT_OS.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-lg border border-border bg-background/60 hover:bg-muted/30 transition-all duration-150 flex flex-col gap-3 group"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-condensed font-bold text-base text-foreground group-hover:text-[#E63946] transition-colors">
                      {order.code}
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">
                      • {order.equipment}
                    </span>
                    <span className="text-[11px] font-mono text-muted-foreground/70 px-1.5 py-0.5 rounded bg-muted">
                      {order.equipmentCode}
                    </span>
                    <span className="text-xs text-muted-foreground/70">[{order.sector}]</span>
                    {order.type && (
                      <span className="text-[10px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded bg-muted text-foreground">
                        {order.type}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <PriorityBadge priority={order.priority} />
                    <StatusBadge status={order.status} />
                  </div>
                </div>

                <p className="text-xs text-foreground/90 font-sans leading-relaxed">
                  {order.description}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-border/40 text-[11px] text-muted-foreground font-sans">
                  <div className="flex items-center gap-2">
                    <User size={13} className="text-muted-foreground/70" />
                    <span>
                      Responsável:{' '}
                      <strong className="text-foreground font-medium">
                        {order.technician || 'Pendente de atribuição'}
                      </strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span>Abertura: {order.openedAt}</span>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-[#E63946] font-medium">{order.relativeTime}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Future Hook Info */}
        <div className="p-4 rounded-lg bg-muted/40 border border-border/80 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#E63946]" />
            <span className="font-sans">
              <strong>Área de encaixe futuro:</strong> fluxo kanban de ordens, captura de fotos com
              evidência de falha e fechamento de OS com assinatura biométrica.
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold whitespace-nowrap flex items-center gap-1">
            Módulo Chamados / OS <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
