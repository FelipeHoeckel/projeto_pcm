import React from 'react'
import { Settings, Palette, Clock, Sliders, CheckCircle2, Shield, Layers, Edit } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { FactoryShiftModal } from '@/components/calendar/FactoryShiftModal'
import { factoryShiftStore, FactoryShiftSettings } from '@/data/factoryShiftStore'
import { useTheme } from '@/context/ThemeContext'

export default function Configuracoes() {
  const { theme, setTheme, isDark } = useTheme()
  const [shiftModalOpen, setShiftModalOpen] = React.useState(false)
  const [factoryShiftSettings, setFactoryShiftSettings] = React.useState<FactoryShiftSettings>(
    factoryShiftStore.getSettings(),
  )

  React.useEffect(() => {
    const unsub = factoryShiftStore.subscribe(() => {
      setFactoryShiftSettings(factoryShiftStore.getSettings())
    })
    return unsub
  }, [])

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
                  ? 'border-[#E63946] bg-card text-foreground shadow-lg shadow-[#E63946]/10'
                  : 'border-border/80 bg-card hover:border-muted-foreground/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-[#484f5e] border border-border flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-[#E63946]" />
                  </span>
                  <span className="font-condensed font-bold text-sm tracking-wide uppercase">
                    Modo Escuro (Padrão Industrial)
                  </span>
                </div>
                {isDark && <CheckCircle2 size={18} className="text-[#E63946]" />}
              </div>
              <p className="text-xs text-muted-foreground">
                Base #484f5e com alto contraste e legibilidade para ambientes industriais e chão de
                fábrica.
              </p>
              <div className="flex items-center gap-2 pt-2 border-t border-border/40 text-[10px] font-mono text-muted-foreground">
                <span className="w-3 h-3 rounded bg-[#484f5e] border border-[#5E6678]" />
                <span>#484f5e Base / Sidebar</span>
                <span className="w-3 h-3 rounded bg-[#3B424F] border border-[#5E6678]" />
                <span>#3B424F Cards</span>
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
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
              Parâmetros Operacionais da Planta (Turnos & Unidades)
            </h3>
            <button
              type="button"
              onClick={() => setShiftModalOpen(true)}
              className="text-xs text-[#E63946] font-semibold hover:underline font-condensed uppercase tracking-wider inline-flex items-center gap-1"
            >
              <Edit size={12} />
              Ajustar Turnos da Fábrica
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div
              onClick={() => setShiftModalOpen(true)}
              className="p-3.5 rounded-lg border border-border bg-background/50 hover:border-[#E63946]/50 cursor-pointer transition-colors flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-condensed font-bold uppercase tracking-wider text-muted-foreground text-[11px]">
                  Turnos da Fábrica (Padrão Dicorpo)
                </span>
                <span className="text-[10px] text-[#3DD68C] font-condensed font-bold uppercase">
                  Ativo
                </span>
              </div>
              <div className="font-medium text-foreground text-xs space-y-0.5 font-mono">
                <div>Seg a Qui: 06:45–11:30 e 12:30–17:23</div>
                <div>Sex: 06:45–12:14</div>
              </div>
              <span className="text-[10px] text-muted-foreground font-sans">
                Clique para ajustar horários e intervalos de turno
              </span>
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

        {/* Modal de Turnos */}
        <FactoryShiftModal isOpen={shiftModalOpen} onClose={() => setShiftModalOpen(false)} />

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
