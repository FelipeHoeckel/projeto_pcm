import React from 'react'
import {
  Package,
  Plus,
  AlertTriangle,
  ArrowDownUp,
  Search,
  Filter,
  CheckCircle2,
  Sparkles,
  Layers,
  ArrowRight,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { MOCK_STOCK_ITEMS } from '@/data/mockData'
import { cn } from '@/lib/utils'

export default function Estoque() {
  const getStatusBadge = (status: 'normal' | 'low' | 'critical') => {
    switch (status) {
      case 'critical':
        return (
          <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
            Estoque Crítico
          </span>
        )
      case 'low':
        return (
          <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
            Abaixo do Mínimo
          </span>
        )
      case 'normal':
        return (
          <span className="font-condensed text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C]">
            Em Nível Normal
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Estoque"
        subtitle="Almoxarifado de peças, sobressalentes e insumos de manutenção"
        badgeText="3 Alertas de Reposição"
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
          >
            <Plus size={15} />
            Entrada de Peça
          </button>
        }
      />

      {/* 2. Main Module Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] flex items-center justify-center shadow-md flex-shrink-0">
              <Package size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Gestão do Almoxarifado e Controle de Sobressalentes
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Módulo 4 • Shell Ativo
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Rastreamento de níveis de estoque, ponto de pedido automático e baixa vinculada às
                OS.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            RECURSOS DO MÓDULO ESTOQUE
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<Package size={13} />}>
              Catálogo de Peças (BOM)
            </Chip>
            <Chip variant="default" icon={<AlertTriangle size={13} />}>
              Ponto de Reposição
            </Chip>
            <Chip variant="default" icon={<ArrowDownUp size={13} />}>
              Movimentação e Baixas por OS
            </Chip>
            <Chip variant="outline" icon={<Filter size={13} />}>
              Localização física (Prateleiras)
            </Chip>
          </div>
        </div>

        {/* Stock Items Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Sobressalentes Cadastrados (Amostra Almoxarifado)
            </h3>
            <span className="text-xs text-muted-foreground font-sans">
              5 itens em monitoramento
            </span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-muted/60 text-muted-foreground font-condensed uppercase tracking-wider text-[11px] border-b border-border">
                  <th className="p-3">Código</th>
                  <th className="p-3">Descrição do Item</th>
                  <th className="p-3">Categoria</th>
                  <th className="p-3">Qtd Atual</th>
                  <th className="p-3">Qtd Mínima</th>
                  <th className="p-3">Localização</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Última Entrada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-sans">
                {MOCK_STOCK_ITEMS.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-muted/30 transition-colors duration-150 group"
                  >
                    <td className="p-3 font-mono font-bold text-foreground">
                      <span className="px-2 py-0.5 rounded bg-muted text-foreground group-hover:text-[#E63946] group-hover:bg-[#E63946]/10 transition-colors">
                        {item.code}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-foreground">{item.name}</td>
                    <td className="p-3 text-muted-foreground">{item.category}</td>
                    <td className="p-3 font-mono font-bold text-foreground">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="p-3 font-mono text-muted-foreground">
                      {item.minQuantity} {item.unit}
                    </td>
                    <td className="p-3 text-muted-foreground">{item.location}</td>
                    <td className="p-3">{getStatusBadge(item.status)}</td>
                    <td className="p-3 text-right text-muted-foreground font-mono">
                      {item.lastRestock}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Future Hook Info */}
        <div className="p-4 rounded-lg bg-muted/40 border border-border/80 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#E63946]" />
            <span className="font-sans">
              <strong>Área de encaixe futuro:</strong> integração com compras automáticas, leitor de
              código de barras para baixa e vínculo direto com a lista BOM dos equipamentos.
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold whitespace-nowrap flex items-center gap-1">
            Almoxarifado Dicorpo <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
