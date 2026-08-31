import React, { useState, useEffect } from 'react'
import { X, Package, Check, Layers } from 'lucide-react'
import { StockItem } from '@/data/mockData'
import { cn } from '@/lib/utils'

interface PartModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (savedPart: StockItem) => void
  partToEdit?: StockItem | null
  initialName?: string
}

export const PartModal: React.FC<PartModalProps> = ({
  isOpen,
  onClose,
  onSave,
  partToEdit,
  initialName = '',
}) => {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState<
    'Rolamentos' | 'Vedações' | 'Elétrica' | 'Pneumática' | 'Lubrificantes'
  >('Rolamentos')
  const [quantity, setQuantity] = useState(5)
  const [minQuantity, setMinQuantity] = useState(2)
  const [unit, setUnit] = useState('un')
  const [location, setLocation] = useState('Almoxarifado Central - Prateleira A')

  useEffect(() => {
    if (partToEdit) {
      setCode(partToEdit.code)
      setName(partToEdit.name)
      setCategory(partToEdit.category)
      setQuantity(partToEdit.quantity)
      setMinQuantity(partToEdit.minQuantity)
      setUnit(partToEdit.unit)
      setLocation(partToEdit.location)
    } else {
      const randomPartNum = Math.floor(Math.random() * 800) + 100
      setCode(`PEC-${randomPartNum}`)
      setName(initialName || '')
      setCategory('Rolamentos')
      setQuantity(5)
      setMinQuantity(2)
      setUnit('un')
      setLocation('Almoxarifado Central - Prateleira A')
    }
  }, [partToEdit, initialName, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || !name.trim()) return

    const now = new Date()
    const dateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`

    const finalStatus: 'normal' | 'low' | 'critical' =
      quantity <= 0 ? 'critical' : quantity <= minQuantity ? 'low' : 'normal'

    const saved: StockItem = {
      id: partToEdit?.id || `stock-${Date.now()}`,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      category,
      quantity,
      minQuantity,
      unit: unit.trim() || 'un',
      location: location.trim() || 'Almoxarifado Geral',
      status: finalStatus,
      lastRestock: partToEdit?.lastRestock || dateStr,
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
              <Package size={20} />
            </div>
            <div>
              <h2 className="font-condensed text-base sm:text-lg font-bold uppercase tracking-wider text-foreground">
                {partToEdit ? 'Editar Peça / Sobressalente' : 'Cadastrar Nova Peça'}
              </h2>
              <p className="text-xs text-muted-foreground font-sans">
                Catálogo mestre de peças e sobressalentes do almoxarifado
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
                Código / Part Number *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: ROL-6204-2RS"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Categoria da Peça *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                <option value="Rolamentos">Rolamentos</option>
                <option value="Vedações">Vedações</option>
                <option value="Elétrica">Elétrica</option>
                <option value="Pneumática">Pneumática</option>
                <option value="Lubrificantes">Lubrificantes</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Descrição Completa da Peça / Sobressalente *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Rolamento Rígido de Esferas 6204-2RS Blindado..."
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Saldo Físico
              </label>
              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Saldo Mínimo *
              </label>
              <input
                type="number"
                min="1"
                required
                value={minQuantity}
                onChange={(e) => setMinQuantity(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Unidade
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="un, kit, L, kg"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Localização Física no Almoxarifado
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ex: Almoxarifado Central - Prateleira B / Gaveteiro 04"
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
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
              {partToEdit ? 'Atualizar Peça' : 'Salvar Peça Mestre'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
