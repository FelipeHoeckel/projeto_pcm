import React, { useState } from 'react'
import {
  Clock,
  Calendar,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  AlertCircle,
  Sparkles,
  Info,
  X,
} from 'lucide-react'
import {
  FactoryShiftSettings,
  factoryShiftStore,
  DEFAULT_FACTORY_SHIFTS,
  DayShiftSchedule,
} from '@/data/factoryShiftStore'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface FactoryShiftModalProps {
  isOpen: boolean
  onClose: () => void
  onSaveSuccess?: () => void
}

export const FactoryShiftModal: React.FC<FactoryShiftModalProps> = ({
  isOpen,
  onClose,
  onSaveSuccess,
}) => {
  const { toast } = useToast()
  const [settings, setSettings] = useState<FactoryShiftSettings>(() =>
    factoryShiftStore.getSettings(),
  )
  const [selectedDayOfWeek, setSelectedDayOfWeek] = useState<number>(1) // Default Monday

  // Reset internal state when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSettings(factoryShiftStore.getSettings())
    }
  }, [isOpen])

  if (!isOpen) return null

  const activeSchedule =
    settings.schedules.find((s) => s.dayOfWeek === selectedDayOfWeek) || settings.schedules[1]

  const handleToggleWorkDay = (dayOfWeek: number) => {
    setSettings((prev) => {
      const schedules = prev.schedules.map((sch) => {
        if (sch.dayOfWeek === dayOfWeek) {
          const nextIsWork = !sch.isWorkDay
          let intervals = sch.intervals
          if (nextIsWork && intervals.length === 0) {
            intervals =
              dayOfWeek === 5
                ? [
                    {
                      id: `shift-${dayOfWeek}-1`,
                      label: 'Turno Único',
                      startTime: '06:45',
                      endTime: '12:14',
                    },
                  ]
                : [
                    {
                      id: `shift-${dayOfWeek}-1`,
                      label: 'Manhã',
                      startTime: '06:45',
                      endTime: '11:30',
                    },
                    {
                      id: `shift-${dayOfWeek}-2`,
                      label: 'Tarde',
                      startTime: '12:30',
                      endTime: '17:23',
                    },
                  ]
          }
          return {
            ...sch,
            isWorkDay: nextIsWork,
            intervals,
          }
        }
        return sch
      })
      return { ...prev, schedules }
    })
  }

  const handleUpdateInterval = (
    dayOfWeek: number,
    intervalId: string,
    field: 'startTime' | 'endTime' | 'label',
    value: string,
  ) => {
    setSettings((prev) => {
      const schedules = prev.schedules.map((sch) => {
        if (sch.dayOfWeek === dayOfWeek) {
          const intervals = sch.intervals.map((inv) => {
            if (inv.id === intervalId) {
              return { ...inv, [field]: value }
            }
            return inv
          })
          return { ...sch, intervals }
        }
        return sch
      })
      return { ...prev, schedules }
    })
  }

  const handleAddInterval = (dayOfWeek: number) => {
    setSettings((prev) => {
      const schedules = prev.schedules.map((sch) => {
        if (sch.dayOfWeek === dayOfWeek) {
          const newId = `shift-${dayOfWeek}-${Date.now()}`
          return {
            ...sch,
            isWorkDay: true,
            intervals: [
              ...sch.intervals,
              { id: newId, label: 'Novo Turno', startTime: '18:00', endTime: '22:00' },
            ],
          }
        }
        return sch
      })
      return { ...prev, schedules }
    })
  }

  const handleRemoveInterval = (dayOfWeek: number, intervalId: string) => {
    setSettings((prev) => {
      const schedules = prev.schedules.map((sch) => {
        if (sch.dayOfWeek === dayOfWeek) {
          const intervals = sch.intervals.filter((i) => i.id !== intervalId)
          return {
            ...sch,
            isWorkDay: intervals.length > 0,
            intervals,
          }
        }
        return sch
      })
      return { ...prev, schedules }
    })
  }

  const handleApplyPresetStandard = () => {
    setSettings(DEFAULT_FACTORY_SHIFTS)
    toast({
      title: 'Turnos Padrão Carregados',
      description: 'Seg-Qui (06:45–11:30 e 12:30–17:23) e Sex (06:45–12:14). Clique em Salvar.',
    })
  }

  const handleSaveAll = () => {
    factoryShiftStore.saveSettings(settings)
    toast({
      title: 'Turnos da Fábrica Atualizados!',
      description: 'O Calendário Operacional e os módulos agora respeitam a nova grade horária.',
    })
    if (onSaveSuccess) onSaveSuccess()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border text-card-foreground rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center font-bold">
              <Clock size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wider text-foreground">
                  Configuração de Turnos da Fábrica
                </h3>
                <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30">
                  Grade Operacional
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-sans mt-0.5">
                Defina os horários oficiais de trabalho para o Calendário Operacional e bloqueios
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin">
          {/* Preset Reference Banner */}
          <div className="p-3.5 rounded-xl border border-border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-condensed font-bold uppercase text-foreground">
                <Sparkles size={14} className="text-[#E63946]" />
                <span>Referência Padrão Dicorpo:</span>
              </div>
              <p className="text-muted-foreground font-sans text-[11px] leading-relaxed">
                <strong>Segunda a Quinta:</strong> 06:45 às 11:30 e 12:30 às 17:23 (Almoço:
                11:30–12:30)
                <br />
                <strong>Sexta-feira:</strong> 06:45 às 12:14 (Turno corrido de encerramento)
              </p>
            </div>

            <button
              type="button"
              onClick={handleApplyPresetStandard}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-condensed font-bold uppercase tracking-wider transition-colors shrink-0"
              title="Restaurar horários padrão de fábrica"
            >
              <RotateCcw size={12} />
              Restaurar Padrão
            </button>
          </div>

          {/* Day of Week Switcher */}
          <div>
            <label className="text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
              Selecione o Dia da Semana para Ajustar:
            </label>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {settings.schedules.map((sch) => {
                const isSelected = sch.dayOfWeek === selectedDayOfWeek
                return (
                  <button
                    key={sch.dayOfWeek}
                    type="button"
                    onClick={() => setSelectedDayOfWeek(sch.dayOfWeek)}
                    className={cn(
                      'p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-0.5 min-h-[58px]',
                      isSelected
                        ? 'border-[#E63946] bg-[#E63946]/15 text-[#FF5A67] font-bold shadow-xs'
                        : sch.isWorkDay
                          ? 'border-border bg-card hover:bg-muted/50 text-foreground'
                          : 'border-border/60 bg-muted/20 text-muted-foreground/60 opacity-80',
                    )}
                  >
                    <span className="font-condensed text-xs uppercase">{sch.shortName}</span>
                    <span className="font-mono text-[10px]">
                      {sch.isWorkDay ? `${sch.intervals.length} turno(s)` : 'Folga'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Active Day Configuration Card */}
          <div className="p-4 rounded-xl border border-border bg-card/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border/70">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-condensed text-base font-bold uppercase tracking-wide text-foreground">
                    {activeSchedule.dayName}
                  </h4>
                  <span
                    className={cn(
                      'text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded border',
                      activeSchedule.isWorkDay
                        ? 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30'
                        : 'bg-muted text-muted-foreground border-border',
                    )}
                  >
                    {activeSchedule.isWorkDay ? 'Dia Operacional' : 'Sem Operação'}
                  </span>
                </div>
                {activeSchedule.note && (
                  <p className="text-[11px] text-muted-foreground font-sans mt-0.5">
                    {activeSchedule.note}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleToggleWorkDay(activeSchedule.dayOfWeek)}
                className={cn(
                  'px-3 py-1.5 rounded-lg border text-xs font-condensed font-bold uppercase tracking-wider transition-all self-start sm:self-auto',
                  activeSchedule.isWorkDay
                    ? 'border-[#FFB020]/40 text-[#FFB020] hover:bg-[#FFB020]/10'
                    : 'border-[#3DD68C]/40 text-[#3DD68C] hover:bg-[#3DD68C]/10',
                )}
              >
                {activeSchedule.isWorkDay ? 'Desativar Operação do Dia' : 'Ativar Operação do Dia'}
              </button>
            </div>

            {/* Shift Intervals List */}
            {activeSchedule.isWorkDay ? (
              <div className="space-y-3">
                <div className="text-xs font-condensed font-bold uppercase text-muted-foreground flex items-center justify-between">
                  <span>Turnos / Intervalos do Dia ({activeSchedule.intervals.length}):</span>
                  <button
                    type="button"
                    onClick={() => handleAddInterval(activeSchedule.dayOfWeek)}
                    className="text-[#E63946] hover:underline inline-flex items-center gap-1 normal-case font-sans text-xs"
                  >
                    <Plus size={12} /> Adicionar turno
                  </button>
                </div>

                <div className="space-y-2.5">
                  {activeSchedule.intervals.map((inv, idx) => (
                    <div
                      key={inv.id}
                      className="p-3 rounded-lg border border-border bg-background/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="w-5 h-5 rounded-full bg-muted font-mono text-[10px] font-bold flex items-center justify-center text-muted-foreground shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={inv.label}
                          onChange={(e) =>
                            handleUpdateInterval(
                              activeSchedule.dayOfWeek,
                              inv.id,
                              'label',
                              e.target.value,
                            )
                          }
                          placeholder="Nome do turno (ex: Manhã)"
                          className="h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs font-semibold focus:ring-2 focus:ring-[#E63946] focus:outline-none w-32 sm:w-40"
                        />
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <label className="text-[11px] text-muted-foreground font-sans">
                            Início:
                          </label>
                          <input
                            type="time"
                            value={inv.startTime}
                            onChange={(e) =>
                              handleUpdateInterval(
                                activeSchedule.dayOfWeek,
                                inv.id,
                                'startTime',
                                e.target.value,
                              )
                            }
                            className="h-8 px-2 rounded-md bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                          />
                        </div>

                        <span className="text-muted-foreground text-xs">até</span>

                        <div className="flex items-center gap-1.5">
                          <label className="text-[11px] text-muted-foreground font-sans">
                            Fim:
                          </label>
                          <input
                            type="time"
                            value={inv.endTime}
                            onChange={(e) =>
                              handleUpdateInterval(
                                activeSchedule.dayOfWeek,
                                inv.id,
                                'endTime',
                                e.target.value,
                              )
                            }
                            className="h-8 px-2 rounded-md bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveInterval(activeSchedule.dayOfWeek, inv.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#FF5A67] hover:bg-muted rounded-md transition-colors ml-1"
                          title="Remover este intervalo"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-lg border border-dashed border-border flex flex-col items-center justify-center text-center text-muted-foreground space-y-2">
                <Info size={24} className="text-muted-foreground/60" />
                <div className="text-xs font-sans">
                  Nenhum turno de produção programado para este dia.
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleWorkDay(activeSchedule.dayOfWeek)}
                  className="text-xs text-[#E63946] font-semibold hover:underline font-condensed uppercase tracking-wider"
                >
                  + Ativar Operação neste dia
                </button>
              </div>
            )}
          </div>

          {/* Visual Options */}
          <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
            <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Opções do Calendário Operacional:
            </h4>
            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2.5 cursor-pointer select-none text-foreground">
                <input
                  type="checkbox"
                  checked={settings.highlightOutOfShiftEvents}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      highlightOutOfShiftEvents: e.target.checked,
                    }))
                  }
                  className="rounded border-border text-[#E63946] focus:ring-[#E63946] w-4 h-4 accent-[#E63946]"
                />
                <span className="font-sans">
                  Destacar visualmente intervenções planejadas fora do turno da fábrica (tag
                  &ldquo;Fora do Turno&rdquo;)
                </span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer select-none text-foreground">
                <input
                  type="checkbox"
                  checked={settings.allowOvertimePlanning}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      allowOvertimePlanning: e.target.checked,
                    }))
                  }
                  className="rounded border-border text-[#E63946] focus:ring-[#E63946] w-4 h-4 accent-[#E63946]"
                />
                <span className="font-sans">
                  Permitir agendar OSs e manutenções em horários de hora-extra / plantão
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-border bg-muted/30 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border bg-card text-foreground hover:bg-muted text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm transition-all"
          >
            <Check size={14} />
            Salvar Grade de Turnos
          </button>
        </div>
      </div>
    </div>
  )
}
