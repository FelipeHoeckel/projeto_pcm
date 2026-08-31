import React, { useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Copy, Printer, Wrench, Check } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export interface QrCodeDisplayProps {
  value: string
  size?: number
  showActions?: boolean
  assetCode?: string
  assetName?: string
  className?: string
  onOpenOs?: () => void
}

export const QrCodeDisplay: React.FC<QrCodeDisplayProps> = ({
  value,
  size = 180,
  showActions = true,
  assetCode,
  assetName,
  className,
  onOpenOs,
}) => {
  const { toast } = useToast()
  const navigate = useNavigate()
  const [copied, setCopied] = React.useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const effectiveCode = assetCode || value
  const displayVal = value || 'PCM-QR-000'

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(displayVal)
      setCopied(true)
      toast({
        title: 'Código QR copiado!',
        description: `${displayVal} copiado para a área de transferência.`,
      })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast({
        title: 'Código QR',
        description: displayVal,
      })
    }
  }

  const handlePrint = () => {
    // Open a printable popup with focused thermal label layout
    const printWindow = window.open('', '_blank', 'width=560,height=650')
    if (printWindow) {
      const svgElement = containerRef.current?.querySelector('svg')
      const svgHtml = svgElement ? svgElement.outerHTML : ''

      printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
          <head>
            <meta charset="utf-8" />
            <title>Etiqueta Industrial de Ativo - ${effectiveCode}</title>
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
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                margin: 0;
                padding: 4mm;
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                background: #ffffff;
                color: #000000;
              }
              .industrial-label {
                width: 100%;
                max-width: 76mm;
                border: 2px solid #000000;
                border-radius: 4px;
                padding: 3mm;
                background: #ffffff;
                box-sizing: border-box;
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
                  ${svgHtml}
                </div>
                <div class="info-box">
                  <div class="tag-title">TAG / ATIVO</div>
                  <div class="tag-val">${effectiveCode}</div>
                  <div class="tag-title">DESCRIÇÃO</div>
                  <div class="name-val">${assetName || 'Ativo Fabril'}</div>
                </div>
              </div>
              <div class="label-footer">
                <span>${displayVal}</span>
                <span>PLANTA 01</span>
              </div>
            </div>
            <script>
              window.onload = function() {
                window.print();
                setTimeout(function() { window.close(); }, 500);
              };
            </script>
          </body>
        </html>
      `)
      printWindow.document.close()
    } else {
      window.print()
    }
  }

  const handleOpenWorkOrder = () => {
    if (onOpenOs) {
      onOpenOs()
      return
    }
    const targetCode =
      assetCode || (value.startsWith('PCM-QR-') ? value.replace('PCM-QR-', '') : value)
    navigate(`/chamados-os?equipment=${encodeURIComponent(targetCode)}`)
    toast({
      title: 'Abertura de Chamado',
      description: `Iniciando abertura de OS para o ativo ${targetCode}.`,
    })
  }

  return (
    <div
      ref={containerRef}
      className={cn('flex flex-col items-center gap-2.5 text-center', className)}
    >
      {/* Visual QR Code Wrapper */}
      <div
        className="p-3 bg-white rounded-xl border border-border shadow-sm flex items-center justify-center transition-transform hover:scale-[1.02]"
        style={{ width: size + 24, height: size + 24 }}
      >
        <QRCodeSVG
          value={displayVal}
          size={size}
          level="M"
          includeMargin={false}
          className="w-full h-full"
        />
      </div>

      {/* Code Text & Info */}
      <div className="space-y-0.5 max-w-full px-1">
        <span className="font-mono text-xs font-bold text-foreground block truncate tracking-wide">
          {displayVal}
        </span>
        {assetName && (
          <span className="text-[11px] text-muted-foreground block truncate font-sans">
            {assetName}
          </span>
        )}
      </div>

      {/* Action Buttons */}
      {showActions && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 w-full">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-card hover:bg-muted border border-border text-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
            title="Copiar código"
          >
            {copied ? <Check size={12} className="text-[#3DD68C]" /> : <Copy size={12} />}
            <span>{copied ? 'Copiado' : 'Copiar'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-card hover:bg-muted border border-border text-foreground text-xs font-condensed font-bold uppercase tracking-wider transition-colors"
            title="Imprimir Etiqueta Térmica"
          >
            <Printer size={12} />
            <span>Imprimir</span>
          </button>

          <button
            type="button"
            onClick={handleOpenWorkOrder}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm transition-all"
            title="Abrir Ordem de Serviço vinculada"
          >
            <Wrench size={12} />
            <span>Abrir OS</span>
          </button>
        </div>
      )}
    </div>
  )
}
