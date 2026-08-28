import React from 'react'
import {
  ShieldCheck,
  Plus,
  CheckCircle2,
  Calendar,
  Clock,
  AlertCircle,
  FileSpreadsheet,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { MOCK_PREVENTIVE_PLANS } from '@/data/mockData'
import { cn } from '@/lib/utils'

export default function Preventivas() {
  const getStatusBadge = (status: 'Em Dia' | 'Próximo do Vencimento' | 'Atrasado') => {
    switch (status) {
      case 'Atrasado':
        return (
          <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
            Atrasado
          </span>
        )
      case 'Próximo do Vencimento':
        return (
          <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
            Atenção / Próximo
          </span>
        )
      case 'Em Dia':
        return (
          <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C]">
            Em Dia
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Preventivas"
        subtitle="Planos sistemáticos de manutenção, lubrificação e rotinas programadas"
        badgeText="4 Planos Ativos"
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
          >
            <Plus size={15} />
            Novo Plano Preventivo
          </button>
        }
      />

      {/* 2. Main Module Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] flex items-center justify-center shadow-md flex-shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Planos Periódicos de Manutenção & Lubrificação
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Módulo 6 • Shell Ativo
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Automação de geração de OS preventivas com base em horímetro, calendário ou
                contadores de ciclo de produção.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            RECURSOS DO MÓDULO PREVENTIVAS
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<ShieldCheck size={13} />}>
              Geração Automática de OS
            </Chip>
            <Chip variant="default" icon={<Calendar size={13} />}>
              Disparo por Horímetro / Tempo
            </Chip>
            <Chip variant="default" icon={<FileSpreadsheet size={13} />}>
              Checklists Digitais Padronizados
            </Chip>
            <Chip variant="outline" icon={<CheckCircle2 size={13} />}>
              Histórico de Cumprimento de Plano
            </Chip>
          </div>
        </div>

        {/* Preventive Plans List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Planos Sistemáticos em Execução (Planta Dicorpo)
            </h3>
            <span className="text-xs text-muted-foreground font-sans">4 planos cadastrados</span>
          </div>

          <div className="space-y-3">
            {MOCK_PREVENTIVE_PLANS.map((plan) => (
              <div
                key={plan.id}
                className="p-4 rounded-lg border border-border bg-background/50 hover:bg-muted/30 transition-all flex flex-col gap-3 group"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-muted text-foreground group-hover:text-[#E63946] group-hover:bg-[#E63946]/10 transition-colors">
                      {plan.code}
                    </span>
                    <span className="font-condensed font-bold text-base text-foreground">
                      {plan.title}
                    </span>
                    <span className="text-xs text-muted-foreground">[{plan.frequency}]</span>
                  </div>

                  <div>{getStatusBadge(plan.status)}</div>
                </div>

                <div className="text-xs text-foreground/90 font-sans">
                  <strong>Máquina:</strong> {plan.equipment}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-border/40 text-[11px] text-muted-foreground font-sans">
                  <div className="flex items-center gap-3">
                    <span>
                      Equipe: <strong className="text-foreground">{plan.assignedTeam}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Itens no Checklist:{' '}
                      <strong className="text-foreground">{plan.checklistCount}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span>Última: {plan.lastExecuted}</span>
                    <span>•</span>
                    <span className="text-[#E63946] font-semibold">Próxima: {plan.nextDue}</span>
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
              <strong>Área de encaixe futuro:</strong> preenchimento de checklist direto no
              tablet/mobile do técnico com fotos de não conformidade e assinatura digital.
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold whitespace-nowrap flex items-center gap-1">
            Planos Preventivos <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
