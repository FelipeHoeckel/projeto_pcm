import React, { useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Printer, Eye, X, Check, Copy, Tag, Building2, Cpu, Wrench } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export interface IndustrialLabelData {
  qrCode: string
  code: string
  name: string
  modelName?: string
  modelManufacturer?: string
  sector?: string
  location?: string
  category?: string
  serialNumber?: string
  voltage?: string
  power?: string
}

interface IndustrialLabelProps {
  data: IndustrialLabelData
  compact?: boolean
  className?: string
  showCutBorder?: boolean
}

/**
 * Componente da Etiqueta Física Industrial (~5cm x 3cm proporcional)
 * Alto contraste preto e branco, bordas nítidas para recorte e QR Code escaneável
 */
export const IndustrialLabel: React.FC<IndustrialLabelProps> = ({
  data,
  compact = false,
  className,
  showCutBorder = true,
}) => {
  const effectiveQr =
    data.qrCode?.trim() || `PCM-QR-${(data.code || 'ATV').replace(/[^A-Z0-9]/gi, '')}`
  const effectiveTag = data.code?.trim().toUpperCase() || 'ATV-000'
  const effectiveName = data.name?.trim() || 'Ativo Industrial'
  const machineId = data.modelName
    ? `${data.modelName}${data.modelManufacturer ? ` (${data.modelManufacturer})` : ''}`
    : data.category || 'Ativo Fabril'

  return (
    <div
      className={cn(
        'bg-white text-black font-sans box-border select-none pcm-industrial-label relative transition-all',
        showCutBorder && 'border-2 border-black rounded-lg',
        compact ? 'p-2.5 max-w-[280px]' : 'p-3.5 max-w-[360px] w-full',
        className,
      )}
      style={{
        backgroundColor: '#ffffff',
        color: '#000000',
      }}
    >
      {/* Cut mark badge for preview */}
      <div className="flex items-center justify-between border-b-2 border-black pb-1.5 mb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-black" />
          <span className="font-mono font-black text-[11px] tracking-wider uppercase text-black">
            PCM DICORPO
          </span>
        </div>
        <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-black/70 bg-black/5 px-1.5 py-0.5 rounded">
          ETIQUETA DE ATIVO
        </span>
      </div>

      {/* Main Body: QR Code + Asset Tech Info */}
      <div className="grid grid-cols-12 gap-2.5 items-center">
        {/* QR Code (120px-140px high contrast) */}
        <div className="col-span-5 flex flex-col items-center justify-center p-1 bg-white border border-black/30 rounded">
          <QRCodeSVG
            value={effectiveQr}
            size={compact ? 95 : 120}
            level="H"
            includeMargin={false}
            className="w-full h-auto aspect-square"
          />
        </div>

        {/* Technical identification details */}
        <div className="col-span-7 flex flex-col justify-between text-left space-y-1 min-w-0">
          <div>
            <span className="text-[9px] font-mono font-bold uppercase text-black/60 block leading-tight">
              TAG / CÓDIGO
            </span>
            <span className="font-mono font-black text-sm text-black tracking-wider block truncate">
              {effectiveTag}
            </span>
          </div>

          <div>
            <span className="text-[9px] font-mono font-bold uppercase text-black/60 block leading-tight">
              DESCRIÇÃO DO ATIVO
            </span>
            <span className="font-sans font-bold text-xs text-black leading-tight line-clamp-2">
              {effectiveName}
            </span>
          </div>

          {machineId && (
            <div className="pt-0.5">
              <span className="text-[8.5px] font-mono font-bold uppercase text-black/60 block leading-tight">
                MÁQUINA / MODELO
              </span>
              <span className="font-sans text-[10px] text-black/90 font-semibold block truncate">
                {machineId}
              </span>
            </div>
          )}

          {data.sector && (
            <div className="text-[9px] font-mono text-black/75 truncate">
              <span className="font-bold">Setor:</span> {data.sector}
              {data.location ? ` • ${data.location}` : ''}
            </div>
          )}
        </div>
      </div>

      {/* Footer Strip */}
      <div className="mt-2 pt-1.5 border-t border-dashed border-black/80 flex items-center justify-between text-[8.5px] font-mono text-black/80 uppercase">
        <span className="font-bold tracking-tight truncate max-w-[200px]">{effectiveQr}</span>
        <span className="font-bold shrink-0">PLANTA 01</span>
      </div>
    </div>
  )
}

interface LabelPrintModalProps {
  isOpen: boolean
  onClose: () => void
  data: IndustrialLabelData
}

/**
 * Modal de Pré-Visualização e Impressão Instantânea
 */
