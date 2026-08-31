import React from 'react'
import {
  FileBarChart,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Activity,
  Target,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { MOCK_REPORTS, MOCK_INDICATORS } from '@/data/mockData'
import { masterDataStore } from '@/data/masterDataStore'
import { RequesterStatusBadge } from '@/components/common/RequesterStatusBadge'
import { useToast } from '@/hooks/use-toast'
import { Users, UserCheck, Shield } from 'lucide-react'

export default function Relatorios() {
  const { toast } = useToast()

  const handleDownload = (title: string, type: string) => {
    toast({
      title: `Download Iniciado (${type})`,
      description: `Gerando arquivo para "${title}".`,
    })
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Relatórios"
        subtitle="Métricas de confiabilidade, relatórios gerenciais e exportações de dados"
        badgeText="Gerador Analítico"
        actions={
          <button
            type="button"
            onClick={() =>
              toast({
                title: 'Exportação em Lote',
                description: 'Compilando dados de todos os setores...',
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
          >
            <Download size={15} />
            Exportar Fechamento do Mês
          </button>
        }
      />

      {/* 2. Main Module Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] flex items-center justify-center shadow-md flex-shrink-0">
              <FileBarChart size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Central de Relatórios, KPIs e Auditoria Dicorpo
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Módulo 8 • Shell Ativo
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Geração sob demanda de laudos de MTBF, MTTR, disponibilidade global, balanço de
                custos e aderência a preventivas.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            RECURSOS DO MÓDULO RELATÓRIOS
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<FileBarChart size={13} />}>
              Relatório MTBF / MTTR
            </Chip>
            <Chip variant="default" icon={<FileSpreadsheet size={13} />}>
              Exportação para Excel (.XLSX)
            </Chip>
            <Chip variant="default" icon={<FileText size={13} />}>
              Laudo em PDF Assinado
            </Chip>
            <Chip variant="outline" icon={<Calendar size={13} />}>
              Agendamento Automático por E-mail
            </Chip>
          </div>
        </div>

        {/* Mini KPI summary */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Resumo dos Indicadores Principais
            </h3>
            <span className="text-xs text-muted-foreground font-sans">
              Consolidado Planta 01 Dicorpo
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {MOCK_INDICATORS.map((metric) => (
              <div
                key={metric.id}
                className="p-3.5 rounded-lg border border-border bg-background/50 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-condensed font-bold text-xs uppercase tracking-wider text-muted-foreground">
                    {metric.code}
                  </span>
                  <span className="text-[10px] text-[#3DD68C] font-semibold">{metric.trend}</span>
                </div>
                <div className="font-condensed text-2xl font-bold text-foreground">
                  {metric.value}
                </div>
                <div className="text-[10px] text-muted-foreground font-sans truncate">
                  {metric.target}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reports Archive Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Relatórios Emitidos Recentemente
            </h3>
            <span className="text-xs text-muted-foreground font-sans">
              4 documentos disponíveis
            </span>
          </div>

          <div className="space-y-2.5">
            {MOCK_REPORTS.map((rep) => (
              <div
                key={rep.id}
                className="p-3.5 rounded-lg border border-border bg-background/60 hover:bg-muted/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted border border-border flex items-center justify-center flex-shrink-0 text-foreground font-bold font-condensed">
                    {rep.type === 'PDF' ? (
                      <span className="text-[#E63946]">PDF</span>
                    ) : (
                      <span className="text-[#3DD68C]">XLS</span>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-foreground text-sm group-hover:text-[#E63946] transition-colors">
                        {rep.title}
                      </span>
                      <span className="text-[10px] font-condensed uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground">
                        {rep.category}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground font-sans flex items-center gap-2 mt-0.5">
                      <span>Período: {rep.period}</span>
                      <span>•</span>
                      <span>Gerado por: {rep.author}</span>
                      <span>•</span>
                      <span className="font-mono text-[11px]">{rep.size}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDownload(rep.title, rep.type)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold font-condensed uppercase tracking-wider transition-colors self-end sm:self-center min-h-[32px] touch-manipulation"
                >
                  <Download size={13} />
                  Baixar {rep.type}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Audit & Requester Reference Section for Reports */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Users size={15} className="text-[#E63946]" />
                Volume de Chamados por Solicitante & Vínculo de Usuário
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Rastreamento analítico de solicitações para emissão de relatórios de produtividade
              </p>
            </div>
            <a
              href="/cadastros?tab=solicitantes"
              className="text-xs text-[#E63946] font-semibold hover:underline font-condensed uppercase tracking-wider hidden sm:inline"
            >
              Gerenciar Solicitantes →
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {masterDataStore
              .getRequesters()
              .slice(0, 4)
              .map((req, idx) => (
                <div
                  key={req.id}
                  className="p-3.5 rounded-lg border border-border bg-background/50 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono font-bold text-[#E63946] text-xs">{req.code}</span>
                    <RequesterStatusBadge status={req.status} showIcon={false} />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground text-xs">{req.name}</div>
                    <div className="text-[11px] text-muted-foreground">{req.sectorName}</div>
                    {req.linkedUserName && (
                      <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1 font-mono">
                        <Shield size={10} className="text-[#3DD68C]" />
                        <span>{req.linkedUserName}</span>
                      </div>
                    )}
                  </div>
                  <div className="pt-1.5 border-t border-border flex items-center justify-between text-[10px] text-muted-foreground font-mono">
                    <span>OSs Abertas</span>
                    <strong className="text-foreground">{[8, 5, 12, 3][idx % 4]} chamados</strong>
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
              <strong>Área de encaixe futuro:</strong> construtor visual de dashboards
              personalizados com filtros dinâmicos de período, linha e equipamento.
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold whitespace-nowrap flex items-center gap-1">
            Módulo Relatórios <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
