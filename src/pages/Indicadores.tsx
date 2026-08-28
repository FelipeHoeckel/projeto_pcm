import React from 'react'
import { BarChart3, TrendingUp, Target, FileText, Activity, ArrowUpRight } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { MOCK_INDICATORS } from '@/data/mockData'

// Mini Sparkline SVG generator
const Sparkline: React.FC<{ data: number[]; color?: string }> = ({ data, color = '#3DD68C' }) => {
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const width = 120
  const height = 36
  const padding = 4

  const points = data
    .map((val, i) => {
      const x = padding + (i / (data.length - 1)) * (width - padding * 2)
      const y = height - padding - ((val - min) / range) * (height - padding * 2)
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      {data.map((val, i) => {
        const x = padding + (i / (data.length - 1)) * (width - padding * 2)
        const y = height - padding - ((val - min) / range) * (height - padding * 2)
        const isLast = i === data.length - 1
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={isLast ? 3.5 : 2}
            className={isLast ? 'fill-[#E63946]' : 'fill-muted-foreground'}
          />
        )
      })}
    </svg>
  )
}

export default function Indicadores() {
  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Indicadores"
        subtitle="KPIs e relatórios de desempenho"
        badgeText="Mês Atual"
      />

      {/* 2. Main Module Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#4DA3FF]/15 border border-[#4DA3FF]/30 text-[#4DA3FF] flex items-center justify-center shadow-md flex-shrink-0">
              <BarChart3 size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Métricas e Relatórios da Manutenção
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Em desenvolvimento
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Acompanhamento em tempo real dos indicadores de confiabilidade industrial conforme
                padrões Dicorpo.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            PRINCIPAIS INDICADORES
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<Target size={13} />}>
              MTBF
            </Chip>
            <Chip variant="default" icon={<Activity size={13} />}>
              MTTR
            </Chip>
            <Chip variant="default" icon={<TrendingUp size={13} />}>
              Disponibilidade
            </Chip>
            <Chip variant="outline" icon={<FileText size={13} />}>
              Custo de manutenção
            </Chip>
          </div>
        </div>

        {/* 4 Metric Cards with Sparklines */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Desempenho dos KPIs (Últimos 6 Meses)
            </h3>
            <span className="text-xs text-muted-foreground font-sans">
              Dados consolidados Planta 01
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MOCK_INDICATORS.map((metric) => (
              <div
                key={metric.id}
                className="p-4 rounded-lg border border-border bg-background/50 hover:bg-muted/20 transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-condensed font-bold text-base uppercase tracking-wide text-foreground">
                        {metric.code}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{metric.name}</span>
                    </div>
                    <div className="font-condensed text-3xl font-bold text-foreground mt-1">
                      {metric.value}
                    </div>
                  </div>

                  {/* Mini Sparkline */}
                  <div className="flex flex-col items-end">
                    <Sparkline data={metric.history} color="#3DD68C" />
                    <span className="text-[9px] text-muted-foreground uppercase font-mono mt-1">
                      6 meses
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px]">
                  <span className="text-[#3DD68C] font-semibold font-sans">{metric.trend}</span>
                  <span className="text-muted-foreground font-condensed uppercase tracking-wider">
                    {metric.target}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3.5 rounded-lg bg-muted/40 border border-border/60 text-xs text-muted-foreground flex items-center justify-between">
          <span className="font-sans">
            Exportação automática para relatórios gerenciais Dicorpo em PDF e Excel na próxima fase.
          </span>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold flex items-center gap-1">
            Métricas de Confiabilidade <ArrowUpRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
