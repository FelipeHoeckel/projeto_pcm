import React, { useState, useEffect } from 'react'
import { X, Wrench, Clock, ShieldAlert } from 'lucide-react'
import { ServiceTypeMaster, OSPriority } from '@/data/mockData'

interface ServiceTypeModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (serviceType: ServiceTypeMaster) => void
  serviceTypeToEdit?: ServiceTypeMaster | null
  initialName?: string
}

export const ServiceTypeModal: React.FC<ServiceTypeModalProps> = ({
  isOpen,
  onClose,
  onSave,
  serviceTypeToEdit,
  initialName = '',
}) => {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState<ServiceTypeMaster['category']>('Corretiva')
  const [defaultPriority, setDefaultPriority] = useState<OSPriority>('Média')
  const [estimatedHours, setEstimatedHours] = useState(2.0)
  const [requiresApproval, setRequiresApproval] = useState(false)
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<'Ativo' | 'Inativo'>('Ativo')

  useEffect(() => {
    if (serviceTypeToEdit) {
      setCode(serviceTypeToEdit.code)
      setName(serviceTypeToEdit.name)
      setCategory(serviceTypeToEdit.category)
      setDefaultPriority(serviceTypeToEdit.defaultPriority)
      setEstimatedHours(serviceTypeToEdit.estimatedHours || 2.0)
      setRequiresApproval(Boolean(serviceTypeToEdit.requiresApproval))
      setDescription(serviceTypeToEdit.description || '')
      setStatus(serviceTypeToEdit.status)
    } else {
      setCode(`SRV-0${Math.floor(Math.random() * 90 + 10)}`)
      setName(initialName || '')
      setCategory('Corretiva')
      setDefaultPriority('Média')
      setEstimatedHours(2.5)
      setRequiresApproval(false)
      setDescription('')
      setStatus('Ativo')
    }
  }, [serviceTypeToEdit, initialName, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const newServiceType: ServiceTypeMaster = {
      id: serviceTypeToEdit ? serviceTypeToEdit.id : `srv-${Date.now()}`,
      code: code.trim().toUpperCase() || 'SRV-NEW',
      name: name.trim(),
      category,
      defaultPriority,
      estimatedHours: Number(estimatedHours) || 1.0,
      requiresApproval,
      description: description.trim() || undefined,
      status,
    }

    onSave(newServiceType)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-card border border-border text-card-foreground rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95">
        <div className="h-1 bg-[#FFB020] w-full" />

        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 flex items-center justify-center font-bold">
              <Wrench size={18} />
            </div>
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                {serviceTypeToEdit ? 'Editar Tipo de Serviço' : 'Novo Tipo de Serviço'}
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Classificação da intervenção para direcionar OS e prazos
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
                placeholder="Ex: CORR-EMERG, PREV-SIST"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#FFB020] focus:outline-none uppercase"
              />
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Ativo' | 'Inativo')}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
              >
                <option value="Ativo">Ativo (Permitido em Chamados)</option>
                <option value="Inativo">Inativo (Desativado)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Nome do Tipo de Serviço *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Corretiva Emergencial (Parada de Linha)"
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none font-sans"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Categoria da Natureza *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none font-sans"
              >
                <option value="Corretiva">Corretiva</option>
                <option value="Preventiva">Preventiva</option>
                <option value="Preditiva">Preditiva</option>
                <option value="Terceiros">Serviço de Terceiros</option>
                <option value="Melhoria">Melhoria / Adequação</option>
                <option value="Inspeção">Inspeção de Segurança / NR</option>
                <option value="Predial">Manutenção Predial</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Prioridade Padrão Sugerida *
              </label>
              <select
                value={defaultPriority}
                onChange={(e) => setDefaultPriority(e.target.value as OSPriority)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none font-sans"
              >
                <option value="Baixa">Baixa</option>
                <option value="Média">Média</option>
                <option value="Alta">Alta</option>
                <option value="Crítica">Crítica (Alerta Máximo)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Tempo Estimado Padrão (Horas)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="100"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
              />
            </div>

            <div className="flex flex-col justify-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={requiresApproval}
                  onChange={(e) => setRequiresApproval(e.target.checked)}
                  className="rounded border-border text-[#FFB020] focus:ring-[#FFB020] w-4 h-4"
                />
                <span className="text-xs text-foreground font-medium">
                  Exige validação prévia de supervisão
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Descrição / Procedimento Padrão
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Instruções sobre quando acionar e fluxo de fechamento..."
              className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none font-sans resize-none"
            />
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
              className="px-4 py-2 rounded-lg bg-[#FFB020] hover:bg-[#FFC04D] text-black font-semibold text-xs font-condensed uppercase tracking-wider transition-all shadow-sm"
            >
              {serviceTypeToEdit ? 'Atualizar Tipo' : 'Cadastrar Tipo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
