import React, { useState } from 'react'
import {
  Settings2,
  Users,
  Shield,
  Clock,
  Palette,
  Database,
  Layers,
  Key,
  Sliders,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { useTheme } from '@/context/ThemeContext'
import { useToast } from '@/hooks/use-toast'

export default function Administracao() {
  const { theme, setTheme, isDark } = useTheme()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'geral' | 'turnos' | 'usuarios' | 'sistema'>('geral')

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="Administração"
        subtitle="Gerenciamento de usuários, turnos, parâmetros globais e configurações de segurança"
        badgeText="Painel Master"
        actions={
          <button
            type="button"
            onClick={() =>
              toast({
                title: 'Configurações Salvas',
                description: 'Os parâmetros da planta estão atualizados.',
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
          >
            <CheckCircle2 size={15} />
            Salvar Parâmetros
          </button>
        }
      />

      {/* 2. Main Module Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] flex items-center justify-center shadow-md flex-shrink-0">
              <Settings2 size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Administração do Sistema PCM Dicorpo
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Módulo 9 • Shell Ativo
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Controle de perfis de acesso (Operador, PCM, Gestão, Terceiro), parametrização de
                turnos, unidades e auditoria de eventos.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            SEÇÕES DE ADMINISTRAÇÃO
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip
              variant={activeTab === 'geral' ? 'accent' : 'default'}
              icon={<Palette size={13} />}
              onClick={() => setActiveTab('geral')}
            >
              Aparência & Tema
            </Chip>
            <Chip
              variant={activeTab === 'turnos' ? 'accent' : 'default'}
              icon={<Clock size={13} />}
              onClick={() => setActiveTab('turnos')}
            >
              Turnos da Fábrica
            </Chip>
            <Chip
              variant={activeTab === 'usuarios' ? 'accent' : 'default'}
              icon={<Users size={13} />}
              onClick={() => setActiveTab('usuarios')}
            >
              Usuários & Perfis
            </Chip>
            <Chip
              variant={activeTab === 'sistema' ? 'accent' : 'outline'}
              icon={<Database size={13} />}
              onClick={() => setActiveTab('sistema')}
            >
              Auditoria & Sistema
            </Chip>
          </div>
        </div>

        {/* Tab 1: Geral & Tema */}
        {activeTab === 'geral' && (
          <div className="space-y-4 pt-1">
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                Identidade Visual da Planta (Tema)
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                O modo escuro é o padrão industrial da aplicação. Alterne para validar o tema claro.
              </p>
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
                      Modo Escuro (Padrão Industrial)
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
        )}

        {/* Tab 2: Turnos */}
        {activeTab === 'turnos' && (
          <div className="space-y-3 pt-1">
            <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
              Turnos Operacionais Cadastrados
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-4 rounded-lg border border-[#E63946]/40 bg-[#E63946]/5 flex flex-col gap-1.5">
                <span className="font-condensed font-bold uppercase tracking-wider text-[#E63946] text-sm">
                  Turno A (Atual)
                </span>
                <div className="font-mono text-sm text-foreground">06:00 às 14:00</div>
                <div className="text-[11px] text-muted-foreground">6 técnicos alocados</div>
              </div>

              <div className="p-4 rounded-lg border border-border bg-background/50 flex flex-col gap-1.5">
                <span className="font-condensed font-bold uppercase tracking-wider text-foreground text-sm">
                  Turno B
                </span>
                <div className="font-mono text-sm text-foreground">14:00 às 22:00</div>
                <div className="text-[11px] text-muted-foreground">5 técnicos alocados</div>
              </div>

              <div className="p-4 rounded-lg border border-border bg-background/50 flex flex-col gap-1.5">
                <span className="font-condensed font-bold uppercase tracking-wider text-foreground text-sm">
                  Turno C (Noturno)
                </span>
                <div className="font-mono text-sm text-foreground">22:00 às 06:00</div>
                <div className="text-[11px] text-muted-foreground">3 técnicos de plantão</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Usuários */}
        {activeTab === 'usuarios' && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
                Perfis de Acesso à Plataforma & Solicitantes
              </h3>
              <a
                href="/cadastros"
                className="text-xs text-[#E63946] font-semibold hover:underline font-condensed uppercase tracking-wider"
              >
                Gerenciar Solicitantes & Setores →
              </a>
            </div>
            <div className="space-y-2">
              <div className="p-3 rounded-lg border border-border bg-background/50 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#E63946] text-white font-condensed font-bold flex items-center justify-center">
                    AD
                  </span>
                  <div>
                    <div className="font-semibold text-foreground">Administrador Geral Dicorpo</div>
                    <div className="text-[11px] text-muted-foreground">
                      admin@dicorpo.ind.br • Master
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] font-condensed uppercase font-bold text-[10px]">
                  Acesso Total
                </span>
              </div>

              <div className="p-3 rounded-lg border border-border bg-background/50 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-muted text-foreground font-condensed font-bold flex items-center justify-center">
                    OP
                  </span>
                  <div>
                    <div className="font-semibold text-foreground">Operador Dicorpo</div>
                    <div className="text-[11px] text-muted-foreground">
                      operador@dicorpo.ind.br • Turno A
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] font-condensed uppercase font-bold text-[10px]">
                  Operação
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Auditoria & Sistema */}
        {activeTab === 'sistema' && (
          <div className="space-y-3 pt-1">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Logs do Sistema & Integridade
            </h3>
            <div className="p-4 rounded-lg bg-muted/40 border border-border text-xs space-y-2 font-mono">
              <div className="text-[#3DD68C]">
                ● [04/09 08:30:12] Shell PCM Dicorpo iniciado com 8 módulos ativos.
              </div>
              <div className="text-muted-foreground">
                ● [04/09 08:00:00] Início do Turno A — Operador autenticado.
              </div>
              <div className="text-muted-foreground">
                ● [04/09 07:45:22] Alerta térmico Compressor 04 registrado no log.
              </div>
            </div>
          </div>
        )}

        {/* Future Hook Info */}
        <div className="p-4 rounded-lg bg-muted/40 border border-border/80 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#E63946]" />
            <span className="font-sans">
              <strong>Área de encaixe futuro:</strong> integração com Active Directory / LDAP
              corporativo Dicorpo, controle de permissões por setor (RBAC) e webhook de
              notificações.
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold whitespace-nowrap flex items-center gap-1">
            Administração Dicorpo <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
