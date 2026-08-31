import React, { useState } from 'react'
import {
  Shield,
  Users,
  Building2,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Check,
  ChevronRight,
  Filter,
  Layers,
  Sparkles,
  UserCheck,
  Info,
} from 'lucide-react'
import { AdminUser, SectorMaster, ModulePermission, RowLevelScope } from '@/data/mockData'
import { masterDataStore } from '@/data/masterDataStore'
import { cn } from '@/lib/utils'

interface PermissionsScopePanelProps {
  adminUsers: AdminUser[]
  sectors: SectorMaster[]
  onUpdateUserPermissions?: (user: AdminUser) => void
}

const MODULES_LIST: { id: ModulePermission['moduleId']; name: string; desc: string }[] = [
  { id: 'dashboard', name: 'Dashboard / Visão Geral', desc: 'KPIs e status geral' },
  { id: 'os', name: 'Ordens de Serviço & Chamados', desc: 'Abertura, edição e encerramento' },
  { id: 'equipamentos', name: 'Equipamentos & Ativos', desc: 'Ficha técnica e status de linha' },
  {
    id: 'planejamento',
    name: 'Planejamento & Preventivas',
    desc: 'Rotinas e planos de manutenção',
  },
  { id: 'calendario', name: 'Calendário & Bloqueios', desc: 'Paradas e indisponibilidade' },
  { id: 'estoque', name: 'Estoque de Peças', desc: 'Saldo físico e sobressalentes' },
  { id: 'indicadores', name: 'Indicadores & MTBF/MTTR', desc: 'Métricas de confiabilidade' },
  { id: 'relatorios', name: 'Relatórios & Exportações', desc: 'Documentos e auditoria' },
  { id: 'cadastros', name: 'Cadastros Mestres', desc: 'Setores, locais e modelos' },
  { id: 'administracao', name: 'Administração & Turnos', desc: 'Perfis e segurança' },
]

