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
    const printWindow = window.open('', '_blank', 'width=520,height=600')
    if (printWindow) {
      const svgElement = containerRef.current?.querySelector('svg')
      const svgHtml = svgElement ? svgElement.outerHTML : ''

      printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
          <head>
            <meta charset="utf-8" />
            <title>Etiqueta de Ativo - ${effectiveCode}</title>
            <style>
              @page {
                size: 80mm 60mm;
                margin: 0;
              }
              body {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
                margin: 0;
                padding: 12px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                background: #ffffff;
                color: #000000;
              }
              .label-card {
                width: 100%;
                max-width: 320px;
                border: 2px solid #000;
                border-radius: 8px;
                padding: 12px;
                text-align: center;
                box-sizing: border-box;
              }
              .header {
                font-size: 11px;
                font-weight: 800;
                letter-spacing: 1px;
                text-transform: uppercase;
                margin-bottom: 6px;
                border-bottom: 1.5px solid #000;
                padding-bottom: 4px;
              }
              .qr-box {
                display: flex;
                justify-content: center;
                margin: 8px 0;
              }
              .code-text {
                font-family: monospace;
                font-size: 13px;
                font-weight: 700;
                margin-top: 4px;
                word-break: break-all;
              }
              .asset-info {
                font-size: 11px;
                font-weight: 600;
                margin-top: 4px;
                color: #222;
              }
              .footer {
                margin-top: 8px;
                font-size: 9px;
                text-transform: uppercase;
                color: #555;
                border-top: 1px dashed #888;
                padding-top: 4px;
              }
            </style>
          </head>
          <body>
            <div class="label-card">
              <div class="header">PCM DICORPO • ATIVO FABRIL</div>
              <div class="qr-box">
                ${svgHtml}
              </div>
              <div class="code-text">${displayVal}</div>
              ${assetName ? `<div class="asset-info">${assetName}</div>` : ''}
              ${effectiveCode && effectiveCode !== displayVal ? `<div class="asset-info">TAG: ${effectiveCode}</div>` : ''}
              <div class="footer">Escaneie para abrir Ordem de Serviço</div>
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
