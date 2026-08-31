import React, { useState, useEffect } from 'react'
import { X, MapPin, Building } from 'lucide-react'
import { LocationMaster, SectorMaster } from '@/data/mockData'

interface LocationModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (location: LocationMaster) => void
  locationToEdit?: LocationMaster | null
  sectorsList: SectorMaster[]
  initialName?: string
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  onSave,
  locationToEdit,
  sectorsList,
  initialName = '',
}) => {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [sectorId, setSectorId] = useState(sectorsList[0]?.id || 'sec-1')
  const [building, setBuilding] = useState('')
  const [floor, setFloor] = useState('')
  const [status, setStatus] = useState<'Ativo' | 'Inativo'>('Ativo')

  useEffect(() => {
    if (locationToEdit) {
      setCode(locationToEdit.code)
      setName(locationToEdit.name)
      setSectorId(locationToEdit.sectorId)
      setBuilding(locationToEdit.building || '')
      setFloor(locationToEdit.floor || '')
      setStatus(locationToEdit.status)
    } else {
      setCode(`LOC-${Math.floor(Math.random() * 900 + 100)}`)
      setName(initialName || '')
      setSectorId(sectorsList[0]?.id || 'sec-1')
      setBuilding('Galpão Principal 02')
      setFloor('Térreo')
      setStatus('Ativo')
    }
  }, [locationToEdit, initialName, isOpen, sectorsList])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const selectedSec = sectorsList.find((s) => s.id === sectorId)
    const sectorName = selectedSec ? selectedSec.name : 'Geral'

    const newLocation: LocationMaster = {
      id: locationToEdit ? locationToEdit.id : `loc-${Date.now()}`,
      code: code.trim().toUpperCase() || 'LOC-NEW',
      name: name.trim(),
      sectorId,
      sectorName,
      building: building.trim() || undefined,
      floor: floor.trim() || undefined,
      status,
      assetCount: locationToEdit?.assetCount ?? 0,
    }

    onSave(newLocation)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-card border border-border text-card-foreground rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95">
        <div className="h-1 bg-[#4DA3FF] w-full" />

        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#4DA3FF]/15 text-[#4DA3FF] border border-[#4DA3FF]/30 flex items-center justify-center font-bold">
              <MapPin size={18} />
            </div>
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                {locationToEdit ? 'Editar Localização Fabril' : 'Nova Localização Fabril'}
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Pontos de instalação física de ativos e atendimento de OS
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
                Código do Local *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: GALP-02-L1"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#4DA3FF] focus:outline-none uppercase"
              />
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Ativo' | 'Inativo')}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#4DA3FF] focus:outline-none"
              >
                <option value="Ativo">Ativo (Permitido em Chamados)</option>
                <option value="Inativo">Inativo (Desativado)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Setor Pertencente *
            </label>
            <select
              value={sectorId}
              onChange={(e) => setSectorId(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#4DA3FF] focus:outline-none font-sans font-semibold"
            >
              {sectorsList.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name} ({sec.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Nome / Ponto Físico *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Galpão 02 - Linha 1, Bloco C - Célula 03"
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#4DA3FF] focus:outline-none font-sans"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Prédio / Pavilhão
              </label>
              <input
                type="text"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                placeholder="Ex: Galpão Principal 02"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#4DA3FF] focus:outline-none font-sans"
              />
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Piso / Nível
              </label>
              <input
                type="text"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                placeholder="Ex: Térreo, Subsolo, Mezanino"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#4DA3FF] focus:outline-none font-sans"
              />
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
              className="px-4 py-2 rounded-lg bg-[#4DA3FF] hover:bg-[#60AFFF] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
            >
              {locationToEdit ? 'Atualizar Local' : 'Cadastrar Local'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
