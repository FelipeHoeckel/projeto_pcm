import React from 'react'
import { Wrench, PlusCircle, Clock, User, Filter, FileSpreadsheet } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { Chip } from '@/components/common/Chip'
import { MOCK_ORDERS_MODULE } from '@/data/mockData'

export default function OrdensDeServico() {
  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Ordens de Serviço"
        subtitle="Abertura, execução e histórico de OS"
        badgeText="12 Abertas"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30"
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
                  Gestão Completa das Ordens de Serviço da Planta
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Em desenvolvimento
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Controle do fluxo de manutenção corretiva, preventiva e preditiva com
                rastreabilidade total.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            MÓDULOS PREVISTOS NESTA ETAPA
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<PlusCircle size={13} />}>
              Abertura de OS
            </Chip>
            <Chip variant="default" icon={<Clock size={13} />}>
              Apontamento de serviços
            </Chip>
            <Chip variant="default" icon={<FileSpreadsheet size={13} />}>
              Histórico por equipamento
            </Chip>
            <Chip variant="outline" icon={<Filter size={13} />}>
              Filtro por linha / setor
            </Chip>
          </div>
        </div>

        {/* Mock Orders List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Ordens de Serviço em Aberto / Execução
            </h3>
            <span className="text-xs text-muted-foreground font-sans">
              Mostrando 3 registros de pré-visualização
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {MOCK_ORDERS_MODULE.map((order) => (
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
                      <strong className="text-foreground font-medium">{order.technician}</strong>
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

        {/* Footer info box */}
        <div className="p-3.5 rounded-lg bg-muted/40 border border-border/60 text-xs text-muted-foreground flex items-center justify-between">
          <span className="font-sans">
            Dados mockados para validação da identidade visual e fluxo do usuário.
          </span>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold">
            Dicorpo PCM v0.1
          </span>
        </div>
      </div>
    </div>
  )
}