export const PermissionsScopePanel: React.FC<PermissionsScopePanelProps> = ({
  adminUsers,
  sectors,
}) => {
  const [selectedUserId, setSelectedUserId] = useState<string>(adminUsers[0]?.id || 'usr-admin')
  const [permissionMode, setPermissionMode] = useState<'por_usuario' | 'por_setor'>('por_setor')
  const [selectedSectorId, setSelectedSectorId] = useState<string>(sectors[0]?.id || 'sec-costura')

  const selectedUser = adminUsers.find((u) => u.id === selectedUserId)
  const selectedSector = sectors.find((s) => s.id === selectedSectorId)

  // Escopo efetivo calculado
  const effectivePermissions = selectedUser
    ? masterDataStore.getUserEffectivePermissions(selectedUser.id)
    : null

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* 1. Header explicativo */}
      <div className="p-4 sm:p-5 rounded-xl bg-card border border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center shrink-0">
            <Shield size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                Matriz de Permissões & Escopo de Acesso (RBAC + Row-Level Security)
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 font-bold uppercase">
                Pronto para Produção
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-sans mt-0.5">
              As permissões podem ser definidas <strong>diretamente por Usuário</strong> OU{' '}
              <strong>herdadas do Setor / Célula vinculado</strong>. Suporte nativo a controle de
              acesso em nível de linha (apenas dados da costura, usinagem, etc.).
            </p>
          </div>
        </div>

        {/* Toggle Mode */}
        <div className="flex items-center gap-2 bg-muted/60 p-1 rounded-lg border border-border shrink-0 text-xs">
          <button
            type="button"
            onClick={() => setPermissionMode('por_setor')}
            className={cn(
              'px-3 py-1.5 rounded-md font-condensed font-bold uppercase tracking-wider transition-all flex items-center gap-1.5',
              permissionMode === 'por_setor'
                ? 'bg-[#E63946] text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Building2 size={13} />
            Escopo por Setor
          </button>
          <button
            type="button"
            onClick={() => setPermissionMode('por_usuario')}
            className={cn(
              'px-3 py-1.5 rounded-md font-condensed font-bold uppercase tracking-wider transition-all flex items-center gap-1.5',
              permissionMode === 'por_usuario'
                ? 'bg-[#E63946] text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Users size={13} />
            Escopo por Usuário
          </button>
        </div>
      </div>

      {/* 2. Seleção de Usuário ou Setor */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Painel Esquerdo: Seleção */}
        <div className="bg-card border border-border rounded-xl p-4 space-y-3">
          <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
            <span>
              {permissionMode === 'por_setor' ? 'Selecione o Setor' : 'Selecione o Usuário'}
            </span>
            <span className="font-mono text-[10px]">
              {permissionMode === 'por_setor' ? sectors.length : adminUsers.length} registros
            </span>
          </h4>

          {permissionMode === 'por_setor' ? (
            <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
              {sectors.map((sec) => {
                const isSelected = sec.id === selectedSectorId
                return (
                  <div
                    key={sec.id}
                    onClick={() => setSelectedSectorId(sec.id)}
                    className={cn(
                      'p-2.5 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between gap-2',
                      isSelected
                        ? 'border-[#E63946] bg-[#E63946]/10 text-foreground font-semibold shadow-sm'
                        : 'border-border bg-card hover:bg-muted/40 text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: sec.color || '#E63946' }}
                      />
                      <div>
                        <div className="font-condensed text-xs uppercase tracking-wide truncate max-w-[170px]">
                          {sec.name}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-mono">
                          {sec.code} • {sec.type === 'celula' ? 'Célula' : 'Setor Pai'}
                        </div>
                      </div>
                    </div>
                    {isSelected && <ChevronRight size={14} className="text-[#E63946]" />}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
              {adminUsers.map((user) => {
                const isSelected = user.id === selectedUserId
                return (
                  <div
                    key={user.id}
                    onClick={() => setSelectedUserId(user.id)}
                    className={cn(
                      'p-2.5 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between gap-2',
                      isSelected
                        ? 'border-[#E63946] bg-[#E63946]/10 text-foreground font-semibold shadow-sm'
                        : 'border-border bg-card hover:bg-muted/40 text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-md font-condensed font-bold flex items-center justify-center text-white text-[10px] shrink-0"
                        style={{ backgroundColor: user.avatarColor || '#E63946' }}
                      >
                        {user.initials}
                      </span>
                      <div>
                        <div className="font-semibold text-foreground truncate max-w-[170px]">
                          {user.name}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-mono">
                          {user.role} ({user.accessLevel})
                        </div>
                      </div>
                    </div>
                    {isSelected && <ChevronRight size={14} className="text-[#E63946]" />}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Painel Central e Direito: Visão Detalhada de Escopo e Permissões de Módulo */}
        <div className="md:col-span-2 space-y-4">
          {/* Card Resumo do Escopo Ativo */}
          <div className="p-4 rounded-xl border border-border bg-card space-y-3 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
              <div>
                <span className="text-[10px] font-condensed font-bold uppercase text-muted-foreground tracking-wider">
                  ESCOPO EFETIVO CALCULADO
                </span>
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                  {permissionMode === 'por_setor' ? selectedSector?.name : selectedUser?.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30">
                  {permissionMode === 'por_setor'
                    ? 'Regra Padrão do Setor'
                    : selectedUser?.permissionSource === 'usuario_direto'
                      ? 'Permissão Direta de Usuário'
                      : 'Herdado do Setor Vinculado'}
                </span>
              </div>
            </div>

            {/* Descrição do Escopo em Nível de Linha */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-muted/30 border border-border space-y-1">
                <div className="font-condensed font-bold uppercase text-[11px] text-foreground flex items-center gap-1.5">
                  <Shield size={13} className="text-[#E63946]" />
                  Visibilidade de Ordens de Serviço (OS)
                </div>
                <p className="text-[11px] text-muted-foreground font-sans">
                  {permissionMode === 'por_setor'
                    ? `Usuários deste setor visualizam ordens de ${selectedSector?.name} e células filhas.`
                    : effectivePermissions?.summary || 'Calculando escopo...'}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-muted/30 border border-border space-y-1">
                <div className="font-condensed font-bold uppercase text-[11px] text-foreground flex items-center gap-1.5">
                  <Layers size={13} className="text-[#4DA3FF]" />
                  Linhas & Máquinas Permitidas
                </div>
                <p className="text-[11px] text-muted-foreground font-sans">
                  {permissionMode === 'por_setor'
                    ? `${selectedSector?.assetCount || 0} ativos monitorados diretamente.`
                    : `${effectivePermissions?.allowedSectors.length || 0} setores autorizados.`}
                </p>
              </div>
            </div>
          </div>

          {/* Tabela de Permissões por Módulo */}
          <div className="overflow-x-auto bg-card border border-border rounded-xl">
            <div className="p-3 bg-muted/40 border-b border-border flex items-center justify-between text-xs">
              <span className="font-condensed font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <Lock size={13} className="text-[#3DD68C]" />
                Permissões por Módulo do PCM Dicorpo
              </span>
              <span className="text-[11px] font-mono text-muted-foreground">
                Visualizar • Criar • Editar • Aprovar
              </span>
            </div>

            <table className="w-full text-xs text-left">
              <thead className="bg-muted/20 font-condensed uppercase text-muted-foreground text-[10px] border-b border-border">
                <tr>
                  <th className="p-2.5">Módulo</th>
                  <th className="p-2.5 text-center">Visualizar</th>
                  <th className="p-2.5 text-center">Criar / Abrir</th>
                  <th className="p-2.5 text-center">Editar / Atualizar</th>
                  <th className="p-2.5 text-center">Aprovação Técnica</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {MODULES_LIST.map((mod) => {
                  const isMaster = selectedUser?.accessLevel === 'Master'
                  const isGestao =
                    selectedUser?.accessLevel === 'Gestão' ||
                    selectedSector?.type === 'setor' ||
                    permissionMode === 'por_setor'

                  return (
                    <tr key={mod.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-2.5">
                        <strong className="text-foreground block">{mod.name}</strong>
                        <span className="text-[10px] text-muted-foreground font-sans">
                          {mod.desc}
                        </span>
                      </td>

                      <td className="p-2.5 text-center">
                        <span className="inline-flex p-1 rounded bg-[#3DD68C]/15 text-[#3DD68C]">
                          <Check size={13} />
                        </span>
                      </td>

                      <td className="p-2.5 text-center">
                        {isMaster || isGestao || mod.id === 'os' ? (
                          <span className="inline-flex p-1 rounded bg-[#3DD68C]/15 text-[#3DD68C]">
                            <Check size={13} />
                          </span>
                        ) : (
                          <span className="inline-flex p-1 rounded bg-muted text-muted-foreground">
                            —
                          </span>
                        )}
                      </td>

                      <td className="p-2.5 text-center">
                        {isMaster || isGestao ? (
                          <span className="inline-flex p-1 rounded bg-[#3DD68C]/15 text-[#3DD68C]">
                            <Check size={13} />
                          </span>
                        ) : (
                          <span className="inline-flex p-1 rounded bg-muted text-muted-foreground">
                            —
                          </span>
                        )}
                      </td>

                      <td className="p-2.5 text-center">
                        {isMaster || (isGestao && mod.id === 'os') ? (
                          <span className="text-[10px] font-condensed uppercase font-bold px-2 py-0.5 rounded bg-[#4DA3FF]/15 text-[#4DA3FF] border border-[#4DA3FF]/30">
                            Autorizado
                          </span>
                        ) : (
                          <span className="text-[10px] text-muted-foreground font-mono">
                            Bloqueado
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
