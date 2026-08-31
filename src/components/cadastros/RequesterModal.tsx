import React, { useState, useEffect } from 'react'
import { X, UserCheck, Phone, Mail, Clock } from 'lucide-react'
import { RequesterMaster, SectorMaster } from '@/data/mockData'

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
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [sectorId, setSectorId] = useState(sectorsList[0]?.id || 'sec-1')
  const [role, setRole] = useState('')
  const [shift, setShift] = useState<RequesterMaster['shift']>('Turno A')
  const [status, setStatus] = useState<'Ativo' | 'Inativo'>('Ativo')

  useEffect(() => {
    if (requesterToEdit) {
      setCode(requesterToEdit.code)
      setName(requesterToEdit.name)
      setEmail(requesterToEdit.email || '')
      setPhone(requesterToEdit.phone || '')
      setSectorId(requesterToEdit.sectorId)
      setRole(requesterToEdit.role)
      setShift(requesterToEdit.shift)
      setStatus(requesterToEdit.status)
    } else {
      setCode(`REQ-00${Math.floor(Math.random() * 90 + 10)}`)
      setName(initialName || '')
      setEmail('')
      setPhone('')
      setSectorId(sectorsList[0]?.id || 'sec-1')
      setRole('Operador de Produção')
      setShift('Turno A')
      setStatus('Ativo')
    }
  }, [requesterToEdit, initialName, isOpen, sectorsList])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const selectedSec = sectorsList.find((s) => s.id === sectorId)
    const sectorName = selectedSec ? selectedSec.name : 'Produção'

    const newRequester: RequesterMaster = {
      id: requesterToEdit ? requesterToEdit.id : `req-${Date.now()}`,
      code: code.trim().toUpperCase() || 'REQ-NEW',
      name: name.trim(),
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      sectorId,
      sectorName,
      role: role.trim() || 'Operador',
      shift,
      status,
    }

    onSave(newRequester)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-card border border-border text-card-foreground rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95">
        <div className="h-1 bg-[#3DD68C] w-full" />

        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 flex items-center justify-center font-bold">
              <UserCheck size={18} />
            </div>
            <div>
              <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                {requesterToEdit ? 'Editar Solicitante' : 'Novo Solicitante de Chamado'}
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Operadores, engenheiros e supervisores que abrem chamados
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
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
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs font-mono font-bold focus:ring-2 focus:ring-[#3DD68C] focus:outline-none uppercase"
              />
            </div>

            <div>
              <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Ativo' | 'Inativo')}
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none"
              >
                <option value="Ativo">Ativo (Habilitado para Chamados)</option>
                <option value="Inativo">Inativo (Desligado/Afastado)</option>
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
              placeholder="Ex: Carlos Mendes, Juliana Costa"
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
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
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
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
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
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
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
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
                className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-1">
              E-mail Corporativo (Opcional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome.sobrenome@dicorpo.ind.br"
              className="w-full h-9 px-3 rounded-lg bg-background border border-border text-foreground text-xs focus:ring-2 focus:ring-[#3DD68C] focus:outline-none font-sans"
            />
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#3DD68C] hover:bg-[#4AE099] text-black font-semibold text-xs font-condensed uppercase tracking-wider transition-all shadow-sm"
            >
              {requesterToEdit ? 'Atualizar Solicitante' : 'Cadastrar Solicitante'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
