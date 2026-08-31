import React from 'react'
import { cn } from '@/lib/utils'
import { useTheme } from '@/context/ThemeContext'

interface SystemStatusCardProps {
  collapsed?: boolean
  className?: string
}

export const SystemStatusCard: React.FC<SystemStatusCardProps> = ({
  collapsed = false,
  className,
}) => {
  const { isDark } = useTheme()

  if (collapsed) {
    return (
      <div
        className={cn('flex justify-center p-2', className)}
        title="Sistema Operacional — v0.1.0"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3DD68C] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#3DD68C]" />
        </span>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'p-3 rounded-lg bg-[#3B424F] border border-[#5E6678]/70 text-xs flex flex-col gap-1.5 shadow-sm',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3DD68C] opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3DD68C]" />
        </span>
        <span className="font-condensed font-semibold text-[#F1F4F8] tracking-wide uppercase text-[11px]">
          Sistema operacional
        </span>
      </div>

      <div className="flex items-center justify-between text-[10px] text-[#CBD2DC] font-mono pt-1 border-t border-[#5E6678]/50">
        <span>v0.1.0 — Identidade</span>
        <span className="text-[#3DD68C] font-semibold">OK</span>
      </div>

      <div className="text-[10px] text-[#CBD2DC] font-sans flex items-center justify-between">
        <span>{isDark ? 'Modo escuro ativo' : 'Modo claro ativo'}</span>
        <span className="font-mono text-[#E63946] font-semibold">PCM</span>
      </div>
    </div>
  )
}
