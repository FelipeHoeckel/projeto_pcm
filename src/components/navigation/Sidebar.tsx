import React, { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Wrench,
  Calendar,
  Package,
  Factory,
  QrCode,
  FileBarChart,
  Settings2,
  ChevronLeft,
  ChevronRight,
  X,
  Plus,
} from 'lucide-react'
import { BrandMark } from '@/components/common/BrandMark'
import { SystemStatusCard } from '@/components/common/SystemStatusCard'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { MOCK_NAV_COUNTS } from '@/data/mockData'
import { cn } from '@/lib/utils'

export interface NavItemDef {
  path: string
  label: string
  shortLabel: string
  description?: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  badge?: number | null
  aliases?: string[]
}

// 7 Core System Sections (Preventivas e Terceirizados integrados ao ecossistema de OS / Ativos)
export const NAV_ITEMS: NavItemDef[] = [
  {
    path: '/',
    label: 'Dashboard',
    shortLabel: 'Início',
    description: 'Visão geral da planta e KPIs',
    icon: LayoutDashboard,
    badge: MOCK_NAV_COUNTS['/'],
  },
  {
    path: '/chamados-os',
    label: 'Chamados / OS',
    shortLabel: 'OS',
    description: 'Abertura e execução de ordens (próprias, preventivas e terceiros)',
    icon: Wrench,
    badge: MOCK_NAV_COUNTS['/chamados-os'],
    aliases: ['/ordens-de-servico', '/terceirizados', '/preventivas'],
  },
  {
    path: '/equipamentos',
    label: 'Equipamentos',
    shortLabel: 'Ativos',
    description: 'Cadastro de máquinas e rotinas preventivas / preditivas',
    icon: Factory,
    badge: MOCK_NAV_COUNTS['/equipamentos'],
    aliases: ['/ativos'],
  },
  {
    path: '/calendario',
    label: 'Calendário',
    shortLabel: 'Agenda',
    description: 'Paradas e cronograma semanal',
    icon: Calendar,
    badge: MOCK_NAV_COUNTS['/calendario'],
    aliases: ['/planejamento'],
  },
  {
    path: '/estoque',
    label: 'Estoque',
    shortLabel: 'Estoque',
    description: 'Peças de reposição e almoxarifado',
    icon: Package,
    badge: MOCK_NAV_COUNTS['/estoque'],
    aliases: ['/almoxarifado'],
  },
  {
    path: '/qr-code',
    label: 'QR Code',
    shortLabel: 'QR Code',
    description: 'Scanner rápido e identificação em campo',
    icon: QrCode,
    badge: MOCK_NAV_COUNTS['/qr-code'],
    aliases: ['/qrcode'],
  },
  {
    path: '/relatorios',
    label: 'Relatórios',
    shortLabel: 'Relatórios',
    description: 'Indicadores MTBF/MTTR e exportações',
    icon: FileBarChart,
    badge: MOCK_NAV_COUNTS['/relatorios'],
    aliases: ['/indicadores'],
  },
  {
    path: '/cadastros',
    label: 'Cadastros Mestre',
    shortLabel: 'Cadastros',
    description: 'Setores, locais, solicitantes, tipos de serviço e modelos',
    icon: Factory,
    aliases: ['/cadastros-mestre'],
  },
  {
    path: '/administracao',
    label: 'Administração',
    shortLabel: 'Admin',
    description: 'Usuários, turnos e configurações globais',
    icon: Settings2,
    badge: MOCK_NAV_COUNTS['/administracao'],
    aliases: ['/configuracoes'],
  },
]

