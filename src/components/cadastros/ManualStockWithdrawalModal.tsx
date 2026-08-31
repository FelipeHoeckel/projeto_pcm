import React, { useState, useMemo } from 'react'
import {
  ArrowDownLeft,
  AlertTriangle,
  AlertCircle,
  TrendingDown,
  Check,
  User,
  Layers,
  FileText,
  MapPin,
  Building2,
  Info,
} from 'lucide-react'
import { stockStore, StockMovement, ManualWithdrawalReason } from '@/data/estoqueStore'
import { StockItem } from '@/data/mockData'
import { masterDataStore } from '@/data/masterDataStore'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export const MANUAL_REASONS: ManualWithdrawalReason[] = [
  'Descarte / Peça Danificada',
  'Testes de Bancada / Validação Técnica',
  'Treinamento / Capacitação',
  'Manutenção Predial / Infraestrutura Geral',
  'Empréstimo entre Unidades / Almoxarifados',
  'Ajuste Físico de Almoxarifado',
  'Sobressalente para Projeto Especial',
  'Outro Motivo',
]

interface ManualStockWithdrawalModalProps {
  isOpen: boolean
  onClose: () => void
  initialItemId?: string
  onSuccess?: (movement: StockMovement) => void
}

export const ManualStockWithdrawalModal: React.FC<ManualStockWithdrawalModalProps> = ({
  isOpen,
  onClose,
  initialItemId,
  onSuccess,
}) => {
  const { toast } = useToast()
  const items = stockStore.getItems()
  const adminUsers = masterDataStore.getAdminUsers()
  const sectors = masterDataStore.getSectors()

  const [selectedItemId, setSelectedItemId] = useState<string>(() => {
    if (initialItemId && items.some((i) => i.id === initialItemId)) {
      return initialItemId
    }
    return items[0]?.id || ''
  })

  const [quantity, setQuantity] = useState<number>(1)
  const [reasonCategory, setReasonCategory] = useState<ManualWithdrawalReason>(
    'Descarte / Peça Danificada',
  )
  const [customReasonDetail, setCustomReasonDetail] = useState<string>('')
  const [technicianUser, setTechnicianUser] = useState<string>('Valdir Santos (Almoxarife Líder)')
  const [userRole, setUserRole] = useState<string>('Almoxarifado')
  const [destinationSector, setDestinationSector] = useState<string>('')
  const [notes, setNotes] = useState<string>('')

  // Item selecionado
  const selectedItem = useMemo(() => {
    return items.find((i) => i.id === selectedItemId) || items[0]
  }, [items, selectedItemId])

  // Cálculo de projeção do saldo pós-saída
  const remainingProjected = useMemo(() => {
    if (!selectedItem) return 0
    return Math.max(selectedItem.quantity - (Number(quantity) || 0), 0)
  }, [selectedItem, quantity])

  const willViolateMin = useMemo(() => {
    if (!selectedItem) return false
    const qty = Number(quantity) || 0
    const nextQty = selectedItem.quantity - qty
    return nextQty <= selectedItem.minQuantity
  }, [selectedItem, quantity])

  const isCriticalProjected = useMemo(() => {
    if (!selectedItem) return false
    const qty = Number(quantity) || 0
    const nextQty = selectedItem.quantity - qty
    return nextQty <= 0 || nextQty <= selectedItem.minQuantity * 0.5
  }, [selectedItem, quantity])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedItem) {
      toast({
        variant: 'destructive',
        title: 'Peça não selecionada',
        description: 'Selecione uma peça válida do estoque.',
      })
      return
    }

    const qty = Number(quantity)
    if (!qty || qty <= 0) {
      toast({
        variant: 'destructive',
        title: 'Quantidade inválida',
        description: 'Informe uma quantidade maior que zero.',
      })
      return
    }

    if (qty > selectedItem.quantity) {
      toast({
        variant: 'destructive',
        title: 'Saldo insuficiente',
        description: `Disponível em estoque: ${selectedItem.quantity} ${selectedItem.unit}. Tentativa de retirada: ${qty} ${selectedItem.unit}.`,
      })
      return
    }

    if (!technicianUser.trim()) {
      toast({
        variant: 'destructive',
        title: 'Responsável obrigatório',
        description: 'Informe quem realizou a movimentação de saída.',
      })
      return
    }

    const fullReason =
      reasonCategory === 'Outro Motivo'
        ? customReasonDetail.trim() || 'Outro Motivo (Saída Manual)'
        : customReasonDetail.trim()
          ? `${reasonCategory} — ${customReasonDetail.trim()}`
          : reasonCategory

    const result = stockStore.registerManualStockWithdrawal({
      itemCodeOrId: selectedItem.id,
      quantity: qty,
      technicianUser: technicianUser.trim(),
      userRole: userRole.trim() || 'Almoxarifado',
      reason: fullReason,
      destinationSector: destinationSector.trim() || undefined,
      notes: notes.trim() || undefined,
    })

    if (!result.success || !result.movement) {
      toast({
        variant: 'destructive',
        title: 'Erro na baixa manual',
        description: result.error || 'Não foi possível registrar a saída manual.',
      })
      return
    }

    // Exibir notificação informativa com destaque se violou saldo mínimo
    if (result.isBelowMin) {
      toast({
        variant: 'destructive',
        title: '⚠️ Saída manual registrada — Alerta de Saldo Mínimo!',
        description: `Baixa de ${qty} ${selectedItem.unit} de "${selectedItem.code}". Novo saldo: ${result.remainingQty} ${selectedItem.unit} (mínimo de segurança: ${selectedItem.minQuantity} ${selectedItem.unit}). Ponto de pedido recomendado!`,
      })
    } else {
      toast({
        title: 'Saída manual de peça registrada!',
        description: `Baixa de ${qty} ${selectedItem.unit} de "${selectedItem.code}" efetuada. Saldo atualizado para ${result.remainingQty} ${selectedItem.unit}.`,
      })
    }

    if (onSuccess) {
      onSuccess(result.movement)
    }

    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      <div className="bg-card text-card-foreground border border-border rounded-xl max-w-xl w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        {/* Cabeçalho do Modal com identidade visual industrial */}
        <div className="flex items-start justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 flex items-center justify-center font-bold shrink-0">
              <ArrowDownLeft size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-condensed text-base sm:text-lg font-bold uppercase tracking-wider text-foreground">
                  Registrar Saída Manual de Peça
                </h3>
                <span className="font-condensed text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 border border-amber-500/30">
                  Fora de OS
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-sans mt-0.5">
                Baixa avulsa para descarte, testes, treinamentos ou transferências com
                rastreabilidade
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="text-muted-foreground hover:text-foreground text-lg px-2 rounded-md hover:bg-muted transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Banner Explicativo: Diferenciação clara de consumo por OS */}
        <div className="p-3 rounded-lg bg-muted/40 border border-border/80 flex items-start gap-2.5 text-xs">
          <Info size={16} className="text-[#FFB020] shrink-0 mt-0.5" />
          <div className="text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Operação Desvinculada de OS:</strong> Esta
            movimentação atualiza o saldo físico imediatamente e fica identificada no histórico como{' '}
            <span className="font-mono text-foreground font-semibold">SAÍDA MANUAL</span>, mantendo
            o consumo de manutenção por OS preservado e auditável.
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Seleção do Sobressalente */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Selecione a Peça / Sobressalente *
            </label>
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code} — {item.name} (Saldo Atual: {item.quantity} {item.unit} | Mín:{' '}
                  {item.minQuantity})
                </option>
              ))}
            </select>
          </div>

          {/* Card Detalhes da Peça Selecionada & Saldo Atual */}
          {selectedItem && (
            <div
              className={cn(
                'p-3.5 rounded-lg border text-xs space-y-2 transition-all',
                selectedItem.status === 'critical'
                  ? 'bg-[#E63946]/10 border-[#E63946]/40'
                  : selectedItem.status === 'low'
                    ? 'bg-[#FFB020]/10 border-[#FFB020]/40'
                    : 'bg-muted/30 border-border',
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-foreground text-sm">
                    {selectedItem.code}
                  </span>
                  <span className="text-muted-foreground text-[11px]">
                    • {selectedItem.category}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground flex items-center gap-1">
                  <MapPin size={12} /> {selectedItem.location}
                </span>
              </div>

              <div className="font-medium text-foreground text-xs">{selectedItem.name}</div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-border/50 text-[11px]">
                <div>
                  <span className="text-muted-foreground block text-[10px] font-condensed uppercase">
                    Saldo Físico Atual:
                  </span>
                  <strong className="font-mono text-foreground text-sm">
                    {selectedItem.quantity} {selectedItem.unit}
                  </strong>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] font-condensed uppercase">
                    Estoque Mínimo:
                  </span>
                  <span className="font-mono text-muted-foreground font-semibold">
                    {selectedItem.minQuantity} {selectedItem.unit}
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-muted-foreground block text-[10px] font-condensed uppercase">
                    Status Atual:
                  </span>
                  <span
                    className={cn(
                      'font-condensed font-bold uppercase text-[10px] px-1.5 py-0.5 rounded inline-block',
                      selectedItem.status === 'critical'
                        ? 'bg-[#E63946]/20 text-[#E63946]'
                        : selectedItem.status === 'low'
                          ? 'bg-[#FFB020]/20 text-[#FFB020]'
                          : 'bg-[#3DD68C]/20 text-[#3DD68C]',
                    )}
                  >
                    {selectedItem.status === 'critical'
                      ? 'Crítico'
                      : selectedItem.status === 'low'
                        ? 'Abaixo Mínimo'
                        : 'Normal'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Quantidade e Saldo Projetado */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Quantidade da Saída *
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max={selectedItem ? selectedItem.quantity : 9999}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-foreground font-mono font-bold text-sm focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
                />
                <span className="text-xs font-mono font-bold text-muted-foreground px-2.5 py-2 rounded-lg bg-muted border border-border whitespace-nowrap">
                  {selectedItem?.unit || 'un'}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Projeção do Saldo Após a Baixa
              </label>
              <div
                className={cn(
                  'h-9 px-3 rounded-lg border flex items-center justify-between font-mono font-bold text-xs',
                  isCriticalProjected
                    ? 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/40'
                    : willViolateMin
                      ? 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/40'
                      : 'bg-muted/40 text-foreground border-border',
                )}
              >
                <span className="text-[11px] font-condensed uppercase font-semibold flex items-center gap-1">
                  <TrendingDown size={13} /> Saldo Final:
                </span>
                <span>
                  {remainingProjected} {selectedItem?.unit || 'un'}
                </span>
              </div>
            </div>
          </div>

          {/* ALERTA DE SALDO MÍNIMO EM TEMPO REAL */}
          {selectedItem && willViolateMin && (
            <div
              className={cn(
                'p-3 rounded-lg border flex items-start gap-2.5 text-xs animate-in fade-in',
                isCriticalProjected
                  ? 'bg-[#E63946]/10 border-[#E63946]/40 text-[#E63946]'
                  : 'bg-[#FFB020]/10 border-[#FFB020]/40 text-[#FFB020]',
              )}
            >
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <div>
                <strong className="font-condensed uppercase font-bold text-xs block">
                  Aviso de Estoque de Segurança:
                </strong>
                <p className="text-[11px] text-foreground/90 font-sans mt-0.5">
                  Esta retirada deixará o item com{' '}
                  <strong>
                    {remainingProjected} {selectedItem.unit}
                  </strong>{' '}
                  (abaixo do saldo mínimo de {selectedItem.minQuantity} {selectedItem.unit}). Será
                  gerado um alerta de reposição automática.
                </p>
              </div>
            </div>
          )}

          {/* Motivo da Saída Manual */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Motivo da Saída *
              </label>
              <select
                value={reasonCategory}
                onChange={(e) => setReasonCategory(e.target.value as ManualWithdrawalReason)}
                className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
              >
                {MANUAL_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Setor / Centro de Custo Destino
              </label>
              <select
                value={destinationSector}
                onChange={(e) => setDestinationSector(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-foreground text-xs"
              >
                <option value="">Selecione o setor de destino (opcional)</option>
                {sectors.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
                <option value="Laboratório de Testes">Laboratório de Testes</option>
                <option value="Oficina Mecânica">Oficina Mecânica</option>
                <option value="Manutenção Predial">Manutenção Predial</option>
                <option value="Almoxarifado Central">Almoxarifado Central</option>
                <option value="Descarte / Sucata">Descarte / Sucata</option>
              </select>
            </div>
          </div>

          {/* Detalhamento do Motivo */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Detalhamento / Justificativa do Motivo *
            </label>
            <input
              type="text"
              required
              value={customReasonDetail}
              onChange={(e) => setCustomReasonDetail(e.target.value)}
              placeholder="Ex: Peça avariada no recebimento / Teste no fuso do torno CNC / Reparo no galpão B..."
              className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
            />
          </div>

          {/* Responsável pela Movimentação & Cargo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Responsável pela Movimentação *
              </label>
              <input
                type="text"
                required
                value={technicianUser}
                onChange={(e) => setTechnicianUser(e.target.value)}
                placeholder="Nome do almoxarife ou operador..."
                className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
              />
              {adminUsers.length > 0 && (
                <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                  <span className="text-[10px] text-muted-foreground font-condensed uppercase">
                    Sugestões:
                  </span>
                  {adminUsers.slice(0, 3).map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setTechnicianUser(u.name)
                        setUserRole(u.role || 'Operador')
                      }}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-muted hover:bg-muted/80 text-foreground font-medium transition-colors"
                    >
                      {u.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Função / Setor do Responsável
              </label>
              <input
                type="text"
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                placeholder="Ex: Almoxarife Líder / Eletrotécnico"
                className="w-full h-9 px-2.5 rounded-lg bg-background border border-border text-foreground text-xs"
              />
            </div>
          </div>

          {/* Observações Complementares */}
          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Observações Adicionais / Rastreabilidade
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Número de protocolo, parecer técnico ou termo de descarte..."
              className="w-full p-2.5 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#FFB020] focus:outline-none"
            />
          </div>

          {/* Ações do Rodapé */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors min-h-[36px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!selectedItem || selectedItem.quantity <= 0}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#FFB020] hover:bg-[#FFA000] disabled:opacity-50 disabled:cursor-not-allowed text-black text-xs font-condensed font-bold uppercase tracking-wider transition-all min-h-[36px] shadow-sm font-semibold active:scale-95"
            >
              <Check size={15} />
              Confirmar Baixa Manual
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
