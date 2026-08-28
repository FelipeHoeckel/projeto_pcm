import React, { useState } from 'react'
import {
  QrCode as QrCodeIcon,
  Camera,
  Search,
  Scan,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Printer,
  Copy,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { MOCK_EQUIPMENT_LIST } from '@/data/mockData'
import { useToast } from '@/hooks/use-toast'

export default function QrCode() {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'scanner' | 'tags'>('scanner')
  const [scannedCode, setScannedCode] = useState<string | null>('PCM-QR-PRE003')

  const selectedEquipment =
    MOCK_EQUIPMENT_LIST.find((e) => e.qrCode === scannedCode) || MOCK_EQUIPMENT_LIST[0]

  const handleCopyTag = (code: string) => {
    try {
      navigator.clipboard.writeText(code)
      toast({
        title: 'Tag copiada!',
        description: `Código ${code} copiado para a área de transferência.`,
      })
    } catch {
      toast({
        title: 'Tag selecionada',
        description: code,
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="QR Code"
        subtitle="Identificação rápida de máquinas e abertura ágil de chamados na planta"
        badgeText="Leitor de Campo"
        actions={
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'scanner' ? 'tags' : 'scanner')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-card hover:bg-muted border border-border text-foreground text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 min-h-[36px] touch-manipulation"
          >
            {activeTab === 'scanner' ? (
              <>
                <Printer size={15} />
                Ver Etiquetas para Impressão
              </>
            ) : (
              <>
                <Camera size={15} />
                Abrir Scanner de Câmera
              </>
            )}
          </button>
        }
      />

      {/* 2. Main Module Card */}
      <div className="bg-card text-card-foreground border border-border rounded-[10px] p-5 sm:p-6 space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border/70">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] flex items-center justify-center shadow-md flex-shrink-0">
              <QrCodeIcon size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Identificação em Campo e Scanner Mobile
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Módulo 7 • Shell Ativo
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Aponte a câmera do celular para a etiqueta da máquina para abrir OS instantânea, ver
                histórico ou dar baixa em preventivas.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Preview Chips */}
        <div>
          <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            RECURSOS DO MÓDULO QR CODE
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip variant="accent" icon={<Camera size={13} />}>
              Leitor pela Câmera
            </Chip>
            <Chip variant="default" icon={<Smartphone size={13} />}>
              Abertura Rápida pelo Operador
            </Chip>
            <Chip variant="default" icon={<Printer size={13} />}>
              Gerador de Etiquetas Térmicas
            </Chip>
            <Chip variant="outline" icon={<CheckCircle2 size={13} />}>
              Validação de Presença Física
            </Chip>
          </div>
        </div>

        {/* Interactive Scanner Mockup Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Scanner Viewport */}
          <div className="lg:col-span-6 bg-background/80 border-2 border-dashed border-[#E63946]/50 rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-4 min-h-[300px] relative overflow-hidden">
            {/* Visual scan animation line */}
            <div className="w-48 h-48 rounded-2xl border-2 border-[#E63946] relative flex items-center justify-center bg-card/60 shadow-inner">
              <QrCodeIcon size={120} className="text-foreground/80 opacity-80" />

              {/* Laser line */}
              <div className="absolute left-2 right-2 h-0.5 bg-[#E63946] shadow-[0_0_8px_#E63946] animate-pulse top-1/2" />
              <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#E63946]" />
              <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#E63946]" />
              <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[#E63946]" />
              <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#E63946]" />
            </div>

            <div>
              <div className="font-condensed font-bold uppercase tracking-wider text-sm text-foreground">
                Simulador de Câmera da Linha
              </div>
              <p className="text-xs text-muted-foreground font-sans mt-0.5">
                Em dispositivos móveis, aciona a câmera nativa com autofocus e alta velocidade.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setScannedCode('PCM-QR-PRE003')
                toast({
                  title: 'Máquina Identificada!',
                  description: 'Prensa Hidráulica 300T (PRE-003) lida com sucesso.',
                })
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-md shadow-[#E63946]/25 min-h-[38px] touch-manipulation"
            >
              <Scan size={16} />
              Simular Leitura de Tag
            </button>
          </div>

          {/* Machine Details Card after scan */}
          <div className="lg:col-span-6 bg-background/50 border border-border rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-[#3DD68C]" />
                <span className="font-condensed font-bold uppercase tracking-wider text-sm text-foreground">
                  Máquina Reconhecida
                </span>
              </div>
              <span className="font-mono text-xs text-[#E63946] font-bold px-2 py-0.5 rounded bg-[#E63946]/10">
                {selectedEquipment.qrCode}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Nome:</span>
                <strong className="text-foreground">{selectedEquipment.name}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Código / Tag:</span>
                <span className="font-mono font-bold text-foreground">
                  {selectedEquipment.code}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Setor Operacional:</span>
                <span className="text-foreground">{selectedEquipment.sector}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Criticidade:</span>
                <span className="text-[#E63946] font-bold font-condensed uppercase">
                  {selectedEquipment.criticality}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Disponibilidade:</span>
                <span className="text-[#3DD68C] font-bold font-mono">
                  {selectedEquipment.availability}%
                </span>
              </div>
            </div>

            {/* Quick action buttons for the operator */}
            <div className="pt-2 space-y-2">
              <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground">
                Ações Rápidas Disponíveis
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    toast({
                      title: 'Abertura de OS Rápida',
                      description: `Formulário pré-preenchido com ${selectedEquipment.name}.`,
                    })
                  }
                  className="px-3 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider text-center transition-colors min-h-[40px] touch-manipulation"
                >
                  Abrir OS Desta Máquina
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toast({
                      title: 'Histórico Completo',
                      description: 'Exibindo 18 intervenções anteriores.',
                    })
                  }
                  className="px-3 py-2.5 rounded-lg bg-card hover:bg-muted border border-border text-foreground text-xs font-semibold font-condensed uppercase tracking-wider text-center transition-colors min-h-[40px] touch-manipulation"
                >
                  Ver Histórico de OS
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tags List */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
              Tags QR Geradas para a Planta
            </h3>
            <span className="text-xs text-muted-foreground font-sans">
              4 tags ativas prontas para impressão
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {MOCK_EQUIPMENT_LIST.map((eq) => (
              <div
                key={eq.id}
                className="p-3.5 rounded-lg border border-border bg-background/50 hover:bg-muted/30 transition-all flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-foreground">{eq.code}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyTag(eq.qrCode || eq.code)}
                    className="text-muted-foreground hover:text-[#E63946] p-1"
                    title="Copiar código"
                  >
                    <Copy size={13} />
                  </button>
                </div>
                <div className="text-xs font-semibold text-foreground truncate">{eq.name}</div>
                <div className="text-[11px] text-muted-foreground font-mono truncate">
                  {eq.qrCode}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Future Hook Info */}
        <div className="p-4 rounded-lg bg-muted/40 border border-border/80 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#E63946]" />
            <span className="font-sans">
              <strong>Área de encaixe futuro:</strong> integração com câmera PWA nativa, leitura por
              RFID/NFC e impressão em lote no padrão Zebra industrial.
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold whitespace-nowrap flex items-center gap-1">
            Scanner Dicorpo <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  )
}