// Desktop Sidebar (>=1024px) - Supports Collapsible state with quick toggle
export interface DesktopSidebarProps {
  collapsed?: boolean
  onToggleCollapse?: () => void
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  collapsed = false,
  onToggleCollapse,
}) => {
  const location = useLocation()

  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col h-screen sticky top-0 bg-[#131519] text-[#EBEDF0] border-r border-[#2E3540] z-30 select-none transition-all duration-250 ease-in-out',
        collapsed ? 'w-[78px] min-w-[78px]' : 'w-[264px] min-w-[264px]',
      )}
      aria-label="Menu Principal Desktop"
    >
      {/* Brand Top */}
      <div className="p-4 border-b border-[#2E3540]/80 flex items-center justify-between">
        <NavLink
          to="/"
          className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] rounded-lg"
        >
          <BrandMark size={collapsed ? 'sm' : 'md'} collapsed={collapsed} />
        </NavLink>

        {/* Collapse toggle button */}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
            className="w-7 h-7 rounded-md border border-[#2E3540] hover:border-[#E63946]/50 hover:bg-[#1D2128] text-[#8A92A0] hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        )}
      </div>

      {/* Navigation Section */}
      <div className="flex-1 py-3 px-2.5 overflow-y-auto space-y-1 scrollbar-thin">
        {!collapsed && (
          <div className="px-3 pb-2 pt-1 flex items-center justify-between text-[11px] font-condensed font-bold uppercase tracking-[0.1em] text-[#8A92A0]">
            <span>MÓDULOS PCM</span>
            <span className="text-[10px] font-mono text-[#E63946]">8 MÓDULOS</span>
          </div>
        )}

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isPathActive =
              location.pathname === item.path ||
              Boolean(item.aliases && item.aliases.includes(location.pathname))

            if (collapsed) {
              return (
                <Tooltip key={item.path}>
                  <TooltipTrigger asChild>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      className={cn(
                        'relative flex items-center justify-center w-full h-11 rounded-lg transition-all duration-150 group outline-none min-h-[44px]',
                        'hover:bg-[#E63946]/10 hover:text-white',
                        'focus-visible:ring-2 focus-visible:ring-[#E63946]',
                        isPathActive
                          ? 'bg-[#E63946]/20 text-white font-semibold shadow-sm'
                          : 'text-[#8A92A0]',
                      )}
                    >
                      {isPathActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#E63946] rounded-r transition-all duration-180" />
                      )}
                      <Icon
                        size={19}
                        className={cn(
                          'transition-colors duration-150',
                          isPathActive ? 'text-[#E63946]' : 'group-hover:text-[#E63946]',
                        )}
                      />
                      {item.badge !== null && item.badge !== undefined && (
                        <span className="absolute top-1 right-1 px-1 min-w-[15px] h-[15px] rounded-full bg-[#E63946] text-white text-[9px] font-bold flex items-center justify-center font-condensed">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    className="bg-[#1D2128] text-[#EBEDF0] border-[#2E3540] font-medium text-xs z-50"
                  >
                    <div className="font-semibold">{item.label}</div>
                    {item.description && (
                      <div className="text-[11px] text-[#8A92A0]">{item.description}</div>
                    )}
                  </TooltipContent>
                </Tooltip>
              )
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={cn(
                  'relative flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-180 group outline-none min-h-[40px]',
                  'hover:bg-[#E63946]/10 hover:text-white',
                  'focus-visible:ring-2 focus-visible:ring-[#E63946]',
                  isPathActive
                    ? 'bg-[#E63946]/15 text-white font-semibold shadow-sm'
                    : 'text-[#B7BEC8]',
                )}
              >
                {/* Active Left Indicator Bar 3px */}
                {isPathActive && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#E63946] rounded-r transition-all duration-180" />
                )}

                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    size={18}
                    className={cn(
                      'transition-colors duration-150 flex-shrink-0',
                      isPathActive ? 'text-[#E63946]' : 'text-[#8A92A0] group-hover:text-[#E63946]',
                    )}
                  />
                  <span className="font-sans text-sm tracking-wide truncate">{item.label}</span>
                </div>

                {item.badge !== null && item.badge !== undefined && (
                  <span className="font-condensed text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#E63946] text-white flex-shrink-0">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Sidebar Footer System Status */}
      <div className="p-3 border-t border-[#2E3540]/80">
        <SystemStatusCard collapsed={collapsed} />
      </div>
    </aside>
  )
}

