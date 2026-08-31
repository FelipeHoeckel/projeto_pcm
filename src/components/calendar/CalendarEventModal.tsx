import React, { useState } from 'react'
import {
  CalendarEvent,
  CalendarEventType,
  CalendarEventStatus,
  MOCK_EQUIPMENT_LIST,
  MOCK_CONTRACTORS,
} from '@/data/mockData'
import {
  X,
  Calendar as CalendarIcon,
  Clock,
  Wrench,
  ShieldCheck,
  Users,
  Activity,
  Plus,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface CalendarEventModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (newEvent: CalendarEvent) => void
  initialDate?: string
}

export const CalendarEventModal: React.FC<CalendarEventModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialDate,
}) => {
  const defaultDate = initialDate || '2024-09-04'
  const [title, setTitle] = useState('')
  const [type, setType] = useState<CalendarEventType>('Preventiva')
  const [status, setStatus] = useState<CalendarEventStatus>('Programado')
  const [date, setDate] = useState(defaultDate)
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('11:00')
  const [equipmentId, setEquipmentId] = useState(MOCK_EQUIPMENT_LIST[0]?.id || '')
  const [responsibleType, setResponsibleType] = useState<'interno' | 'terceiro'>('interno')
  const [responsible, setResponsible] = useState('Carlos Mendes')
  const [company, setCompany] = useState('')
  const [sector, setSector] = useState('Estamparia A')
  const [location, setLocation] = useState('Galpão 02 - Linha 1')
  const [priority, setPriority] = useState<'Crítica' | 'Alta' | 'Média' | 'Baixa'>('Média')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')

  if (!isOpen) return null

  const calculateDuration = (start: string, end: string) => {
    try {
      const [sh, sm] = start.split(':').map(Number)
      const [eh, em] = end.split(':').map(Number)
      let diff = eh * 60 + em - (sh * 60 + sm)
      if (diff <= 0) diff = 60
      const hours = Math.floor(diff / 60)
      const mins = diff % 60
      if (mins === 0) return `${hours}h`
      if (hours === 0) return `${mins}min`
      return `${hours}h${mins}m`
    } catch {
      return '2h'
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    const selectedEq = MOCK_EQUIPMENT_LIST.find((eq) => eq.id === equipmentId)

    const newEvent: CalendarEvent = {
      id: `ev-${Date.now()}`,
      title: title.trim(),
      type,
      status,
      date,
      startTime,
      endTime,
      duration: calculateDuration(startTime, endTime),
      equipment: selectedEq ? selectedEq.name : 'Equipamento Geral',
      equipmentCode: selectedEq ? selectedEq.code : 'TAG-000',
      sector: selectedEq ? selectedEq.sector : sector,
      location,
      responsible: responsible.trim() || 'Técnico PCM',
      responsibleType,
      company: responsibleType === 'terceiro' ? company.trim() : undefined,
      priority,
      description: description.trim() || undefined,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    }

    onSave(newEvent)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4 animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-card text-card-foreground border border-border rounded-xl shadow-2xl overflow-hidden my-6 animate-fade-in-up">
        {/* Header */}
        <div className="p-5 border-b border-border bg-muted/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center">
              <CalendarIcon size={20} />
            </div>
            <div>
              <h2 className="font-condensed text-lg font-bold uppercase tracking-wider text-foreground">
                Agendar Nova Intervenção
              </h2>
              <p className="text-xs text-muted-foreground font-sans">
                Planejamento de preventiva, OS agendada ou visita técnica de terceiro
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-5 space-y-4 max-h-[75vh] overflow-y-auto scrollbar-thin"
        >
          {/* Title */}
          <div>
            <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-foreground mb-1">
              Título da Intervenção *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Preventiva Semanal Prensa 03 / Troca de Rolamentos..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
            />
          </div>

          {/* Type Selector (4 buttons) */}
          <div>
            <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
              Tipo de Evento *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  setType('Preventiva')
                  setResponsibleType('interno')
                }}
                className={cn(
                  'p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1',
                  type === 'Preventiva'
                    ? 'border-[#3DD68C] bg-[#3DD68C]/15 text-[#3DD68C]'
                    : 'border-border bg-background/50 text-muted-foreground hover:bg-muted',
                )}
              >
                <ShieldCheck size={16} />
                <span className="font-condensed text-xs font-bold uppercase tracking-wider">
                  Preventiva
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('OS Agendada')
                  setResponsibleType('interno')
                }}
                className={cn(
                  'p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1',
                  type === 'OS Agendada'
                    ? 'border-[#E63946] bg-[#E63946]/15 text-[#FF5A67]'
                    : 'border-border bg-background/50 text-muted-foreground hover:bg-muted',
                )}
              >
                <Wrench size={16} />
                <span className="font-condensed text-xs font-bold uppercase tracking-wider">
                  OS Agendada
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('Visita de Terceiro')
                  setResponsibleType('terceiro')
                }}
                className={cn(
                  'p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1',
                  type === 'Visita de Terceiro'
                    ? 'border-[#FFB020] bg-[#FFB020]/15 text-[#FFB020]'
                    : 'border-border bg-background/50 text-muted-foreground hover:bg-muted',
                )}
              >
                <Users size={16} />
                <span className="font-condensed text-xs font-bold uppercase tracking-wider">
                  Visita Terceiro
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('Preditiva')
                  setResponsibleType('interno')
                }}
                className={cn(
                  'p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1',
                  type === 'Preditiva'
                    ? 'border-[#4DA3FF] bg-[#4DA3FF]/15 text-[#4DA3FF]'
                    : 'border-border bg-background/50 text-muted-foreground hover:bg-muted',
                )}
              >
                <Activity size={16} />
                <span className="font-condensed text-xs font-bold uppercase tracking-wider">
                  Preditiva
                </span>
              </button>
            </div>
          </div>

          {/* Date, Start Time, End Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Data *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Hora Início *
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Hora Término *
              </label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Equipment Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Equipamento / Máquina
              </label>
              <select
                value={equipmentId}
                onChange={(e) => {
                  setEquipmentId(e.target.value)
                  const found = MOCK_EQUIPMENT_LIST.find((eq) => eq.id === e.target.value)
                  if (found) {
                    setSector(found.sector)
                  }
                }}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                {MOCK_EQUIPMENT_LIST.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name} ({eq.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Prioridade
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                <option value="Baixa">Baixa</option>
                <option value="Média">Média</option>
                <option value="Alta">Alta</option>
                <option value="Crítica">Crítica (Interdição)</option>
              </select>
            </div>
          </div>

          {/* Responsible Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Responsável Técnico *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Carlos Mendes / Lucas Pereira..."
                value={responsible}
                onChange={(e) => setResponsible(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
              />
            </div>

            {responsibleType === 'terceiro' ? (
              <div>
                <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Empresa Terceirizada
                </label>
                <input
                  type="text"
                  placeholder="Ex: Hidrotec / EletroPlanta..."
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Local / Linha
                </label>
                <input
                  type="text"
                  placeholder="Ex: Galpão 02 - Linha 1"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
                />
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Descrição e Observações
            </label>
            <textarea
              rows={3}
              placeholder="Descreva as instruções de parada, ferramentas necessárias ou escopo da intervenção..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans resize-none"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Tags (separadas por vírgula)
            </label>
            <input
              type="text"
              placeholder="Ex: Hidráulica, Parada de Linha, NR-12"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-1 focus:ring-[#E63946] focus:outline-none font-sans"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm flex items-center gap-1.5"
            >
              <Plus size={14} />
              Confirmar Agendamento
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
