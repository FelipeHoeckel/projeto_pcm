import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Database,
  Building2,
  MapPin,
  UserCheck,
  Wrench,
  Cpu,
  Plus,
  Search,
  Edit,
  Trash2,
  CheckCircle2,
  Factory,
  Package,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Clock,
  ExternalLink,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { PriorityBadge } from '@/components/common/PriorityBadge'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  MOCK_SECTORS_MASTER,
  MOCK_LOCATIONS_MASTER,
  MOCK_REQUESTERS_MASTER,
  MOCK_SERVICE_TYPES_MASTER,
  MOCK_MACHINE_MODELS_MASTER,
  MOCK_EQUIPMENT_LIST,
  SectorMaster,
  LocationMaster,
  RequesterMaster,
  ServiceTypeMaster,
  MachineModelMaster,
  Equipment,
} from '@/data/mockData'
import { SectorModal } from '@/components/cadastros/SectorModal'
import { LocationModal } from '@/components/cadastros/LocationModal'
import { RequesterModal } from '@/components/cadastros/RequesterModal'
import { ServiceTypeModal } from '@/components/cadastros/ServiceTypeModal'
import { MachineModelModal } from '@/components/cadastros/MachineModelModal'
import { AssetModal } from '@/components/cadastros/AssetModal'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export default function CadastrosMestre() {
  const navigate = useNavigate()
  const { toast } = useToast()

  // Master Lists State
  const [activeTab, setActiveTab] = useState<
    'setores' | 'locais' | 'solicitantes' | 'servicos' | 'modelos' | 'ativos'
  >('setores')

  const [sectors, setSectors] = useState<SectorMaster[]>(MOCK_SECTORS_MASTER)
  const [locations, setLocations] = useState<LocationMaster[]>(MOCK_LOCATIONS_MASTER)
  const [requesters, setRequesters] = useState<RequesterMaster[]>(MOCK_REQUESTERS_MASTER)
  const [serviceTypes, setServiceTypes] = useState<ServiceTypeMaster[]>(MOCK_SERVICE_TYPES_MASTER)
  const [models, setModels] = useState<MachineModelMaster[]>(MOCK_MACHINE_MODELS_MASTER)
  const [assets, setAssets] = useState<Equipment[]>(MOCK_EQUIPMENT_LIST)

  // Search
  const [searchTerm, setSearchTerm] = useState('')

  // Modals state
  const [sectorModalOpen, setSectorModalOpen] = useState(false)
  const [sectorToEdit, setSectorToEdit] = useState<SectorMaster | null>(null)

  const [locationModalOpen, setLocationModalOpen] = useState(false)
  const [locationToEdit, setLocationToEdit] = useState<LocationMaster | null>(null)

  const [requesterModalOpen, setRequesterModalOpen] = useState(false)
  const [requesterToEdit, setRequesterToEdit] = useState<RequesterMaster | null>(null)

  const [serviceTypeModalOpen, setServiceTypeModalOpen] = useState(false)
  const [serviceTypeToEdit, setServiceTypeToEdit] = useState<ServiceTypeMaster | null>(null)

  const [modelModalOpen, setModelModalOpen] = useState(false)
  const [modelToEdit, setModelToEdit] = useState<MachineModelMaster | null>(null)

  const [assetModalOpen, setAssetModalOpen] = useState(false)
  const [assetToEdit, setAssetToEdit] = useState<Equipment | null>(null)

  // 1. Sector Handlers
  const handleSaveSector = (sector: SectorMaster) => {
    const exists = sectors.some((s) => s.id === sector.id)
    if (exists) {
      setSectors(sectors.map((s) => (s.id === sector.id ? sector : s)))
      toast({ title: 'Setor atualizado com sucesso!' })
    } else {
      setSectors([...sectors, sector])
      toast({ title: 'Novo setor cadastrado!' })
    }
  }

  const handleDeleteSector = (id: string) => {
    if (confirm('Deseja realmente remover este setor?')) {
      setSectors(sectors.filter((s) => s.id !== id))
      toast({ title: 'Setor removido' })
    }
  }

  // 2. Location Handlers
  const handleSaveLocation = (loc: LocationMaster) => {
    const exists = locations.some((l) => l.id === loc.id)
    if (exists) {
      setLocations(locations.map((l) => (l.id === loc.id ? loc : l)))
      toast({ title: 'Localização atualizada com sucesso!' })
    } else {
      setLocations([...locations, loc])
      toast({ title: 'Nova localização cadastrada!' })
    }
  }

  const handleDeleteLocation = (id: string) => {
    if (confirm('Deseja realmente remover esta localização?')) {
      setLocations(locations.filter((l) => l.id !== id))
      toast({ title: 'Localização removida' })
    }
  }

  // 3. Requester Handlers
  const handleSaveRequester = (req: RequesterMaster) => {
    const exists = requesters.some((r) => r.id === req.id)
    if (exists) {
      setRequesters(requesters.map((r) => (r.id === req.id ? req : r)))
      toast({ title: 'Solicitante atualizado com sucesso!' })
    } else {
      setRequesters([...requesters, req])
      toast({ title: 'Novo solicitante cadastrado!' })
    }
  }

  const handleDeleteRequester = (id: string) => {
    if (confirm('Deseja realmente remover este solicitante?')) {
      setRequesters(requesters.filter((r) => r.id !== id))
      toast({ title: 'Solicitante removido' })
    }
  }

  // 4. Service Type Handlers
  const handleSaveServiceType = (st: ServiceTypeMaster) => {
    const exists = serviceTypes.some((s) => s.id === st.id)
    if (exists) {
      setServiceTypes(serviceTypes.map((s) => (s.id === st.id ? st : s)))
      toast({ title: 'Tipo de serviço atualizado!' })
    } else {
      setServiceTypes([...serviceTypes, st])
      toast({ title: 'Novo tipo de serviço cadastrado!' })
    }
  }

  const handleDeleteServiceType = (id: string) => {
    if (confirm('Deseja realmente remover este tipo de serviço?')) {
      setServiceTypes(serviceTypes.filter((s) => s.id !== id))
      toast({ title: 'Tipo de serviço removido' })
    }
  }

  // 5. Machine Model Handlers
  const handleSaveModel = (mod: MachineModelMaster) => {
    const exists = models.some((m) => m.id === mod.id)
    if (exists) {
      setModels(models.map((m) => (m.id === mod.id ? mod : m)))
      toast({ title: 'Modelo de máquina atualizado!' })
    } else {
      setModels([...models, mod])
      toast({ title: 'Novo modelo de máquina cadastrado!' })
    }
  }

  const handleDeleteModel = (id: string) => {
    if (confirm('Deseja remover este modelo de máquina?')) {
      setModels(models.filter((m) => m.id !== id))
      toast({ title: 'Modelo removido' })
    }
  }

  // 6. Asset Handlers
  const handleSaveAsset = (ast: Equipment) => {
    const exists = assets.some((a) => a.id === ast.id)
    if (exists) {
      setAssets(assets.map((a) => (a.id === ast.id ? ast : a)))
      toast({ title: 'Ativo atualizado!' })
    } else {
      setAssets([ast, ...assets])
      toast({ title: 'Novo ativo cadastrado!' })
    }
  }

  const handleDeleteAsset = (id: string) => {
    if (confirm('Deseja remover este ativo?')) {
      setAssets(assets.filter((a) => a.id !== id))
      toast({ title: 'Ativo removido' })
    }
  }

  // Filtered lists
  const filteredSectors = useMemo(() => {
    if (!searchTerm.trim()) return sectors
    const q = searchTerm.toLowerCase()
    return sectors.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        (s.manager && s.manager.toLowerCase().includes(q)),
    )
  }, [sectors, searchTerm])

  const filteredLocations = useMemo(() => {
    if (!searchTerm.trim()) return locations
    const q = searchTerm.toLowerCase()
    return locations.filter(
      (l) =>
        l.code.toLowerCase().includes(q) ||
        l.name.toLowerCase().includes(q) ||
        l.sectorName.toLowerCase().includes(q) ||
        (l.building && l.building.toLowerCase().includes(q)),
    )
  }, [locations, searchTerm])

  const filteredRequesters = useMemo(() => {
    if (!searchTerm.trim()) return requesters
    const q = searchTerm.toLowerCase()
    return requesters.filter(
      (r) =>
        r.code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q) ||
        r.sectorName.toLowerCase().includes(q),
    )
  }, [requesters, searchTerm])

  const filteredServiceTypes = useMemo(() => {
    if (!searchTerm.trim()) return serviceTypes
    const q = searchTerm.toLowerCase()
    return serviceTypes.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q),
    )
  }, [serviceTypes, searchTerm])

  const filteredModels = useMemo(() => {
    if (!searchTerm.trim()) return models
    const q = searchTerm.toLowerCase()
    return models.filter(
      (m) =>
        m.code.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q),
    )
  }, [models, searchTerm])

  const filteredAssets = useMemo(() => {
    if (!searchTerm.trim()) return assets
    const q = searchTerm.toLowerCase()
    return assets.filter(
      (a) =>
        a.code.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.sector.toLowerCase().includes(q) ||
        (a.modelName && a.modelName.toLowerCase().includes(q)),
    )
  }, [assets, searchTerm])

  return (
    <div className="space-y-6 animate-in fade-in pb-16">
      {/* 1. Page Header */}
      <PageHeader
        title="Base de Cadastros Mestre"
        subtitle="Gerenciamento autônomo de setores, locais, solicitantes, tipos de serviço, modelos e ativos para chamados"
        badgeText="PCM Dicorpo"
        actions={
          <div className="flex items-center gap-2">
            {activeTab === 'setores' && (
              <button
                type="button"
                onClick={() => {
                  setSectorToEdit(null)
                  setSectorModalOpen(true)
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]"
              >
                <Plus size={15} /> Novo Setor
              </button>
            )}
            {activeTab === 'locais' && (
              <button
                type="button"
                onClick={() => {
                  setLocationToEdit(null)
                  setLocationModalOpen(true)
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4DA3FF] hover:bg-[#60AFFF] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]"
              >
                <Plus size={15} /> Novo Local
              </button>
            )}
            {activeTab === 'solicitantes' && (
              <button
                type="button"
                onClick={() => {
                  setRequesterToEdit(null)
                  setRequesterModalOpen(true)
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3DD68C] hover:bg-[#4AE099] text-black font-semibold text-xs font-condensed uppercase tracking-wider transition-all min-h-[36px]"
              >
                <Plus size={15} /> Novo Solicitante
              </button>
            )}
            {activeTab === 'servicos' && (
              <button
                type="button"
                onClick={() => {
                  setServiceTypeToEdit(null)
                  setServiceTypeModalOpen(true)
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFB020] hover:bg-[#FFC04D] text-black font-semibold text-xs font-condensed uppercase tracking-wider transition-all min-h-[36px]"
              >
                <Plus size={15} /> Novo Tipo de Serviço
              </button>
            )}
            {activeTab === 'modelos' && (
              <button
                type="button"
                onClick={() => {
                  setModelToEdit(null)
                  setModelModalOpen(true)
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#9D4EDD] hover:bg-[#B067EF] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]"
              >
                <Plus size={15} /> Novo Modelo de Máquina
              </button>
            )}
            {activeTab === 'ativos' && (
              <button
                type="button"
                onClick={() => {
                  setAssetToEdit(null)
                  setAssetModalOpen(true)
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]"
              >
                <Plus size={15} /> Novo Ativo
              </button>
            )}
          </div>
        }
      />

      {/* 2. Overview Banner Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab('setores')}
          className={cn(
            'p-3.5 rounded-xl border text-left transition-all cursor-pointer',
            activeTab === 'setores'
              ? 'bg-[#E63946]/10 border-[#E63946] shadow-sm'
              : 'bg-card border-border hover:bg-muted/30',
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <Building2 size={16} className="text-[#E63946]" />
            <span className="font-heading font-black text-base text-foreground">
              {sectors.length}
            </span>
          </div>
          <span className="font-condensed font-bold uppercase text-[11px] text-foreground block">
            1. Setores
          </span>
          <span className="text-[10px] text-muted-foreground">Linhas de Produção</span>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab('locais')}
          className={cn(
            'p-3.5 rounded-xl border text-left transition-all cursor-pointer',
            activeTab === 'locais'
              ? 'bg-[#4DA3FF]/10 border-[#4DA3FF] shadow-sm'
              : 'bg-card border-border hover:bg-muted/30',
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <MapPin size={16} className="text-[#4DA3FF]" />
            <span className="font-heading font-black text-base text-foreground">
              {locations.length}
            </span>
          </div>
          <span className="font-condensed font-bold uppercase text-[11px] text-foreground block">
            2. Locais
          </span>
          <span className="text-[10px] text-muted-foreground">Galpões e Células</span>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab('solicitantes')}
          className={cn(
            'p-3.5 rounded-xl border text-left transition-all cursor-pointer',
            activeTab === 'solicitantes'
              ? 'bg-[#3DD68C]/10 border-[#3DD68C] shadow-sm'
              : 'bg-card border-border hover:bg-muted/30',
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <UserCheck size={16} className="text-[#3DD68C]" />
            <span className="font-heading font-black text-base text-foreground">
              {requesters.length}
            </span>
          </div>
          <span className="font-condensed font-bold uppercase text-[11px] text-foreground block">
            3. Solicitantes
          </span>
          <span className="text-[10px] text-muted-foreground">Operadores & Líderes</span>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab('servicos')}
          className={cn(
            'p-3.5 rounded-xl border text-left transition-all cursor-pointer',
            activeTab === 'servicos'
              ? 'bg-[#FFB020]/10 border-[#FFB020] shadow-sm'
              : 'bg-card border-border hover:bg-muted/30',
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <Wrench size={16} className="text-[#FFB020]" />
            <span className="font-heading font-black text-base text-foreground">
              {serviceTypes.length}
            </span>
          </div>
          <span className="font-condensed font-bold uppercase text-[11px] text-foreground block">
            4. Tipos Serviço
          </span>
          <span className="text-[10px] text-muted-foreground">Corretiva/Prev/Pred</span>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab('modelos')}
          className={cn(
            'p-3.5 rounded-xl border text-left transition-all cursor-pointer',
            activeTab === 'modelos'
              ? 'bg-[#9D4EDD]/10 border-[#9D4EDD] shadow-sm'
              : 'bg-card border-border hover:bg-muted/30',
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <Cpu size={16} className="text-[#9D4EDD]" />
            <span className="font-heading font-black text-base text-foreground">
              {models.length}
            </span>
          </div>
          <span className="font-condensed font-bold uppercase text-[11px] text-foreground block">
            5. Modelos
          </span>
          <span className="text-[10px] text-muted-foreground">Peças & Ficha Técnica</span>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab('ativos')}
          className={cn(
            'p-3.5 rounded-xl border text-left transition-all cursor-pointer',
            activeTab === 'ativos'
              ? 'bg-[#E63946]/10 border-[#E63946] shadow-sm'
              : 'bg-card border-border hover:bg-muted/30',
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <Factory size={16} className="text-[#E63946]" />
            <span className="font-heading font-black text-base text-foreground">
              {assets.length}
            </span>
          </div>
          <span className="font-condensed font-bold uppercase text-[11px] text-foreground block">
            6. Ativos
          </span>
          <span className="text-[10px] text-muted-foreground">Ficha & QR Code</span>
        </div>
      </div>

      {/* 3. Search and Quick Filter Bar */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            placeholder={`Buscar em ${activeTab}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 pl-9 pr-8 text-xs rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#E63946]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto text-xs font-condensed uppercase font-semibold">
          <span className="text-muted-foreground text-[11px] hidden md:inline">
            Módulo Selecionado:
          </span>
          <span className="px-2.5 py-1 rounded bg-muted text-foreground font-bold">
            {activeTab.toUpperCase()}
          </span>
        </div>
      </div>

      {/* 4. CRUD TABLES & LISTS */}

      {/* TAB 1: SETORES */}
      {activeTab === 'setores' && (
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm animate-in fade-in">
          <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
            <div>
              <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Building2 size={16} className="text-[#E63946]" />
                Cadastro Mestre de Setores Fabris ({filteredSectors.length})
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Lotação de ativos e roteamento de chamados de manutenção
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSectorToEdit(null)
                setSectorModalOpen(true)
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E63946] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
            >
              <Plus size={13} /> Novo Setor
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Setor / Linha</th>
                  <th className="p-3">Responsável Líder</th>
                  <th className="p-3">Descrição Operacional</th>
                  <th className="p-3 text-center">Locais</th>
                  <th className="p-3 text-center">Ativos</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredSectors.map((sector) => (
                  <tr key={sector.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-foreground">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full mr-2 align-middle"
                        style={{ backgroundColor: sector.color || '#E63946' }}
                      />
                      {sector.code}
                    </td>
                    <td className="p-3 font-semibold text-foreground">{sector.name}</td>
                    <td className="p-3 text-muted-foreground">{sector.manager || '—'}</td>
                    <td className="p-3 text-muted-foreground max-w-xs truncate">
                      {sector.description || '—'}
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-foreground">
                      {sector.locationCount ?? 0}
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-[#E63946]">
                      {sector.assetCount ?? 0}
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded text-[10px] font-condensed uppercase font-bold',
                          sector.status === 'Ativo'
                            ? 'bg-[#3DD68C]/15 text-[#3DD68C]'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {sector.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSectorToEdit(sector)
                            setSectorModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSector(sector.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: LOCAIS */}
      {activeTab === 'locais' && (
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm animate-in fade-in">
          <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
            <div>
              <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <MapPin size={16} className="text-[#4DA3FF]" />
                Cadastro Mestre de Localizações Físicas ({filteredLocations.length})
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Pontos de instalação e chão de fábrica vinculados aos setores
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLocationToEdit(null)
                setLocationModalOpen(true)
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#4DA3FF] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
            >
              <Plus size={13} /> Novo Local
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Nome da Localização</th>
                  <th className="p-3">Setor Pertencente</th>
                  <th className="p-3">Prédio / Pavilhão</th>
                  <th className="p-3">Piso / Nível</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLocations.map((loc) => (
                  <tr key={loc.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#4DA3FF]">{loc.code}</td>
                    <td className="p-3 font-semibold text-foreground">{loc.name}</td>
                    <td className="p-3">
                      <span className="font-medium text-foreground px-2 py-0.5 rounded bg-muted">
                        {loc.sectorName}
                      </span>
                    </td>
                    <td className="p-3 text-muted-foreground">{loc.building || '—'}</td>
                    <td className="p-3 text-muted-foreground">{loc.floor || '—'}</td>
                    <td className="p-3 text-center">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded text-[10px] font-condensed uppercase font-bold',
                          loc.status === 'Ativo'
                            ? 'bg-[#3DD68C]/15 text-[#3DD68C]'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {loc.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setLocationToEdit(loc)
                            setLocationModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLocation(loc.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SOLICITANTES */}
      {activeTab === 'solicitantes' && (
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm animate-in fade-in">
          <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
            <div>
              <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <UserCheck size={16} className="text-[#3DD68C]" />
                Cadastro Mestre de Solicitantes de Chamados ({filteredRequesters.length})
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Operadores líderes, supervisores e técnicos cadastrados para abertura de OS
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setRequesterToEdit(null)
                setRequesterModalOpen(true)
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#3DD68C] text-black font-semibold text-xs font-condensed uppercase tracking-wider shadow-sm"
            >
              <Plus size={13} /> Novo Solicitante
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Matrícula</th>
                  <th className="p-3">Nome do Solicitante</th>
                  <th className="p-3">Cargo / Função</th>
                  <th className="p-3">Setor Lotação</th>
                  <th className="p-3">Turno</th>
                  <th className="p-3">Telefone / Ramal</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRequesters.map((req) => (
                  <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#3DD68C]">{req.code}</td>
                    <td className="p-3 font-semibold text-foreground">{req.name}</td>
                    <td className="p-3 text-muted-foreground">{req.role}</td>
                    <td className="p-3">
                      <span className="font-medium text-foreground px-2 py-0.5 rounded bg-muted">
                        {req.sectorName}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-muted-foreground">{req.shift}</td>
                    <td className="p-3 text-muted-foreground">{req.phone || '—'}</td>
                    <td className="p-3 text-center">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded text-[10px] font-condensed uppercase font-bold',
                          req.status === 'Ativo'
                            ? 'bg-[#3DD68C]/15 text-[#3DD68C]'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setRequesterToEdit(req)
                            setRequesterModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRequester(req.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: TIPOS DE SERVICO */}
      {activeTab === 'servicos' && (
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm animate-in fade-in">
          <div className="p-4 border-b border-border flex items-center justify-between bg-muted/20">
            <div>
              <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Wrench size={16} className="text-[#FFB020]" />
                Cadastro Mestre de Tipos de Serviço Realizado ({filteredServiceTypes.length})
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Classificação de natureza da intervenção para direcionamento e tempo estimado
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setServiceTypeToEdit(null)
                setServiceTypeModalOpen(true)
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFB020] text-black font-semibold text-xs font-condensed uppercase tracking-wider shadow-sm"
            >
              <Plus size={13} /> Novo Tipo
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Tipo de Serviço</th>
                  <th className="p-3">Natureza</th>
                  <th className="p-3">Prioridade Padrão</th>
                  <th className="p-3 text-center">Tempo Estimado</th>
                  <th className="p-3 text-center">Aprovação Prévia</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredServiceTypes.map((st) => (
                  <tr key={st.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#FFB020]">{st.code}</td>
                    <td className="p-3 font-semibold text-foreground">{st.name}</td>
                    <td className="p-3">
                      <span className="font-condensed font-bold uppercase text-[10px] px-2 py-0.5 rounded bg-muted text-foreground">
                        {st.category}
                      </span>
                    </td>
                    <td className="p-3">
                      <PriorityBadge priority={st.defaultPriority} />
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-foreground">
                      {st.estimatedHours}h
                    </td>
                    <td className="p-3 text-center">
                      {st.requiresApproval ? (
                        <span className="text-[#FFB020] font-condensed uppercase text-[10px] font-bold">
                          Sim
                        </span>
                      ) : (
                        <span className="text-muted-foreground font-condensed uppercase text-[10px]">
                          Não
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded text-[10px] font-condensed uppercase font-bold',
                          st.status === 'Ativo'
                            ? 'bg-[#3DD68C]/15 text-[#3DD68C]'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {st.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setServiceTypeToEdit(st)
                            setServiceTypeModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteServiceType(st.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: MODELOS DE MAQUINAS */}
      {activeTab === 'modelos' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Cpu size={18} className="text-[#9D4EDD]" />
                Cadastro Mestre de Modelos de Máquinas ({filteredModels.length})
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Estrutura de modelo com peças padronizadas, dados técnicos e princípio de operação
                herdados pelos ativos
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setModelToEdit(null)
                setModelModalOpen(true)
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#9D4EDD] hover:bg-[#B067EF] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
            >
              <Plus size={14} /> Novo Modelo de Máquina
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredModels.map((mod) => (
              <div
                key={mod.id}
                className="bg-card border border-border rounded-xl p-5 space-y-4 hover:border-purple-500/50 transition-all shadow-sm"
              >
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-purple-500/15 text-purple-400">
                        {mod.code}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{mod.category}</span>
                    </div>
                    <h4 className="font-heading font-bold text-base text-foreground">{mod.name}</h4>
                    <span className="text-xs text-muted-foreground font-sans">
                      Fabricante: <strong className="text-foreground">{mod.manufacturer}</strong> •
                      Ano: {mod.year || '2022'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setModelToEdit(mod)
                        setModelModalOpen(true)
                      }}
                      className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                      title="Editar Modelo"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteModel(mod.id)}
                      className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                      title="Excluir Modelo"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Specs snapshot */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-muted/20 p-3 rounded-lg border border-border/60">
                  <div>
                    <span className="text-[10px] uppercase text-muted-foreground block">
                      Potência:
                    </span>
                    <strong className="text-foreground font-mono">{mod.power || 'N/A'}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-muted-foreground block">
                      Tensão:
                    </span>
                    <strong className="text-foreground font-mono">{mod.voltage || '380V'}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-muted-foreground block">
                      Pressão:
                    </span>
                    <strong className="text-foreground font-mono">{mod.pressure || 'N/A'}</strong>
                  </div>
                </div>

                {/* Machine Understanding Preview */}
                <div className="space-y-1 text-xs">
                  <span className="font-condensed font-bold uppercase text-[11px] text-purple-400 block">
                    Princípio de Funcionamento / Entendimento:
                  </span>
                  <p className="text-muted-foreground font-sans text-[11px] line-clamp-2 leading-relaxed">
                    {mod.machineUnderstanding}
                  </p>
                </div>

                {/* Parts Preview */}
                <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <Package size={14} className="text-purple-400" />
                    <strong>{mod.parts.length} peças</strong> padronizadas vinculadas
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setModelToEdit(mod)
                      setModelModalOpen(true)
                    }}
                    className="text-[#9D4EDD] font-condensed font-bold uppercase hover:underline"
                  >
                    Ver / Editar Peças →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: ATIVOS COMPLETOS */}
      {activeTab === 'ativos' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Factory size={18} className="text-[#E63946]" />
                Cadastro Mestre de Ativos ({filteredAssets.length})
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Ativos estruturados com modelo vinculado, peças, dados técnicos e QR Code
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/equipamentos')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider"
              >
                Abrir Painel Técnico de Equipamentos <ExternalLink size={13} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAssetToEdit(null)
                  setAssetModalOpen(true)
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
              >
                <Plus size={14} /> Novo Ativo
              </button>
            </div>
          </div>

          <div className="overflow-x-auto bg-card border border-border rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                <tr>
                  <th className="p-3">Tag / Código</th>
                  <th className="p-3">Nome do Ativo</th>
                  <th className="p-3">Setor & Local</th>
                  <th className="p-3">Modelo Vinculado</th>
                  <th className="p-3 text-center">Criticidade</th>
                  <th className="p-3 text-center">Disponibilidade</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAssets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#E63946]">{asset.code}</td>
                    <td className="p-3 font-semibold text-foreground">{asset.name}</td>
                    <td className="p-3">
                      <span className="block font-medium text-foreground">{asset.sector}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {asset.location || '—'}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="font-mono text-purple-400 font-semibold block">
                        {asset.modelName || asset.model?.name || 'Sem Modelo'}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {(asset.parts || asset.model?.parts || []).length} peças sobressalentes
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <PriorityBadge priority={asset.criticality} />
                    </td>
                    <td className="p-3 text-center font-mono font-bold">
                      <span
                        className={
                          asset.availability >= 85
                            ? 'text-[#3DD68C]'
                            : asset.availability >= 70
                              ? 'text-[#FFB020]'
                              : 'text-[#FF5A67]'
                        }
                      >
                        {asset.availability}%
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <StatusBadge status={asset.status} />
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAssetToEdit(asset)
                            setAssetModalOpen(true)
                          }}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAsset(asset.id)}
                          className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODALS */}
      <SectorModal
        isOpen={sectorModalOpen}
        onClose={() => setSectorModalOpen(false)}
        onSave={handleSaveSector}
        sectorToEdit={sectorToEdit}
      />

      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onSave={handleSaveLocation}
        locationToEdit={locationToEdit}
        sectorsList={sectors}
      />

      <RequesterModal
        isOpen={requesterModalOpen}
        onClose={() => setRequesterModalOpen(false)}
        onSave={handleSaveRequester}
        requesterToEdit={requesterToEdit}
        sectorsList={sectors}
      />

      <ServiceTypeModal
        isOpen={serviceTypeModalOpen}
        onClose={() => setServiceTypeModalOpen(false)}
        onSave={handleSaveServiceType}
        serviceTypeToEdit={serviceTypeToEdit}
      />

      <MachineModelModal
        isOpen={modelModalOpen}
        onClose={() => setModelModalOpen(false)}
        onSave={handleSaveModel}
        modelToEdit={modelToEdit}
      />

      <AssetModal
        isOpen={assetModalOpen}
        onClose={() => setAssetModalOpen(false)}
        onSave={handleSaveAsset}
        assetToEdit={assetToEdit}
        sectorsList={sectors}
        locationsList={locations}
        modelsList={models}
      />
    </div>
  )
}
