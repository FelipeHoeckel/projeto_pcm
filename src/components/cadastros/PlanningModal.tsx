import React, { useState, useEffect } from 'react'
import { X, CalendarRange, Check } from 'lucide-react'
import { PlanningMaster } from '@/data/masterDataStore'
import { Equipment } from '@/data/mockData'

interface PlanningModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (savedPlanning: PlanningMaster) => void
  planningToEdit?: PlanningMaster | null
  initialTitle?: string
  assetsList?: Equipment[]
}

export const PlanningModal: React.FC<PlanningModalProps> = ({
  isOpen,
  onClose,
  onSave,
  planningToEdit,
  initialTitle = '',
  assetsList = [],
}) => {
  const [code, setCode] = useState('')
  const [title, setTitle] = useState('')
  const [selectedAssetId, setSelectedAssetId] = useState('')
  const [frequency, setFrequency] = useState('Semanal')
  const [assignedTeam, setAssignedTeam] = useState('Mecânica Turno A')
  const [checklistCount, setChecklistCount] = useState(12)
  const [status, setStatus] = useState('Em Dia')
  const [estimatedDurationHours, setEstimatedDurationHours] = useState(2.5)

  useEffect(() => {
    if (planningToEdit) {
      setCode(planningToEdit.code)
      setTitle(planningToEdit.title)
      const foundAsset = assetsList.find((a) => a.code === planningToEdit.equipmentCode)
      setSelectedAssetId(foundAsset ? foundAsset.id : assetsList[0]?.id || '')
      setFrequency(planningToEdit.frequency)
      setAssignedTeam(planningToEdit.assignedTeam)
      setChecklistCount(planningToEdit.checklistCount)
      setStatus(planningToEdit.status)
      setEstimatedDurationHours(planningToEdit.estimatedDurationHours || 2.5)
    } else {
      const randomNum = Math.floor(Math.random() * 800) + 100
      setCode(`PLN-${randomNum}`)
      setTitle(initialTitle || '')
      setSelectedAssetId(assetsList[0]?.id || '')
      setFrequency('Semanal')
      setAssignedTeam('Mecânica Turno A')
      setChecklistCount(12)
      setStatus('Em Dia')
      setEstimatedDurationHours(2.5)
    }
  }, [planningToEdit, initialTitle, assetsList, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || !title.trim()) return

    const asset = assetsList.find((a) => a.id === selectedAssetId) || assetsList[0]
    const assetName = asset ? `${asset.name} (${asset.code})` : 'Equipamento Geral'
    const assetCode = asset ? asset.code : 'TAG-000'

    const now = new Date()
    const lastExec = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`

    const saved: PlanningMaster = {
      id: planningToEdit?.id || `prev-${Date.now()}`,
      code: code.trim().toUpperCase(),
      title: title.trim(),
      equipment: assetName,
      equipmentCode: assetCode,
      frequency,
      assignedTeam: assignedTeam.trim() || 'Equipe PCM',
      checklistCount: Number(checklistCount) || 10,
      status,
      lastExecuted: planningToEdit?.lastExecuted || lastExec,
      nextDue: planningToEdit?.nextDue || 'Em 7 dias',
      estimatedDurationHours: Number(estimatedDurationHours) || 2.5,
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
              <CalendarRange size={20} />
            </div>
            <div>
              <h2 className="font-condensed text-base sm:text-lg font-bold uppercase tracking-wider text-foreground">
                {planningToEdit ? 'Editar Planejamento' : 'Novo Planejamento Preventivo'}
              </h2>
              <p className="text-xs text-muted-foreground font-sans">
                Rotinas de inspeção sistemática e cronogramas periódicos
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
                Código do Plano *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: PLN-PREN-SEM"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Periodicidade / Frequência *
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                <option value="Diária">Diária</option>
                <option value="Semanal">Semanal (7 dias)</option>
                <option value="Quinzenal">Quinzenal (15 dias)</option>
                <option value="Mensal">Mensal (30 dias)</option>
                <option value="Bimestral">Bimestral (60 dias)</option>
                <option value="Trimestral">Trimestral (90 dias)</option>
                <option value="Semestral">Semestral (180 dias)</option>
                <option value="Anual">Anual (365 dias)</option>
                <option value="Por Horímetro">Por Horímetro (500h)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Título / Descrição da Rotina *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Inspeção Semanal do Sistema Hidráulico e Nível de Óleo..."
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
            />
          </div>

          <div>
            <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Ativo / Equipamento Vinculado *
            </label>
            <select
              value={selectedAssetId}
              onChange={(e) => setSelectedAssetId(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
            >
              {assetsList.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.name} ({asset.code}) — {asset.sector}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Equipe Designada
              </label>
              <input
                type="text"
                value={assignedTeam}
                onChange={(e) => setAssignedTeam(e.target.value)}
                placeholder="Ex: Mecânica Turno A"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Itens de Checklist
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={checklistCount}
                onChange={(e) => setChecklistCount(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Duração Estimada (h)
              </label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={estimatedDurationHours}
                onChange={(e) => setEstimatedDurationHours(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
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
              className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm flex items-center gap-1.5"
            >
              <Check size={14} />
              {planningToEdit ? 'Atualizar Plano' : 'Salvar Planejamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
