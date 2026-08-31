import React, { useState } from 'react'
import {
  X,
  PlusCircle,
  Upload,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Wrench,
  Flame,
  Building2,
  UserCheck,
  Clock,
  FileCheck2,
} from 'lucide-react'
import {
  WorkOrder,
  OSType,
  OSPriority,
  OSOrigin,
  OSLinkType,
  MOCK_EQUIPMENT_LIST,
  MOCK_CONTRACTORS,
  MOCK_SECTORS_MASTER,
  MOCK_LOCATIONS_MASTER,
  MOCK_REQUESTERS_MASTER,
  MOCK_SERVICE_TYPES_MASTER,
} from '@/data/mockData'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import {
  ShieldCheck,
  Activity,
  CalendarDays,
  UserCheck as UserCheckIcon,
  Link2,
  AlertTriangle,
  GitBranch,
} from 'lucide-react'

interface OsFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (newOrder: WorkOrder) => void
  initialStatus?: string
  initialType?: OSType
  initialEquipmentCode?: string
  initialParentOrderId?: string
  initialParentOrderCode?: string
  initialLinkType?: OSLinkType
}
export const OsFormModal: React.FC<OsFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialStatus = 'Aberta',
  initialType,
  initialEquipmentCode,
  initialParentOrderId,
  initialParentOrderCode,
  initialLinkType = 'filha',
}) => {
  const { toast } = useToast()

  const [type, setType] = useState<OSType>(initialType || 'Corretiva Emergencial')
  const [originType, setOriginType] = useState<OSOrigin>('manual')
  const [sector, setSector] = useState('Estamparia A')
  const [location, setLocation] = useState('Galpão 02 - Linha 1')
  const [equipmentName, setEquipmentName] = useState('Prensa Hidráulica 300T')
  const [equipmentCode, setEquipmentCode] = useState(initialEquipmentCode || 'PRE-003')

  // Controle de vínculo de OS originadora
  const [isLinked, setIsLinked] = useState<boolean>(Boolean(initialParentOrderId))
  const [parentCode, setParentCode] = useState<string>(initialParentOrderCode || '')
  const [relationType, setRelationType] = useState<OSLinkType>(initialLinkType)
  const [isAttentionPoint, setIsAttentionPoint] = useState<boolean>(Boolean(initialParentOrderId))
  const [attentionReason, setAttentionReason] = useState<string>('')

  // Auto-sync equipment if initialEquipmentCode is provided
  React.useEffect(() => {
    if (initialEquipmentCode) {
      setEquipmentCode(initialEquipmentCode)
      const matched = MOCK_EQUIPMENT_LIST.find(
        (e) =>
          e.code.toLowerCase() === initialEquipmentCode.toLowerCase() ||
          (e.qrCode && e.qrCode.toLowerCase() === initialEquipmentCode.toLowerCase()),
      )
      if (matched) {
        setEquipmentName(matched.name)
        setSector(matched.sector)
        if (matched.location) setLocation(matched.location)
        if (matched.category) setCategory(matched.category)
      }
    }
  }, [initialEquipmentCode, isOpen])
  const [category, setCategory] = useState('Hidráulica')
  const [requesterName, setRequesterName] = useState('Marcos Almeida (Operador Líder)')
  const [priority, setPriority] = useState<OSPriority>('Alta')
  const [description, setDescription] = useState('')
  const [symptom, setSymptom] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Specific fields for Preventiva / Preditiva
  const [frequency, setFrequency] = useState<
    'Semanal' | 'Quinzenal' | 'Mensal' | 'Trimestral' | 'Semestral' | 'Anual' | 'Por Horímetro'
  >('Mensal')
  const [planTitle, setPlanTitle] = useState('')
  const [responsibleName, setResponsibleName] = useState('Carlos Mendes (Técnico Mecânico)')
  const [technicalNotes, setTechnicalNotes] = useState('')
  const [checklistItemsCount, setChecklistItemsCount] = useState<number>(10)
  const [scheduledExecutionDate, setScheduledExecutionDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0],
  )

  // Specific Third-Party service fields
  const [company, setCompany] = useState(
    MOCK_CONTRACTORS[0]?.company || 'Hidrotec Automação & Hidráulica',
  )
  const [customCompany, setCustomCompany] = useState('')
  const [externalTechnician, setExternalTechnician] = useState('Marcos Vinicius')
  const [visitReason, setVisitReason] = useState('')
  const [internalResponsible, setInternalResponsible] = useState('Carlos Mendes (Supervisor PCM)')
  const [startTime, setStartTime] = useState('08:30')
  const [endTime, setEndTime] = useState('12:00')
  const [technicalOpinion, setTechnicalOpinion] = useState('')
  const [contractNumber, setContractNumber] = useState('')
  const [contactPhone, setContactPhone] = useState('')

  if (!isOpen) return null

  const handlePhotoUploadMock = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      // Visual preview using placeholder or object URL
      const previewUrl = URL.createObjectURL(file)
      setPhotoPreview(previewUrl)
      toast({
        title: 'Foto anexada',
        description: `Arquivo ${file.name} preparado para envio.`,
      })
    }
  }

  const handleUseMockPhoto = () => {
    setFileName('evidencia_falha_campo.jpg')
    setPhotoPreview('https://img.usecurling.com/p/600/400?q=machinery%20failure&color=crimson')
    toast({
      title: 'Foto mockada carregada',
      description: 'Imagem de evidência adicionada ao chamado.',
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!description.trim()) {
      toast({
        title: 'Campo obrigatório',
        description: 'Por favor, descreva o problema ou o escopo da solicitação.',
        variant: 'destructive',
      })
      return
    }

    const isThirdParty = type === 'Serviço de Terceiros'
    const isPreventiva = type === 'Preventiva'
    const isPreditiva = type === 'Preditiva'
    const finalCompany = company === 'outro' ? customCompany.trim() : company

    if (isThirdParty) {
      if (!finalCompany) {
        toast({
          title: 'Empresa fornecedora obrigatória',
          description: 'Informe o nome da empresa prestadora de serviço.',
          variant: 'destructive',
        })
        return
      }
      if (!externalTechnician.trim()) {
        toast({
          title: 'Técnico externo obrigatório',
          description: 'Informe o nome do técnico ou especialista externo.',
          variant: 'destructive',
        })
        return
      }
      if (!visitReason.trim()) {
        toast({
          title: 'Motivo da visita obrigatório',
          description: 'Informe a justificativa ou motivo da visita externa.',
          variant: 'destructive',
        })
        return
      }
    }

    setIsSubmitting(true)

    const randomNum = Math.floor(Math.random() * 900) + 151
    const newCode = `OS-2024-0${randomNum}`
    const now = new Date()
    const openedAtStr = `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`

    // Determine the calculated origin
    let calculatedOrigin: OSOrigin = originType
    if (originType === 'manual') {
      if (isPreventiva) calculatedOrigin = 'preventiva_programada'
      else if (isPreditiva) calculatedOrigin = 'preditiva_programada'
      else calculatedOrigin = 'manual'
    }

    const linkRelationText =
      isLinked && parentCode
        ? ` [Vínculo com ${parentCode} como ${relationType.toUpperCase()}${isAttentionPoint ? ' - PONTO DE ATENÇÃO' : ''}]`
        : ''

    const newWorkOrder: WorkOrder = {
      id: `os-${randomNum}`,
      code: newCode,
      equipment: equipmentName,
      equipmentCode: equipmentCode,
      sector: sector,
      location: location,
      category: category,
      type: type,
      origin: calculatedOrigin,
      priority: priority,
      status: 'Aberta',
      technician: isThirdParty
        ? `${externalTechnician} (${finalCompany})`
        : (isPreventiva || isPreditiva) && responsibleName
          ? responsibleName.split('(')[0].trim()
          : undefined,
      requester: requesterName || 'Operador Dicorpo',
      requesterSector: sector || 'Produção / Chão de Fábrica',
      description: description,
      symptom:
        symptom ||
        (isThirdParty
          ? 'Atendimento técnico especializado externo'
          : isPreventiva
            ? `Rotina preventiva [${frequency}] programada para o equipamento ${equipmentCode}`
            : isPreditiva
              ? `Inspeção preditiva [${frequency}] com medição e análise técnica no ativo ${equipmentCode}`
              : 'Falha reportada na linha'),
      openedAt: openedAtStr,
      dueAt: '04/09/2024 18:00',
      scheduledFor: isThirdParty
        ? `Hoje às ${startTime}`
        : isPreventiva || isPreditiva
          ? `Agendado para ${scheduledExecutionDate}`
          : undefined,
      relativeTime: 'Agora mesmo',
      isOverdue: false,
      isCritical: priority === 'Crítica',
      photoUrl: photoPreview || undefined,
      totalTimeMinutes: 0,
      isAttentionPoint: isLinked ? isAttentionPoint : false,
      parentOrderId: isLinked && relationType === 'filha' ? initialParentOrderId : undefined,
      parentOrderCode: isLinked && relationType === 'filha' ? parentCode : undefined,
      thirdPartyDetails: isThirdParty
        ? {
            company: finalCompany,
            externalTechnician: externalTechnician.trim(),
            visitReason: visitReason.trim(),
            internalResponsible: internalResponsible.trim() || 'Equipe PCM Dicorpo',
            startTime: startTime || undefined,
            endTime: endTime || undefined,
            technicalOpinion: technicalOpinion.trim() || undefined,
            contractNumber: contractNumber.trim() || undefined,
            contactPhone: contactPhone.trim() || undefined,
          }
        : undefined,
      programmedDetails:
        isPreventiva || isPreditiva || originType !== 'manual'
          ? {
              planId: `pln-${Date.now()}`,
              planTitle: planTitle.trim() || `${type} Programada — ${equipmentName}`,
              equipmentId: `eq-${equipmentCode}`,
              equipmentCode: equipmentCode,
              equipmentName: equipmentName,
              frequency: frequency,
              lastExecution: now.toLocaleDateString('pt-BR'),
              nextExecution: scheduledExecutionDate,
              responsible: responsibleName,
              technicalNotes: technicalNotes.trim() || undefined,
              generatedAutomatically: originType === 'ativo_recorrente',
              checklistItemsCount: checklistItemsCount,
            }
          : undefined,
      materials: [],
      timeEntries: [],
      attachments: photoPreview
        ? [
            {
              id: `att-${Date.now()}`,
              name: fileName || 'foto_evidencia.jpg',
              size: '1.4 MB',
              type: 'image',
              url: photoPreview,
              uploadedAt: openedAtStr,
              uploadedBy: 'Operador Dicorpo',
            },
          ]
        : [],
      history: [
        {
          id: `hist-${Date.now()}`,
          timestamp: openedAtStr,
          author: 'Operador Dicorpo',
          authorRole: 'Operação / PCM',
          action: `Abertura de OS (${type})${linkRelationText}`,
          details: isThirdParty
            ? `Chamado de Serviço de Terceiros registrado com a empresa ${finalCompany} (Técnico: ${externalTechnician}). Motivo: ${visitReason}.${linkRelationText}`
            : isPreventiva || isPreditiva
              ? `OS do tipo ${type} aberta no fluxo principal. Origem: ${originType === 'ativo_recorrente' ? 'Programação no Ativo' : 'Criação Manual'}. Periodicidade: ${frequency}.${linkRelationText}`
              : `Chamado registrado com prioridade ${priority} via formulário de OS.${linkRelationText}`,
          nextStatus: 'Aberta',
        },
      ],
    }

    setTimeout(() => {
      setIsSubmitting(false)
      onSubmit(newWorkOrder)
      toast({
        title: 'Ordem de Serviço criada!',
        description: `${newCode} gerada e incluída no fluxo de atendimento.`,
      })
      onClose()
    }, 400)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative bg-card border border-border text-card-foreground rounded-xl w-full max-w-2xl shadow-2xl z-10 overflow-hidden my-6 animate-in fade-in zoom-in-95">
        {/* Top Accent Line */}
        <div className="h-1 bg-[#E63946] w-full" />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center flex-shrink-0">
              <Wrench size={20} />
            </div>
            <div>
              <h2 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wider text-foreground">
                Abertura de Chamado / Ordem de Serviço
              </h2>
              <p className="text-xs text-muted-foreground font-sans">
                Preencha os dados do chamado para acionamento da equipe de manutenção
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Bloco de Vínculo com OS Existente (se aplicável ou selecionável) */}
          {isLinked && (
            <div className="p-3.5 rounded-lg bg-[#E63946]/10 border border-[#E63946]/30 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-[#E63946]/20">
                <div className="flex items-center gap-2">
                  <Link2 size={16} className="text-[#E63946]" />
                  <h3 className="font-condensed text-xs font-bold uppercase tracking-wider text-foreground">
                    Vínculo Operacional com OS de Origem
                  </h3>
                </div>
                <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#E63946]/20 text-[#E63946]">
                  {parentCode ? `Vinculada a ${parentCode}` : 'Vínculo Ativo'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Tipo de Relação com {parentCode || 'a OS Origem'} *
                  </label>
                  <select
                    value={relationType}
                    onChange={(e) => setRelationType(e.target.value as OSLinkType)}
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
                  >
                    <option value="filha">Esta OS é Filha (Subordem Dependente)</option>
                    <option value="pai">Esta OS é Pai (Origem da Outra)</option>
                    <option value="relacionada">OS Relacionada (Trabalho Complementar)</option>
                  </select>
                </div>

                <div className="flex items-center">
                  <label className="flex items-center gap-2 cursor-pointer select-none mt-4 sm:mt-0 p-2 rounded-md bg-background/70 border border-border w-full">
                    <input
                      type="checkbox"
                      checked={isAttentionPoint}
                      onChange={(e) => setIsAttentionPoint(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-[#E63946] focus:ring-[#E63946]"
                    />
                    <span className="font-condensed font-bold uppercase text-[11px] text-[#FFB020] flex items-center gap-1">
                      <AlertTriangle size={13} />
                      Marcar como Ponto de Atenção
                    </span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Row 1: Tipo & Prioridade */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Tipo de Manutenção *
              </label>
              <select
                value={type}
                onChange={(e) => {
                  const val = e.target.value as OSType
                  setType(val)
                  if (val === 'Preventiva') {
                    setCategory('Mecânica')
                    setPriority('Média')
                    if (!description)
                      setDescription(
                        'Revisão preventiva periódica com inspeção de desgaste, reaperto e lubrificação.',
                      )
                  } else if (val === 'Preditiva') {
                    setCategory('Preditiva / Vibração')
                    setPriority('Média')
                    if (!description)
                      setDescription(
                        'Coleta de vibração FFT e termografia de mancais/painéis elétricos para diagnóstico preditivo.',
                      )
                  }
                }}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                <option value="Corretiva Emergencial">
                  Corretiva Emergencial (Parada de Máquina)
                </option>
                <option value="Corretiva Programada">Corretiva Programada</option>
                <option value="Preventiva">🛡️ Preventiva (Sistemática / Checklist)</option>
                <option value="Preditiva">📊 Preditiva (Vibração / Termografia / Óleo)</option>
                <option value="Melhoria">Melhoria / Adequação</option>
                <option value="Serviço de Terceiros">
                  🏢 Serviço de Terceiros (Atendimento Externo)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center justify-between">
                <span>Prioridade *</span>
                {priority === 'Crítica' && (
                  <span className="text-[#FF5A67] text-[10px] flex items-center gap-1 font-bold">
                    <Flame size={12} /> Alerta Máximo
                  </span>
                )}
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Baixa', 'Média', 'Alta', 'Crítica'] as OSPriority[]).map((p) => {
                  const isActive = priority === p
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={cn(
                        'h-9 rounded-md text-xs font-condensed font-bold uppercase transition-all flex items-center justify-center border',
                        isActive
                          ? p === 'Crítica'
                            ? 'bg-[#E63946] text-white border-[#E63946] shadow-sm shadow-[#E63946]/40'
                            : p === 'Alta'
                              ? 'bg-[#E63946]/20 text-[#FF5A67] border-[#E63946]'
                              : p === 'Média'
                                ? 'bg-[#FFB020]/20 text-[#FFB020] border-[#FFB020]'
                                : 'bg-muted text-foreground border-border'
                          : 'bg-background text-muted-foreground border-border hover:bg-muted/50',
                      )}
                    >
                      {p}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Row 2: Setor, Local & Categoria (Puxados do Cadastro Mestre) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Setor Fabril *
              </label>
              <select
                value={sector}
                onChange={(e) => {
                  setSector(e.target.value)
                  const matchingLocs = MOCK_LOCATIONS_MASTER.filter(
                    (l) => l.sectorName === e.target.value,
                  )
                  if (matchingLocs.length > 0) setLocation(matchingLocs[0].name)
                }}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              >
                {MOCK_SECTORS_MASTER.map((sec) => (
                  <option key={sec.id} value={sec.name}>
                    {sec.name} ({sec.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Localização / Posto *
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              >
                {MOCK_LOCATIONS_MASTER.filter((l) => l.sectorName === sector).map((loc) => (
                  <option key={loc.id} value={loc.name}>
                    {loc.name}
                  </option>
                ))}
                {MOCK_LOCATIONS_MASTER.filter((l) => l.sectorName !== sector).map((loc) => (
                  <option key={loc.id} value={loc.name}>
                    {loc.name} ({loc.sectorName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Categoria da Falha *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              >
                <option value="Hidráulica">Hidráulica</option>
                <option value="Mecânica">Mecânica</option>
                <option value="Elétrica / Automação">Elétrica / Automação</option>
                <option value="Pneumática">Pneumática</option>
                <option value="Térmica / NR-13">Térmica / NR-13</option>
                <option value="Predial">Predial</option>
              </select>
            </div>
          </div>

          {/* Row Solicitante Mestre Cadastrado */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center justify-between">
                <span>Solicitante do Chamado *</span>
                <span className="text-[10px] text-muted-foreground font-mono">Base Mestre</span>
              </label>
              <select
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                {MOCK_REQUESTERS_MASTER.map((req) => (
                  <option key={req.id} value={`${req.name} (${req.role})`}>
                    {req.name} — {req.role} ({req.sectorName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Tipo de Serviço Homologado
              </label>
              <select
                onChange={(e) => {
                  const srv = MOCK_SERVICE_TYPES_MASTER.find((s) => s.id === e.target.value)
                  if (srv) {
                    setPriority(srv.defaultPriority)
                    if (!description) setDescription(`Atendimento padronizado: ${srv.name}.`)
                  }
                }}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                {MOCK_SERVICE_TYPES_MASTER.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name} [{srv.category}]
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 3: Equipamento & Tag */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Equipamento / Ativo Vinculado *
              </label>
              <select
                value={equipmentName}
                onChange={(e) => {
                  setEquipmentName(e.target.value)
                  if (e.target.value.includes('Prensa')) {
                    setEquipmentCode('PRE-003')
                    setSector('Estamparia A')
                    setLocation('Galpão 02 - Linha 1')
                  } else if (e.target.value.includes('Compressor')) {
                    setEquipmentCode('CMP-004')
                    setSector('Utilidades')
                    setLocation('Central de Ar Comprimido')
                  } else if (e.target.value.includes('Torno')) {
                    setEquipmentCode('TNC-002')
                    setSector('Usinagem Pesada')
                    setLocation('Bloco C - Célula 03')
                  } else if (e.target.value.includes('Esteira')) {
                    setEquipmentCode('EST-007')
                    setSector('Linha de Montagem')
                    setLocation('Linha 02 - Montagem Final')
                  } else if (e.target.value.includes('Caldeira')) {
                    setEquipmentCode('CAL-002')
                    setSector('Utilidades')
                    setLocation('Casa de Caldeiras')
                  } else if (e.target.value.includes('Injetora')) {
                    setEquipmentCode('INJ-001')
                    setSector('Injeção Plástica')
                    setLocation('Galpão 01 - Linha 2')
                  }
                }}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
              >
                <option value="Prensa Hidráulica 300T">Prensa Hidráulica 300T (PRE-003)</option>
                <option value="Compressor Parafuso 75CV">Compressor Parafuso 75CV (CMP-004)</option>
                <option value="Torno CNC Usinagem 02">Torno CNC Usinagem 02 (TNC-002)</option>
                <option value="Esteira Transportadora Principal">
                  Esteira Transportadora Principal (EST-007)
                </option>
                <option value="Caldeira a Gás 02">Caldeira a Gás 02 (CAL-002)</option>
                <option value="Injetora Termoplástica 01">
                  Injetora Termoplástica 01 (INJ-001)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Tag / Código do Ativo
              </label>
              <input
                type="text"
                value={equipmentCode}
                onChange={(e) => setEquipmentCode(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#E63946] focus:outline-none"
              />
            </div>
          </div>

          {/* Dedicated Section for Preventiva / Preditiva Specific Fields */}
          {(type === 'Preventiva' || type === 'Preditiva') && (
            <div className="p-4 rounded-lg bg-[#3DD68C]/5 border border-[#3DD68C]/30 space-y-3.5 animate-in fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-[#3DD68C]/20">
                <div className="flex items-center gap-2">
                  {type === 'Preventiva' ? (
                    <ShieldCheck size={16} className="text-[#3DD68C]" />
                  ) : (
                    <Activity size={16} className="text-[#4DA3FF]" />
                  )}
                  <h3 className="font-condensed text-xs font-bold uppercase tracking-wider text-foreground">
                    Programação de {type} vinculada ao Ativo
                  </h3>
                </div>
                <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#3DD68C]/20 text-[#3DD68C] border border-[#3DD68C]/30">
                  Origem Integrada no Ecossistema de OS
                </span>
              </div>

              {/* Row: Periodicidade & Data Programada */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Periodicidade Recorrente *
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as any)}
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
                  >
                    <option value="Diária">Diária</option>
                    <option value="Semanal">Semanal (7 dias)</option>
                    <option value="Quinzenal">Quinzenal (15 dias)</option>
                    <option value="Mensal">Mensal (30 dias)</option>
                    <option value="Trimestral">Trimestral (90 dias)</option>
                    <option value="Semestral">Semestral (180 dias)</option>
                    <option value="Anual">Anual (365 dias)</option>
                    <option value="Por Horímetro">Por Horímetro (Horas de Uso)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Próxima Execução Prevista
                  </label>
                  <input
                    type="date"
                    value={scheduledExecutionDate}
                    onChange={(e) => setScheduledExecutionDate(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#3DD68C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Itens no Checklist Digital
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={checklistItemsCount}
                    onChange={(e) => setChecklistItemsCount(Number(e.target.value) || 1)}
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#3DD68C] focus:outline-none"
                  />
                </div>
              </div>

              {/* Row: Responsável e Título do Plano */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Responsável / Equipe Técnica
                  </label>
                  <input
                    type="text"
                    value={responsibleName}
                    onChange={(e) => setResponsibleName(e.target.value)}
                    placeholder="Ex: Carlos Mendes / Roberto Santos"
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Título do Plano / Rotina
                  </label>
                  <input
                    type="text"
                    value={planTitle}
                    onChange={(e) => setPlanTitle(e.target.value)}
                    placeholder="Ex: Inspeção de Prensagem e Guia Linear..."
                    className="w-full h-8 px-2.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
                  />
                </div>
              </div>

              {/* Observações Técnicas */}
              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Observações Técnicas / Instruções de Execução
                </label>
                <textarea
                  rows={2}
                  value={technicalNotes}
                  onChange={(e) => setTechnicalNotes(e.target.value)}
                  placeholder="Instruções de segurança, EPIs necessários, ferramentas especiais ou limites toleráveis..."
                  className="w-full p-2.5 rounded-md bg-background border border-border text-foreground text-xs placeholder:text-muted-foreground focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans resize-none"
                />
              </div>
            </div>
          )}

          {/* Third Party Service Specific Fields (Conditionally rendered when type === 'Serviço de Terceiros') */}
          {type === 'Serviço de Terceiros' && (
            <div className="p-4 rounded-lg bg-[#FFB020]/5 border border-[#FFB020]/30 space-y-3.5 animate-in fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-[#FFB020]/20">
                <div className="flex items-center gap-2">
                  <Building2 size={16} className="text-[#FFB020]" />
                  <h3 className="font-condensed text-xs font-bold uppercase tracking-wider text-foreground">
                    Dados Específicos do Atendimento de Terceiros
                  </h3>
                </div>
                <span className="text-[10px] font-condensed font-bold uppercase px-2 py-0.5 rounded bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30">
                  Integração Terceiros na OS
                </span>
              </div>

              {/* Row: Empresa Fornecedora & Técnico Externo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Empresa Fornecedora / Prestador *
                  </label>
                  <select
                    value={company}
                    onChange={(e) => {
                      setCompany(e.target.value)
                      const found = MOCK_CONTRACTORS.find((c) => c.company === e.target.value)
                      if (found) {
                        setExternalTechnician(found.contactName)
                        setContactPhone(found.phone)
                      }
                    }}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                  >
                    {MOCK_CONTRACTORS.map((c) => (
                      <option key={c.id} value={c.company}>
                        {c.company} ({c.specialty})
                      </option>
                    ))}
                    <option value="outro">+ Outro Prestador / Fornecedor</option>
                  </select>

                  {company === 'outro' && (
                    <input
                      type="text"
                      required
                      placeholder="Nome da empresa fornecedora..."
                      value={customCompany}
                      onChange={(e) => setCustomCompany(e.target.value)}
                      className="w-full h-8 px-2.5 mt-1.5 rounded-md bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Nome do Técnico Externo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Marcos Vinicius / André Silveira"
                    value={externalTechnician}
                    onChange={(e) => setExternalTechnician(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                  />
                </div>
              </div>

              {/* Row: Motivo da Visita */}
              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Motivo da Visita Técnica *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Auditoria em válvulas de segurança NR-13, recarga de nitrogênio, inspeção termográfica..."
                  value={visitReason}
                  onChange={(e) => setVisitReason(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                />
              </div>

              {/* Row: Responsável Interno & Horários */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Responsável Interno (Acompanhante) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Carlos Mendes / Lucas Pereira"
                    value={internalResponsible}
                    onChange={(e) => setInternalResponsible(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Horário de Início
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Horário de Fim
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                  />
                </div>
              </div>

              {/* Parecer Técnico Final (Opcional na abertura, editável) */}
              <div>
                <label className="block text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Parecer Técnico Inicial / Observações do Prestador (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={technicalOpinion}
                  onChange={(e) => setTechnicalOpinion(e.target.value)}
                  placeholder="Descreva instruções preliminares, normas NR aplicadas ou parecer prévio..."
                  className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs placeholder:text-muted-foreground focus:ring-2 focus:ring-[#FFB020] focus:outline-none font-sans resize-none"
                />
              </div>
            </div>
          )}

          {/* Row 4: Descrição & Sintoma */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
              Descrição do Escopo / Problema *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o que ocorreu, ruídos anormais, vazamentos, paradas ou escopo do atendimento..."
              className="w-full p-3 rounded-lg bg-background border border-border text-foreground text-xs placeholder:text-muted-foreground focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans leading-relaxed resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
              Sintoma Observado no Chão de Fábrica (Opcional)
            </label>
            <input
              type="text"
              value={symptom}
              onChange={(e) => setSymptom(e.target.value)}
              placeholder="Ex: Vibração acima de 4.5 mm/s e aquecimento no mancal..."
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#E63946] focus:outline-none font-sans"
            />
          </div>

          {/* Row 5: Foto / Evidência Upload Mock */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
              Foto / Evidência Visual da Falha
            </label>

            {photoPreview ? (
              <div className="relative rounded-lg border border-border p-2 bg-background flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={photoPreview}
                    alt="Pré-visualização"
                    className="w-14 h-14 object-cover rounded-md border border-border"
                  />
                  <div>
                    <span className="text-xs font-semibold text-foreground block truncate max-w-[200px]">
                      {fileName || 'evidencia.jpg'}
                    </span>
                    <span className="text-[10px] text-muted-foreground">Foto carregada</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoPreview(null)
                    setFileName(null)
                  }}
                  className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:bg-muted/30 transition-colors">
                <input
                  type="file"
                  id="os-photo-upload"
                  accept="image/*"
                  onChange={handlePhotoUploadMock}
                  className="hidden"
                />
                <label
                  htmlFor="os-photo-upload"
                  className="cursor-pointer flex flex-col items-center justify-center gap-1.5"
                >
                  <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                    <Upload size={16} />
                  </div>
                  <span className="text-xs font-semibold text-foreground">
                    Clique para selecionar foto da câmera ou galeria
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    PNG, JPG ou WEBP até 10MB
                  </span>
                </label>

                <div className="mt-2 pt-2 border-t border-border/50">
                  <button
                    type="button"
                    onClick={handleUseMockPhoto}
                    className="text-[11px] font-condensed uppercase tracking-wider text-[#E63946] hover:underline font-bold"
                  >
                    + Ou usar foto de demonstração industrial
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-xs font-condensed font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors min-h-[38px]"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-sm shadow-[#E63946]/30 min-h-[38px] disabled:opacity-50"
            >
              <PlusCircle size={15} />
              {isSubmitting ? 'Gerando OS...' : 'Abrir Ordem de Serviço'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