// Tablet Rail (768px - 1023px)
export const TabletRail: React.FC = () => {
  const location = useLocation()

  return (
    <aside
      className="hidden md:flex lg:hidden flex-col w-[76px] min-w-[76px] h-screen sticky top-0 bg-[#131519] text-[#EBEDF0] border-r border-[#2E3540] z-30 select-none items-center"
      aria-label="Menu Tablet"
    >
      {/* Brand Top */}
      <div className="p-4 border-b border-[#2E3540]/80 w-full flex justify-center">
        <NavLink
          to="/"
          aria-label="Ir para o início"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] rounded-lg"
        >
          <BrandMark size="sm" collapsed={true} />
        </NavLink>
      </div>

      {/* Rail Nav Items */}
      <nav className="flex-1 py-3 w-full flex flex-col items-center space-y-1.5 overflow-y-auto scrollbar-none px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isPathActive =
            location.pathname === item.path ||
            Boolean(item.aliases && item.aliases.includes(location.pathname))

          return (
            <Tooltip key={item.path}>
              <TooltipTrigger asChild>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  aria-label={item.label}
                  className={cn(
                    'relative flex items-center justify-center w-11 h-11 rounded-lg transition-all duration-180 group outline-none min-h-[44px]',
                    'hover:bg-[#E63946]/10 hover:text-white',
                    'focus-visible:ring-2 focus-visible:ring-[#E63946]',
                    isPathActive ? 'bg-[#E63946]/20 text-white shadow-sm' : 'text-[#8A92A0]',
                  )}
                >
                  {isPathActive && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#E63946] rounded-r" />
                  )}
                  <Icon
                    size={19}
                    className={cn(
                      'transition-colors duration-150',
                      isPathActive ? 'text-[#E63946]' : 'group-hover:text-[#E63946]',
                    )}
                  />
                  {item.badge !== null && item.badge !== undefined && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#E63946] text-white text-[9px] font-bold flex items-center justify-center font-condensed">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </TooltipTrigger>
              <TooltipContent
                side="right"
                className="bg-[#1D2128] text-[#EBEDF0] border-[#2E3540] font-medium text-xs z-50"
              >
                <div className="font-semibold">{item.label}</div>
                {item.badge ? ` (${item.badge})` : ''}
              </TooltipContent>
            </Tooltip>
          )
        })}
      </nav>

      {/* Rail Footer */}
      <div className="p-2.5 border-t border-[#2E3540]/80 w-full flex justify-center">
        <SystemStatusCard collapsed={true} />
      </div>
    </aside>
  )
}

