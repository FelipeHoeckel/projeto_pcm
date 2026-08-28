import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, Bell, X } from 'lucide-react'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { OperatorAvatar } from '@/components/common/OperatorAvatar'
import { BrandMark } from '@/components/common/BrandMark'
import { NAV_ITEMS } from '@/components/navigation/Sidebar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export const Header: React.FC = () => {
  const location = useLocation()
  const [searchExpanded, setSearchExpanded] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  // Determine current page title
  const currentItem = NAV_ITEMS.find((item) => item.path === location.pathname)
  const pageTitle = currentItem ? currentItem.label : 'PCM DICORPO'

  return (
    <header className="sticky top-0 z-20 bg-card/85 backdrop-blur-md border-b border-border transition-colors">
      <div className="flex items-center justify-between h-14 sm:h-16 px-4 sm:px-6 max-w-7xl mx-auto">
        {/* Left Side: Mobile Brand OR Desktop Page Title */}
        <div className="flex items-center gap-3">
          {/* Mobile Top Brand (<768px) */}
          <div className="flex md:hidden items-center">
            <BrandMark size="sm" showTagline={false} />
          </div>

          {/* Desktop/Tablet Page Title (Condensed uppercase) */}
          <div className="hidden md:flex items-center gap-2">
            <span className="font-condensed text-lg sm:text-xl font-bold tracking-wider uppercase text-foreground">
              {pageTitle}
            </span>
          </div>
        </div>

        {/* Right Side: Search, Notifications, Theme Toggle, Operator Avatar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search Box - Expandable on desktop, Icon on mobile */}
          <div className="relative flex items-center">
            {/* Desktop input */}
            <div className="hidden sm:flex items-center relative">
              <input
                type="text"
                placeholder="Buscar OS, máquina, tag..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-48 lg:w-64 h-9 pl-8 pr-8 text-xs rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#E63946] focus:w-72 transition-all font-sans"
              />
              <Search
                size={15}
                className="absolute left-2.5 text-muted-foreground pointer-events-none"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => setSearchValue('')}
                  className="absolute right-2 text-muted-foreground hover:text-foreground"
                  aria-label="Limpar busca"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Mobile search trigger */}
            <div className="sm:hidden">
              {searchExpanded ? (
                <div className="fixed inset-x-0 top-0 h-14 bg-card border-b border-border z-50 flex items-center px-4 gap-2 animate-in fade-in">
                  <Search size={16} className="text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Buscar OS, máquina, tag..."
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    autoFocus
                    className="flex-1 h-9 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchExpanded(false)}
                    className="p-1 text-muted-foreground hover:text-foreground"
                    aria-label="Fechar busca"
                  >
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setSearchExpanded(true)}
                  className="w-9 h-9 flex items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:border-[#E63946]/40"
                  aria-label="Abrir busca"
                >
                  <Search size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Notifications Bell with Red Indicator Dot */}
          <Popover open={notificationsOpen} onOpenChange={setNotificationsOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-card text-foreground hover:text-[#E63946] hover:border-[#E63946]/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]"
                aria-label="Notificações do sistema"
              >
                <Bell size={17} />
                {/* Red alert dot */}
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E63946] ring-2 ring-card animate-pcm-pulse-red" />
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="w-80 p-0 bg-card border-border shadow-xl text-card-foreground"
            >
              <div className="p-3 border-b border-border flex items-center justify-between">
                <span className="font-condensed font-bold uppercase tracking-wider text-xs">
                  Notificações da Planta
                </span>
                <span className="text-[10px] font-condensed uppercase px-1.5 py-0.5 rounded bg-[#E63946]/15 text-[#E63946]">
                  2 novas
                </span>
              </div>
              <div className="divide-y divide-border/60 max-h-64 overflow-y-auto text-xs">
                <div className="p-3 hover:bg-muted/40 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#E63946]" />
                    <span className="font-bold text-foreground">OS-2024-0147 Aberta</span>
                    <span className="text-[10px] text-muted-foreground ml-auto">há 2h</span>
                  </div>
                  <p className="text-muted-foreground text-[11px] leading-relaxed">
                    Prensa 03 com vazamento hidráulico na válvula principal.
                  </p>
                </div>
                <div className="p-3 hover:bg-muted/40 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#FFB020]" />
                    <span className="font-bold text-foreground">Alerta Térmico</span>
                    <span className="text-[10px] text-muted-foreground ml-auto">há 3h</span>
                  </div>
                  <p className="text-muted-foreground text-[11px] leading-relaxed">
                    Compressor 04 atingiu 94°C na descarga de ar.
                  </p>
                </div>
              </div>
              <div className="p-2 border-t border-border bg-muted/20 text-center">
                <span className="text-[11px] text-muted-foreground font-condensed uppercase">
                  PCM Dicorpo • Central de Alertas
                </span>
              </div>
            </PopoverContent>
          </Popover>

          {/* Global Theme Toggle */}
          <ThemeToggle />

          {/* Operator Avatar */}
          <div className="flex items-center gap-2 pl-1 border-l border-border/80">
            <OperatorAvatar initials="OP" name="Operador Dicorpo" role="Turno A" size="md" />
            <div className="hidden xl:flex flex-col text-left leading-none">
              <span className="text-xs font-semibold text-foreground tracking-tight">
                Operador Dicorpo
              </span>
              <span className="text-[10px] text-muted-foreground font-condensed uppercase tracking-wider mt-0.5">
                Turno A (06h - 14h)
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
