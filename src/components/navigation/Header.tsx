import React, { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import {
  Search,
  Bell,
  X,
  User,
  Shield,
  Layers,
  LogOut,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { OperatorAvatar } from '@/components/common/OperatorAvatar'
import { BrandMark } from '@/components/common/BrandMark'
import { NAV_ITEMS } from '@/components/navigation/Sidebar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface HeaderProps {
  onToggleSidebar?: () => void
}

export const Header: React.FC<HeaderProps> = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchExpanded, setSearchExpanded] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  // Determine current page definition & context
  const currentItem = NAV_ITEMS.find(
    (item) =>
      item.path === location.pathname ||
      Boolean(item.aliases && item.aliases.includes(location.pathname)),
  )

  const pageTitle = currentItem ? currentItem.label : 'PCM DICORPO'
  const pageDescription = currentItem ? currentItem.description : 'Plataforma de Manutenção'

  // Filter modules/items on search
  const filteredSearchItems = searchValue.trim()
    ? NAV_ITEMS.filter(
        (item) =>
          item.label.toLowerCase().includes(searchValue.toLowerCase()) ||
          (item.description && item.description.toLowerCase().includes(searchValue.toLowerCase())),
      )
    : []

  const handleSelectSearch = (path: string) => {
    navigate(path)
    setSearchValue('')
    setSearchExpanded(false)
  }

  return (
    <header className="sticky top-0 z-20 bg-card/90 backdrop-blur-md border-b border-border transition-colors">
      <div className="flex items-center justify-between h-14 sm:h-16 px-4 sm:px-6 max-w-7xl mx-auto">
        {/* Left Side: Mobile Brand OR Desktop Page Title + Breadcrumb/Context */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile Top Brand (<768px) */}
          <div className="flex md:hidden items-center">
            <BrandMark size="sm" showTagline={false} />
          </div>

          {/* Desktop/Tablet Page Context and Breadcrumb */}
          <div className="hidden md:flex flex-col text-left">
            <div className="flex items-center gap-2">
              <span className="font-condensed text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                PCM DICORPO
              </span>
              <ChevronRight size={12} className="text-muted-foreground/60" />
              <span className="font-condensed text-lg sm:text-xl font-bold tracking-wider uppercase text-foreground truncate">
                {pageTitle}
              </span>
              {currentItem?.badge && (
                <span className="font-condensed text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-[#E63946] text-white">
                  {currentItem.badge}
                </span>
              )}
            </div>
            {pageDescription && (
              <span className="text-[11px] text-muted-foreground font-sans truncate max-w-md hidden lg:inline">
                {pageDescription}
              </span>
            )}
          </div>
        </div>

        {/* Right Side: Search, Notifications, Theme Toggle, Operator Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search Box - Expandable with quick-switch */}
          <div className="relative flex items-center">
            {/* Desktop input */}
            <div className="hidden sm:flex items-center relative">
              <input
                type="text"
                placeholder="Buscar módulo, OS, tag..."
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

              {/* Search Suggestions Dropdown */}
              {searchValue.trim() && (
                <div className="absolute top-11 left-0 right-0 bg-card border border-border rounded-lg shadow-xl p-2 z-50 text-xs animate-in fade-in max-h-64 overflow-y-auto">
                  <div className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground px-2 py-1">
                    Módulos correspondentes
                  </div>
                  {filteredSearchItems.length > 0 ? (
                    filteredSearchItems.map((item) => {
                      const Icon = item.icon
                      return (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => handleSelectSearch(item.path)}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-muted/80 text-left transition-colors"
                        >
                          <Icon size={16} className="text-[#E63946]" />
                          <div className="flex flex-col">
                            <span className="font-semibold text-foreground">{item.label}</span>
                            <span className="text-[10px] text-muted-foreground">
                              {item.description}
                            </span>
                          </div>
                        </button>
                      )
                    })
                  ) : (
                    <div className="p-3 text-center text-muted-foreground text-xs">
                      Nenhum módulo encontrado para &quot;{searchValue}&quot;
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile search trigger */}
            <div className="sm:hidden">
              {searchExpanded ? (
                <div className="fixed inset-x-0 top-0 h-14 bg-card border-b border-border z-50 flex items-center px-4 gap-2 animate-in fade-in shadow-lg">
                  <Search size={16} className="text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Buscar módulo, OS, tag..."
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
                  className="w-9 h-9 flex items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:border-[#E63946]/40 min-h-[36px] min-w-[36px] touch-manipulation"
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
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-card text-foreground hover:text-[#E63946] hover:border-[#E63946]/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] min-h-[36px] min-w-[36px] touch-manipulation"
                aria-label="Notificações do sistema"
              >
                <Bell size={17} />
                {/* Red alert dot */}
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E63946] ring-2 ring-card animate-pcm-pulse-red" />
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="w-80 p-0 bg-card border-border shadow-xl text-card-foreground z-50"
            >
              <div className="p-3 border-b border-border flex items-center justify-between">
                <span className="font-condensed font-bold uppercase tracking-wider text-xs">
                  Notificações da Planta
                </span>
                <span className="text-[10px] font-condensed uppercase px-1.5 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] font-bold">
                  2 novas
                </span>
              </div>
              <div className="divide-y divide-border/60 max-h-64 overflow-y-auto text-xs">
                <div
                  onClick={() => {
                    navigate('/chamados-os')
                    setNotificationsOpen(false)
                  }}
                  className="p-3 hover:bg-muted/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#E63946]" />
                    <span className="font-bold text-foreground">OS-2024-0147 Aberta</span>
                    <span className="text-[10px] text-muted-foreground ml-auto">há 2h</span>
                  </div>
                  <p className="text-muted-foreground text-[11px] leading-relaxed">
                    Prensa 03 com vazamento hidráulico na válvula principal.
                  </p>
                </div>
                <div
                  onClick={() => {
                    navigate('/calendario')
                    setNotificationsOpen(false)
                  }}
                  className="p-3 hover:bg-muted/40 transition-colors cursor-pointer"
                >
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

          {/* Operator Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 pl-1 border-l border-border/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] rounded-lg cursor-pointer group min-h-[36px] touch-manipulation"
                aria-label="Menu do Usuário / Operador"
              >
                <OperatorAvatar initials="OP" name="Operador Dicorpo" role="Turno A" size="md" />
                <div className="hidden xl:flex flex-col text-left leading-none">
                  <span className="text-xs font-semibold text-foreground tracking-tight group-hover:text-[#E63946] transition-colors">
                    Operador Dicorpo
                  </span>
                  <span className="text-[10px] text-muted-foreground font-condensed uppercase tracking-wider mt-0.5">
                    Turno A • Planta 01
                  </span>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 bg-card border-border shadow-xl text-card-foreground z-50 p-1.5"
            >
              <DropdownMenuLabel className="font-condensed font-bold uppercase tracking-wider text-xs px-2 py-1.5 text-foreground flex items-center justify-between">
                <span>Perfil Operacional</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#3DD68C]/15 text-[#3DD68C]">
                  Online
                </span>
              </DropdownMenuLabel>
              <div className="px-2 py-1.5 bg-muted/30 rounded-md text-xs mb-1">
                <div className="font-semibold text-foreground">Operador Dicorpo</div>
                <div className="text-[11px] text-muted-foreground">operador@dicorpo.ind.br</div>
                <div className="text-[10px] font-mono text-[#E63946] mt-0.5">
                  Matrícula: PCM-8842
                </div>
              </div>

              <DropdownMenuSeparator className="bg-border" />

              <DropdownMenuItem
                onClick={() => navigate('/administracao')}
                className="text-xs cursor-pointer focus:bg-muted focus:text-foreground py-2"
              >
                <Shield size={14} className="mr-2 text-muted-foreground" />
                <span>Nível de Acesso: Operação / PCM</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => navigate('/administracao')}
                className="text-xs cursor-pointer focus:bg-muted focus:text-foreground py-2"
              >
                <Layers size={14} className="mr-2 text-muted-foreground" />
                <span>Configurações do Sistema</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-border" />

              <div className="p-1.5 text-[10px] text-muted-foreground/80 font-mono text-center">
                Turno A (06:00 - 14:00)
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
