import React, { useState, useEffect } from 'react'
import {
  X,
  Cpu,
  Plus,
  Trash2,
  Layers,
  BookOpen,
  ShieldAlert,
  Package,
  Sparkles,
} from 'lucide-react'
import { MachineModelMaster, ModelPart } from '@/data/mockData'

interface MachineModelModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (model: MachineModelMaster) => void
  modelToEdit?: MachineModelMaster | null
  initialName?: string
}

export const MachineModelModal: React.FC<MachineModelModalProps> = ({
  isOpen,
  onClose,
  onSave,
  modelToEdit,
  initialName = '',
}) => {
  const [activeTab, setActiveTab] = useState<'geral' | 'tecnico' | 'entendimento' | 'pecas'>(
    'geral',
  )

  // Form State
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [manufacturer, setManufacturer] = useState('')
  const [category, setCategory] = useState('Prensas & Estamparia')
  const [year, setYear] = useState(2022)
  const [power, setPower] = useState('')
  const [voltage, setVoltage] = useState('380V Trifásico 60Hz')
  const [pressure, setPressure] = useState('')
  const [capacity, setCapacity] = useState('')
  const [weight, setWeight] = useState('')
  const [dimensions, setDimensions] = useState('')
  const [lubricantType, setLubricantType] = useState('')
  const [pneumaticPressure, setPneumaticPressure] = useState('')
  const [machineUnderstanding, setMachineUnderstanding] = useState('')
  const [maintenanceNotes, setMaintenanceNotes] = useState('')
  const [safetyInstructions, setSafetyInstructions] = useState('')

  // Parts State
  const [parts, setParts] = useState<ModelPart[]>([])
  const [newPartName, setNewPartName] = useState('')
  const [newPartCode, setNewPartCode] = useState('')
  const [newPartNumber, setNewPartNumber] = useState('')
  const [newPartCategory, setNewPartCategory] = useState<ModelPart['category']>('Mecânica')
  const [newPartQty, setNewPartQty] = useState(1)
  const [newPartUnit, setNewPartUnit] = useState('un')
  const [newPartNotes, setNewPartNotes] = useState('')

  useEffect(() => {
    if (modelToEdit) {
      setCode(modelToEdit.code)
      setName(modelToEdit.name)
      setManufacturer(modelToEdit.manufacturer)
      setCategory(modelToEdit.category)
      setYear(modelToEdit.year || 2022)
      setPower(modelToEdit.power || '')
      setVoltage(modelToEdit.voltage || '380V Trifásico 60Hz')
      setPressure(modelToEdit.pressure || '')
      setCapacity(modelToEdit.capacity || '')
      setWeight(modelToEdit.weight || '')
      setDimensions(modelToEdit.dimensions || '')
      setLubricantType(modelToEdit.lubricantType || '')
      setPneumaticPressure(modelToEdit.pneumaticPressure || '')
      setMachineUnderstanding(modelToEdit.machineUnderstanding || '')
      setMaintenanceNotes(modelToEdit.maintenanceNotes || '')
      setSafetyInstructions(modelToEdit.safetyInstructions || '')
      setParts(modelToEdit.parts || [])
    } else {
      setCode(`MOD-${Math.floor(Math.random() * 900 + 100)}`)
      setName(initialName || '')
      setManufacturer('')
      setCategory('Prensas & Estamparia')
      setYear(2023)
      setPower('45 kW / 60 CV')
      setVoltage('380V Trifásico 60Hz')
      setPressure('210 bar nominal')
      setCapacity('300 Toneladas')
      setWeight('15.000 kg')
      setDimensions('3200 x 2400 x 4100 mm')
      setLubricantType('Óleo Hidráulico ISO VG 68 (450 Litros)')
      setPneumaticPressure('6.0 bar')
      setMachineUnderstanding(
        'Princípio de funcionamento: acionamento eletro-hidráulico com ciclo contínuo/simples controlado por CLP e sensores de posição.',
      )
      setMaintenanceNotes(
        'Verificação quinzenal de vazamentos no manifold, análise de óleo a cada 500h e reaperto de parafusos estruturais com torquímetro.',
      )
      setSafetyInstructions(
        'Adequado à NR-12 com cortina de luz ótica, bi-manual e bloqueio mecânico LOTO.',
      )
      setParts([])
    }
  }, [modelToEdit, initialName, isOpen])

  if (!isOpen) return null

  const handleAddPart = () => {
    if (!newPartName.trim()) return

    const part: ModelPart = {
      id: `prt-${Date.now()}`,
      code: newPartCode.trim() || `PRT-${Date.now().toString().slice(-4)}`,
      name: newPartName.trim(),
      partNumber: newPartNumber.trim() || undefined,
      category: newPartCategory,
      standardQuantity: Number(newPartQty) || 1,
      unit: newPartUnit.trim() || 'un',
      notes: newPartNotes.trim() || undefined,
    }

    setParts([...parts, part])
    setNewPartName('')
    setNewPartCode('')
    setNewPartNumber('')
    setNewPartNotes('')
    setNewPartQty(1)
  }

  const handleRemovePart = (id: string) => {
    setParts(parts.filter((p) => p.id !== id))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !manufacturer.trim()) return

    const newModel: MachineModelMaster = {
      id: modelToEdit ? modelToEdit.id : `mod-${Date.now()}`,
      code: code.trim().toUpperCase() || 'MOD-NEW',
      name: name.trim(),
      manufacturer: manufacturer.trim(),
      category,
      year: Number(year) || 2022,
      power: power.trim() || undefined,
      voltage: voltage.trim() || undefined,
      pressure: pressure.trim() || undefined,
      capacity: capacity.trim() || undefined,
      weight: weight.trim() || undefined,
      dimensions: dimensions.trim() || undefined,
      lubricantType: lubricantType.trim() || undefined,
      pneumaticPressure: pneumaticPressure.trim() || undefined,
      machineUnderstanding: machineUnderstanding.trim() || 'Sem dados cadastrados.',
      maintenanceNotes: maintenanceNotes.trim() || 'Sem observações cadastradas.',
      safetyInstructions: safetyInstructions.trim() || undefined,
      parts,
      assetCount: modelToEdit?.assetCount ?? 0,
    }

    onSave(newModel)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-card border border-border text-card-foreground rounded-2xl shadow-2xl overflow-hidden my-4 animate-in zoom-in-95">
        <div className="h-1.5 bg-[#9D4EDD] w-full" />

        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#9D4EDD]/15 text-[#9D4EDD] border border-[#9D4EDD]/30 flex items-center justify-center font-bold">
              <Cpu size={20} />
            </div>
            <div>
              <h2 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wider text-foreground">
                {modelToEdit ? 'Editar Modelo de Máquina' : 'Novo Modelo de Máquina'}
              </h2>
              <p className="text-xs text-muted-foreground font-sans">
                Especificações técnicas, peças do modelo, dados de entendimento e rotinas padrão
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

        {/* Navigation Tabs */}
        <div className="flex border-b border-border px-4 pt-2 gap-2 bg-muted/10 overflow-x-auto text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('geral')}
            className={`px-3 py-2 font-condensed font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'geral'
                ? 'border-[#9D4EDD] text-[#9D4EDD]'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            1. Dados Gerais & Fabricante
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tecnico')}
            className={`px-3 py-2 font-condensed font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'tecnico'
                ? 'border-[#9D4EDD] text-[#9D4EDD]'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            2. Informações Técnicas
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('entendimento')}
            className={`px-3 py-2 font-condensed font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'entendimento'
                ? 'border-[#9D4EDD] text-[#9D4EDD]'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            3. Entendimento & Manutenção
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pecas')}
            className={`px-3 py-2 font-condensed font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'pecas'
                ? 'border-[#9D4EDD] text-[#9D4EDD]'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            4. Peças do Modelo ({parts.length})
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs"
        >
          {/* TAB 1: GERAL */}
          {activeTab === 'geral' && (
            <div className="space-y-3.5 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Código do Modelo *
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Ex: MOD-SCHULER-300T"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Categoria da Máquina *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none"
                  >
                    <option value="Prensas & Estamparia">Prensas & Estamparia</option>
                    <option value="Compressores & Ar Comprimido">
                      Compressores & Ar Comprimido
                    </option>
                    <option value="Usinagem & CNC">Usinagem & CNC</option>
                    <option value="Movimentação & Logística">Movimentação & Logística</option>
                    <option value="Injeção Plástica & Moldes">Injeção Plástica & Moldes</option>
                    <option value="Caldeiras & Vapor NR-13">Caldeiras & Vapor NR-13</option>
                    <option value="Subestações & Elétrica">Subestações & Elétrica</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Nome / Linha do Modelo *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Prensa Hidráulica Série H-300"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Fabricante / Marca *
                  </label>
                  <input
                    type="text"
                    required
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    placeholder="Ex: Schuler, Atlas Copco, Romi, Festo"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Ano de Lançamento / Projeto
                  </label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Capacidade Nominal
                  </label>
                  <input
                    type="text"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    placeholder="Ex: 300 Toneladas, 12.8 m³/min, 50 TR"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TECNICO */}
          {activeTab === 'tecnico' && (
            <div className="space-y-3.5 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Potência Instalada
                  </label>
                  <input
                    type="text"
                    value={power}
                    onChange={(e) => setPower(e.target.value)}
                    placeholder="Ex: 45 kW / 60 CV"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Tensão / Alimentação Elétrica
                  </label>
                  <input
                    type="text"
                    value={voltage}
                    onChange={(e) => setVoltage(e.target.value)}
                    placeholder="Ex: 380V Trifásico 60Hz"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Pressão Hidráulica / de Trabalho
                  </label>
                  <input
                    type="text"
                    value={pressure}
                    onChange={(e) => setPressure(e.target.value)}
                    placeholder="Ex: 210 bar (Máxima 250 bar)"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Pressão Pneumática
                  </label>
                  <input
                    type="text"
                    value={pneumaticPressure}
                    onChange={(e) => setPneumaticPressure(e.target.value)}
                    placeholder="Ex: 6.0 a 7.5 bar seco"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Dimensões Físicas (C x L x A)
                  </label>
                  <input
                    type="text"
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    placeholder="Ex: 3400 x 2600 x 4300 mm"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Peso Líquido Estimado
                  </label>
                  <input
                    type="text"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="Ex: 16.800 kg"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Especificação do Lubrificante Principal
                </label>
                <input
                  type="text"
                  value={lubricantType}
                  onChange={(e) => setLubricantType(e.target.value)}
                  placeholder="Ex: Óleo Hidráulico Mineral ISO VG 68 (Volume Cárter: 450 Litros)"
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                />
              </div>
            </div>
          )}

          {/* TAB 3: ENTENDIMENTO E MANUTENÇÃO */}
          {activeTab === 'entendimento' && (
            <div className="space-y-4 animate-in fade-in">
              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1 flex items-center justify-between">
                  <span>Dados de Entendimento da Máquina (Princípio de Operação) *</span>
                  <span className="text-[10px] text-purple-400 font-mono">
                    Orientação para a Equipe
                  </span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={machineUnderstanding}
                  onChange={(e) => setMachineUnderstanding(e.target.value)}
                  placeholder="Explique como a máquina opera, sequência do ciclo, principais componentes e controles críticos..."
                  className="w-full p-3 rounded-lg bg-background border border-border text-foreground text-xs placeholder:text-muted-foreground focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans leading-relaxed resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Observações e Cuidados de Manutenção *
                </label>
                <textarea
                  rows={4}
                  required
                  value={maintenanceNotes}
                  onChange={(e) => setMaintenanceNotes(e.target.value)}
                  placeholder="Pontos de desgaste crítico, procedimentos de alinhamento, torques de reaperto, cuidados de lubrificação..."
                  className="w-full p-3 rounded-lg bg-background border border-border text-foreground text-xs placeholder:text-muted-foreground focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans leading-relaxed resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Requisitos de Segurança & Normas (NR-12 / NR-10 / LOTO)
                </label>
                <input
                  type="text"
                  value={safetyInstructions}
                  onChange={(e) => setSafetyInstructions(e.target.value)}
                  placeholder="Ex: Bloqueio mecânico de martelo obrigatório, cortina de luz cat. 4 e LOTO elétrico..."
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                />
              </div>
            </div>
          )}

          {/* TAB 4: PEÇAS DO MODELO */}
          {activeTab === 'pecas' && (
            <div className="space-y-4 animate-in fade-in">
              {/* Form to add a part */}
              <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-condensed font-bold text-xs uppercase text-foreground flex items-center gap-1.5">
                    <Package size={14} className="text-[#9D4EDD]" />
                    Adicionar Peça Padronizada ao Modelo
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Será herdada pelos ativos
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Nome da Peça / Componente (ex: Válvula Direcional 24V)"
                      value={newPartName}
                      onChange={(e) => setNewPartName(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                    />
                  </div>
                  <div>
                    <select
                      value={newPartCategory}
                      onChange={(e) => setNewPartCategory(e.target.value as any)}
                      className="w-full h-8 px-2 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none font-sans"
                    >
                      <option value="Mecânica">Mecânica</option>
                      <option value="Hidráulica">Hidráulica</option>
                      <option value="Elétrica">Elétrica</option>
                      <option value="Pneumática">Pneumática</option>
                      <option value="Vedações">Vedações</option>
                      <option value="Consumíveis">Consumíveis</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <div>
                    <input
                      type="text"
                      placeholder="Código / Tag (ex: VALV-24V)"
                      value={newPartCode}
                      onChange={(e) => setNewPartCode(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Part Number Fabricante"
                      value={newPartNumber}
                      onChange={(e) => setNewPartNumber(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min="1"
                      placeholder="Qtd"
                      value={newPartQty}
                      onChange={(e) => setNewPartQty(Number(e.target.value))}
                      className="w-16 h-8 px-2 rounded-md bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Un (un/kg)"
                      value={newPartUnit}
                      onChange={(e) => setNewPartUnit(e.target.value)}
                      className="w-16 h-8 px-2 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#9D4EDD] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddPart}
                    className="h-8 px-3 rounded-md bg-[#9D4EDD] hover:bg-[#B067EF] text-white text-xs font-condensed font-bold uppercase tracking-wider flex items-center justify-center gap-1 shadow-sm transition-all"
                  >
                    <Plus size={14} /> Adicionar
                  </button>
                </div>
              </div>

              {/* Parts list */}
              <div className="space-y-2">
                <span className="font-condensed font-bold text-xs uppercase text-muted-foreground block">
                  Peças Cadastradas no Modelo ({parts.length})
                </span>

                {parts.length > 0 ? (
                  <div className="space-y-1.5 max-h-56 overflow-y-auto">
                    {parts.map((p) => (
                      <div
                        key={p.id}
                        className="p-2.5 rounded-lg border border-border bg-background flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono font-bold text-[10px] px-1.5 py-0.5 rounded bg-muted text-foreground shrink-0">
                            {p.code}
                          </span>
                          <div className="min-w-0">
                            <span className="font-semibold text-foreground block truncate">
                              {p.name}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {p.category} • PN: {p.partNumber || '—'} • Qtd Padrão:{' '}
                              {p.standardQuantity} {p.unit}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemovePart(p.id)}
                          className="p-1 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center border border-dashed border-border rounded-xl text-muted-foreground text-xs">
                    Nenhuma peça vinculada a este modelo. Adicione componentes de reposição acima.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
            <div className="flex gap-1.5">
              {activeTab !== 'geral' && (
                <button
                  type="button"
                  onClick={() => {
                    if (activeTab === 'tecnico') setActiveTab('geral')
                    else if (activeTab === 'entendimento') setActiveTab('tecnico')
                    else if (activeTab === 'pecas') setActiveTab('entendimento')
                  }}
                  className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-condensed uppercase font-semibold"
                >
                  Voltar
                </button>
              )}
              {activeTab !== 'pecas' && (
                <button
                  type="button"
                  onClick={() => {
                    if (activeTab === 'geral') setActiveTab('tecnico')
                    else if (activeTab === 'tecnico') setActiveTab('entendimento')
                    else if (activeTab === 'entendimento') setActiveTab('pecas')
                  }}
                  className="px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-muted text-xs font-condensed uppercase font-semibold"
                >
                  Próxima Etapa
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#9D4EDD] hover:bg-[#B067EF] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
              >
                {modelToEdit ? 'Atualizar Modelo' : 'Salvar Modelo Mestre'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
