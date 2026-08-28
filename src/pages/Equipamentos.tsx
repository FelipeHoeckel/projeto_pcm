import React from 'react'
import { Factory, Plus, Sparkles, SlidersHorizontal, ArrowUpRight } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { Chip } from '@/components/common/Chip'
import { MOCK_EQUIPMENT_LIST } from '@/data/mockData'

export default function Equipamentos() {
  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Equipamentos"
        subtitle="Cadastro e plano de manutenção"
        badgeText="Ativos Planta 01"
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm"
          >
            <Plus size={15} />
            Novo Equipamento
          </button>
        }
      />

      {/* 2. Main Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#171A1F] border-2 border-[#E63946] text-[#E63946] flex items-center justify-center shadow-md flex-shrink-0">
              <Factory size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Cadastro de Máquinas, Planos de Manutenção e Lista de Peças
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Em desenvolvimento
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Árvore de ativos industriais, especificações técnicas, planos de lubrificação e
                lista de sobressalentes (BOM).
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            RECURSOS EM CONSTRUÇÃO
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<Sparkles size={13} />}>
              Cadastro de máquinas
            </Chip>
            <Chip variant="default" icon={<SlidersHorizontal size={13} />}>
              Plano de manutenção
            </Chip>
            <Chip variant="default">Lista de peças — BOM</Chip>
            <Chip variant="outline">Histórico de intervenções</Chip>
          </div>
        </div>

        {/* Mini Table of Equipment */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Amostra da Base de Equipamentos (Dicorpo)
            </h3>
            <span className="text-xs text-muted-foreground font-sans">3 ativos monitorados</span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-muted/60 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] border-b border-border">
                  <th className="p-3">Código / Tag</th>
                  <th className="p-3">Nome da Máquina</th>
                  <th className="p-3">Setor Operacional</th>
                  <th className="p-3">Criticidade</th>
                  <th className="p-3">Disponibilidade</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Próxima Manut.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-sans">
                {MOCK_EQUIPMENT_LIST.map((eq) => (
                  <tr
                    key={eq.id}
                    className="hover:bg-muted/30 transition-colors duration-150 group"
                  >
                    <td className="p-3 font-mono font-bold text-foreground">
                      <span className="px-2 py-0.5 rounded bg-muted/80 text-foreground group-hover:bg-[#E63946]/15 group-hover:text-[#E63946] transition-colors">
                        {eq.code}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-foreground">{eq.name}</td>
                    <td className="p-3 text-muted-foreground">{eq.sector}</td>
                    <td className="p-3">
                      <PriorityBadge priority={eq.criticality} />
                    </td>
                    <td className="p-3">
                      <span
                        className={`font-condensed font-bold text-sm ${
                          eq.availability >= 85
                            ? 'text-[#3DD68C]'
                            : eq.availability >= 70
                              ? 'text-[#FFB020]'
                              : 'text-[#FF5A67]'
                        }`}
                      >
                        {eq.availability}%
                      </span>
                    </td>
                    <td className="p-3">
                      <StatusBadge status={eq.status} />
                    </td>
                    <td className="p-3 text-right text-muted-foreground font-mono">
                      {eq.nextScheduled}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3.5 rounded-lg bg-muted/40 border border-border/60 text-xs text-muted-foreground flex items-center justify-between">
          <span className="font-sans">
            Mapeamento de 24 ativos industriais previsto para a próxima fase.
          </span>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold flex items-center gap-1">
            Dicorpo Planta 01 <ArrowUpRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
