import React, { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Wrench,
  Factory,
  CalendarRange,
  BarChart3,
  Settings,
  X,
  ChevronRight,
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
  icon: React.ComponentType<{ size?: number; className?: string }>
  badge?: number | null
}

export const NAV_ITEMS: NavItemDef[] = [
  {
    path: '/',
    label: 'Início',
    shortLabel: 'Início',
    icon: LayoutDashboard,
    badge: MOCK_NAV_COUNTS['/'],
  },
  {
    path: '/ordens-de-servico',
    label: 'Ordens de Serviço',
    shortLabel: 'Ordens',
    icon: Wrench,
    badge: MOCK_NAV_COUNTS['/ordens-de-servico'],
  },
  {
    path: '/equipamentos',
    label: 'Equipamentos',
    shortLabel: 'Equipamentos',
    icon: Factory,
    badge: MOCK_NAV_COUNTS['/equipamentos'],
  },
  {
    path: '/planejamento',
    label: 'Planejamento',
    shortLabel: 'Planejamento',
    icon: CalendarRange,
    badge: MOCK_NAV_COUNTS['/planejamento'],
  },
  {
    path: '/indicadores',
    label: 'Indicadores',
    shortLabel: 'Indicadores',
    icon: BarChart3,
    badge: MOCK_NAV_COUNTS['/indicadores'],
  },
  {
    path: '/configuracoes',
    label: 'Configurações',
    shortLabel: 'Config',
    icon: Settings,
    badge: MOCK_NAV_COUNTS['/configuracoes'],
  },
]

// Desktop Sidebar (>=1024px)
export const DesktopSidebar: React.FC = () => {
  return (
    <aside
      className="hidden lg:flex flex-col w-[264px] min-w-[264px] h-screen sticky top-0 bg-[#131519] text-[#EBEDF0] border-r border-[#2E3540] z-30 select-none"
      aria-label="Menu Principal Desktop"
    >
      {/* Brand Top */}
      <div className="p-5 border-b border-[#2E3540]/80">
        <NavLink
          to="/"
          className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] rounded-lg"
        >
          <BrandMark size="md" />
        </NavLink>
      </div>

      {/* Navigation section */}
      <div className="flex-1 py-4 px-3 overflow-y-auto space-y-1">
        <div className="px-3 pb-2 pt-1 text-[11px] font-condensed font-bold uppercase tracking-[0.1em] text-[#8A92A0]">
          MENU PRINCIPAL
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-180 group outline-none',
                    'hover:bg-[#E63946]/10 hover:text-white',
                    'focus-visible:ring-2 focus-visible:ring-[#E63946]',
                    isActive
                      ? 'bg-[#E63946]/15 text-white font-semibold shadow-sm'
                      : 'text-[#B7BEC8]',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Active Left Indicator Bar 3px */}
                    {isActive && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#E63946] rounded-r transition-all duration-180" />
                    )}

                    <div className="flex items-center gap-3">
                      <Icon
                        size={18}
                        className={cn(
                          'transition-colors duration-150',
                          isActive ? 'text-[#E63946]' : 'text-[#8A92A0] group-hover:text-[#E63946]',
                        )}
                      />
                      <span className="font-sans text-sm tracking-wide">{item.label}</span>
                    </div>

                    {item.badge !== null && item.badge !== undefined && (
                      <span className="font-condensed text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#E63946] text-white">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Sidebar Footer System Status */}
      <div className="p-3 border-t border-[#2E3540]/80">
        <SystemStatusCard />
      </div>
    </aside>
  )
}

