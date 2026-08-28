import React from 'react'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { cn } from '@/lib/utils'

interface ThemeToggleProps {
  className?: string
  variant?: 'icon' | 'labeled'
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className, variant = 'icon' }) => {
  const { theme, toggleTheme, isDark } = useTheme()

  if (variant === 'labeled') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`Alternar tema atual (${isDark ? 'escuro' : 'claro'})`}
        className={cn(
          'flex items-center justify-between w-full px-3 py-2.5 rounded-lg border border-border bg-card/60 hover:bg-muted/80 text-foreground transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]',
          className,
        )}
      >
        <div className="flex items-center gap-2.5">
          {isDark ? (
            <Moon size={16} className="text-[#4DA3FF]" />
          ) : (
            <Sun size={16} className="text-[#FFB020]" />
          )}
          <span className="text-xs font-medium">
            {isDark ? 'Modo Escuro (Padrão)' : 'Modo Claro'}
          </span>
        </div>
        <span className="text-[10px] font-condensed uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
          {isDark ? 'Ativo' : 'Ativo'}
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
      aria-label={`Alternar tema. Atualmente em modo ${theme === 'dark' ? 'escuro' : 'claro'}`}
      className={cn(
        'relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border/80 bg-card/80 text-foreground hover:bg-muted hover:text-[#E63946] hover:border-[#E63946]/40 transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]',
        className,
      )}
    >
      {isDark ? (
        <Moon
          size={17}
          className="transition-transform duration-200 rotate-0 scale-100 text-[#4DA3FF]"
        />
      ) : (
        <Sun
          size={17}
          className="transition-transform duration-200 rotate-0 scale-100 text-[#FFB020]"
        />
      )}
    </button>
  )
}
