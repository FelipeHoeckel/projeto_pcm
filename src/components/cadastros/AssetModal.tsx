import React, { useState, useEffect } from 'react'
import {
  X,
  Cpu,
  Wrench,
  Shield,
  Check,
  QrCode as QrIcon,
  FileText,
  Calendar,
  Plus,
  Trash2,
  Sparkles,
  Copy,
  Printer,
  Eye,
} from 'lucide-react'
import { QrCodeDisplay } from '@/components/common/QrCodeDisplay'
import {
  IndustrialLabel,
  LabelPrintModal,
  IndustrialLabelData,
} from '@/components/common/IndustrialLabel'
import { useToast } from '@/hooks/use-toast'
import {
  Equipment,
  SectorMaster,
  LocationMaster,
  MachineModelMaster,
  ModelPart,
  AssetMaintenanceSchedule,
} from '@/data/mockData'

interface AssetModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (asset: Equipment) => void
  assetToEdit?: Equipment | null
  sectorsList: SectorMaster[]
  locationsList: LocationMaster[]
  modelsList: MachineModelMaster[]
  initialName?: string
}

export const AssetModal: React.FC<AssetModalProps> = ({
  isOpen,
  onClose,
  onSave,
  assetToEdit,
  sectorsList,
  locationsList,
  modelsList,
  initialName = '',
}) => {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'geral' | 'modelo' | 'tecnico' | 'preventivas'>(
    'geral',
  )
  const [isLabelPreviewOpen, setIsLabelPreviewOpen] = useState(false)

  // Basic Info
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Hidráulica Pesada')
  const [sectorId, setSectorId] = useState('')
  const [locationId, setLocationId] = useState('')
  const [criticality, setCriticality] = useState<'Alta' | 'Média' | 'Baixa'>('Alta')
  const [status, setStatus] = useState<'Operacional' | 'Em Manutenção' | 'Atenção'>('Operacional')
  const [serialNumber, setSerialNumber] = useState('')
  const [installationDate, setInstallationDate] = useState('')
  const [availability, setAvailability] = useState(100)
  const [qrCode, setQrCode] = useState('')

  // Linked Machine Model
  const [modelId, setModelId] = useState<string>('')
  const [parts, setParts] = useState<ModelPart[]>([])

  // Technical info & Machine understanding
  const [power, setPower] = useState('')
  const [voltage, setVoltage] = useState('')
  const [workingPressure, setWorkingPressure] = useState('')
  const [lubricant, setLubricant] = useState('')
  const [capacity, setCapacity] = useState('')
  const [operatingHours, setOperatingHours] = useState<number>(0)
  const [dimensions, setDimensions] = useState('')
  const [machineUnderstanding, setMachineUnderstanding] = useState('')
  const [maintenanceNotes, setMaintenanceNotes] = useState('')
  const [safetyGuidelines, setSafetyGuidelines] = useState('')

  // Schedules
  const [schedules, setSchedules] = useState<AssetMaintenanceSchedule[]>([])
  const [newScheduleTitle, setNewScheduleTitle] = useState('')
  const [newScheduleType, setNewScheduleType] = useState<'Preventiva' | 'Preditiva'>('Preventiva')
  const [newScheduleFreq, setNewScheduleFreq] =
    useState<AssetMaintenanceSchedule['frequency']>('Mensal')
  const [newScheduleResp, setNewScheduleResp] = useState('Lucas Pereira')

  // Filtered locations based on selected sector
  const availableLocations = sectorId
    ? locationsList.filter((loc) => loc.sectorId === sectorId)
    : locationsList

  useEffect(() => {
    if (assetToEdit) {
      setCode(assetToEdit.code)
      setName(assetToEdit.name)
      setCategory(assetToEdit.category || 'Hidráulica Pesada')
      setSectorId(
        assetToEdit.sectorId ||
          sectorsList.find((s) => s.name === assetToEdit.sector)?.id ||
          sectorsList[0]?.id ||
          '',
      )
      setLocationId(
        assetToEdit.locationId ||
          locationsList.find((l) => l.name === assetToEdit.location)?.id ||
          locationsList[0]?.id ||
          '',
      )
      setCriticality(assetToEdit.criticality)
      setStatus(assetToEdit.status)
      setSerialNumber(assetToEdit.serialNumber || '')
      setInstallationDate(assetToEdit.installationDate || '')
      setAvailability(assetToEdit.availability)
      setQrCode(assetToEdit.qrCode || `PCM-QR-${assetToEdit.code.replace(/[^A-Z0-9]/gi, '')}`)
      setModelId(assetToEdit.modelId || '')
      setParts(assetToEdit.parts || assetToEdit.model?.parts || [])

      setPower(assetToEdit.technicalSpecs?.power || assetToEdit.power || '')
      setVoltage(assetToEdit.technicalSpecs?.voltage || assetToEdit.voltage || '')
      setWorkingPressure(assetToEdit.technicalSpecs?.workingPressure || '')
      setLubricant(assetToEdit.technicalSpecs?.lubricant || '')
      setCapacity(assetToEdit.technicalSpecs?.capacity || '')
      setOperatingHours(assetToEdit.technicalSpecs?.operatingHours || 0)
      setDimensions(assetToEdit.technicalSpecs?.dimensions || '')
      setMachineUnderstanding(
        assetToEdit.machineUnderstanding || assetToEdit.model?.machineUnderstanding || '',
      )
      setMaintenanceNotes(assetToEdit.maintenanceNotes || assetToEdit.model?.maintenanceNotes || '')
      setSafetyGuidelines(
        assetToEdit.safetyGuidelines || assetToEdit.model?.safetyInstructions || '',
      )
      setSchedules(assetToEdit.schedules || [])
    } else {
      const randomCode = `ATV-0${Math.floor(Math.random() * 90 + 10)}`
      setCode(randomCode)
      setName(initialName || '')
      setCategory('Hidráulica Pesada')
      const firstSec = sectorsList[0]?.id || 'sec-1'
      setSectorId(firstSec)
      const locs = locationsList.filter((l) => l.sectorId === firstSec)
      setLocationId(locs[0]?.id || locationsList[0]?.id || 'loc-1')
      setCriticality('Alta')
      setStatus('Operacional')
      setSerialNumber('')
      setInstallationDate('01/01/2024')
      setAvailability(100)
      setQrCode(`PCM-QR-${randomCode.replace(/[^A-Z0-9]/gi, '')}`)
      setModelId(modelsList[0]?.id || '')

      // Auto-apply first model specs if available
      const firstModel = modelsList[0]
      if (firstModel) {
        setParts(firstModel.parts || [])
        setPower(firstModel.power || '')
        setVoltage(firstModel.voltage || '')
        setWorkingPressure(firstModel.pressure || '')
        setLubricant(firstModel.lubricantType || '')
        setCapacity(firstModel.capacity || '')
        setDimensions(firstModel.dimensions || '')
        setMachineUnderstanding(firstModel.machineUnderstanding || '')
        setMaintenanceNotes(firstModel.maintenanceNotes || '')
        setSafetyGuidelines(firstModel.safetyInstructions || '')
      } else {
        setParts([])
      }
      setOperatingHours(0)
      setSchedules([])
    }
  }, [assetToEdit, initialName, isOpen, sectorsList, locationsList, modelsList])

  // Handle Model Change: Auto-fill machine understanding, maintenance notes, specs and parts!
  const handleModelSelect = (selectedId: string) => {
    setModelId(selectedId)
    const model = modelsList.find((m) => m.id === selectedId)
    if (model) {
      setParts(model.parts || [])
      setPower(model.power || power)
      setVoltage(model.voltage || voltage)
      setWorkingPressure(model.pressure || workingPressure)
      setLubricant(model.lubricantType || lubricant)
      setCapacity(model.capacity || capacity)
      setDimensions(model.dimensions || dimensions)
      setMachineUnderstanding(model.machineUnderstanding || machineUnderstanding)
      setMaintenanceNotes(model.maintenanceNotes || maintenanceNotes)
      setSafetyGuidelines(model.safetyInstructions || safetyGuidelines)
    }
  }

  const handleAddSchedule = () => {
    if (!newScheduleTitle.trim()) return

    const newSch: AssetMaintenanceSchedule = {
      id: `sch-${Date.now()}`,
      equipmentId: assetToEdit ? assetToEdit.id : `eq-${Date.now()}`,
      equipmentCode: code,
      equipmentName: name || 'Novo Ativo',
      title: newScheduleTitle.trim(),
      type: newScheduleType,
      frequency: newScheduleFreq,
      lastExecution: '01/09/2024',
      nextExecution: '15/09/2024',
      responsible: newScheduleResp,
      active: true,
      checklistCount: 8,
      status: 'Em Dia',
    }

    setSchedules([...schedules, newSch])
    setNewScheduleTitle('')
  }

  const handleRemoveSchedule = (id: string) => {
    setSchedules(schedules.filter((s) => s.id !== id))
  }

  const handleGenerateQrCode = () => {
    const cleanCode = (code || 'NEW').replace(/[^A-Z0-9]/gi, '').toUpperCase()
    const randomDigits = Math.floor(1000 + Math.random() * 9000)
    const newQr = `PCM-QR-${cleanCode}-${randomDigits}`
    setQrCode(newQr)
    toast({
      title: 'QR Code gerado!',
      description: `Novo código ${newQr} gerado com sucesso.`,
    })
  }

  const handleCopyForPrint = () => {
    try {
      navigator.clipboard.writeText(qrCode)
      toast({
        title: 'Copiado para impressão!',
        description: `Código ${qrCode} copiado para a área de transferência.`,
      })
    } catch {
      toast({
        title: 'QR Code',
        description: qrCode,
      })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !code.trim()) return

    const selectedSec = sectorsList.find((s) => s.id === sectorId)
    const selectedLoc = locationsList.find((l) => l.id === locationId)
    const selectedModel = modelsList.find((m) => m.id === modelId)

    const updatedAsset: Equipment = {
      id: assetToEdit ? assetToEdit.id : `eq-${Date.now()}`,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      sector: selectedSec ? selectedSec.name : 'Estamparia A',
      sectorId: selectedSec?.id,
      location: selectedLoc ? selectedLoc.name : 'Galpão Principal',
      locationId: selectedLoc?.id,
      category,
      criticality,
      availability: Number(availability) || 100,
      status,
      serialNumber: serialNumber.trim() || undefined,
      installationDate: installationDate.trim() || undefined,
      voltage: voltage.trim() || undefined,
      power: power.trim() || undefined,
      qrCode: qrCode.trim() || `PCM-QR-${code.replace(/[^A-Z0-9]/gi, '')}`,

      // Model Link & Master Data
      modelId: selectedModel?.id,
      modelName: selectedModel?.name,
      modelManufacturer: selectedModel?.manufacturer,
      model: selectedModel,
      parts,

      // Technical Specs
      technicalSpecs: {
        power: power.trim() || undefined,
        voltage: voltage.trim() || undefined,
        workingPressure: workingPressure.trim() || undefined,
        lubricant: lubricant.trim() || undefined,
        capacity: capacity.trim() || undefined,
        operatingHours: Number(operatingHours) || 0,
        dimensions: dimensions.trim() || undefined,
      },
      machineUnderstanding: machineUnderstanding.trim() || undefined,
      maintenanceNotes: maintenanceNotes.trim() || undefined,
      safetyGuidelines: safetyGuidelines.trim() || undefined,

      // Schedules
      schedules,
      lastMaintenance: assetToEdit?.lastMaintenance || '01/09/2024',
      nextScheduled: assetToEdit?.nextScheduled || '15/09/2024',
    }

    onSave(updatedAsset)
    onClose()
  }

  if (!isOpen) return null

  const selectedModelObj = modelsList.find((m) => m.id === modelId)
  const selectedSectorObj = sectorsList.find((s) => s.id === sectorId)
  const selectedLocationObj = locationsList.find((l) => l.id === locationId)

  const labelData: IndustrialLabelData = {
    qrCode: qrCode.trim() || `PCM-QR-${(code || 'ATV').replace(/[^A-Z0-9]/gi, '')}`,
    code: code.trim().toUpperCase() || 'ATV-NOVO',
    name: name.trim() || 'Novo Ativo Fabril',
    modelName: selectedModelObj?.name,
    modelManufacturer: selectedModelObj?.manufacturer,
    sector: selectedSectorObj?.name,
    location: selectedLocationObj?.name,
    category,
    serialNumber,
    voltage,
    power,
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-card border border-border text-card-foreground rounded-2xl shadow-2xl overflow-hidden my-4 animate-in zoom-in-95">
        <div className="h-1.5 bg-[#E63946] w-full" />

        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center font-bold">
              <Cpu size={20} />
            </div>
            <div>
              <h2 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wider text-foreground">
                {assetToEdit
                  ? `Editar Ativo: ${assetToEdit.code}`
                  : 'Novo Cadastro de Ativo Fabril'}
              </h2>
              <p className="text-xs text-muted-foreground font-sans">
                Vínculo com Modelo da Máquina, Peças, Dados Técnicos, QR Code e Preventivas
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

        {/* Tabs */}
        <div className="flex border-b border-border px-4 pt-2 gap-2 bg-muted/10 overflow-x-auto text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('geral')}
            className={`px-3 py-2 font-condensed font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'geral'
                ? 'border-[#E63946] text-[#E63946]'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            1. Dados Gerais & Lotação
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('modelo')}
            className={`px-3 py-2 font-condensed font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'modelo'
                ? 'border-[#E63946] text-[#E63946]'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            2. Modelo & Peças Vinculadas {parts.length > 0 && `(${parts.length})`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tecnico')}
            className={`px-3 py-2 font-condensed font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'tecnico'
                ? 'border-[#E63946] text-[#E63946]'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            3. Dados Técnicos & Entendimento
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preventivas')}
            className={`px-3 py-2 font-condensed font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'preventivas'
                ? 'border-[#E63946] text-[#E63946]'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            4. QR Code & Preventivas ({schedules.length})
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs"
        >
          {/* TAB 1: GERAL */}
          {activeTab === 'geral' && (
            <div className="space-y-3.5 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Tag / Código do Ativo *
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Ex: PRE-003, TNC-002"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#E63946] focus:outline-none uppercase"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Nome / Descrição do Ativo *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Prensa Hidráulica 300T Linha 1"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Setor Fabril *
                  </label>
                  <select
                    value={sectorId}
                    onChange={(e) => {
                      setSectorId(e.target.value)
                      const matchingLoc = locationsList.filter((l) => l.sectorId === e.target.value)
                      if (matchingLoc.length > 0) setLocationId(matchingLoc[0].id)
                    }}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans font-medium"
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
                    Localização Física / Posto *
                  </label>
                  <select
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                  >
                    {availableLocations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Criticidade Operacional *
                  </label>
                  <select
                    value={criticality}
                    onChange={(e) => setCriticality(e.target.value as any)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                  >
                    <option value="Alta">Alta (Gargalo / Parada Crítica)</option>
                    <option value="Média">Média (Impacto Moderado)</option>
                    <option value="Baixa">Baixa (Equipamento Secundário)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Status Operacional *
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                  >
                    <option value="Operacional">Operacional (Em Produção)</option>
                    <option value="Em Manutenção">Em Manutenção (Intervenção)</option>
                    <option value="Atenção">Atenção (Alerta Preditivo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Disponibilidade (% Atual)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={availability}
                    onChange={(e) => setAvailability(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Número de Série (Plaqueta)
                  </label>
                  <input
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    placeholder="Ex: SCH-300T-2021-089"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Data de Instalação / Comissionamento
                  </label>
                  <input
                    type="text"
                    value={installationDate}
                    onChange={(e) => setInstallationDate(e.target.value)}
                    placeholder="Ex: 15/03/2021"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-sans focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MODELO E PECAS */}
          {activeTab === 'modelo' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-2.5">
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-purple-400">
                  Vínculo com Modelo da Máquina Mestre
                </label>
                <select
                  value={modelId}
                  onChange={(e) => handleModelSelect(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-background border border-purple-500/30 text-foreground text-xs font-semibold focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  <option value="">-- Selecione o Modelo Padrão --</option>
                  {modelsList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.manufacturer}) - {m.code}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-muted-foreground font-sans">
                  Ao selecionar um modelo, os dados técnicos, observações de manutenção e lista de
                  peças padronizadas são importados automaticamente para o ativo.
                </p>
              </div>

              {selectedModelObj && (
                <div className="p-3.5 rounded-xl bg-card border border-border space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-condensed font-bold text-xs uppercase text-foreground">
                      Resumo do Modelo Selecionado
                    </span>
                    <span className="font-mono text-[10px] text-purple-400 font-bold px-2 py-0.5 rounded bg-purple-500/10">
                      {selectedModelObj.code}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-muted-foreground">
                    <div>
                      <span className="text-[10px] uppercase block">Fabricante:</span>
                      <strong className="text-foreground">{selectedModelObj.manufacturer}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase block">Potência:</span>
                      <strong className="text-foreground">{selectedModelObj.power || 'N/A'}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase block">Pressão:</span>
                      <strong className="text-foreground">
                        {selectedModelObj.pressure || 'N/A'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase block">Peças Padrão:</span>
                      <strong className="text-foreground">
                        {selectedModelObj.parts.length} itens
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Linked Parts */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-condensed font-bold text-xs uppercase text-foreground">
                    Peças Vinculadas ao Ativo ({parts.length})
                  </span>
                  <span className="text-[10px] text-muted-foreground font-sans">
                    Utilizadas em requisições de OS e reposição
                  </span>
                </div>

                {parts.length > 0 ? (
                  <div className="space-y-1.5 max-h-52 overflow-y-auto">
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
                        <span className="text-[10px] text-muted-foreground font-mono bg-muted/40 px-2 py-0.5 rounded">
                          {p.recommendedReplacementHours
                            ? `${p.recommendedReplacementHours}h vida útil`
                            : 'Sob Demanda'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-5 text-center border border-dashed border-border rounded-xl text-muted-foreground text-xs">
                    Nenhuma peça associada. Selecione um Modelo de Máquina para carregar a lista de
                    peças.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: DADOS TECNICOS E ENTENDIMENTO */}
          {activeTab === 'tecnico' && (
            <div className="space-y-3.5 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Potência / Motor
                  </label>
                  <input
                    type="text"
                    value={power}
                    onChange={(e) => setPower(e.target.value)}
                    placeholder="Ex: 45 kW / 60 CV"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Tensão Elétrica
                  </label>
                  <input
                    type="text"
                    value={voltage}
                    onChange={(e) => setVoltage(e.target.value)}
                    placeholder="Ex: 380V Trifásico"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Pressão de Trabalho
                  </label>
                  <input
                    type="text"
                    value={workingPressure}
                    onChange={(e) => setWorkingPressure(e.target.value)}
                    placeholder="Ex: 210 bar"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Capacidade / Tonelagem
                  </label>
                  <input
                    type="text"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    placeholder="Ex: 300 Toneladas"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Horímetro Acumulado (Horas)
                  </label>
                  <input
                    type="number"
                    value={operatingHours}
                    onChange={(e) => setOperatingHours(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Lubrificante & Volume do Cárter
                </label>
                <input
                  type="text"
                  value={lubricant}
                  onChange={(e) => setLubricant(e.target.value)}
                  placeholder="Ex: Óleo Hidráulico Mineral ISO VG 68 (Volume Cárter: 450 Litros)"
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Dados de Entendimento da Máquina (Operação e Ciclo)
                </label>
                <textarea
                  rows={3}
                  value={machineUnderstanding}
                  onChange={(e) => setMachineUnderstanding(e.target.value)}
                  placeholder="Instruções de entendimento da máquina para a equipe de chão de fábrica..."
                  className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Observações e Cuidados de Manutenção
                </label>
                <textarea
                  rows={3}
                  value={maintenanceNotes}
                  onChange={(e) => setMaintenanceNotes(e.target.value)}
                  placeholder="Procedimentos de manutenção, torques, alinhamento e pontos de lubrificação..."
                  className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Requisitos de Segurança & Bloqueio LOTO (NR-10 / NR-12 / NR-13)
                </label>
                <input
                  type="text"
                  value={safetyGuidelines}
                  onChange={(e) => setSafetyGuidelines(e.target.value)}
                  placeholder="Ex: Bloqueio mecânico obrigatório na descida do martelo e LOTO elétrico..."
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                />
              </div>
            </div>
          )}

          {/* TAB 4: QR CODE E PREVENTIVAS */}
          {activeTab === 'preventivas' && (
            <div className="space-y-4 animate-in fade-in">
              {/* QR Code Section: Visual Display + Manual Input + Generator + PRINT LABEL ACTION */}
              <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-3.5">
                <div className="flex items-center justify-between border-b border-border/70 pb-2">
                  <div className="flex items-center gap-2">
                    <QrIcon size={16} className="text-[#E63946]" />
                    <span className="font-condensed font-bold text-xs uppercase tracking-wider text-foreground">
                      Identificação Física & Etiqueta QR Code do Ativo
                    </span>
                  </div>

                  {/* High visibility Quick Print Button */}
                  <button
                    type="button"
                    onClick={() => setIsLabelPreviewOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
                  >
                    <Printer size={13} />
                    Imprimir Etiqueta
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  {/* Left: Industrial Physical Label Preview in Tab */}
                  <div className="md:col-span-5 flex flex-col items-center justify-center p-2 rounded-lg bg-card/80 border border-border">
                    <div className="w-full flex items-center justify-between text-[10px] text-muted-foreground font-condensed uppercase font-bold mb-1.5 px-1">
                      <span>Prévia da Etiqueta Industrial</span>
                      <span className="text-[#E63946]">5x3 cm</span>
                    </div>

                    <IndustrialLabel
                      data={labelData}
                      compact={true}
                      showCutBorder={true}
                      className="shadow-sm"
                    />

                    <button
                      type="button"
                      onClick={() => setIsLabelPreviewOpen(true)}
                      className="mt-2 text-[11px] font-condensed font-bold uppercase text-[#E63946] hover:underline inline-flex items-center gap-1"
                    >
                      <Eye size={12} /> Ampliar & Pré-visualizar Impressão
                    </button>
                  </div>

                  {/* Right: Manual Input + Action Buttons */}
                  <div className="md:col-span-7 space-y-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Código do QR Code (Manual ou Gerado Automaticamente) *
                      </label>
                      <input
                        type="text"
                        value={qrCode}
                        onChange={(e) => setQrCode(e.target.value)}
                        placeholder="Ex: PCM-QR-PRE003-8821"
                        className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                      />
                      <p className="text-[10px] text-muted-foreground mt-1 font-sans">
                        Identificador único escaneável pronto para impressão física e colagem nas
                        máquinas.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleGenerateQrCode}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-card hover:bg-muted border border-border text-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
                      >
                        <Sparkles size={13} className="text-[#E63946]" />
                        Gerar Novo Código
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsLabelPreviewOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
                      >
                        <Printer size={13} />
                        Imprimir Etiqueta
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyForPrint}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-card hover:bg-muted border border-border text-muted-foreground hover:text-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
                        title="Copiar texto do QR"
                      >
                        <Copy size={13} />
                        Copiar
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Add maintenance schedule */}
              <div className="p-3.5 rounded-xl bg-muted/20 border border-border space-y-3">
                <span className="font-condensed font-bold text-xs uppercase text-foreground flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#E63946]" />
                  Vincular Nova Rotina Periódica (Preventiva / Preditiva)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Título da rotina (ex: Troca de Filtros e Lubrificação)"
                      value={newScheduleTitle}
                      onChange={(e) => setNewScheduleTitle(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={newScheduleType}
                      onChange={(e) => setNewScheduleType(e.target.value as any)}
                      className="w-1/2 h-8 px-2 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                    >
                      <option value="Preventiva">Preventiva</option>
                      <option value="Preditiva">Preditiva</option>
                    </select>
                    <select
                      value={newScheduleFreq}
                      onChange={(e) => setNewScheduleFreq(e.target.value as any)}
                      className="w-1/2 h-8 px-2 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                    >
                      <option value="Diária">Diária</option>
                      <option value="Semanal">Semanal</option>
                      <option value="Quinzenal">Quinzenal</option>
                      <option value="Mensal">Mensal</option>
                      <option value="Trimestral">Trimestral</option>
                      <option value="Semestral">Semestral</option>
                      <option value="Anual">Anual</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <input
                    type="text"
                    placeholder="Responsável Técnico (ex: Lucas Pereira)"
                    value={newScheduleResp}
                    onChange={(e) => setNewScheduleResp(e.target.value)}
                    className="w-64 h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSchedule}
                    className="h-8 px-3 rounded-md bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm transition-all"
                  >
                    <Plus size={14} /> Vincular
                  </button>
                </div>
              </div>

              {/* Schedules List */}
              <div className="space-y-2">
                <span className="font-condensed font-bold text-xs uppercase text-muted-foreground block">
                  Rotinas Programadas ({schedules.length})
                </span>

                {schedules.length > 0 ? (
                  <div className="space-y-2 max-h-52 overflow-y-auto">
                    {schedules.map((sch) => (
                      <div
                        key={sch.id}
                        className="p-2.5 rounded-lg border border-border bg-background flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`font-condensed font-bold text-[10px] px-2 py-0.5 rounded shrink-0 ${
                              sch.type === 'Preventiva'
                                ? 'bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30'
                                : 'bg-[#4DA3FF]/15 text-[#4DA3FF] border border-[#4DA3FF]/30'
                            }`}
                          >
                            {sch.type} • {sch.frequency}
                          </span>
                          <div className="min-w-0">
                            <span className="font-semibold text-foreground block truncate">
                              {sch.title}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              Resp: {sch.responsible} • Próx: {sch.nextExecution}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveSchedule(sch.id)}
                          className="p-1 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-5 text-center border border-dashed border-border rounded-xl text-muted-foreground text-xs">
                    Nenhuma rotina preventiva cadastrada para este ativo.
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
                    if (activeTab === 'modelo') setActiveTab('geral')
                    else if (activeTab === 'tecnico') setActiveTab('modelo')
                    else if (activeTab === 'preventivas') setActiveTab('tecnico')
                  }}
                  className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-condensed uppercase font-semibold"
                >
                  Voltar
                </button>
              )}
              {activeTab !== 'preventivas' && (
                <button
                  type="button"
                  onClick={() => {
                    if (activeTab === 'geral') setActiveTab('modelo')
                    else if (activeTab === 'modelo') setActiveTab('tecnico')
                    else if (activeTab === 'tecnico') setActiveTab('preventivas')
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
                className="px-5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
              >
                {assetToEdit ? 'Atualizar Ativo' : 'Salvar Ativo Mestre'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Label Print Modal */}
      <LabelPrintModal
        isOpen={isLabelPreviewOpen}
        onClose={() => setIsLabelPreviewOpen(false)}
        data={labelData}
      />
    </div>
  )
}