// Tablet Rail (768px - 1023px)
export const TabletRail: React.FC = () => {
  return (
    <aside
      className="hidden md:flex lg:hidden flex-col w-[76px] min-w-[76px] h-screen sticky top-0 bg-[#131519] text-[#EBEDF0] border-r border-[#2E3540] z-30 select-none items-center"
      aria-label="Menu Tablet"
    >
      {/* Brand Top (compact) */}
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
      <nav className="flex-1 py-4 w-full flex flex-col items-center space-y-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <Tooltip key={item.path}>
              <TooltipTrigger asChild>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  aria-label={item.label}
                  className={({ isActive }) =>
                    cn(
                      'relative flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-180 group outline-none',
                      'hover:bg-[#E63946]/10 hover:text-white',
                      'focus-visible:ring-2 focus-visible:ring-[#E63946]',
                      isActive ? 'bg-[#E63946]/20 text-white shadow-sm' : 'text-[#8A92A0]',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-2 bottom-2 w-[3px] bg-[#E63946] rounded-r" />
                      )}
                      <Icon
                        size={20}
                        className={cn(
                          'transition-colors duration-150',
                          isActive ? 'text-[#E63946]' : 'group-hover:text-[#E63946]',
                        )}
                      />
                      {item.badge !== null && item.badge !== undefined && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#E63946] text-white text-[9px] font-bold flex items-center justify-center font-condensed">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </TooltipTrigger>
              <TooltipContent
                side="right"
                className="bg-[#1D2128] text-[#EBEDF0] border-[#2E3540] font-medium text-xs"
              >
                {item.label}
                {item.badge ? ` (${item.badge})` : ''}
              </TooltipContent>
            </Tooltip>
          )
        })}
      </nav>

      {/* Rail Footer */}
      <div className="p-3 border-t border-[#2E3540]/80 w-full flex justify-center">
        <SystemStatusCard collapsed={true} />
      </div>
    </aside>
  )
}

// Mobile Bottom Nav (<768px) + More Sheet
export const MobileBottomNav: React.FC = () => {
  const [moreOpen, setMoreOpen] = useState(false)
  const location = useLocation()

  // 4 primary items + "Mais" button
  const primaryItems = NAV_ITEMS.slice(0, 4)
  const moreItems = NAV_ITEMS.slice(4)

  const isMoreActive = moreItems.some((item) => location.pathname === item.path)

  return (
    <>
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#171A1F] text-[#EBEDF0] border-t border-[#2E3540] z-40 px-2 flex items-center justify-around select-none shadow-2xl safe-area-pb"
        aria-label="Navegação Inferior Mobile"
      >
        {primaryItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'relative flex flex-col items-center justify-center flex-1 h-full py-1 text-xs transition-colors duration-150 group outline-none',
                  isActive ? 'text-[#E63946] font-semibold' : 'text-[#8A92A0] hover:text-[#EBEDF0]',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {/* Top 3px Active Indicator */}
                  {isActive && (
                    <span className="absolute top-0 left-4 right-4 h-[3px] bg-[#E63946] rounded-b transition-all duration-180" />
                  )}

                  <div className="relative mb-0.5">
                    <Icon size={19} className={isActive ? 'text-[#E63946]' : 'text-current'} />
                    {item.badge !== null && item.badge !== undefined && (
                      <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-[14px] rounded-full bg-[#E63946] text-white text-[9px] font-bold flex items-center justify-center font-condensed">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] tracking-tight truncate max-w-[64px]">
                    {item.shortLabel}
                  </span>
                </>
              )}
            </NavLink>
          )
        })}

        {/* Mais Button */}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={cn(
            'relative flex flex-col items-center justify-center flex-1 h-full py-1 text-xs transition-colors duration-150 outline-none',
            isMoreActive || moreOpen
              ? 'text-[#E63946] font-semibold'
              : 'text-[#8A92A0] hover:text-[#EBEDF0]',
          )}
          aria-label="Abrir menu mais opções"
          aria-expanded={moreOpen}
        >
          {isMoreActive && (
            <span className="absolute top-0 left-4 right-4 h-[3px] bg-[#E63946] rounded-b" />
          )}
          <div className="relative mb-0.5">
            <Settings size={19} className={isMoreActive ? 'text-[#E63946]' : 'text-current'} />
          </div>
          <span className="text-[10px] tracking-tight">Mais</span>
        </button>
      </nav>

      {/* More Bottom Sheet Drawer */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={() => setMoreOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Content */}
          <div className="relative bg-[#171A1F] border-t border-[#2E3540] text-[#EBEDF0] rounded-t-2xl p-5 shadow-2xl z-10 animate-pcm-sheet">
            {/* Grab bar */}
            <div className="w-10 h-1 bg-[#2E3540] rounded-full mx-auto mb-4" />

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
              <div className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#8A92A0] px-2 mb-1">
                OUTROS MÓDULOS
              </div>

              {moreItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      'flex items-center justify-between px-3 py-3 rounded-lg text-sm transition-colors',
                      isActive
                        ? 'bg-[#E63946]/15 text-white font-semibold'
                        : 'text-[#B7BEC8] hover:bg-[#1D2128]',
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={18} className={isActive ? 'text-[#E63946]' : 'text-[#8A92A0]'} />
                      <span>{item.label}</span>
                    </div>
                    <ChevronRight size={16} className="text-[#8A92A0]" />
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
