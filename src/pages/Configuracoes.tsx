import React from 'react'
import { Settings, Palette, Clock, Sliders, CheckCircle2, Shield, Layers } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { useTheme } from '@/context/ThemeContext'

export default function Configuracoes() {
  const { theme, setTheme, isDark } = useTheme()

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Configurações"
        subtitle="Preferências do sistema e identidade visual"
        badgeText="Geral"
      />

      {/* 2. Main Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-muted border border-border text-foreground flex items-center justify-center shadow-md flex-shrink-0">
              <Settings size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Preferências da Plataforma e Usuários
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                  Sistema v0.1.0
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Ajustes visuais, unidades métricas de tempo/temperatura e parametrização dos turnos
                da fábrica.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            MÓDULOS DE CONFIGURAÇÃO
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<Palette size={13} />}>
              Tema
            </Chip>
            <Chip variant="default" icon={<Sliders size={13} />}>
              Unidades
            </Chip>
            <Chip variant="default" icon={<Clock size={13} />}>
              Turnos
            </Chip>
            <Chip variant="outline" icon={<Shield size={13} />}>
              Permissões
            </Chip>
          </div>
        </div>

        {/* Functional Theme Switcher Section */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                Aparência da Interface (Tema)
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                O modo escuro é o padrão industrial da aplicação. Alterne para validar o tema claro.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Dark Mode Option Card */}
            <div
              onClick={() => setTheme('dark')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                isDark
                  ? 'border-[#E63946] bg-[#171A1F] text-[#EBEDF0] shadow-lg shadow-[#E63946]/10'
                  : 'border-border/80 bg-card hover:border-muted-foreground/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-[#131519] border border-[#2E3540] flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-[#E63946]" />
                  </span>
                  <span className="font-condensed font-bold text-sm tracking-wide uppercase">
                    Modo Escuro (Padrão)
                  </span>
                </div>
                {isDark && <CheckCircle2 size={18} className="text-[#E63946]" />}
              </div>
              <p className="text-xs text-muted-foreground">
                Alto contraste para ambientes de fábrica, redução de fadiga visual e economia
                energética.
              </p>
              <div className="flex items-center gap-2 pt-2 border-t border-border/40 text-[10px] font-mono text-muted-foreground">
                <span className="w-3 h-3 rounded bg-[#131519] border border-[#2E3540]" />
                <span>#131519 Grafite</span>
                <span className="w-3 h-3 rounded bg-[#E63946]" />
                <span>#E63946 Vermelho</span>
              </div>
            </div>

            {/* Light Mode Option Card */}
            <div
              onClick={() => setTheme('light')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                !isDark
                  ? 'border-[#E63946] bg-white text-[#1B1E23] shadow-lg shadow-[#E63946]/10'
                  : 'border-border/80 bg-card hover:border-muted-foreground/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-[#EFF1F4] border border-[#DDE1E7] flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-[#E63946]" />
                  </span>
                  <span className="font-condensed font-bold text-sm tracking-wide uppercase text-foreground">
                    Modo Claro (Opcional)
                  </span>
                </div>
                {!isDark && <CheckCircle2 size={18} className="text-[#E63946]" />}
              </div>
              <p className="text-xs text-muted-foreground">
                Ambientes de escritório e relatórios impressos, mantendo a identidade industrial.
              </p>
              <div className="flex items-center gap-2 pt-2 border-t border-border/40 text-[10px] font-mono text-muted-foreground">
                <span className="w-3 h-3 rounded bg-[#EFF1F4] border border-[#DDE1E7]" />
                <span>#EFF1F4 Claro</span>
                <span className="w-3 h-3 rounded bg-[#E63946]" />
                <span>#E63946 Vermelho</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-muted/40 border border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-sans">
              Alternador rápido de tema:
            </span>
            <ThemeToggle />
          </div>
        </div>

        {/* Turnos e Unidades preview */}
        <div className="space-y-3 pt-2">
          <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
            Parâmetros Operacionais da Planta
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-lg border border-border bg-background/50 flex flex-col gap-1.5">
              <span className="font-condensed font-bold uppercase tracking-wider text-muted-foreground text-[11px]">
                Turnos Configurados
              </span>
              <div className="font-medium text-foreground">
                Turno A (06:00 - 14:00) • Turno B (14:00 - 22:00) • Turno C (22:00 - 06:00)
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-border bg-background/50 flex flex-col gap-1.5">
              <span className="font-condensed font-bold uppercase tracking-wider text-muted-foreground text-[11px]">
                Unidades Padrão
              </span>
              <div className="font-medium text-foreground">
                Tempo: Horas (h) • Temperatura: °C • Pressão: bar • Vazão: m³/h
              </div>
            </div>
          </div>
        </div>

        {/* System info */}
        <div className="p-3.5 rounded-lg bg-muted/40 border border-border/60 text-xs text-muted-foreground flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers size={14} className="text-[#E63946]" />
            <span className="font-sans">
              PCM Dicorpo • Versão 0.1.0 • Identidade visual industrial
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#3DD68C] font-bold">
            Status: Pronto
          </span>
        </div>
      </div>
    </div>
  )
}
