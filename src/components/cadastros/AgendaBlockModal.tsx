import React, { useState, useEffect } from 'react'
import { X, CalendarOff, Check, Lock } from 'lucide-react'
import { AgendaBlockMaster } from '@/data/masterDataStore'
import { SectorMaster } from '@/data/mockData'

interface AgendaBlockModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (savedBlock: AgendaBlockMaster) => void
  blockToEdit?: AgendaBlockMaster | null
  initialTitle?: string
  sectorsList?: SectorMaster[]
}

export const AgendaBlockModal: React.FC<AgendaBlockModalProps> = ({
  isOpen,
  onClose,
  onSave,
  blockToEdit,
  initialTitle = '',
  sectorsList = [],
}) => {
  const [code, setCode] = useState('')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Parada Operacional')
  const [reason, setReason] = useState('')
  const [impactLevel, setImpactLevel] = useState<
    'Parada Total de Linha' | 'Parada Parcial' | 'Indisponibilidade de Pessoal' | 'Informativo'
  >('Parada Total de Linha')
  const [sector, setSector] = useState('')
  const [responsible, setResponsible] = useState('Equipe Operacional')
  const [duration, setDuration] = useState('2h')
  const [date, setDate] = useState('2024-09-04')
  const [startTime, setStartTime] = useState('08:00')
  const [endTime, setEndTime] = useState('10:00')

  useEffect(() => {
    if (blockToEdit) {
      setCode(blockToEdit.code)
      setTitle(blockToEdit.title)
      setCategory(blockToEdit.category)
      setReason(blockToEdit.reason)
      setImpactLevel(blockToEdit.impactLevel)
      setSector(blockToEdit.sector || '')
      setResponsible(blockToEdit.responsible || 'Equipe Operacional')
      setDuration(blockToEdit.duration || '2h')
      setDate(blockToEdit.date || '2024-09-04')
      setStartTime(blockToEdit.startTime || '08:00')
      setEndTime(blockToEdit.endTime || '10:00')
    } else {
      const randomNum = Math.floor(Math.random() * 800) + 100
      setCode(`BLK-${randomNum}`)
      setTitle(initialTitle ? `Bloqueio: ${initialTitle}` : '')
      setCategory('Parada Operacional')
      setReason(initialTitle || '')
      setImpactLevel('Parada Total de Linha')
      setSector(sectorsList[0]?.name || 'Planta Geral')
      setResponsible('Equipe Operacional')
      setDuration('2h')
      setDate('2024-09-04')
      setStartTime('08:00')
      setEndTime('10:00')
    }
  }, [blockToEdit, initialTitle, sectorsList, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!reason.trim() && !title.trim()) return

    const finalTitle = title.trim() || `Bloqueio: ${category} — ${reason.slice(0, 35)}`

    const saved: AgendaBlockMaster = {
      id: blockToEdit?.id || `ev-blk-${Date.now()}`,
      code: code.trim().toUpperCase(),
      title: finalTitle,
      category,
      reason: reason.trim() || finalTitle,
      impactLevel,
      sector: sector.trim() || 'Planta Geral',
      responsible: responsible.trim() || 'Equipe Operacional',
      duration,
      date,
      startTime,
      endTime,
      status: 'Programado',
    }

    onSave(saved)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-fade-in">
      <div className="relative w-full max-w-lg bg-card text-card-foreground border border-border rounded-xl shadow-2xl overflow-hidden animate-fade-in-up">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-border bg-muted/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/15 text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0">
              <CalendarOff size={20} />
            </div>
            <div>
              <h2 className="font-condensed text-base sm:text-lg font-bold uppercase tracking-wider text-foreground">
                {blockToEdit ? 'Editar Bloqueio de Agenda' : 'Novo Bloqueio de Indisponibilidade'}
              </h2>
              <p className="text-xs text-muted-foreground font-sans">
                Indisponibilidade operacional, paradas de linha ou ausência técnica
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

        {/* Notice Info */}
        <div className="px-5 py-3 bg-purple-950/20 border-b border-purple-500/20 flex items-center gap-2 text-purple-200 text-xs">
          <Lock size={14} className="text-purple-400 shrink-0" />
          <span>
            Bloqueios não geram chamados técnicos e servem para reservar janelas na agenda.
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Código do Bloqueio *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: BLK-001"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Categoria de Bloqueio *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-purple-500 focus:outline-none font-sans"
              >
                <option value="Parada Operacional">Parada Operacional (Linha)</option>
                <option value="Trabalho Externo">Trabalho Externo</option>
                <option value="Treinamento / Capacitação">Treinamento / Capacitação</option>
                <option value="Manutenção de Infraestrutura">Manutenção de Infraestrutura</option>
                <option value="Férias / Ausência">Férias / Ausência de Técnico</option>
                <option value="Outros">Outros Motivos</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Título do Bloqueio *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Bloqueio: Reciclagem NR-12 no Senai / Parada de Linha..."
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-purple-500 focus:outline-none font-sans"
            />
          </div>

          <div>
            <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Motivo da Indisponibilidade (Texto Livre) *
            </label>
            <textarea
              required
              rows={2}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value)
                if (!title) setTitle(`Bloqueio: ${e.target.value.slice(0, 40)}`)
              }}
              placeholder="Descreva a razão técnica, autorização ou escopo do bloqueio..."
              className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-purple-500 focus:outline-none font-sans resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Nível de Impacto Operacional
              </label>
              <select
                value={impactLevel}
                onChange={(e) => setImpactLevel(e.target.value as any)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-purple-500 focus:outline-none font-sans"
              >
                <option value="Parada Total de Linha">Parada Total de Linha</option>
                <option value="Parada Parcial">Parada Parcial / Redução</option>
                <option value="Indisponibilidade de Pessoal">Indisponibilidade de Pessoal</option>
                <option value="Informativo">Apenas Informativo / Sem Parada</option>
              </select>
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Setor Impactado
              </label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-purple-500 focus:outline-none font-sans"
              >
                <option value="Planta Geral">-- Toda a Fábrica / Geral --</option>
                {sectorsList.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Data do Bloqueio
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Início
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Término
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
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
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm flex items-center gap-1.5"
            >
              <Check size={14} />
              {blockToEdit ? 'Atualizar Bloqueio' : 'Salvar Bloqueio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
