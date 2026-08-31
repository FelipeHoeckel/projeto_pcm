import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  FileText,
  Factory,
  Building2,
  Calendar,
  ShoppingCart,
  Boxes,
  HelpCircle,
  FileDown,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { RelatorioEquipamentosView } from '@/components/relatorios/RelatorioEquipamentosView'
import { RelatorioSetoresView } from '@/components/relatorios/RelatorioSetoresView'
import { RelatorioCalendarioView } from '@/components/relatorios/RelatorioCalendarioView'
import { RelatorioComprasView } from '@/components/relatorios/RelatorioComprasView'
import { RelatorioEstoqueView } from '@/components/relatorios/RelatorioEstoqueView'
import { ReportType } from '@/data/relatoriosService'
import { cn } from '@/lib/utils'

export default function RelatoriosPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabFromUrl = (searchParams.get('tab') as ReportType) || 'equipamentos'

  const [activeTab, setActiveTab] = useState<ReportType>(
    ['equipamentos', 'setores', 'calendario', 'compras', 'estoque'].includes(tabFromUrl)
      ? tabFromUrl
      : 'equipamentos',
  )

  // Sync state if URL searchParam changes
  useEffect(() => {
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl)
    }
  }, [tabFromUrl])

  const handleTabChange = (tabId: ReportType) => {
    setActiveTab(tabId)
    setSearchParams({ tab: tabId })
  }

  // Params passed from other modules (e.g. equipmentId, sector, etc.)
  const equipmentIdParam = searchParams.get('equipmentId') || searchParams.get('code') || 'all'
  const sectorParam = searchParams.get('sector') || 'all'
  const periodParam = (searchParams.get('period') as 'dia' | 'semana' | 'mes' | 'todos') || 'mes'
  const originParam =
    (searchParams.get('origin') as 'all' | 'estoque_minimo' | 'os_em_andamento') || 'all'

  const reportTabs = [
    {
      id: 'equipamentos' as ReportType,
      label: 'Equipamentos & Ativos',
      icon: Factory,
      description: 'Ativos, modelos, peças sobressalentes e histórico de OS',
    },
    {
      id: 'setores' as ReportType,
      label: 'Setores Fabris',
      icon: Building2,
      description: 'Distribuição de OS atendidas, em andamento e abertas por setor',
    },
    {
      id: 'calendario' as ReportType,
      label: 'Calendário & Planejamento',
      icon: Calendar,
      description: 'Programação de intervenções com filtros por dia, semana e mês',
    },
    {
      id: 'compras' as ReportType,
      label: 'Necessidade de Compras',
      icon: ShoppingCart,
      description: 'Peças para reposição de estoque mínimo e compras vinculadas a OS',
    },
    {
      id: 'estoque' as ReportType,
      label: 'Inventário de Estoque',
      icon: Boxes,
      description: 'Relação integral de peças, níveis de segurança e almoxarifado',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Área de Relatórios */}
      <PageHeader
        badgeText="Módulo Central de Relatórios"
        title="Relatórios e Documentos Gerenciais"
        subtitle="Emissão oficial de relatórios técnicos, indicadores operacionais e exportação em formato PDF padronizado para auditorias e gestão da manutenção."
      />

      {/* Tabs de Seleção de Relatórios em Layout Industrial */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {reportTabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={cn(
                'flex flex-col items-start p-3.5 rounded-xl border text-left transition-all duration-150 relative overflow-hidden group',
                isActive
                  ? 'bg-card border-[#E63946] shadow-sm ring-1 ring-[#E63946]/30'
                  : 'bg-card/60 hover:bg-card border-border/80 hover:border-border text-muted-foreground',
              )}
            >
              {isActive && <div className="absolute top-0 left-0 right-0 h-1 bg-[#E63946]" />}
              <div className="flex items-center justify-between w-full mb-2">
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
                    isActive
                      ? 'bg-[#E63946]/10 text-[#E63946]'
                      : 'bg-muted text-muted-foreground group-hover:text-foreground',
                  )}
                >
                  <Icon size={16} />
                </div>
                {isActive && (
                  <span className="flex h-2 w-2 rounded-full bg-[#E63946] ring-4 ring-[#E63946]/20" />
                )}
              </div>

              <div className="space-y-0.5">
                <span
                  className={cn(
                    'font-condensed font-bold uppercase tracking-wider text-xs block',
                    isActive
                      ? 'text-foreground'
                      : 'text-muted-foreground group-hover:text-foreground',
                  )}
                >
                  {tab.label}
                </span>
                <p className="text-[10px] text-muted-foreground line-clamp-2 leading-tight">
                  {tab.description}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Renderização do Relatório Selecionado com seus Filtros Prévios */}
      <div className="min-h-[500px]">
        {activeTab === 'equipamentos' && (
          <RelatorioEquipamentosView
            key={`eq-${equipmentIdParam}-${sectorParam}`}
            initialEquipmentId={equipmentIdParam}
            initialSector={sectorParam}
          />
        )}

        {activeTab === 'setores' && (
          <RelatorioSetoresView key={`sec-${sectorParam}`} initialSectorName={sectorParam} />
        )}

        {activeTab === 'calendario' && (
          <RelatorioCalendarioView key={`cal-${periodParam}`} initialPeriodType={periodParam} />
        )}

        {activeTab === 'compras' && (
          <RelatorioComprasView key={`cmp-${originParam}`} initialOrigin={originParam} />
        )}

        {activeTab === 'estoque' && <RelatorioEstoqueView key="est-view" />}
      </div>
    </div>
  )
}
