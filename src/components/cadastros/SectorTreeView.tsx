import React, { useState } from 'react'
import {
  Building2,
  ChevronRight,
  ChevronDown,
  Layers,
  Users,
  Shield,
  Edit,
  Trash2,
  Plus,
  CornerDownRight,
  UserCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Search,
  Filter,
  Eye,
  Briefcase,
} from 'lucide-react'
import { SectorMaster, AdminUser } from '@/data/mockData'
import { cn } from '@/lib/utils'

interface SectorTreeViewProps {
  sectors: SectorMaster[]
  onEditSector: (sector: SectorMaster) => void
  onDeleteSector: (sectorId: string) => void
  onAddSubSector: (parentSector: SectorMaster) => void
  onOpenNewSector: () => void
  searchQuery?: string
}

export const SectorTreeView: React.FC<SectorTreeViewProps> = ({
  sectors,
  onEditSector,
  onDeleteSector,
  onAddSubSector,
  onOpenNewSector,
  searchQuery = '',
}) => {
  // Controle de nós expandidos (por padrão, os principais vêm abertos)
  const [expandedSectors, setExpandedSectors] = useState<Record<string, boolean>>({
    'sec-costura': true,
    'sec-1': true,
    'sec-2': true,
  })

  const [filterType, setFilterType] = useState<'all' | 'setores' | 'celulas'>('all')

  const toggleExpand = (id: string) => {
    setExpandedSectors((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  const expandAll = () => {
    const all: Record<string, boolean> = {}
    sectors.forEach((s) => {
      all[s.id] = true
    })
    setExpandedSectors(all)
  }

  const collapseAll = () => {
    setExpandedSectors({})
  }

  // Setores raiz
  const rootSectors = sectors.filter((s) => !s.parentId)

  // Subordinados / células de um setor
  const getChildren = (parentId: string) => {
    return sectors.filter((s) => s.parentId === parentId)
  }

  // Filtro de busca textual
  const q = searchQuery.toLowerCase().trim()
  const matchesSearch = (sec: SectorMaster) => {
    if (!q) return true
    const directMatch =
      sec.name.toLowerCase().includes(q) ||
      sec.code.toLowerCase().includes(q) ||
      (sec.manager && sec.manager.toLowerCase().includes(q)) ||
      (sec.leadUserName && sec.leadUserName.toLowerCase().includes(q))
    if (directMatch) return true

    // Se algum filho der match, exibe o pai também
    const children = getChildren(sec.id)
    return children.some(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        (c.manager && c.manager.toLowerCase().includes(q)),
    )
  }

  return (
    <div className="space-y-4 animate-in fade-in">
      {/* 1. Header do Painel Hierárquico */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <Layers size={18} className="text-[#E63946]" />
              Estrutura Organizacional em Árvore (Setores & Células)
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 font-bold uppercase">
              {sectors.length} Níveis Mapeados
            </span>
          </div>
          <p className="text-xs text-muted-foreground font-sans">
            Mapeamento da operação: Setor Pai ➔ Células Operacionais ➔ Responsável Principal ➔
            Subordinados Vinculados.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Alternadores Expandir / Recolher */}
          <button
            type="button"
            onClick={expandAll}
            className="px-2.5 py-1.5 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider"
          >
            Expandir Tudo
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="px-2.5 py-1.5 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider"
          >
            Recolher
          </button>
          <button
            type="button"
            onClick={onOpenNewSector}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
          >
            <Plus size={14} /> Novo Setor Pai
          </button>
        </div>
      </div>

      {/* 2. Destaques Exemplares de Hierarquia (Costura e Prensas) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl border border-[#E63946]/30 bg-[#E63946]/5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-condensed font-bold uppercase text-[#E63946] flex items-center gap-1.5">
              <Building2 size={13} />
              Exemplo: Setor Pai com Células & Subordinados
            </span>
            <span className="text-[10px] font-mono text-muted-foreground">Têxtil / Confecção</span>
          </div>
          <div className="text-xs text-foreground font-sans leading-relaxed">
            <strong>Setor de Costura & Confecção</strong> liderado por{' '}
            <span className="text-[#E63946] font-semibold">Helena Ribeiro</span> com 2 células
            especializadas (Linha Reta e Acabamento), subordinados operacionais vinculados e escopo
            de OS restrito às linhas têxteis.
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-[#4DA3FF]/30 bg-[#4DA3FF]/5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-condensed font-bold uppercase text-[#4DA3FF] flex items-center gap-1.5">
              <Shield size={13} />
              Permissões por Linha & Escopo
            </span>
            <span className="text-[10px] font-mono text-muted-foreground">Row-Level Security</span>
          </div>
          <div className="text-xs text-foreground font-sans leading-relaxed">
            Usuários herdam permissões <strong>diretamente do seu cadastro</strong> ou{' '}
            <strong>do setor/célula onde atuam</strong>, garantindo que operadores de Costura vejam
            somente suas máquinas sem poluir a visão de Usinagem ou Estamparia.
          </div>
        </div>
      </div>

      {/* 3. Árvore Hierárquica Renderizada */}
      <div className="space-y-3">
        {rootSectors.filter(matchesSearch).map((root) => {
          const isExpanded = !!expandedSectors[root.id]
          const children = getChildren(root.id)
          const hasChildren = children.length > 0
          const totalSubsCount =
            (root.subordinateUsers?.length || 0) +
            children.reduce((acc, c) => acc + (c.subordinateUsers?.length || 0), 0)

          return (
            <div
              key={root.id}
              className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:border-border/80 transition-all"
            >
              {/* Linha do Setor Pai */}
              <div className="p-3.5 sm:p-4 bg-muted/20 border-b border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                  {/* Botão de Expandir / Recolher */}
                  <button
                    type="button"
                    onClick={() => toggleExpand(root.id)}
                    className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground mt-0.5 sm:mt-0 transition-colors"
                    title={isExpanded ? 'Recolher Células' : 'Expandir Células'}
                  >
                    {hasChildren ? (
                      isExpanded ? (
                        <ChevronDown size={18} className="text-[#E63946]" />
                      ) : (
                        <ChevronRight size={18} />
                      )
                    ) : (
                      <div className="w-4 h-4" />
                    )}
                  </button>

                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-white shrink-0 shadow-sm"
                    style={{ backgroundColor: root.color || '#E63946' }}
                  >
                    <Building2 size={18} />
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-muted text-[#E63946] border border-border">
                        {root.code}
                      </span>
                      <h4 className="font-condensed text-base font-bold uppercase tracking-wide text-foreground">
                        {root.name}
                      </h4>
                      <span className="text-[10px] font-condensed uppercase font-bold px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30">
                        {root.status}
                      </span>
                    </div>

                    <div className="text-xs text-muted-foreground flex items-center gap-3 flex-wrap pt-0.5">
                      {root.manager && (
                        <span className="flex items-center gap-1">
                          <UserCheck size={13} className="text-[#4DA3FF]" />
                          Responsável:{' '}
                          <strong className="text-foreground">
                            {root.leadUserName || root.manager}
                          </strong>
                        </span>
                      )}
                      {root.leadUserRole && (
                        <span className="text-[11px] font-mono text-muted-foreground">
                          ({root.leadUserRole})
                        </span>
                      )}
                      {hasChildren && (
                        <span className="text-[11px] font-mono text-purple-400 font-bold">
                          • {children.length} {children.length === 1 ? 'célula' : 'células'}
                        </span>
                      )}
                      {root.shifts && root.shifts.length > 0 && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-muted text-muted-foreground">
                          {root.shifts.join(' • ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Ações do Setor Pai */}
                <div className="flex items-center gap-1.5 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => onAddSubSector(root)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider"
                    title="Adicionar Célula Filha neste setor"
                  >
                    <Plus size={13} className="text-[#3DD68C]" />
                    Nova Célula
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditSector(root)}
                    className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                    title="Editar Setor"
                  >
                    <Edit size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSector(root.id)}
                    className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                    title="Excluir Setor"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {/* Descrição e Responsável Direto (se expandido ou recolhido) */}
              {root.description && (
                <div className="px-5 py-2 text-xs text-muted-foreground bg-muted/5 border-b border-border/30">
                  {root.description}
                </div>
              )}

              {/* Subordinados Diretos do Setor Pai */}
              {isExpanded &&
                root.subordinateUsers &&
                root.subordinateUsers.length > 0 &&
                !hasChildren && (
                  <div className="p-3.5 bg-background/40 border-b border-border/30">
                    <div className="text-[11px] font-condensed font-bold uppercase text-muted-foreground mb-2 flex items-center gap-1.5">
                      <Users size={12} className="text-[#3DD68C]" />
                      Subordinados Diretos do Setor ({root.subordinateUsers.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                      {root.subordinateUsers.map((sub) => (
                        <div
                          key={sub.id}
                          className="p-2 rounded-lg border border-border bg-card text-xs flex items-center justify-between gap-2"
                        >
                          <div>
                            <strong className="text-foreground block">{sub.name}</strong>
                            <span className="text-[10px] text-muted-foreground">{sub.role}</span>
                          </div>
                          <span className="text-[10px] font-mono text-muted-foreground">
                            {sub.email}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Células Filhas (Árvore Aninhada) */}
              {isExpanded && hasChildren && (
                <div className="p-3 sm:p-4 bg-background/50 space-y-3">
                  <div className="text-[11px] font-condensed font-bold uppercase text-muted-foreground flex items-center gap-1.5">
                    <CornerDownRight size={13} className="text-[#E63946]" />
                    Células de Produção Vinculadas ({children.length})
                  </div>

                  <div className="space-y-2.5 pl-2 sm:pl-4 border-l-2 border-[#E63946]/30">
                    {children.map((child) => (
                      <div
                        key={child.id}
                        className="p-3.5 rounded-xl border border-border bg-card hover:border-purple-500/40 transition-all space-y-2.5 shadow-sm"
                      >
                        {/* Linha da Célula */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-start sm:items-center gap-2.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#E63946] shrink-0 mt-1 sm:mt-0" />
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-xs font-bold text-[#E63946]">
                                  {child.code}
                                </span>
                                <span className="font-condensed font-bold text-sm text-foreground uppercase tracking-wide">
                                  {child.name}
                                </span>
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                                  Célula
                                </span>
                              </div>
                              {child.description && (
                                <p className="text-xs text-muted-foreground font-sans mt-0.5">
                                  {child.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 self-end sm:self-center">
                            <button
                              type="button"
                              onClick={() => onEditSector(child)}
                              className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
                              title="Editar Célula"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteSector(child.id)}
                              className="p-1.5 text-muted-foreground hover:text-[#E63946] hover:bg-muted rounded"
                              title="Excluir Célula"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Informações de Liderança e Subordinados da Célula */}
                        <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2">
                            <UserCheck size={14} className="text-[#3DD68C]" />
                            <span>
                              Responsável da Célula:{' '}
                              <strong className="text-foreground">
                                {child.leadUserName || child.manager || 'Líder Não Definido'}
                              </strong>
                              {child.leadUserRole && (
                                <span className="text-muted-foreground font-mono text-[11px] ml-1">
                                  ({child.leadUserRole})
                                </span>
                              )}
                            </span>
                          </div>

                          {/* Lista de Subordinados da Célula */}
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-condensed font-bold uppercase text-muted-foreground">
                              Subordinados:
                            </span>
                            {child.subordinateUsers && child.subordinateUsers.length > 0 ? (
                              child.subordinateUsers.map((sub) => (
                                <span
                                  key={sub.id}
                                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-background border border-border text-foreground flex items-center gap-1"
                                >
                                  <Users size={10} className="text-[#3DD68C]" />
                                  {sub.name}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] text-muted-foreground italic">
                                Sem subordinados alocados
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
