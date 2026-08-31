// ============================================================================
// Serviço Mock de Convites de Solicitantes / Usuários do PCM Dicorpo
// Estruturado como camada de abstração (Service Pattern) para permitir
// posterior substituição por serviço real (Resend, SendGrid, SMTP ou Supabase Edge Functions)
// ============================================================================

export interface SendInvitationPayload {
  requesterId: string
  requesterName: string
  email: string
  role: string
  sectorName: string
  linkedUserId?: string
  inviterName?: string
}

export interface InvitationResult {
  success: boolean
  message: string
  sentAt: string
  invitationCode: string
  previewContent?: {
    to: string
    subject: string
    body: string
    completionUrl: string
  }
}

/**
 * Simula o disparo de convite por e-mail com atraso de rede assíncrono.
 * Informa explicitamente que o usuário precisa concluir o acesso à plataforma.
 */
export async function sendRequesterInvitationEmail(
  payload: SendInvitationPayload,
): Promise<InvitationResult> {
  // Simula latência de rede (300ms)
  await new Promise((resolve) => setTimeout(resolve, 300))

  if (!payload.email || !payload.email.includes('@')) {
    return {
      success: false,
      message: 'Endereço de e-mail inválido para envio de convite.',
      sentAt: new Date().toISOString(),
      invitationCode: '',
    }
  }

  const invitationCode = `INV-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`
  const completionUrl = `https://pcm.dicorpo.ind.br/concluir-acesso?token=${invitationCode}&email=${encodeURIComponent(
    payload.email,
  )}`

  const subject = `[PCM Dicorpo] Convite de Acesso ao Sistema — Conclua seu cadastro (${payload.requesterName})`
  const body = `Olá, ${payload.requesterName}!

Você foi cadastrado como Solicitante de Ordens de Serviço no PCM Dicorpo (Setor: ${payload.sectorName}, Função: ${payload.role}).

IMPORTANTE: Para começar a registrar e acompanhar seus chamados de manutenção, você precisa concluir o seu acesso à plataforma criando sua senha de operador/solicitante.

Clique no link abaixo para finalizar a ativação da sua conta:
${completionUrl}

Código de validação: ${invitationCode}
Este convite expira em 7 dias.

Atenciosamente,
Equipe de Administração & PCM Dicorpo
Planta Industrial 01`

  // Armazena log simulado no console para auditoria do ambiente de desenvolvimento
  console.info('[EmailService Mock] Convite disparado:', {
    to: payload.email,
    subject,
    invitationCode,
    completionUrl,
    timestamp: new Date().toISOString(),
  })

  return {
    success: true,
    message: `Convite enviado com sucesso para ${payload.email}. O solicitante deve concluir o acesso à plataforma.`,
    sentAt: new Date().toISOString(),
    invitationCode,
    previewContent: {
      to: payload.email,
      subject,
      body,
      completionUrl,
    },
  }
}
