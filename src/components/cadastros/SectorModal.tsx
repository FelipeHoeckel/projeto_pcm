import React, { useState, useEffect } from 'react'
import { X, Building2, Check, AlertCircle } from 'lucide-react'
import { SectorMaster } from '@/data/mockData'
import { cn } from '@/lib/utils'

interface SectorModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (sector: SectorMaster) => void
  sectorToEdit?: SectorMaster | null
  initialName?: string
}

export const SectorModal: React.FC<SectorModalProps> = ({
  isOpen,
  onClose,
  onSave,
  sectorToEdit,
  initialName = '',
}) => {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [manager, setManager] = useState('')
  const [color, setColor] = useState('#E63946')
  const [status, setStatus] = useState<'Ativo' | 'Inativo'>('Ativo')

  useEffect(() => {
    if (sectorToEdit) {
      setCode(sectorToEdit.code)
      setName(sectorToEdit.name)
      setDescription(sectorToEdit.description || '')
      setManager(sectorToEdit.manager || '')
      setColor(sectorToEdit.color || '#E63946')
      setStatus(sectorToEdit.status)
    } else {
      setCode(`SET-0${Math.floor(Math.random() * 90 + 10)}`)
      setName(initialName || '')
      setDescription('')
      setManager('')
      setColor('#E63946')
      setStatus('Ativo')
    }
  }, [sectorToEdit, initialName, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const newSector: SectorMaster = {
      id: sectorToEdit ? sectorToEdit.id : `sec-${Date.now()}`,
      code: code.trim().toUpperCase() || 'SET-NEW',
      name: name.trim(),
      description: description.trim() || undefined,
      manager: manager.trim() || undefined,
      color,
      status,
      locationCount: sectorToEdit?.locationCount ?? 0,
      assetCount: sectorToEdit?.assetCount ?? 0,
    }

    onSave(newSector)
    onClose()
  }

  const PRESET_COLORS = ['#E63946', '#4DA3FF', '#3DD68C', '#FFB020', '#9D4EDD', '#64748B']

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-card border border-border text-card-foreground rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95">
        <div className="h-1 bg-[#E63946] w-full" />

        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center font-bold">
              <Building2 size={18} />
            </div>
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                {sectorToEdit ? 'Editar Setor Fabril' : 'Novo Setor Fabril'}
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Cadastro mestre reutilizável em chamados, ativos e relatórios
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Código / Sigla *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: EST-A, USI-01"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#E63946] focus:outline-none uppercase"
              />
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Ativo' | 'Inativo')}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              >
                <option value="Ativo">Ativo (Disponível em OS)</option>
                <option value="Inativo">Inativo (Bloqueado)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Nome do Setor / Linha *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Estamparia A, Usinagem Pesada, Utilidades"
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
            />
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Responsável / Líder de Produção
            </label>
            <input
              type="text"
              value={manager}
              onChange={(e) => setManager(e.target.value)}
              placeholder="Ex: Marcos Almeida, Lucas Silva"
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
            />
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Descrição Operacional / Escopo
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva as atividades, tipos de máquina ou processos atendidos pelo setor..."
              className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
              Cor de Identificação no Sistema
            </label>
            <div className="flex items-center gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    'w-7 h-7 rounded-full transition-transform flex items-center justify-center border-2',
                    color === c
                      ? 'scale-110 border-white ring-2 ring-[#E63946]'
                      : 'border-transparent hover:scale-105',
                  )}
                  style={{ backgroundColor: c }}
                >
                  {color === c && <Check size={12} className="text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
            >
              {sectorToEdit ? 'Atualizar Setor' : 'Cadastrar Setor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
