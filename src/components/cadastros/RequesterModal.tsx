import React, { useState, useEffect } from 'react'
import {
  X,
  UserCheck,
  Mail,
  Send,
  RotateCw,
  Shield,
  User,
  Info,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'
import { RequesterMaster, SectorMaster, RequesterStatus, AdminUser } from '@/data/mockData'
import { masterDataStore } from '@/data/masterDataStore'
import { sendRequesterInvitationEmail } from '@/data/emailService'
import { RequesterStatusBadge } from '@/components/common/RequesterStatusBadge'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface RequesterModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (requester: RequesterMaster) => void
  requesterToEdit?: RequesterMaster | null
  sectorsList: SectorMaster[]
  initialName?: string
}

export const RequesterModal: React.FC<RequesterModalProps> = ({
  isOpen,
  onClose,
  onSave,
  requesterToEdit,
  sectorsList,
  initialName = '',
}) => {
  const { toast } = useToast()
  const adminUsersList = masterDataStore.getAdminUsers()

  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [sectorId, setSectorId] = useState(sectorsList[0]?.id || 'sec-1')
  const [role, setRole] = useState('')
  const [shift, setShift] = useState<RequesterMaster['shift']>('Turno A')
  const [status, setStatus] = useState<RequesterStatus>('pendente')
  const [linkedUserId, setLinkedUserId] = useState<string>('usr-op')
  const [sendInviteOnCreate, setSendInviteOnCreate] = useState<boolean>(true)
  const [isSendingInvite, setIsSendingInvite] = useState<boolean>(false)

  // Dados de convite (para visualização em edição)
  const [invitationCount, setInvitationCount] = useState<number>(0)
  const [invitationLastSentAt, setInvitationLastSentAt] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (requesterToEdit) {
      setCode(requesterToEdit.code)
      setName(requesterToEdit.name)
      setEmail(requesterToEdit.email || '')
      setPhone(requesterToEdit.phone || '')
      setSectorId(requesterToEdit.sectorId)
      setRole(requesterToEdit.role)
      setShift(requesterToEdit.shift)
      // Normalizar status
      const st = requesterToEdit.status.toLowerCase() as RequesterStatus
      setStatus(
        st === 'ativo' || st === 'inativo' || st === 'convidado' || st === 'pendente'
          ? st
          : 'ativo',
      )
      setLinkedUserId(requesterToEdit.linkedUserId || 'usr-op')
      setSendInviteOnCreate(false)
      setInvitationCount(requesterToEdit.invitationCount || 0)
      setInvitationLastSentAt(requesterToEdit.invitationLastSentAt)
    } else {
      setCode(`REQ-00${Math.floor(Math.random() * 90 + 10)}`)
      setName(initialName || '')
      setEmail('')
      setPhone('')
      setSectorId(sectorsList[0]?.id || 'sec-1')
      setRole('Operador de Produção')
      setShift('Turno A')
      setStatus('pendente')
      setLinkedUserId('usr-op')
      setSendInviteOnCreate(true)
      setInvitationCount(0)
      setInvitationLastSentAt(undefined)
    }
  }, [requesterToEdit, initialName, isOpen, sectorsList])

  if (!isOpen) return null

  const selectedSector = sectorsList.find((s) => s.id === sectorId)
  const sectorName = selectedSector ? selectedSector.name : 'Produção'
  const selectedUser = adminUsersList.find((u) => u.id === linkedUserId)

  // Ação de REENVIAR convite por e-mail dentro do cadastro em edição
  const handleResendInvitation = async () => {
    if (!email || !email.includes('@')) {
      toast({
        title: 'E-mail obrigatório',
        description: 'Informe um e-mail corporativo válido para enviar o convite.',
        variant: 'destructive',
      })
      return
    }

    setIsSendingInvite(true)
    try {
      const result = await sendRequesterInvitationEmail({
        requesterId: requesterToEdit?.id || 'req-temp',
        requesterName: name,
        email: email.trim(),
        role,
        sectorName,
        linkedUserId,
        inviterName: selectedUser?.name || 'Administrador Geral',
      })

      if (result.success) {
        const now = new Date().toISOString().replace('T', ' ').substring(0, 16)
        const nextStatus: RequesterStatus = status === 'ativo' ? 'ativo' : 'convidado'
        setStatus(nextStatus)
        setInvitationCount((prev) => prev + 1)
        setInvitationLastSentAt(now)

        if (requesterToEdit) {
          masterDataStore.markInvitationSent(requesterToEdit.id, result.invitationCode)
        }

        toast({
          title: 'Convite Reenviado por E-mail',
          description: `Convite enviado para ${email}. Informado que o usuário precisa concluir o acesso à plataforma.`,
        })
      } else {
        toast({
          title: 'Falha no envio do convite',
          description: result.message,
          variant: 'destructive',
        })
      }
    } catch {
      toast({
        title: 'Erro de comunicação',
        description: 'Não foi possível disparar o e-mail de convite.',
        variant: 'destructive',
      })
    } finally {
      setIsSendingInvite(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const requesterId = requesterToEdit ? requesterToEdit.id : `req-${Date.now()}`
    let finalStatus: RequesterStatus = status
    let token: string | undefined = requesterToEdit?.invitationToken
    let sentTime = invitationLastSentAt
    let totalInvites = invitationCount

    // Se é criação e a caixa de envio de convite estiver marcada
    if (!requesterToEdit && sendInviteOnCreate && email.trim()) {
      setIsSendingInvite(true)
      try {
        const result = await sendRequesterInvitationEmail({
          requesterId,
          requesterName: name.trim(),
          email: email.trim(),
          role: role.trim() || 'Operador',
          sectorName,
          linkedUserId,
          inviterName: selectedUser?.name || 'Administrador Geral',
        })
        if (result.success) {
          finalStatus = 'convidado'
          token = result.invitationCode
          sentTime = new Date().toISOString().replace('T', ' ').substring(0, 16)
          totalInvites = 1
          toast({
            title: 'Convite Enviado com Sucesso',
            description: `E-mail de conclusão de acesso enviado para ${email.trim()}.`,
          })
        }
      } catch (err) {
        console.error('Erro ao enviar convite:', err)
      } finally {
        setIsSendingInvite(false)
      }
    }

    const newRequester: RequesterMaster = {
      id: requesterId,
      code: code.trim().toUpperCase() || 'REQ-NEW',
      name: name.trim(),
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      sectorId,
      sectorName,
      role: role.trim() || 'Operador',
      shift,
      status: finalStatus,
      linkedUserId: linkedUserId || undefined,
      linkedUserName: selectedUser?.name,
      linkedUserEmail: selectedUser?.email,
      linkedUserRole: selectedUser
        ? `${selectedUser.role} (${selectedUser.accessLevel})`
        : undefined,
      invitationSentAt: requesterToEdit?.invitationSentAt || sentTime,
      invitationLastSentAt: sentTime,
      invitationCount: totalInvites,
      invitationToken: token,
      accessCompletedAt: requesterToEdit?.accessCompletedAt,
    }

    onSave(newRequester)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="relative w-full max-w-xl my-6 bg-card border border-border text-card-foreground rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95">
        <div className="h-1 bg-[#E63946] w-full" />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center font-bold shrink-0">
              <UserCheck size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                  {requesterToEdit ? 'Editar Solicitante' : 'Novo Solicitante de Chamados'}
                </h3>
                {requesterToEdit && <RequesterStatusBadge status={status} />}
              </div>
              <p className="text-xs text-muted-foreground font-sans">
                Vinculado ao ecossistema de usuários administrativos e fluxo de convite por e-mail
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

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 text-xs">
          {/* Vínculo com Usuário Administrativo (Destaque visual) */}
          <div className="p-3.5 rounded-lg border border-[#E63946]/30 bg-[#E63946]/5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-condensed font-bold uppercase tracking-wider text-[#E63946] flex items-center gap-1.5">
                <Shield size={13} />
                Vínculo com Usuário da Área de Administração *
              </label>
              <span className="text-[10px] font-mono text-muted-foreground">Ecossistema PCM</span>
            </div>
            <p className="text-[11px] text-muted-foreground font-sans leading-relaxed">
              Associe este solicitante ao perfil de operador/administrador correspondente para
              manter a integridade de permissões, trilha de auditoria e referências em OS e
              relatórios.
            </p>
            <select
              value={linkedUserId}
              onChange={(e) => {
                setLinkedUserId(e.target.value)
                const user = adminUsersList.find((u) => u.id === e.target.value)
                if (user && !email) {
                  setEmail(user.email)
                }
              }}
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-semibold focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
            >
              {adminUsersList.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} — {user.role} ({user.department} • {user.shift})
                </option>
              ))}
            </select>
            {selectedUser && (
              <div className="flex items-center gap-2 pt-1 text-[11px] text-muted-foreground">
                <User size={12} className="text-[#3DD68C]" />
                <span>
                  Usuário conectado: <strong>{selectedUser.name}</strong> ({selectedUser.email}) •{' '}
                  <span className="text-[#3DD68C] font-semibold">{selectedUser.accessLevel}</span>
                </span>
              </div>
            )}
          </div>

          {/* Dados Cadastrais Básicos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Matrícula / Código *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: REQ-009"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#E63946] focus:outline-none uppercase"
              />
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Status do Solicitante *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as RequesterStatus)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-semibold focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              >
                <option value="pendente">Pendente (Aguardando Envio de Convite)</option>
                <option value="convidado">Convidado (Convite Enviado por E-mail)</option>
                <option value="ativo">Ativo (Acesso Concluído & Habilitado)</option>
                <option value="inativo">Inativo (Acesso Desativado/Desligado)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Nome Completo do Solicitante *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Carlos Mendes, Juliana Costa, Roberto Santos"
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Setor de Lotação *
              </label>
              <select
                value={sectorId}
                onChange={(e) => setSectorId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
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
                Turno de Trabalho *
              </label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value as any)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                <option value="Turno A">Turno A (06:00 às 14:00)</option>
                <option value="Turno B">Turno B (14:00 às 22:00)</option>
                <option value="Turno C">Turno C (22:00 às 06:00)</option>
                <option value="Administrativo">Administrativo (07:30 às 17:30)</option>
                <option value="Geral">Geral / Flexível</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Cargo / Função *
              </label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Ex: Operador Líder, Engenheiro, Supervisor"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              />
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Telefone / Ramal
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex: (54) 99123-4567 ou Ramal 204"
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              E-mail Corporativo (Para Envio do Convite) *
            </label>
            <div className="relative">
              <Mail
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome.sobrenome@dicorpo.ind.br"
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              />
            </div>
          </div>

          {/* Seção de Envio / Reenvio de Convite */}
          {!requesterToEdit ? (
            <div className="p-3.5 rounded-lg border border-border bg-muted/40 space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendInviteOnCreate}
                  onChange={(e) => setSendInviteOnCreate(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-border text-[#E63946] focus:ring-[#E63946]"
                />
                <div className="space-y-0.5">
                  <span className="font-condensed font-bold uppercase tracking-wide text-foreground text-xs block">
                    Enviar e-mail de convite para conclusão de acesso
                  </span>
                  <span className="text-[11px] text-muted-foreground font-sans block">
                    O solicitante receberá um e-mail informando que precisa{' '}
                    <strong>concluir o acesso à plataforma</strong> para iniciar a abertura e
                    acompanhamento de OS.
                  </span>
                </div>
              </label>
            </div>
          ) : (
            <div className="p-3.5 rounded-lg border border-border bg-muted/30 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-condensed font-bold uppercase tracking-wide text-foreground text-xs flex items-center gap-2">
                    <Mail size={14} className="text-[#4DA3FF]" />
                    Gestão do Convite de Acesso por E-mail
                  </div>
                  <div className="text-[11px] text-muted-foreground font-sans mt-0.5">
                    {invitationLastSentAt ? (
                      <>
                        Último convite enviado em:{' '}
                        <span className="font-mono font-semibold text-foreground">
                          {invitationLastSentAt}
                        </span>{' '}
                        ({invitationCount} {invitationCount === 1 ? 'disparo' : 'disparos'})
                      </>
                    ) : (
                      'Nenhum convite enviado ainda para este solicitante.'
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleResendInvitation}
                  disabled={isSendingInvite || !email}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4DA3FF]/15 hover:bg-[#4DA3FF]/25 border border-[#4DA3FF]/30 text-[#4DA3FF] text-xs font-condensed font-bold uppercase tracking-wider transition-all disabled:opacity-50 min-h-[32px] self-start sm:self-auto shrink-0"
                >
                  <RotateCw size={13} className={isSendingInvite ? 'animate-spin' : ''} />
                  {isSendingInvite ? 'Enviando...' : 'Reenviar Convite por E-mail'}
                </button>
              </div>

              <div className="p-2.5 rounded bg-background/60 border border-border/70 text-[11px] text-muted-foreground flex items-start gap-2">
                <Info size={14} className="text-[#4DA3FF] shrink-0 mt-0.5" />
                <span>
                  O convite alerta o usuário sobre a necessidade de{' '}
                  <strong>concluir o acesso à plataforma</strong> com criação de credencial
                  vinculada ao ecossistema Dicorpo.
                </span>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="text-[11px] text-muted-foreground font-sans flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-[#3DD68C]" />
              <span>Status visível em OS, Relatórios e Cadastros Mestres</span>
            </div>

            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider min-h-[36px]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSendingInvite}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white font-bold text-xs font-condensed uppercase tracking-wider transition-all shadow-sm shadow-[#E63946]/30 min-h-[36px] disabled:opacity-50"
              >
                {requesterToEdit ? 'Atualizar Solicitante' : 'Salvar Solicitante'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
