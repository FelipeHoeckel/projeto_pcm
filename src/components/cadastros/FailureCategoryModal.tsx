import React, { useState, useEffect } from 'react'
import { X, AlertOctagon, Check } from 'lucide-react'
import { FailureCategoryMaster } from '@/data/masterDataStore'

interface FailureCategoryModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (savedCategory: FailureCategoryMaster) => void
  categoryToEdit?: FailureCategoryMaster | null
  initialName?: string
}

export const FailureCategoryModal: React.FC<FailureCategoryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categoryToEdit,
  initialName = '',
}) => {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [typicalSymptom, setTypicalSymptom] = useState('')
  const [color, setColor] = useState('#E63946')
  const [standardResolutionTimeMinutes, setStandardResolutionTimeMinutes] = useState(120)

  useEffect(() => {
    if (categoryToEdit) {
      setCode(categoryToEdit.code)
      setName(categoryToEdit.name)
      setDescription(categoryToEdit.description || '')
      setTypicalSymptom(categoryToEdit.typicalSymptom || '')
      setColor(categoryToEdit.color || '#E63946')
      setStandardResolutionTimeMinutes(categoryToEdit.standardResolutionTimeMinutes || 120)
    } else {
      const randomNum = Math.floor(Math.random() * 800) + 100
      setCode(`CAT-${randomNum}`)
      setName(initialName || '')
      setDescription('')
      setTypicalSymptom('')
      setColor('#E63946')
      setStandardResolutionTimeMinutes(120)
    }
  }, [categoryToEdit, initialName, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || !name.trim()) return

    const saved: FailureCategoryMaster = {
      id: categoryToEdit?.id || `fc-${Date.now()}`,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      description: description.trim() || undefined,
      typicalSymptom: typicalSymptom.trim() || undefined,
      color,
      standardResolutionTimeMinutes: Number(standardResolutionTimeMinutes) || 120,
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
            <div className="w-10 h-10 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center shrink-0">
              <AlertOctagon size={20} />
            </div>
            <div>
              <h2 className="font-condensed text-base sm:text-lg font-bold uppercase tracking-wider text-foreground">
                {categoryToEdit ? 'Editar Categoria de Falha' : 'Nova Categoria de Falha'}
              </h2>
              <p className="text-xs text-muted-foreground font-sans">
                Classificação mestre para tipificação de defeitos e causas-raiz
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
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Código da Categoria *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: CAT-HID"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Nome da Categoria *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Hidráulica / Automação..."
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Sintomas Típicos Observados no Chão de Fábrica
            </label>
            <input
              type="text"
              value={typicalSymptom}
              onChange={(e) => setTypicalSymptom(e.target.value)}
              placeholder="Ex: Vazamento de óleo, perda de pressão, ruído metálico..."
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
            />
          </div>

          <div>
            <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Descrição / Escopo Técnico
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o escopo e os principais componentes afetados..."
              className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Tempo Padrão de Resolução (minutos)
              </label>
              <input
                type="number"
                min="10"
                step="10"
                value={standardResolutionTimeMinutes}
                onChange={(e) => setStandardResolutionTimeMinutes(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Cor Identificadora
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-9 h-9 p-0.5 rounded-lg border border-border cursor-pointer bg-background"
                />
                <span className="font-mono text-xs text-muted-foreground">{color}</span>
              </div>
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
              className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm flex items-center gap-1.5"
            >
              <Check size={14} />
              {categoryToEdit ? 'Atualizar Categoria' : 'Salvar Categoria'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
