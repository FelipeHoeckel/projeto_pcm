import React, { useState, useEffect } from 'react'
import {
  Settings2,
  Users,
  Shield,
  Clock,
  Palette,
  Database,
  Layers,
  Key,
  Sliders,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Mail,
  Send,
  RotateCw,
  Plus,
  Edit,
  UserCheck,
  Building2,
  FileText,
  ExternalLink,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { RequesterStatusBadge } from '@/components/common/RequesterStatusBadge'
import { RequesterModal } from '@/components/cadastros/RequesterModal'
import { PermissionsScopePanel } from '@/components/cadastros/PermissionsScopePanel'
import { FactoryShiftModal } from '@/components/calendar/FactoryShiftModal'
import { factoryShiftStore, FactoryShiftSettings } from '@/data/factoryShiftStore'
import { useTheme } from '@/context/ThemeContext'
import { useToast } from '@/hooks/use-toast'
import { masterDataStore } from '@/data/masterDataStore'
import { RequesterMaster, SectorMaster, AdminUser } from '@/data/mockData'
import { sendRequesterInvitationEmail } from '@/data/emailService'
import { cn } from '@/lib/utils'

export default function Administracao() {
  const navigate = useNavigate()
  const { theme, setTheme, isDark } = useTheme()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<
    'geral' | 'turnos' | 'usuarios' | 'permissoes' | 'sistema'
  >('usuarios')

  // Dados do MasterDataStore
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(masterDataStore.getAdminUsers())
  const [requesters, setRequesters] = useState<RequesterMaster[]>(masterDataStore.getRequesters())
  const [sectors, setSectors] = useState<SectorMaster[]>(masterDataStore.getSectors())

  // Modal de solicitante e turnos
  const [requesterModalOpen, setRequesterModalOpen] = useState(false)
  const [requesterToEdit, setRequesterToEdit] = useState<RequesterMaster | null>(null)
  const [shiftModalOpen, setShiftModalOpen] = useState(false)
  const [factoryShiftSettings, setFactoryShiftSettings] = useState<FactoryShiftSettings>(
    factoryShiftStore.getSettings(),
  )

  // Subscrição reativa aos dados mestres e turnos
  useEffect(() => {
    const unsub = masterDataStore.subscribe(() => {
      setAdminUsers(masterDataStore.getAdminUsers())
      setRequesters(masterDataStore.getRequesters())
      setSectors(masterDataStore.getSectors())
    })
    const unsubShifts = factoryShiftStore.subscribe(() => {
      setFactoryShiftSettings(factoryShiftStore.getSettings())
    })
    return () => {
      unsub()
      unsubShifts()
    }
  }, [])

  const handleSaveRequester = (req: RequesterMaster) => {
    masterDataStore.saveRequester(req)
    toast({
      title: 'Solicitante Salvo com Sucesso',
      description: `${req.name} (${req.role}) atualizado no ecossistema Dicorpo.`,
    })
    setRequesterModalOpen(false)
  }

  const handleSendInvite = async (req: RequesterMaster) => {
    if (!req.email || !req.email.includes('@')) {
      toast({
        title: 'E-mail não informado',
        description: 'Edite o solicitante e cadastre um e-mail antes de enviar o convite.',
        variant: 'destructive',
      })
      setRequesterToEdit(req)
      setRequesterModalOpen(true)
      return
    }

    try {
      const result = await sendRequesterInvitationEmail({
        requesterId: req.id,
        requesterName: req.name,
        email: req.email,
        role: req.role,
        sectorName: req.sectorName,
        linkedUserId: req.linkedUserId,
        inviterName: req.linkedUserName || 'Administrador Geral',
      })

      if (result.success) {
        masterDataStore.markInvitationSent(req.id, result.invitationCode)
        toast({
          title: 'Convite Disparado por E-mail',
          description: `Convite enviado para ${req.email}. O solicitante deve concluir o acesso à plataforma.`,
        })
      } else {
        toast({
          title: 'Erro ao enviar convite',
          description: result.message,
          variant: 'destructive',
        })
      }
    } catch {
      toast({
        title: 'Erro no disparo',
        description: 'Não foi possível enviar o e-mail de convite.',
        variant: 'destructive',
      })
    }
  }

  // Métricas do ecossistema de usuários e solicitantes
  const pendingCount = requesters.filter((r) => r.status === 'pendente').length
  const invitedCount = requesters.filter((r) => r.status === 'convidado').length
  const activeCount = requesters.filter((r) => r.status === 'ativo' || r.status === 'Ativo').length
  const inactiveCount = requesters.filter(
    (r) => r.status === 'inativo' || r.status === 'Inativo',
  ).length

  return (
    <div className="space-y-6 animate-in fade-in pb-12">
      {/* 1. Page Header */}
      <PageHeader
        title="Administração"
        subtitle="Gerenciamento de usuários, vínculo de solicitantes, turnos, parâmetros globais e segurança"
        badgeText="Painel Master • 9 Módulos"
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setRequesterToEdit(null)
                setRequesterModalOpen(true)
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground border border-border text-xs font-condensed font-bold uppercase tracking-wider transition-all"
            >
              <Plus size={14} className="text-[#3DD68C]" />
              Novo Solicitante
            </button>
            <button
              type="button"
              onClick={() =>
                toast({
                  title: 'Configurações Salvas',
                  description: 'Os parâmetros da planta estão atualizados.',
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[36px] touch-manipulation"
            >
              <CheckCircle2 size={15} />
              Salvar Parâmetros
            </button>
          </div>
        }
      />

      {/* 2. Main Module Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] flex items-center justify-center shadow-md flex-shrink-0">
              <Settings2 size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Administração do Sistema PCM Dicorpo
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Módulo 9 • Shell Ativo
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Controle de perfis de acesso, integração do ecossistema de solicitantes ↔ usuários
                administrativos, parametrização de turnos e auditoria.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            SEÇÕES DE ADMINISTRAÇÃO
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip
              variant={activeTab === 'usuarios' ? 'accent' : 'default'}
              icon={<Users size={13} />}
              onClick={() => setActiveTab('usuarios')}
            >
              Usuários & Solicitantes ({adminUsers.length + requesters.length})
            </Chip>
            <Chip
              variant={activeTab === 'permissoes' ? 'accent' : 'default'}
              icon={<Shield size={13} />}
              onClick={() => setActiveTab('permissoes')}
            >
              Matriz de Permissões & Escopo (RBAC)
            </Chip>
            <Chip
              variant={activeTab === 'turnos' ? 'accent' : 'default'}
              icon={<Clock size={13} />}
              onClick={() => setActiveTab('turnos')}
            >
              Turnos da Fábrica
            </Chip>
            <Chip
              variant={activeTab === 'geral' ? 'accent' : 'default'}
              icon={<Palette size={13} />}
              onClick={() => setActiveTab('geral')}
            >
              Aparência & Tema
            </Chip>
            <Chip
              variant={activeTab === 'sistema' ? 'accent' : 'outline'}
              icon={<Database size={13} />}
              onClick={() => setActiveTab('sistema')}
            >
              Auditoria & Logs
            </Chip>
          </div>
        </div>

        {/* Tab 1: Usuários & Solicitantes (DESTAQUE INTEGRADO) */}
        {activeTab === 'usuarios' && (
          <div className="space-y-6 pt-1 animate-in fade-in">
            {/* Summary Cards of Requester Statuses */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl border border-border bg-background/50 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-condensed font-bold uppercase text-muted-foreground">
                    Ativos no Sistema
                  </span>
                  <CheckCircle2 size={14} className="text-[#3DD68C]" />
                </div>
                <div className="font-condensed text-2xl font-bold text-[#3DD68C]">
                  {activeCount}
                </div>
                <span className="text-[10px] text-muted-foreground font-sans">
                  Acesso liberado p/ OS
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-background/50 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-condensed font-bold uppercase text-muted-foreground">
                    Convites Enviados
                  </span>
                  <Mail size={14} className="text-[#4DA3FF]" />
                </div>
                <div className="font-condensed text-2xl font-bold text-[#4DA3FF]">
                  {invitedCount}
                </div>
                <span className="text-[10px] text-muted-foreground font-sans">
                  Aguardando conclusão
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-background/50 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-condensed font-bold uppercase text-muted-foreground">
                    Pendentes de Envio
                  </span>
                  <Clock size={14} className="text-[#FFB020]" />
                </div>
                <div className="font-condensed text-2xl font-bold text-[#FFB020]">
                  {pendingCount}
                </div>
                <span className="text-[10px] text-muted-foreground font-sans">
                  Prontos p/ disparo
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-background/50 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-condensed font-bold uppercase text-muted-foreground">
                    Inativos / Bloqueados
                  </span>
                  <AlertTriangle size={14} className="text-[#8B949E]" />
                </div>
                <div className="font-condensed text-2xl font-bold text-[#8B949E]">
                  {inactiveCount}
                </div>
                <span className="text-[10px] text-muted-foreground font-sans">
                  Acesso desabilitado
                </span>
              </div>
            </div>

            {/* Section 1: Perfis Administrativos Atuais */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                    <Shield size={16} className="text-[#E63946]" />
                    Perfis de Acesso Administrativo (Ecossistema Dicorpo)
                  </h3>
                  <p className="text-xs text-muted-foreground font-sans">
                    Usuários mestres com credenciais ativas na plataforma aos quais solicitantes
                    podem ser vinculados
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {adminUsers.map((user) => (
                  <div
                    key={user.id}
                    className="p-4 rounded-xl border border-border bg-background/60 hover:bg-muted/30 transition-all flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className="w-10 h-10 rounded-xl font-condensed font-bold flex items-center justify-center text-white text-sm shrink-0 shadow-sm"
                        style={{ backgroundColor: user.avatarColor || '#E63946' }}
                      >
                        {user.initials}
                      </span>
                      <div className="space-y-0.5">
                        <div className="font-semibold text-foreground text-sm flex items-center gap-1.5 flex-wrap">
                          <span>{user.name}</span>
                          {user.id === 'usr-op' && (
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-muted text-muted-foreground">
                              Perfil do Header (OP)
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground font-mono">{user.email}</div>
                        <div className="text-[11px] text-muted-foreground flex items-center gap-2 pt-1 flex-wrap">
                          <span>{user.department}</span>
                          <span>•</span>
                          <span>{user.shift}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded font-condensed uppercase font-bold text-[10px] border',
                          user.accessLevel === 'Master'
                            ? 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/30'
                            : user.accessLevel === 'Gestão'
                              ? 'bg-[#4DA3FF]/15 text-[#4DA3FF] border-[#4DA3FF]/30'
                              : 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30',
                        )}
                      >
                        {user.accessLevel}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {user.role}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Solicitantes Vinculados & Gestão de Convites */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                    <UserCheck size={16} className="text-[#3DD68C]" />
                    Solicitantes de Ordens de Serviço & Convites por E-mail
                  </h3>
                  <p className="text-xs text-muted-foreground font-sans">
                    Solicitantes cadastrados que abrem chamados nas OSs e relatórios, vinculados aos
                    perfis de usuário
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/cadastros?tab=solicitantes')}
                    className="text-xs text-[#E63946] font-semibold hover:underline font-condensed uppercase tracking-wider inline-flex items-center gap-1"
                  >
                    Ver em Cadastros Mestres <ExternalLink size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRequesterToEdit(null)
                      setRequesterModalOpen(true)
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
                  >
                    <Plus size={13} /> Novo Solicitante
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto bg-card border border-border rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/40 font-condensed uppercase text-muted-foreground text-[11px] border-b border-border">
                    <tr>
                      <th className="p-3">Código</th>
                      <th className="p-3">Solicitante</th>
                      <th className="p-3">Setor & Turno</th>
                      <th className="p-3">Usuário Administrativo Vinculado</th>
                      <th className="p-3 text-center">Status</th>
                      <th className="p-3 text-center">Ação de Convite</th>
                      <th className="p-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {requesters.map((req) => (
                      <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-mono font-bold text-[#E63946]">{req.code}</td>
                        <td className="p-3">
                          <strong className="text-foreground block">{req.name}</strong>
                          <span className="text-[11px] text-muted-foreground">{req.role}</span>
                          {req.email && (
                            <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                              {req.email}
                            </div>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="block font-medium text-foreground">
                            {req.sectorName}
                          </span>
                          <span className="text-[10px] font-condensed uppercase px-1.5 py-0.2 rounded bg-muted text-muted-foreground">
                            {req.shift}
                          </span>
                        </td>
                        <td className="p-3">
                          {req.linkedUserName ? (
                            <div className="space-y-0.5">
                              <div className="font-semibold text-foreground flex items-center gap-1">
                                <Shield size={11} className="text-[#3DD68C]" />
                                <span>{req.linkedUserName}</span>
                              </div>
                              <div className="text-[10px] text-muted-foreground font-mono">
                                {req.linkedUserEmail || 'admin@dicorpo.ind.br'}
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground italic">
                              Vínculo não atribuído
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          <RequesterStatusBadge status={req.status} />
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex flex-col items-center justify-center gap-1">
                            {req.status === 'pendente' ? (
                              <button
                                type="button"
                                onClick={() => handleSendInvite(req)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FFB020]/15 text-[#FFB020] hover:bg-[#FFB020]/25 border border-[#FFB020]/30 text-[10px] font-condensed font-bold uppercase tracking-wider transition-all"
                                title="Enviar convite por e-mail para conclusão de acesso"
                              >
                                <Send size={11} />
                                Enviar Convite
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSendInvite(req)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#4DA3FF]/15 text-[#4DA3FF] hover:bg-[#4DA3FF]/25 border border-[#4DA3FF]/30 text-[10px] font-condensed font-bold uppercase tracking-wider transition-all"
                                title="Reenviar convite por e-mail com instrução de conclusão de acesso"
                              >
                                <RotateCw size={11} />
                                Reenviar Convite
                              </button>
                            )}
                            {req.invitationLastSentAt && (
                              <span className="text-[9px] text-muted-foreground font-mono">
                                Enviado: {req.invitationLastSentAt.slice(0, 10)}
                              </span>
                            )}
                          </div>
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
                              title="Editar Solicitante"
                            >
                              <Edit size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Permissões & Escopo */}
        {activeTab === 'permissoes' && (
          <div className="pt-1 animate-in fade-in">
            <PermissionsScopePanel adminUsers={adminUsers} sectors={sectors} />
          </div>
        )}

        {/* Tab 2: Turnos da Fábrica */}
        {activeTab === 'turnos' && (
          <div className="space-y-5 pt-1 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <Clock size={16} className="text-[#3DD68C]" />
                  Turnos Padrão da Fábrica Dicorpo (Grade Operacional)
                </h3>
                <p className="text-xs text-muted-foreground font-sans">
                  Referência oficial utilizada no Calendário Operacional, bloqueios de agenda e
                  apontamentos
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShiftModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm transition-all self-start sm:self-auto"
              >
                <Sliders size={13} />
                Ajustar Turnos Manualmente
              </button>
            </div>

            {/* Shift cards grid per day */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {factoryShiftSettings.schedules.map((sch) => {
                const isSegAQui = sch.dayOfWeek >= 1 && sch.dayOfWeek <= 4
                const isSex = sch.dayOfWeek === 5

                return (
                  <div
                    key={sch.dayOfWeek}
                    className={cn(
                      'p-4 rounded-xl border flex flex-col justify-between gap-3 transition-all',
                      isSegAQui
                        ? 'border-[#E63946]/40 bg-[#E63946]/5'
                        : isSex
                          ? 'border-[#3DD68C]/40 bg-[#3DD68C]/5'
                          : 'border-border bg-card/60 opacity-80',
                    )}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-condensed font-bold uppercase tracking-wider text-sm text-foreground">
                          {sch.dayName}
                        </span>
                        <span
                          className={cn(
                            'text-[10px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded border',
                            sch.isWorkDay
                              ? 'bg-[#3DD68C]/15 text-[#3DD68C] border-[#3DD68C]/30'
                              : 'bg-muted text-muted-foreground border-border',
                          )}
                        >
                          {sch.isWorkDay ? 'Operação' : 'Folga'}
                        </span>
                      </div>

                      {sch.isWorkDay && sch.intervals.length > 0 ? (
                        <div className="space-y-1 pt-1">
                          {sch.intervals.map((inv) => (
                            <div
                              key={inv.id}
                              className="font-mono text-xs font-bold text-foreground bg-background/80 px-2 py-1 rounded border border-border/60 flex items-center justify-between"
                            >
                              <span className="text-[11px] text-muted-foreground font-sans font-normal">
                                {inv.label}:
                              </span>
                              <span>
                                {inv.startTime} às {inv.endTime}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[11px] text-muted-foreground italic pt-1">
                          Sem turno regular programado
                        </div>
                      )}
                    </div>

                    {sch.note && (
                      <div className="text-[10px] text-muted-foreground font-sans border-t border-border/40 pt-1.5">
                        {sch.note}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Operational notice */}
            <div className="p-3.5 rounded-xl border border-border bg-muted/20 text-xs text-muted-foreground flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={15} className="text-[#E63946]" />
                <span>
                  <strong>Regra ativa:</strong> Seg–Qui: 06:45–11:30 e 12:30–17:23 | Sex:
                  06:45–12:14. Eventos fora desta grade são identificados como &ldquo;Fora do
                  Turno&rdquo; no Calendário.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Geral & Tema */}
        {activeTab === 'geral' && (
          <div className="space-y-4 pt-1 animate-in fade-in">
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                Identidade Visual da Planta (Tema)
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                O modo escuro é o padrão industrial da aplicação. Alterne para validar o tema claro.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Dark Mode Option Card */}
              <div
                onClick={() => setTheme('dark')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isDark
                    ? 'border-[#E63946] bg-card text-foreground shadow-lg shadow-[#E63946]/10'
                    : 'border-border/80 bg-card hover:border-muted-foreground/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-4 h-4 rounded-full bg-[#484f5e] border border-border flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-[#E63946]" />
                    </span>
                    <span className="font-condensed font-bold text-sm tracking-wide uppercase">
                      Modo Escuro (Padrão Industrial)
                    </span>
                  </div>
                  {isDark && <CheckCircle2 size={18} className="text-[#E63946]" />}
                </div>
                <p className="text-xs text-muted-foreground">
                  Base #484f5e com alto contraste e legibilidade para ambientes industriais e chão
                  de fábrica.
                </p>
                <div className="flex items-center gap-2 pt-2 border-t border-border/40 text-[10px] font-mono text-muted-foreground">
                  <span className="w-3 h-3 rounded bg-[#484f5e] border border-[#5E6678]" />
                  <span>#484f5e Base / Sidebar</span>
                  <span className="w-3 h-3 rounded bg-[#3B424F] border border-[#5E6678]" />
                  <span>#3B424F Cards</span>
                  <span className="w-3 h-3 rounded bg-[#E63946]" />
                  <span>#E63946 Vermelho</span>
                </div>
              </div>

              {/* Light Mode Option Card */}
              <div
                onClick={() => setTheme('light')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  !isDark
                    ? 'border-[#E63946] bg-white text-[#1B1E23] shadow-lg shadow-[#E63946]/10'
                    : 'border-border/80 bg-card hover:border-muted-foreground/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-4 h-4 rounded-full bg-[#EFF1F4] border border-[#DDE1E7] flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-[#E63946]" />
                    </span>
                    <span className="font-condensed font-bold text-sm tracking-wide uppercase text-foreground">
                      Modo Claro (Opcional)
                    </span>
                  </div>
                  {!isDark && <CheckCircle2 size={18} className="text-[#E63946]" />}
                </div>
                <p className="text-xs text-muted-foreground">
                  Ambientes de escritório e relatórios impressos, mantendo a identidade industrial.
                </p>
                <div className="flex items-center gap-2 pt-2 border-t border-border/40 text-[10px] font-mono text-muted-foreground">
                  <span className="w-3 h-3 rounded bg-[#EFF1F4] border border-[#DDE1E7]" />
                  <span>#EFF1F4 Claro</span>
                  <span className="w-3 h-3 rounded bg-[#E63946]" />
                  <span>#E63946 Vermelho</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-muted/40 border border-border flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-sans">
                Alternador rápido de tema:
              </span>
              <ThemeToggle />
            </div>
          </div>
        )}

        {/* Tab 4: Auditoria & Logs */}
        {activeTab === 'sistema' && (
          <div className="space-y-3 pt-1 animate-in fade-in">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Logs do Sistema & Integridade de Acessos
            </h3>
            <div className="p-4 rounded-lg bg-muted/40 border border-border text-xs space-y-2 font-mono">
              <div className="text-[#3DD68C]">
                ● [04/09 08:30:12] Shell PCM Dicorpo ativo com 9 módulos conectados.
              </div>
              <div className="text-[#4DA3FF]">
                ● [04/09 08:15:00] Ecossistema de usuários sincronizado: {requesters.length}{' '}
                solicitantes e {adminUsers.length} perfis vinculados.
              </div>
              <div className="text-[#3DD68C]">
                ● [04/09 08:00:00] Início do Turno A — Operador autenticado (OP / Turno A).
              </div>
              <div className="text-muted-foreground">
                ● [04/09 07:45:22] Serviço de convite mock carregado em memória (pronto para envio
                por e-mail).
              </div>
            </div>
          </div>
        )}

        {/* Future Hook Info */}
        <div className="p-4 rounded-lg bg-muted/40 border border-border/80 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#E63946]" />
            <span className="font-sans">
              <strong>Estrutura de convites por e-mail:</strong> camada mock assíncrona tipada
              pronta para conexão futura com serviço de disparo de e-mails transacionais (Resend,
              SendGrid, SMTP ou Edge Functions).
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold whitespace-nowrap flex items-center gap-1">
            Administração Dicorpo <ArrowRight size={13} />
          </span>
        </div>
      </div>

      {/* Modal de Solicitante */}
      <RequesterModal
        isOpen={requesterModalOpen}
        onClose={() => setRequesterModalOpen(false)}
        onSave={handleSaveRequester}
        requesterToEdit={requesterToEdit}
        sectorsList={sectors}
      />

      {/* Modal de Turnos da Fábrica */}
      <FactoryShiftModal isOpen={shiftModalOpen} onClose={() => setShiftModalOpen(false)} />
    </div>
  )
}
