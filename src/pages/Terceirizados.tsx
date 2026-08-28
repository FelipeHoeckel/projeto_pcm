import React from 'react'
import {
  Users,
  Plus,
  Phone,
  CheckCircle2,
  FileText,
  Star,
  ShieldAlert,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { MOCK_CONTRACTORS } from '@/data/mockData'
import { cn } from '@/lib/utils'

export default function Terceirizados() {
  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Terceirizados"
        subtitle="Gestão de prestadores de serviço, empresas homologadas e contratos"
        badgeText="4 Empresas Cadastradas"
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
          >
            <Plus size={15} />
            Homologar Prestador
          </button>
        }
      />

      {/* 2. Main Module Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] flex items-center justify-center shadow-md flex-shrink-0">
              <Users size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Controle de Prestadores de Serviço e Especialistas
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Módulo 5 • Shell Ativo
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Acompanhamento de contratos técnicos, ordens terceirizadas, qualificações NR e
                avaliação de desempenho.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            RECURSOS DO MÓDULO TERCEIRIZADOS
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<Users size={13} />}>
              Cadastro & Homologação
            </Chip>
            <Chip variant="default" icon={<FileText size={13} />}>
              Contratos & SLA
            </Chip>
            <Chip variant="default" icon={<ShieldAlert size={13} />}>
              Documentação de Segurança (NRs)
            </Chip>
            <Chip variant="outline" icon={<Star size={13} />}>
              Avaliação de Desempenho
            </Chip>
          </div>
        </div>

        {/* Contractors Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Prestadores Credenciados para a Planta Dicorpo
            </h3>
            <span className="text-xs text-muted-foreground font-sans">4 contratos cadastrados</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MOCK_CONTRACTORS.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-lg border border-border bg-background/50 hover:bg-muted/30 transition-all flex flex-col justify-between gap-3 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div>
                      <h4 className="font-condensed font-bold text-base text-foreground group-hover:text-[#E63946] transition-colors">
                        {c.company}
                      </h4>
                      <p className="text-xs text-muted-foreground font-sans">{c.specialty}</p>
                    </div>

                    <span
                      className={cn(
                        'text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded',
                        c.status === 'Homologado'
                          ? 'bg-[#3DD68C]/15 text-[#3DD68C]'
                          : 'bg-[#FFB020]/15 text-[#FFB020]',
                      )}
                    >
                      {c.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground font-sans my-2">
                    <div className="flex items-center gap-1.5">
                      <Phone size={13} className="text-muted-foreground/70" />
                      <span>{c.phone}</span>
                    </div>
                    <span>•</span>
                    <span>Contato: {c.contactName}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1 text-[#FFB020] font-semibold">
                    <Star size={13} className="fill-[#FFB020]" />
                    <span>{c.rating} / 5.0</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span>
                      OS ativas: <strong className="text-foreground">{c.activeContracts}</strong>
                    </span>
                    <span>•</span>
                    <span>Último serviço: {c.lastService}</span>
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
              <strong>Área de encaixe futuro:</strong> portal do prestador externo, anexação de
              laudos técnicos assinados e controle de permissão de trabalho em altura/espaço
              confinado.
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold whitespace-nowrap flex items-center gap-1">
            Gestão de Terceiros <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
