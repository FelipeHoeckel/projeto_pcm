import React, { useState } from 'react'
import { FileDown, Printer, Loader2, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'

interface ExportPdfButtonProps {
  onExport: () => void | Promise<void>
  label?: string
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  iconOnly?: boolean
  className?: string
  title?: string
}

export const ExportPdfButton: React.FC<ExportPdfButtonProps> = ({
  onExport,
  label = 'Exportar em PDF',
  variant = 'primary',
  size = 'md',
  iconOnly = false,
  className,
  title = 'Baixar relatório oficial formatado em PDF',
}) => {
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const { toast } = useToast()

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      setIsLoading(true)
      await Promise.resolve(onExport())
      setIsSuccess(true)
      toast({
        title: 'Gerando PDF...',
        description: 'Relatório preparado e enviado para visualização / impressão.',
      })
      setTimeout(() => setIsSuccess(false), 2000)
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Erro ao gerar PDF',
        description: 'Ocorreu uma instabilidade na compilação do relatório.',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const baseStyles =
    'inline-flex items-center justify-center font-condensed font-bold uppercase tracking-wider transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:pointer-events-none rounded-lg select-none'

  const sizeStyles = {
    sm: iconOnly ? 'w-8 h-8 text-xs' : 'px-2.5 py-1 text-xs gap-1 min-h-[30px]',
    md: iconOnly ? 'w-9 h-9 text-xs' : 'px-3.5 py-1.5 text-xs gap-1.5 min-h-[36px]',
    lg: iconOnly ? 'w-11 h-11 text-sm' : 'px-4 py-2.5 text-sm gap-2 min-h-[42px]',
  }

  const variantStyles = {
    primary:
      'bg-[#E63946] hover:bg-[#F15460] text-white shadow-sm shadow-[#E63946]/30 border border-transparent',
    secondary:
      'bg-secondary hover:bg-muted text-secondary-foreground border border-border hover:border-border/80',
    outline:
      'bg-transparent hover:bg-muted/40 text-foreground border border-border hover:border-[#E63946]/50',
    ghost:
      'bg-transparent hover:bg-muted/30 text-muted-foreground hover:text-foreground border border-transparent',
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isLoading}
      title={title}
      aria-label={label}
      className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
    >
      {isLoading ? (
        <Loader2 size={size === 'sm' ? 12 : 14} className="animate-spin" />
      ) : isSuccess ? (
        <Check size={size === 'sm' ? 12 : 14} className="text-[#3DD68C]" />
      ) : (
        <FileDown size={size === 'sm' ? 13 : 15} className="shrink-0" />
      )}

      {!iconOnly && <span>{isSuccess ? 'PDF Pronto' : label}</span>}
    </button>
  )
}
