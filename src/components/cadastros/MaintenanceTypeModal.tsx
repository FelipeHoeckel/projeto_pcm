import React, { useState, useEffect } from 'react'
import { X, Wrench, Check } from 'lucide-react'
import { MaintenanceTypeMaster } from '@/data/masterDataStore'

interface MaintenanceTypeModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (savedType: MaintenanceTypeMaster) => void
  typeToEdit?: MaintenanceTypeMaster | null
  initialName?: string
}

export const MaintenanceTypeModal: React.FC<MaintenanceTypeModalProps> = ({
  isOpen,
  onClose,
  onSave,
  typeToEdit,
  initialName = '',
}) => {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [badgeVariant, setBadgeVariant] = useState<
    'red' | 'amber' | 'blue' | 'green' | 'purple' | 'slate'
  >('red')
  const [requiresPlan, setRequiresPlan] = useState(false)
  const [defaultPriority, setDefaultPriority] = useState<'Crítica' | 'Alta' | 'Média' | 'Baixa'>(
    'Média',
  )

  useEffect(() => {
    if (typeToEdit) {
      setCode(typeToEdit.code)
      setName(typeToEdit.name)
      setDescription(typeToEdit.description)
      setBadgeVariant(typeToEdit.badgeVariant)
      setRequiresPlan(typeToEdit.requiresPlan)
      setDefaultPriority(typeToEdit.defaultPriority)
    } else {
      const randomNum = Math.floor(Math.random() * 800) + 100
      setCode(`TP-${randomNum}`)
      setName(initialName || '')
      setDescription('')
      setBadgeVariant('red')
      setRequiresPlan(false)
      setDefaultPriority('Média')
    }
  }, [typeToEdit, initialName, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || !name.trim()) return

    const saved: MaintenanceTypeMaster = {
      id: typeToEdit?.id || `mt-${Date.now()}`,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      description:
        description.trim() || 'Tipo de manutenção homologado para emissão de Ordens de Serviço.',
      badgeVariant,
      requiresPlan,
      defaultPriority,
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
              <Wrench size={20} />
            </div>
            <div>
              <h2 className="font-condensed text-base sm:text-lg font-bold uppercase tracking-wider text-foreground">
                {typeToEdit ? 'Editar Tipo de Manutenção' : 'Novo Tipo de Manutenção'}
              </h2>
              <p className="text-xs text-muted-foreground font-sans">
                Naturezas operacionais de abertura de chamados e intervenções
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
                Código do Tipo *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: TP-COR-EME"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Nome do Tipo de Manutenção *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Corretiva Emergencial..."
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Descrição e Critérios de Enquadramento
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva quando este tipo deve ser aplicado..."
              className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Prioridade Padrão Sugerida
              </label>
              <select
                value={defaultPriority}
                onChange={(e) => setDefaultPriority(e.target.value as any)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                <option value="Baixa">Baixa</option>
                <option value="Média">Média</option>
                <option value="Alta">Alta</option>
                <option value="Crítica">Crítica (Interdição)</option>
              </select>
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Variante Visual / Cor
              </label>
              <select
                value={badgeVariant}
                onChange={(e) => setBadgeVariant(e.target.value as any)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                <option value="red">Vermelho (Emergencial)</option>
                <option value="amber">Âmbar (Programada / Alerta)</option>
                <option value="green">Verde (Preventiva Sistemática)</option>
                <option value="blue">Azul (Preditiva / Diagnóstico)</option>
                <option value="purple">Roxo (Terceirizado)</option>
                <option value="slate">Cinza (Melhoria)</option>
              </select>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-muted/40 border border-border flex items-center justify-between">
            <div>
              <span className="font-condensed font-bold uppercase text-foreground text-xs block">
                Exige Plano Vinculado?
              </span>
              <span className="text-[11px] text-muted-foreground">
                Marque se este tipo gera rotinas sistemáticas ou requer plano preventivo
              </span>
            </div>
            <input
              type="checkbox"
              checked={requiresPlan}
              onChange={(e) => setRequiresPlan(e.target.checked)}
              className="w-4 h-4 rounded border-border text-[#E63946] focus:ring-[#E63946]"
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
              <Check size={14} />
              {typeToEdit ? 'Atualizar Tipo' : 'Salvar Tipo de Manutenção'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
