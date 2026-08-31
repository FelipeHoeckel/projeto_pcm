import React, { useState, useEffect } from 'react'
import { Play, Pause, RotateCcw, Clock, CheckCircle2, UserCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'

interface OsTimerProps {
  osCode?: string
  initialSeconds?: number
  technicianName?: string
  onSaveEntry?: (seconds: number, notes: string) => void
  compact?: boolean
  className?: string
}

export const OsTimer: React.FC<OsTimerProps> = ({
  osCode,
  initialSeconds = 0,
  technicianName = 'Carlos Mendes',
  onSaveEntry,
  compact = false,
  className,
}) => {
  const [seconds, setSeconds] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const [notes, setNotes] = useState('')
  const [savedSuccess, setSavedSuccess] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1)
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning])

  const formatTime = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600)
    const minutes = Math.floor((totalSec % 3600) / 60)
    const secs = totalSec % 60
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`
  }

  const handleToggle = () => {
    const nextState = !isRunning
    setIsRunning(nextState)
    if (nextState) {
      toast({
        title: 'Cronômetro iniciado',
        description: `Apontando tempo operacional ${osCode ? `na ${osCode}` : ''} para ${technicianName}.`,
      })
    } else {
      toast({
        title: 'Cronômetro pausado',
        description: `Tempo acumulado: ${formatTime(seconds)}.`,
      })
    }
  }

  const handleReset = () => {
    setIsRunning(false)
    setSeconds(0)
    toast({
      title: 'Cronômetro zerado',
      description: 'O contador de tempo foi redefinido.',
    })
  }

  const handleSave = () => {
    if (seconds === 0) {
      toast({
        title: 'Nenhum tempo apontado',
        description: 'Inicie o cronômetro para registrar tempo trabalhado.',
        variant: 'destructive',
      })
      return
    }
    setIsRunning(false)
    if (onSaveEntry) {
      onSaveEntry(seconds, notes)
    }
    setSavedSuccess(true)
    toast({
      title: 'Apontamento registrado!',
      description: `${formatTime(seconds)} lançados com sucesso no histórico da OS.`,
    })
    setTimeout(() => {
      setSavedSuccess(false)
      setNotes('')
    }, 2500)
  }

  if (compact) {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-2 p-1.5 px-3 rounded-lg border border-border bg-card shadow-sm',
          isRunning && 'border-[#E63946] bg-[#E63946]/5',
          className,
        )}
      >
        <div className="flex items-center gap-1.5 font-mono font-bold text-sm text-foreground">
          <Clock
            size={14}
            className={cn(
              'transition-colors',
              isRunning ? 'text-[#E63946] animate-pulse' : 'text-muted-foreground',
            )}
          />
          <span>{formatTime(seconds)}</span>
        </div>
        <button
          type="button"
          onClick={handleToggle}
          aria-label={isRunning ? 'Pausar' : 'Iniciar'}
          className={cn(
            'p-1 rounded-md text-white transition-transform active:scale-95',
            isRunning ? 'bg-[#FFB020] hover:bg-[#FFB020]/90' : 'bg-[#E63946] hover:bg-[#F15460]',
          )}
        >
          {isRunning ? <Pause size={12} /> : <Play size={12} />}
        </button>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'relative bg-card text-card-foreground border rounded-[10px] p-4 sm:p-5 transition-all duration-200',
        isRunning
          ? 'border-[#E63946] ring-1 ring-[#E63946]/30 shadow-md shadow-[#E63946]/10'
          : 'border-border',
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/60">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
              isRunning
                ? 'bg-[#E63946] text-white animate-pulse'
                : 'bg-muted text-muted-foreground',
            )}
          >
            <Clock size={16} />
          </div>
          <div>
            <h3 className="font-condensed font-bold text-sm uppercase tracking-wider text-foreground">
              Apontamento em Tempo Real
            </h3>
            <p className="text-[11px] text-muted-foreground font-sans">
              Cronômetro operacional de chão de fábrica
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-sans bg-muted/50 px-2.5 py-1 rounded-md border border-border/50">
          <UserCheck size={13} className="text-[#3DD68C]" />
          <span className="font-medium text-foreground">{technicianName}</span>
        </div>
      </div>

      {/* Big Digital Display */}
      <div className="py-5 text-center flex flex-col items-center justify-center">
        <div className="relative inline-block">
          <span
            className={cn(
              'font-mono text-4xl sm:text-5xl font-extrabold tracking-wider transition-colors',
              isRunning ? 'text-[#E63946]' : 'text-foreground',
            )}
          >
            {formatTime(seconds)}
          </span>
          {isRunning && (
            <span className="absolute -top-1 -right-3 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E63946] opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#E63946]" />
            </span>
          )}
        </div>
        <p className="text-xs font-condensed uppercase tracking-wider text-muted-foreground mt-1">
          {isRunning
            ? 'Em execução ativa — Tempo contabilizado'
            : 'Cronômetro pausado / aguardando'}
        </p>
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleToggle}
          className={cn(
            'flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-condensed font-bold text-xs uppercase tracking-wider transition-all duration-150 active:scale-95 text-white col-span-2 min-h-[40px]',
            isRunning
              ? 'bg-[#FFB020] hover:bg-[#FFB020]/90 shadow-sm'
              : 'bg-[#E63946] hover:bg-[#F15460] shadow-sm shadow-[#E63946]/30',
          )}
        >
          {isRunning ? (
            <>
              <Pause size={15} />
              Pausar Cronômetro
            </>
          ) : (
            <>
              <Play size={15} />
              Iniciar Apontamento
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          disabled={seconds === 0}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg font-condensed font-bold text-xs uppercase tracking-wider border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none min-h-[40px]"
        >
          <RotateCcw size={14} />
          Zerar
        </button>
      </div>

      {/* Quick note & Save entry button */}
      <div className="mt-3 pt-3 border-t border-border/50 space-y-2">
        <input
          type="text"
          placeholder="Observação da atividade executada..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full h-8 px-3 text-xs rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-[#E63946] font-sans"
        />

        <button
          type="button"
          onClick={handleSave}
          disabled={seconds === 0 || savedSuccess}
          className={cn(
            'w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg font-condensed font-bold text-xs uppercase tracking-wider transition-all min-h-[36px]',
            savedSuccess
              ? 'bg-[#3DD68C] text-black'
              : 'bg-muted hover:bg-muted/80 text-foreground border border-border disabled:opacity-40 disabled:pointer-events-none',
          )}
        >
          {savedSuccess ? (
            <>
              <CheckCircle2 size={14} />
              Apontamento Salvo!
            </>
          ) : (
            <>
              <Clock size={14} />
              Salvar Apontamento na OS
            </>
          )}
        </button>
      </div>
    </div>
  )
}
