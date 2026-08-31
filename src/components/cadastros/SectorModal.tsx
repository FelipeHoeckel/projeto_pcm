import React, { useState, useEffect } from 'react'
import {
  X,
  Building2,
  Check,
  Users,
  Shield,
  Layers,
  ChevronRight,
  UserPlus,
  Trash2,
  Plus,
  Sparkles,
} from 'lucide-react'
import { SectorMaster, SectorType, AdminUser } from '@/data/mockData'
import { masterDataStore } from '@/data/masterDataStore'
import { cn } from '@/lib/utils'

interface SectorModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (sector: SectorMaster) => void
  sectorToEdit?: SectorMaster | null
  initialName?: string
  allSectors?: SectorMaster[]
}

export const SectorModal: React.FC<SectorModalProps> = ({
  isOpen,
  onClose,
  onSave,
  sectorToEdit,
  initialName = '',
  allSectors = [],
}) => {
  const adminUsersList: AdminUser[] = masterDataStore.getAdminUsers()

  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<SectorType>('setor')
  const [parentId, setParentId] = useState<string>('')
  const [manager, setManager] = useState('')
  const [leadUserId, setLeadUserId] = useState<string>('')
  const [subordinateUserIds, setSubordinateUserIds] = useState<string[]>([])
  const [color, setColor] = useState('#E63946')
  const [status, setStatus] = useState<'Ativo' | 'Inativo'>('Ativo')
  const [selectedShifts, setSelectedShifts] = useState<string[]>(['Turno A', 'Turno B'])

  // Tab de edição interna do modal (Geral vs Permissões / Subordinados)
  const [modalTab, setModalTab] = useState<'geral' | 'hierarquia' | 'permissoes'>('geral')

  // Permissões padrão do setor
  const [allowCrossSectorView, setAllowCrossSectorView] = useState(false)
  const [rowScope, setRowScope] = useState<'proprio_setor' | 'setor_e_subordinados' | 'todos'>(
    'setor_e_subordinados',
  )

  useEffect(() => {
    if (sectorToEdit) {
      setCode(sectorToEdit.code)
      setName(sectorToEdit.name)
      setDescription(sectorToEdit.description || '')
      setType(sectorToEdit.type || (sectorToEdit.parentId ? 'celula' : 'setor'))
      setParentId(sectorToEdit.parentId || '')
      setManager(sectorToEdit.manager || '')
      setLeadUserId(sectorToEdit.leadUserId || '')
      setSubordinateUserIds(sectorToEdit.subordinateUserIds || [])
      setColor(sectorToEdit.color || '#E63946')
      setStatus(sectorToEdit.status)
      setSelectedShifts(sectorToEdit.shifts || ['Turno A', 'Turno B'])
      setAllowCrossSectorView(sectorToEdit.permissions?.allowCrossSectorView ?? false)
      setRowScope(
        (sectorToEdit.permissions?.rowLevelRules?.[0]?.scope as any) || 'setor_e_subordinados',
      )
    } else {
      setCode(`SET-0${Math.floor(Math.random() * 90 + 10)}`)
      setName(initialName || '')
      setDescription('')
      setType('setor')
      setParentId('')
      setManager('')
      setLeadUserId('')
      setSubordinateUserIds([])
      setColor('#E63946')
      setStatus('Ativo')
      setSelectedShifts(['Turno A', 'Turno B'])
      setAllowCrossSectorView(false)
      setRowScope('setor_e_subordinados')
    }
    setModalTab('geral')
  }, [sectorToEdit, initialName, isOpen])

  if (!isOpen) return null

  // Filtra possíveis setores pais (excluindo a si mesmo para evitar ciclos)
  const availableParents = allSectors.filter(
    (s) => s.id !== sectorToEdit?.id && (!s.parentId || s.type === 'setor'),
  )

  const selectedLead = adminUsersList.find((u) => u.id === leadUserId)

  const handleToggleSubordinate = (userId: string) => {
    setSubordinateUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    )
  }

  const handleToggleShift = (shift: string) => {
    setSelectedShifts((prev) =>
      prev.includes(shift) ? prev.filter((s) => s !== shift) : [...prev, shift],
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const parentSector = parentId ? allSectors.find((s) => s.id === parentId) : undefined

    const newSector: SectorMaster = {
      id: sectorToEdit ? sectorToEdit.id : `sec-${Date.now()}`,
      code: code.trim().toUpperCase() || 'SET-NEW',
      name: name.trim(),
      description: description.trim() || undefined,
      type,
      parentId: parentId || undefined,
      parentName: parentSector?.name,
      manager: selectedLead?.name || manager.trim() || undefined,
      leadUserId: leadUserId || undefined,
      leadUserName: selectedLead?.name,
      leadUserRole: selectedLead?.role,
      leadUserEmail: selectedLead?.email,
      subordinateUserIds: subordinateUserIds.length > 0 ? subordinateUserIds : undefined,
      subordinateUsers: subordinateUserIds
        .map((uid) => {
          const user = adminUsersList.find((u) => u.id === uid)
          if (!user) return null
          return {
            id: user.id,
            name: user.name,
            role: user.role,
            email: user.email,
            isDirectSubordinate: true,
          }
        })
        .filter(Boolean) as any,
      permissions: {
        defaultModulePermissions: [
          {
            moduleId: 'os',
            moduleName: 'Ordens de Serviço',
            canView: true,
            canCreate: true,
            canEdit: true,
            canDelete: false,
            canApprove: type === 'setor',
          },
          {
            moduleId: 'equipamentos',
            moduleName: 'Equipamentos',
            canView: true,
            canCreate: false,
            canEdit: type === 'setor',
            canDelete: false,
          },
        ],
        rowLevelRules: [
          {
            entity: 'work_orders',
            scope: rowScope,
          },
          {
            entity: 'equipments',
            scope: rowScope,
          },
        ],
        allowCrossSectorView,
      },
      color,
      status,
      shifts: selectedShifts,
      locationCount: sectorToEdit?.locationCount ?? 0,
      assetCount: sectorToEdit?.assetCount ?? 0,
    }

    onSave(newSector)
    onClose()
  }

  const PRESET_COLORS = ['#E63946', '#4DA3FF', '#3DD68C', '#FFB020', '#9D4EDD', '#64748B']

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl my-6 bg-card border border-border text-card-foreground rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95">
        <div className="h-1 bg-[#E63946] w-full" />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center font-bold shrink-0">
              <Building2 size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                  {sectorToEdit ? 'Editar Setor / Célula Fabril' : 'Novo Setor ou Célula'}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  {type === 'celula' ? 'Célula de Produção' : 'Setor Operacional'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-sans">
                Modelagem da hierarquia real, responsável principal, subordinados e escopo de acesso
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

        {/* Modal Sub-Tabs */}
        <div className="flex border-b border-border bg-muted/20 px-5 pt-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => setModalTab('geral')}
            className={cn(
              'pb-2.5 px-3 font-condensed font-bold uppercase tracking-wider border-b-2 transition-all',
              modalTab === 'geral'
                ? 'border-[#E63946] text-[#E63946]'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            1. Dados Gerais & Identificação
          </button>
          <button
            type="button"
            onClick={() => setModalTab('hierarquia')}
            className={cn(
              'pb-2.5 px-3 font-condensed font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5',
              modalTab === 'hierarquia'
                ? 'border-[#E63946] text-[#E63946]'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            <Users size={13} />
            2. Hierarquia & Equipe ({subordinateUserIds.length + (leadUserId ? 1 : 0)})
          </button>
          <button
            type="button"
            onClick={() => setModalTab('permissoes')}
            className={cn(
              'pb-2.5 px-3 font-condensed font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5',
              modalTab === 'permissoes'
                ? 'border-[#E63946] text-[#E63946]'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            <Shield size={13} />
            3. Escopo & Permissões
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {/* =================== TAB 1: DADOS GERAIS =================== */}
          {modalTab === 'geral' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Código / Sigla *
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Ex: COS-00, COS-CEL-01"
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#E63946] focus:outline-none uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Tipo de Estrutura *
                  </label>
                  <select
                    value={type}
                    onChange={(e) => {
                      const newType = e.target.value as SectorType
                      setType(newType)
                      if (newType === 'setor') {
                        setParentId('')
                      }
                    }}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-semibold focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  >
                    <option value="setor">Setor Fabril Principal (Nível Pai)</option>
                    <option value="celula">Célula de Produção (Sub-nível)</option>
                    <option value="linha">Linha de Montagem / Manufatura</option>
                    <option value="departamento">Departamento de Apoio</option>
                  </select>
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
                    <option value="Ativo">Ativo (Liberado no PCM)</option>
                    <option value="Inativo">Inativo (Bloqueado)</option>
                  </select>
                </div>
              </div>

              {/* Setor Pai se for célula/linha */}
              {type !== 'setor' && (
                <div className="p-3.5 rounded-lg border border-[#4DA3FF]/30 bg-[#4DA3FF]/5 space-y-2 animate-in fade-in">
                  <label className="text-[11px] font-condensed font-bold uppercase tracking-wider text-[#4DA3FF] flex items-center gap-1.5">
                    <Layers size={13} />
                    Vínculo com Setor Pai (Hierarquia Operacional) *
                  </label>
                  <p className="text-[11px] text-muted-foreground font-sans">
                    Selecione o setor fabril superior ao qual esta célula pertence (exemplo: Célula
                    01 pertence ao Setor de Costura).
                  </p>
                  <select
                    value={parentId}
                    onChange={(e) => setParentId(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-semibold focus:ring-2 focus:ring-[#4DA3FF] focus:outline-none font-sans"
                  >
                    <option value="">Selecione o Setor Pai...</option>
                    {availableParents.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.name} ({sec.code}) {sec.manager ? `— Líder: ${sec.manager}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Nome do Setor / Célula *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Setor de Costura, Célula de Costura 01, Prensagem 300T"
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
                  placeholder="Descreva os processos industriais, maquinários atendidos ou escopo da célula..."
                  className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans resize-none"
                />
              </div>

              {/* Turnos de atuação */}
              <div>
                <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Turnos de Operação
                </label>
                <div className="flex flex-wrap gap-2">
                  {['Turno A', 'Turno B', 'Turno C', 'Administrativo'].map((sh) => {
                    const isSelected = selectedShifts.includes(sh)
                    return (
                      <button
                        key={sh}
                        type="button"
                        onClick={() => handleToggleShift(sh)}
                        className={cn(
                          'px-2.5 py-1 rounded-md text-xs font-condensed uppercase font-bold border transition-all',
                          isSelected
                            ? 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/40'
                            : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground',
                        )}
                      >
                        {isSelected ? '✓ ' : '+ '} {sh}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Cor de Identificação */}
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
            </div>
          )}

          {/* =================== TAB 2: HIERARQUIA & EQUIPE =================== */}
          {modalTab === 'hierarquia' && (
            <div className="space-y-4 animate-in fade-in">
              {/* Responsável Principal */}
              <div className="p-3.5 rounded-lg border border-[#E63946]/30 bg-[#E63946]/5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-condensed font-bold uppercase tracking-wider text-[#E63946] flex items-center gap-1.5">
                    <Shield size={13} />
                    Responsável Principal / Gestor do Setor (Líder) *
                  </label>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    Usuário Administrativo
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground font-sans leading-relaxed">
                  Defina o usuário com autoridade sobre este setor. As ordens de serviço, aprovações
                  técnicas e equipes deste setor responderão a ele.
                </p>

                <select
                  value={leadUserId}
                  onChange={(e) => {
                    setLeadUserId(e.target.value)
                    const user = adminUsersList.find((u) => u.id === e.target.value)
                    if (user) {
                      setManager(user.name)
                    }
                  }}
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-semibold focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
                >
                  <option value="">Selecione o Usuário Responsável...</option>
                  {adminUsersList.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} — {user.role} ({user.accessLevel} • {user.department})
                    </option>
                  ))}
                </select>

                {selectedLead ? (
                  <div className="p-2.5 rounded bg-background/80 border border-border flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-md font-condensed font-bold flex items-center justify-center text-white text-[11px]"
                        style={{ backgroundColor: selectedLead.avatarColor || '#E63946' }}
                      >
                        {selectedLead.initials}
                      </span>
                      <div>
                        <div className="font-semibold text-foreground">{selectedLead.name}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">
                          {selectedLead.email}
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-condensed uppercase font-bold bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30">
                      Responsável Ativo
                    </span>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[10px] text-muted-foreground uppercase font-bold mb-1">
                      Ou informe o nome do gestor (fallback textual):
                    </label>
                    <input
                      type="text"
                      value={manager}
                      onChange={(e) => setManager(e.target.value)}
                      placeholder="Ex: Helena Ribeiro, Marcos Almeida"
                      className="w-full h-8 px-3 rounded bg-background border border-border text-foreground text-xs"
                    />
                  </div>
                )}
              </div>

              {/* Subordinados Vinculados */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-[11px] font-condensed font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                      <Users size={13} className="text-[#3DD68C]" />
                      Subordinados Vinculados a Este Setor / Responsável
                    </label>
                    <p className="text-[10px] text-muted-foreground font-sans">
                      Selecione os operadores, líderes de célula ou técnicos que respondem a esta
                      estrutura
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#3DD68C]">
                    {subordinateUserIds.length} selecionados
                  </span>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-1.5 p-2 rounded-lg border border-border bg-background/50">
                  {adminUsersList
                    .filter((u) => u.id !== leadUserId)
                    .map((user) => {
                      const isSelected = subordinateUserIds.includes(user.id)
                      return (
                        <div
                          key={user.id}
                          onClick={() => handleToggleSubordinate(user.id)}
                          className={cn(
                            'p-2 rounded-md border text-xs flex items-center justify-between cursor-pointer transition-all',
                            isSelected
                              ? 'border-[#3DD68C] bg-[#3DD68C]/10 text-foreground'
                              : 'border-border bg-card hover:bg-muted/40 text-muted-foreground hover:text-foreground',
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {}}
                              className="accent-[#3DD68C] rounded"
                            />
                            <div>
                              <strong className="text-foreground block">{user.name}</strong>
                              <span className="text-[10px] text-muted-foreground font-mono">
                                {user.role} • {user.department || user.shift}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-muted-foreground">
                            {user.email}
                          </span>
                        </div>
                      )
                    })}
                </div>
              </div>
            </div>
          )}

          {/* =================== TAB 3: ESCOPO & PERMISSÕES =================== */}
          {modalTab === 'permissoes' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="p-3.5 rounded-lg border border-[#3DD68C]/30 bg-[#3DD68C]/5 space-y-2">
                <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-[#3DD68C] flex items-center gap-1.5">
                  <Shield size={13} />
                  Controle de Acesso em Nível de Linha (Row-Level Security)
                </h4>
                <p className="text-[11px] text-muted-foreground font-sans">
                  Determina a visibilidade dos registros (Ordens de Serviço, Ativos, Histórico de
                  Manutenção) para usuários cujo acesso herda deste setor.
                </p>

                <div className="space-y-2 pt-1">
                  <label
                    className={cn(
                      'p-2.5 rounded-lg border text-xs flex items-start gap-2 cursor-pointer transition-all',
                      rowScope === 'setor_e_subordinados'
                        ? 'border-[#E63946] bg-[#E63946]/10'
                        : 'border-border bg-card',
                    )}
                  >
                    <input
                      type="radio"
                      name="rowScope"
                      checked={rowScope === 'setor_e_subordinados'}
                      onChange={() => setRowScope('setor_e_subordinados')}
                      className="mt-0.5 accent-[#E63946]"
                    />
                    <div>
                      <strong className="text-foreground block font-condensed uppercase tracking-wide">
                        Setor e Subordinados / Células Filhas (Padrão de Gestão)
                      </strong>
                      <span className="text-[10px] text-muted-foreground font-sans block">
                        O responsável e seus liderados visualizam dados deste setor e de todas as
                        células filhas subordinadas.
                      </span>
                    </div>
                  </label>

                  <label
                    className={cn(
                      'p-2.5 rounded-lg border text-xs flex items-start gap-2 cursor-pointer transition-all',
                      rowScope === 'proprio_setor'
                        ? 'border-[#E63946] bg-[#E63946]/10'
                        : 'border-border bg-card',
                    )}
                  >
                    <input
                      type="radio"
                      name="rowScope"
                      checked={rowScope === 'proprio_setor'}
                      onChange={() => setRowScope('proprio_setor')}
                      className="mt-0.5 accent-[#E63946]"
                    />
                    <div>
                      <strong className="text-foreground block font-condensed uppercase tracking-wide">
                        Apenas Próprio Setor / Célula Específica (Isolado)
                      </strong>
                      <span className="text-[10px] text-muted-foreground font-sans block">
                        Restrito exclusivamente aos ativos e ordens da célula cadastrada.
                      </span>
                    </div>
                  </label>

                  <label
                    className={cn(
                      'p-2.5 rounded-lg border text-xs flex items-start gap-2 cursor-pointer transition-all',
                      rowScope === 'todos'
                        ? 'border-[#E63946] bg-[#E63946]/10'
                        : 'border-border bg-card',
                    )}
                  >
                    <input
                      type="radio"
                      name="rowScope"
                      checked={rowScope === 'todos'}
                      onChange={() => setRowScope('todos')}
                      className="mt-0.5 accent-[#E63946]"
                    />
                    <div>
                      <strong className="text-foreground block font-condensed uppercase tracking-wide">
                        Todos os Setores da Planta (Global)
                      </strong>
                      <span className="text-[10px] text-muted-foreground font-sans block">
                        Acesso irrestrito a todos os setores fabris do PCM Dicorpo.
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Checkbox Cross-Sector */}
              <div className="p-3 rounded-lg border border-border bg-background/50 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-foreground text-xs">
                    Permitir Leitura Cruzada de Outros Setores
                  </div>
                  <div className="text-[10px] text-muted-foreground font-sans">
                    Permite aos operadores consultar histórico de ativos de outras linhas em modo
                    somente leitura
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={allowCrossSectorView}
                  onChange={(e) => setAllowCrossSectorView(e.target.checked)}
                  className="w-4 h-4 accent-[#E63946]"
                />
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-3 border-t border-border flex items-center justify-between">
            <div className="text-[11px] text-muted-foreground font-sans">
              * Campos obrigatórios para manutenção da hierarquia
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
                className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm"
              >
                {sectorToEdit ? 'Atualizar Estrutura' : 'Salvar Setor'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