export const LabelPrintModal: React.FC<LabelPrintModalProps> = ({ isOpen, onClose, data }) => {
  const { toast } = useToast()
  const printRef = useRef<HTMLDivElement>(null)

  if (!isOpen) return null

  const handlePrint = () => {
    // Standard window.print with styling fallback
    const printWindow = window.open('', '_blank', 'width=560,height=650')
    if (printWindow) {
      const qrSvg = printRef.current?.querySelector('svg')?.outerHTML || ''
      const effectiveQr =
        data.qrCode?.trim() || `PCM-QR-${(data.code || 'ATV').replace(/[^A-Z0-9]/gi, '')}`
      const effectiveTag = data.code?.trim().toUpperCase() || 'ATV-000'
      const effectiveName = data.name?.trim() || 'Ativo Industrial'
      const machineId = data.modelName
        ? `${data.modelName}${data.modelManufacturer ? ` (${data.modelManufacturer})` : ''}`
        : data.category || 'Ativo Fabril'
      const sectorText = data.sector
        ? `${data.sector}${data.location ? ` - ${data.location}` : ''}`
        : 'Planta 01'

      printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
          <head>
            <meta charset="utf-8" />
            <title>Etiqueta Industrial - ${effectiveTag}</title>
            <style>
              @page {
                size: 80mm 50mm;
                margin: 2mm;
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
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
              }
              .industrial-label {
                width: 100%;
                max-width: 76mm;
                border: 2px solid #000000;
                border-radius: 4px;
                padding: 3mm;
                background: #ffffff;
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
                width: 32mm;
                height: 32mm;
                display: flex;
                align-items: center;
                justify-content: center;
                border: 1px solid #000;
                padding: 1mm;
                background: #fff;
              }
              .qr-box svg {
                width: 100%;
                height: 100%;
              }
              .info-box {
                flex: 1;
                font-size: 9px;
                line-height: 1.25;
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
                margin-bottom: 1.5mm;
              }
              .name-val {
                font-size: 10.5px;
                font-weight: 700;
                margin-bottom: 1.5mm;
                line-height: 1.2;
              }
              .model-val {
                font-size: 9px;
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
            <div class="industrial-label">
              <div class="label-header">
                <span class="brand">PCM DICORPO</span>
                <span class="badge">ETIQUETA DE ATIVO</span>
              </div>
              <div class="label-body">
                <div class="qr-box">
                  ${qrSvg}
                </div>
                <div class="info-box">
                  <div class="tag-title">TAG / ATIVO</div>
                  <div class="tag-val">${effectiveTag}</div>
                  <div class="tag-title">DESCRIÇÃO</div>
                  <div class="name-val">${effectiveName}</div>
                  ${machineId ? `<div class="tag-title">MÁQUINA/MODELO</div><div class="model-val">${machineId}</div>` : ''}
                  <div class="sector-val"><strong>Setor:</strong> ${sectorText}</div>
                </div>
              </div>
              <div class="label-footer">
                <span>${effectiveQr}</span>
                <span>PLANTA 01</span>
              </div>
            </div>
            <script>
              window.onload = function() {
                window.print();
                setTimeout(function() {
                  window.close();
                }, 500);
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
      title: 'Enviando para impressão',
      description: `Etiqueta do ativo ${data.code} preparada para recorte e fixação física.`,
    })
  }

  const handleCopyCode = () => {
    try {
      navigator.clipboard.writeText(data.qrCode || `PCM-QR-${data.code}`)
      toast({
        title: 'Código QR copiado!',
        description: 'Texto copiado para a área de transferência.',
      })
    } catch {
      // ignore
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-card border border-border text-card-foreground rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95">
        <div className="h-1.5 bg-[#E63946] w-full" />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 flex items-center justify-center font-bold">
              <Printer size={20} />
            </div>
            <div>
              <h3 className="font-condensed text-lg font-bold uppercase tracking-wider text-foreground">
                Pré-visualização da Etiqueta de Ativo
              </h3>
              <p className="text-xs text-muted-foreground font-sans">
                Formato industrial de alta definição pronto para colagem nas máquinas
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

        {/* Modal Body: High Contrast Preview */}
        <div className="p-5 sm:p-6 space-y-5">
          <div className="p-4 rounded-xl bg-muted/30 border border-border flex flex-col items-center justify-center">
            <div className="text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
              <Eye size={13} className="text-[#E63946]" />
              Visualização Real da Etiqueta Impressa (Fundo Branco / Bordas de Recorte)
            </div>

            <div ref={printRef} className="w-full flex justify-center py-1">
              <IndustrialLabel data={data} showCutBorder={true} />
            </div>

            <p className="text-[10px] text-muted-foreground font-sans text-center mt-3">
              Dimensões recomendadas: 80x50mm ou 50x30mm em impressora térmica industrial / jato de
              tinta.
            </p>
          </div>

          {/* Quick specs preview */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-card/60 p-3 rounded-lg border border-border">
            <div>
              <span className="text-[10px] text-muted-foreground uppercase block font-condensed">
                Código QR:
              </span>
              <span className="font-mono font-bold text-foreground truncate block">
                {data.qrCode || `PCM-QR-${data.code}`}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground uppercase block font-condensed">
                TAG do Ativo:
              </span>
              <span className="font-mono font-bold text-[#E63946] block">{data.code}</span>
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground uppercase block font-condensed">
                Modelo Vinculado:
              </span>
              <span className="font-sans font-semibold text-foreground truncate block">
                {data.modelName || 'Padrão Fabril'}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-muted/20 border-t border-border flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
          >
            <Copy size={13} />
            Copiar Código
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-condensed font-bold uppercase tracking-wider"
            >
              Fechar
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm transition-all"
            >
              <Printer size={15} />
              Imprimir Etiqueta Agora
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