// Mobile Bottom Nav (<768px) with quick modules + drawer
export const MobileBottomNav: React.FC = () => {
  const [moreOpen, setMoreOpen] = useState(false)
  const location = useLocation()

  // Primary 4 fast-access items on mobile: Dashboard, Chamados/OS, Calendário, QR Code + Mais
  const primaryPaths = ['/', '/chamados-os', '/calendario', '/qr-code']
  const primaryItems = primaryPaths
    .map((path) => NAV_ITEMS.find((n) => n.path === path))
    .filter(Boolean) as NavItemDef[]

  const moreItems = NAV_ITEMS.filter((item) => !primaryPaths.includes(item.path))

  const isMoreActive = moreItems.some(
    (item) =>
      location.pathname === item.path ||
      Boolean(item.aliases && item.aliases.includes(location.pathname)),
  )

  return (
    <>
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#171A1F] text-[#EBEDF0] border-t border-[#2E3540] z-40 px-1 flex items-center justify-around select-none shadow-2xl safe-area-pb"
        aria-label="Navegação Inferior Mobile"
      >
        {primaryItems.map((item) => {
          const Icon = item.icon
          const isActive =
            location.pathname === item.path ||
            Boolean(item.aliases && item.aliases.includes(location.pathname))

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={cn(
                'relative flex flex-col items-center justify-center flex-1 h-full py-1 text-xs transition-colors duration-150 group outline-none min-h-[48px] touch-manipulation',
                isActive ? 'text-[#E63946] font-semibold' : 'text-[#8A92A0] hover:text-[#EBEDF0]',
              )}
            >
              {/* Top 3px Active Indicator */}
              {isActive && (
                <span className="absolute top-0 left-3 right-3 h-[3px] bg-[#E63946] rounded-b transition-all duration-180" />
              )}

              <div className="relative mb-0.5">
                <Icon size={20} className={isActive ? 'text-[#E63946]' : 'text-current'} />
                {item.badge !== null && item.badge !== undefined && (
                  <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-[14px] rounded-full bg-[#E63946] text-white text-[9px] font-bold flex items-center justify-center font-condensed">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight truncate max-w-[64px] font-condensed uppercase">
                {item.shortLabel}
              </span>
            </NavLink>
          )
        })}

        {/* Mais Button */}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={cn(
            'relative flex flex-col items-center justify-center flex-1 h-full py-1 text-xs transition-colors duration-150 outline-none min-h-[48px] touch-manipulation',
            isMoreActive || moreOpen
              ? 'text-[#E63946] font-semibold'
              : 'text-[#8A92A0] hover:text-[#EBEDF0]',
          )}
          aria-label="Abrir menu de outros módulos"
          aria-expanded={moreOpen}
        >
          {isMoreActive && (
            <span className="absolute top-0 left-3 right-3 h-[3px] bg-[#E63946] rounded-b" />
          )}
          <div className="relative mb-0.5">
            <Settings2 size={20} className={isMoreActive ? 'text-[#E63946]' : 'text-current'} />
          </div>
          <span className="text-[10px] tracking-tight font-condensed uppercase">Mais</span>
        </button>
      </nav>

      {/* More Bottom Sheet Drawer */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
            onClick={() => setMoreOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Content */}
          <div className="relative bg-[#171A1F] border-t border-[#2E3540] text-[#EBEDF0] rounded-t-2xl p-5 pb-8 shadow-2xl z-10 animate-pcm-sheet max-h-[85vh] overflow-y-auto">
            {/* Grab bar */}
            <div className="w-12 h-1 bg-[#2E3540] rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between pb-3 border-b border-[#2E3540]">
              <div className="flex items-center gap-2">
                <BrandMark size="sm" />
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8A92A0] hover:text-white hover:bg-[#2E3540]/50"
                aria-label="Fechar menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="py-3 space-y-1">
              <div className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#8A92A0] px-2 mb-1 flex items-center justify-between">
                <span>OUTROS MÓDULOS DA PLATAFORMA</span>
                <span className="text-[#E63946]">3 MÓDULOS</span>
              </div>

              {moreItems.map((item) => {
                const Icon = item.icon
                const isActive =
                  location.pathname === item.path ||
                  Boolean(item.aliases && item.aliases.includes(location.pathname))

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      'flex items-center justify-between px-3.5 py-3 rounded-lg text-sm transition-colors min-h-[46px] touch-manipulation',
                      isActive
                        ? 'bg-[#E63946]/15 text-white font-semibold'
                        : 'text-[#B7BEC8] hover:bg-[#1D2128]',
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon size={20} className={isActive ? 'text-[#E63946]' : 'text-[#8A92A0]'} />
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground text-sm">{item.label}</span>
                        {item.description && (
                          <span className="text-[11px] text-[#8A92A0] truncate">
                            {item.description}
                          </span>
                        )}
                      </div>
                    </div>
                    {item.badge ? (
                      <span className="font-condensed text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#E63946] text-white">
                        {item.badge}
                      </span>
                    ) : (
                      <ChevronRight size={16} className="text-[#8A92A0]" />
                    )}
                  </NavLink>
                )
              })}
            </div>

            <div className="pt-3 border-t border-[#2E3540] space-y-3">
              <div className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#8A92A0] px-2">
                PREFERÊNCIA DE TEMA
              </div>
              <ThemeToggle variant="labeled" />
              <SystemStatusCard />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
