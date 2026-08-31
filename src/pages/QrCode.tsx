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
  Layers,
  Wrench,
  Grid,
} from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { Chip } from '@/components/common/Chip'
import { QrCodeDisplay } from '@/components/common/QrCodeDisplay'
import {
  IndustrialLabel,
  LabelPrintModal,
  IndustrialLabelData,
} from '@/components/common/IndustrialLabel'
import { MOCK_EQUIPMENT_LIST, Equipment } from '@/data/mockData'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export default function QrCode() {
  const { toast } = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const initialSearch = searchParams.get('search') || searchParams.get('code') || ''
  const [activeTab, setActiveTab] = useState<'scanner' | 'tags' | 'etiquetas'>(
    initialSearch ? 'etiquetas' : 'scanner',
  )
  const [selectedLabelForModal, setSelectedLabelForModal] = useState<IndustrialLabelData | null>(
    null,
  )
  const [selectedForBatch, setSelectedForBatch] = useState<string[]>([])
  const [scannedCode, setScannedCode] = useState<string | null>(
    initialSearch
      ? MOCK_EQUIPMENT_LIST.find(
          (e) =>
            e.code.toLowerCase() === initialSearch.toLowerCase() ||
            (e.qrCode && e.qrCode.toLowerCase() === initialSearch.toLowerCase()),
        )?.qrCode || 'PCM-QR-PRE003'
      : 'PCM-QR-PRE003',
  )
  const [searchTerm, setSearchTerm] = useState(initialSearch)

  const selectedEquipment =
    MOCK_EQUIPMENT_LIST.find((e) => e.qrCode === scannedCode || e.code === scannedCode) ||
    MOCK_EQUIPMENT_LIST[0]

  const filteredEquipments = MOCK_EQUIPMENT_LIST.filter((eq) => {
    if (!searchTerm.trim()) return true
    const term = searchTerm.toLowerCase()
    return (
      eq.code.toLowerCase().includes(term) ||
      eq.name.toLowerCase().includes(term) ||
      (eq.qrCode && eq.qrCode.toLowerCase().includes(term)) ||
      eq.sector.toLowerCase().includes(term)
    )
  })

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

  const handleOpenOsForEquipment = (eq: Equipment) => {
    navigate(`/chamados-os?equipment=${encodeURIComponent(eq.code)}`)
    toast({
      title: 'Abertura de OS Rápida',
      description: `Formulário pré-preenchido com ${eq.name} (${eq.code}).`,
    })
  }

  const handlePrintAllLabels = () => {
    // Open a multi-label dedicated print layout popup with high-contrast labels
    const printWindow = window.open('', '_blank', 'width=800,height=900')
    const itemsToPrint =
      selectedForBatch.length > 0
        ? filteredEquipments.filter((eq) => selectedForBatch.includes(eq.id))
        : filteredEquipments

    if (printWindow) {
      const labelsHtml = itemsToPrint
        .map((eq) => {
          const effectiveQr = eq.qrCode || `PCM-QR-${eq.code}`
          const machineId = eq.modelName
            ? `${eq.modelName}${eq.modelManufacturer ? ` (${eq.modelManufacturer})` : ''}`
            : eq.category || 'Ativo Fabril'
          const sectorInfo = `${eq.sector}${eq.location ? ` - ${eq.location}` : ''}`

          // We generate an SVG qr code URL/inline
          return `
          <div class="industrial-label">
            <div class="label-header">
              <span class="brand">PCM DICORPO</span>
              <span class="badge">ETIQUETA DE ATIVO</span>
            </div>
            <div class="label-body">
              <div class="qr-box">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                  effectiveQr,
                )}" alt="${effectiveQr}" width="110" height="110" onerror="this.parentElement.innerHTML='<div style=\\'font-family:monospace;font-size:10px;font-weight:bold;text-align:center;padding:10px;\\'>${effectiveQr}</div>'" />
              </div>
              <div class="info-box">
                <div class="tag-title">TAG / CÓDIGO</div>
                <div class="tag-val">${eq.code}</div>
                <div class="tag-title">DESCRIÇÃO DO ATIVO</div>
                <div class="name-val">${eq.name}</div>
                <div class="tag-title">MÁQUINA / MODELO</div>
                <div class="model-val">${machineId}</div>
                <div class="sector-val"><strong>Setor:</strong> ${sectorInfo}</div>
              </div>
            </div>
            <div class="label-footer">
              <span>${effectiveQr}</span>
              <span>PLANTA 01</span>
            </div>
          </div>
        `
        })
        .join('')

      printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
          <head>
            <meta charset="utf-8" />
            <title>Impressão em Lote de Etiquetas - PCM Dicorpo (${itemsToPrint.length} itens)</title>
            <style>
              @page {
                size: A4 portrait;
                margin: 8mm;
              }
              * {
                box-sizing: border-box;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              body {
                margin: 0;
                padding: 4mm;
                background: #ffffff;
                color: #000000;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
              }
              .page-title {
                text-align: center;
                font-family: monospace;
                font-size: 11px;
                margin-bottom: 6mm;
                border-bottom: 1px solid #ccc;
                padding-bottom: 2mm;
              }
              .labels-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 5mm;
              }
              .industrial-label {
                border: 2px solid #000000;
                border-radius: 4px;
                padding: 3mm;
                background: #ffffff;
                page-break-inside: avoid;
                break-inside: avoid;
              }
              .label-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1.5px solid #000000;
                padding-bottom: 1.5mm;
                margin-bottom: 2mm;
                font-family: monospace;
              }
              .label-header .brand {
                font-size: 11px;
                font-weight: 900;
                letter-spacing: 0.5px;
              }
              .label-header .badge {
                font-size: 8px;
                font-weight: 700;
                text-transform: uppercase;
                border: 1px solid #000;
                padding: 1px 3px;
                border-radius: 2px;
              }
              .label-body {
                display: flex;
                gap: 2.5mm;
                align-items: center;
              }
              .qr-box {
                flex-shrink: 0;
                width: 30mm;
                height: 30mm;
                display: flex;
                align-items: center;
                justify-content: center;
                border: 1px solid #000;
                padding: 1mm;
                background: #fff;
              }
              .qr-box img {
                max-width: 100%;
                max-height: 100%;
                display: block;
              }
              .info-box {
                flex: 1;
                font-size: 9px;
                line-height: 1.2;
              }
              .tag-title {
                font-size: 7.5px;
                font-family: monospace;
                font-weight: 700;
                color: #444;
                text-transform: uppercase;
              }
              .tag-val {
                font-family: monospace;
                font-size: 13px;
                font-weight: 900;
                margin-bottom: 1mm;
              }
              .name-val {
                font-size: 10.5px;
                font-weight: 700;
                margin-bottom: 1mm;
                line-height: 1.2;
              }
              .model-val {
                font-size: 8.5px;
                color: #222;
                margin-bottom: 1mm;
              }
              .sector-val {
                font-size: 8px;
                color: #444;
              }
              .label-footer {
                margin-top: 2mm;
                padding-top: 1.5mm;
                border-top: 1px dashed #000;
                display: flex;
                justify-content: space-between;
                font-family: monospace;
                font-size: 8px;
                font-weight: 700;
              }
            </style>
          </head>
          <body>
            <div class="page-title">PCM DICORPO • FOLHA DE ETIQUETAS INDUSTRIAIS (${itemsToPrint.length} ATIVOS) • IMPRESSÃO PARA RECORTE</div>
            <div class="labels-grid">
              ${labelsHtml}
            </div>
            <script>
              window.onload = function() {
                window.print();
              };
            </script>
          </body>
        </html>
      `)
      printWindow.document.close()
    } else {
      window.print()
    }

    toast({
      title: 'Impressão em lote',
      description: `Gerando folha de impressão para ${itemsToPrint.length} etiquetas.`,
    })
  }

  const handleOpenLabelModal = (eq: Equipment) => {
    setSelectedLabelForModal({
      qrCode: eq.qrCode || `PCM-QR-${eq.code}`,
      code: eq.code,
      name: eq.name,
      modelName: eq.modelName,
      modelManufacturer: eq.modelManufacturer,
      sector: eq.sector,
      location: eq.location,
      category: eq.category,
      serialNumber: eq.serialNumber,
      voltage: eq.voltage,
      power: eq.power,
    })
  }

  const toggleSelectForBatch = (id: string) => {
    setSelectedForBatch((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleSelectAllForBatch = () => {
    if (selectedForBatch.length === filteredEquipments.length) {
      setSelectedForBatch([])
    } else {
      setSelectedForBatch(filteredEquipments.map((eq) => eq.id))
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="QR Code & Identificação de Ativos"
        subtitle="Identificação rápida de máquinas, geração visual de etiquetas e abertura ágil de chamados"
        badgeText="Leitor de Campo"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('scanner')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]',
                activeTab === 'scanner'
                  ? 'bg-[#E63946] text-white border-[#E63946] shadow-sm'
                  : 'bg-card hover:bg-muted border-border text-foreground',
              )}
            >
              <Camera size={15} />
              Scanner
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tags')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]',
                activeTab === 'tags'
                  ? 'bg-[#E63946] text-white border-[#E63946] shadow-sm'
                  : 'bg-card hover:bg-muted border-border text-foreground',
              )}
            >
              <Grid size={15} />
              Lista de Tags
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('etiquetas')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold font-condensed uppercase tracking-wider transition-all min-h-[36px]',
                activeTab === 'etiquetas'
                  ? 'bg-[#E63946] text-white border-[#E63946] shadow-sm'
                  : 'bg-card hover:bg-muted border-border text-foreground',
              )}
            >
              <Printer size={15} />
              Visualizar Etiquetas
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
              <QrCodeIcon size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-condensed text-xl font-bold uppercase tracking-wider text-foreground">
                  Identificação em Campo e Scanner Mobile
                </h2>
                <span className="font-condensed text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
                  Módulo QR Code • 100% Visual
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-sans mt-1">
                Aponte a câmera do celular para a etiqueta da máquina para abrir OS instantânea com
                pré-preenchimento, visualizar histórico ou emitir etiquetas industriais em lote.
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
              Abertura Rápida de OS
            </Chip>
            <Chip variant="default" icon={<Printer size={13} />}>
              Gerador de Etiquetas Térmicas (SVG)
            </Chip>
            <Chip variant="outline" icon={<CheckCircle2 size={13} />}>
              Validação de Presença Física
            </Chip>
          </div>
        </div>

        {/* Search bar when browsing tags or labels */}
        {(activeTab === 'tags' || activeTab === 'etiquetas') && (
          <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-muted/30 border border-border">
            <div className="relative flex-1">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                placeholder="Filtrar etiquetas por tag, nome do ativo ou setor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-9 pl-9 pr-8 text-xs rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#E63946] font-sans"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {activeTab === 'etiquetas' && (
              <button
                type="button"
                onClick={handlePrintAllLabels}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider transition-all shadow-sm shrink-0"
              >
                <Printer size={14} />
                Imprimir Todas as Etiquetas
              </button>
            )}
          </div>
        )}

        {/* TAB 1: SCANNER VIEWPORT & RECOGNIZED MACHINE */}
        {activeTab === 'scanner' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in">
            {/* Scanner Viewport */}
            <div className="lg:col-span-6 bg-background/80 border-2 border-dashed border-[#E63946]/50 rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-4 min-h-[340px] relative overflow-hidden">
              {/* Visual scan animation box with QR Code display */}
              <div className="w-52 h-52 rounded-2xl border-2 border-[#E63946] relative flex items-center justify-center bg-white shadow-inner p-3">
                <QrCodeDisplay
                  value={selectedEquipment.qrCode || `PCM-QR-${selectedEquipment.code}`}
                  size={140}
                  showActions={false}
                  assetCode={selectedEquipment.code}
                />

                {/* Laser line overlay */}
                <div className="absolute left-2 right-2 h-0.5 bg-[#E63946] shadow-[0_0_8px_#E63946] animate-pulse top-1/2 pointer-events-none" />
                <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#E63946] pointer-events-none" />
                <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#E63946] pointer-events-none" />
                <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[#E63946] pointer-events-none" />
                <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#E63946] pointer-events-none" />
              </div>

              <div>
                <div className="font-condensed font-bold uppercase tracking-wider text-sm text-foreground">
                  Simulador de Câmera da Linha
                </div>
                <p className="text-xs text-muted-foreground font-sans mt-0.5">
                  Em dispositivos móveis, aciona a câmera nativa com autofocus e alta velocidade.
                </p>
              </div>

              {/* Tag Selector to simulate different scans */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                {MOCK_EQUIPMENT_LIST.map((eq) => (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => {
                      setScannedCode(eq.qrCode || `PCM-QR-${eq.code}`)
                      toast({
                        title: 'Máquina Identificada!',
                        description: `${eq.name} (${eq.code}) lida com sucesso.`,
                      })
                    }}
                    className={cn(
                      'px-2.5 py-1 rounded-md text-[11px] font-mono font-bold uppercase transition-all border',
                      selectedEquipment.id === eq.id
                        ? 'bg-[#E63946] text-white border-[#E63946]'
                        : 'bg-card hover:bg-muted text-muted-foreground border-border',
                    )}
                  >
                    {eq.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Machine Details Card after scan */}
            <div className="lg:col-span-6 bg-background/50 border border-border rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-[#3DD68C]" />
                  <span className="font-condensed font-bold uppercase tracking-wider text-sm text-foreground">
                    Máquina Reconhecida no Chão de Fábrica
                  </span>
                </div>
                <span className="font-mono text-xs text-[#E63946] font-bold px-2 py-0.5 rounded bg-[#E63946]/10 border border-[#E63946]/20">
                  {selectedEquipment.qrCode || `PCM-QR-${selectedEquipment.code}`}
                </span>
              </div>

              {/* Visual QR Code Display in Card */}
              <div className="p-3 bg-muted/20 border border-border/80 rounded-lg flex items-center gap-4">
                <QrCodeDisplay
                  value={selectedEquipment.qrCode || `PCM-QR-${selectedEquipment.code}`}
                  size={90}
                  showActions={false}
                  assetCode={selectedEquipment.code}
                />
                <div className="space-y-1 text-xs">
                  <span className="font-heading font-bold text-sm text-foreground block">
                    {selectedEquipment.name}
                  </span>
                  <p className="text-[11px] text-muted-foreground">
                    Setor: <strong className="text-foreground">{selectedEquipment.sector}</strong> •{' '}
                    Local:{' '}
                    <strong className="text-foreground">
                      {selectedEquipment.location || 'Galpão Principal'}
                    </strong>
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Categoria:{' '}
                    <strong className="text-foreground">
                      {selectedEquipment.category || 'Ativo'}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">Código / Tag do Ativo:</span>
                  <span className="font-mono font-bold text-foreground">
                    {selectedEquipment.code}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">Criticidade Operacional:</span>
                  <span className="text-[#E63946] font-bold font-condensed uppercase">
                    {selectedEquipment.criticality}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">Disponibilidade Operacional:</span>
                  <span className="text-[#3DD68C] font-bold font-mono">
                    {selectedEquipment.availability}%
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">Rotinas Periódicas:</span>
                  <span className="font-mono text-foreground font-semibold">
                    {selectedEquipment.schedules?.length || 0} cadastradas
                  </span>
                </div>
              </div>

              {/* Quick action buttons for the operator */}
              <div className="pt-2 space-y-2">
                <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground">
                  Ações Rápidas do Operador
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenOsForEquipment(selectedEquipment)}
                    className="px-3 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider text-center transition-colors min-h-[40px] touch-manipulation flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Wrench size={14} />
                    Abrir OS Desta Máquina
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/equipamentos?code=${encodeURIComponent(selectedEquipment.code)}`)
                    }
                    className="px-3 py-2.5 rounded-lg bg-card hover:bg-muted border border-border text-foreground text-xs font-semibold font-condensed uppercase tracking-wider text-center transition-colors min-h-[40px] touch-manipulation flex items-center justify-center gap-1.5"
                  >
                    <Layers size={14} />
                    Ver Ficha Completa
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TAGS LIST WITH VISUAL QR CODES (~100px) */}
        {activeTab === 'tags' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground">
                Tags QR Geradas para a Planta ({filteredEquipments.length})
              </h3>
              <span className="text-xs text-muted-foreground font-sans">
                Renderização gráfica pronta para identificação visual
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredEquipments.map((eq) => (
                <div
                  key={eq.id}
                  className="p-4 rounded-xl border border-border bg-background/50 hover:bg-muted/30 transition-all flex flex-col items-center text-center justify-between gap-3 shadow-sm group"
                >
                  <div className="w-full flex items-center justify-between border-b border-border/50 pb-2">
                    <span className="font-mono text-xs font-bold text-foreground px-2 py-0.5 rounded bg-muted">
                      {eq.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyTag(eq.qrCode || `PCM-QR-${eq.code}`)}
                      className="text-muted-foreground hover:text-[#E63946] p-1 rounded hover:bg-muted"
                      title="Copiar código"
                    >
                      <Copy size={13} />
                    </button>
                  </div>

                  {/* Visual QR Code (~100px) */}
                  <div className="p-2 bg-white rounded-lg border border-border shadow-sm">
                    <QrCodeDisplay
                      value={eq.qrCode || `PCM-QR-${eq.code}`}
                      size={100}
                      showActions={false}
                      assetCode={eq.code}
                      assetName={eq.name}
                    />
                  </div>

                  <div className="w-full pt-2 border-t border-border/50 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setScannedCode(eq.qrCode || `PCM-QR-${eq.code}`)
                        setActiveTab('scanner')
                      }}
                      className="text-[11px] font-condensed font-bold uppercase text-muted-foreground hover:text-foreground"
                    >
                      Ver no Scanner
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenOsForEquipment(eq)}
                      className="text-[11px] font-condensed font-bold uppercase text-[#E63946] hover:underline flex items-center gap-0.5"
                    >
                      Abrir OS <ArrowRight size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: VISUALIZAR ETIQUETAS EM TAMANHO PADRÃO INDUSTRIAL COM IMPRESSÃO INDIVIDUAL E EM LOTE */}
        {activeTab === 'etiquetas' && (
          <div className="space-y-5 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-muted/40 border border-border">
              <div className="space-y-1">
                <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <Printer size={18} className="text-[#E63946]" />
                  Etiquetas para Impressão Industrial e Colagem em Máquinas
                </h3>
                <p className="text-xs text-muted-foreground font-sans">
                  Layout de alta definição (5x3cm / 8x5cm), alto contraste preto e branco e bordas
                  para recorte.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllForBatch}
                  className="px-3 py-2 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
                >
                  {selectedForBatch.length === filteredEquipments.length
                    ? 'Desmarcar Todos'
                    : `Selecionar Todos (${filteredEquipments.length})`}
                </button>

                <button
                  type="button"
                  onClick={handlePrintAllLabels}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm transition-all"
                >
                  <Printer size={15} />
                  {selectedForBatch.length > 0
                    ? `Imprimir Selecionadas (${selectedForBatch.length})`
                    : `Imprimir Todas (${filteredEquipments.length})`}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredEquipments.map((eq) => {
                const isSelected = selectedForBatch.includes(eq.id)
                const labelData: IndustrialLabelData = {
                  qrCode: eq.qrCode || `PCM-QR-${eq.code}`,
                  code: eq.code,
                  name: eq.name,
                  modelName: eq.modelName,
                  modelManufacturer: eq.modelManufacturer,
                  sector: eq.sector,
                  location: eq.location,
                  category: eq.category,
                  serialNumber: eq.serialNumber,
                  voltage: eq.voltage,
                  power: eq.power,
                }

                return (
                  <div
                    key={eq.id}
                    className={cn(
                      'p-4 rounded-xl border transition-all flex flex-col justify-between gap-4 bg-card',
                      isSelected
                        ? 'border-[#E63946] ring-1 ring-[#E63946] bg-[#E63946]/5'
                        : 'border-border hover:border-border/80',
                    )}
                  >
                    {/* Top action bar */}
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-border/60">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectForBatch(eq.id)}
                          className="w-4 h-4 rounded text-[#E63946] focus:ring-[#E63946] border-border"
                        />
                        <span className="font-mono font-bold text-foreground">{eq.code}</span>
                      </label>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {eq.sector}
                      </span>
                    </div>

                    {/* Industrial Label Component */}
                    <div className="flex justify-center">
                      <IndustrialLabel
                        data={labelData}
                        compact={false}
                        showCutBorder={true}
                        className="shadow-sm"
                      />
                    </div>

                    {/* Label Card Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-border/60 gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenOsForEquipment(eq)}
                        className="text-[11px] font-condensed font-bold uppercase text-[#E63946] hover:underline flex items-center gap-1"
                      >
                        <Wrench size={12} />
                        Abrir OS
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenLabelModal(eq)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm transition-all"
                      >
                        <Printer size={13} />
                        Imprimir Etiqueta
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Future Hook Info */}
        <div className="p-4 rounded-lg bg-muted/40 border border-border/80 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#E63946]" />
            <span className="font-sans">
              <strong>Área de integração:</strong> QR Codes compatíveis com leitores Zebra, PWA
              mobile offline e leitor por câmera nativa.
            </span>
          </div>
          <span className="font-condensed uppercase tracking-wider text-[11px] text-[#E63946] font-bold whitespace-nowrap flex items-center gap-1">
            PCM Conectado <ArrowRight size={13} />
          </span>
        </div>
      </div>

      {/* Individual Label Print Modal */}
      {selectedLabelForModal && (
        <LabelPrintModal
          isOpen={Boolean(selectedLabelForModal)}
          onClose={() => setSelectedLabelForModal(null)}
          data={selectedLabelForModal}
        />
      )}
    </div>
  )
}
