import React, { useState, useRef } from 'react'
import {
  FileSpreadsheet,
  Download,
  UploadCloud,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  RefreshCw,
  FileText,
  Layers,
  ChevronRight,
  Info,
  X,
  Sparkles,
  Check,
  AlertOctagon,
  ListOrdered,
} from 'lucide-react'
import {
  ImportSchema,
  ImportValidationResult,
  generateExcelTemplate,
  parseAndValidateExcelFile,
} from '@/lib/excelImporter'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface ImportExcelModalProps<T> {
  isOpen: boolean
  onClose: () => void
  schema: ImportSchema<T>
  onConfirmImport: (
    validRows: T[],
  ) => Promise<{ success: boolean; message?: string; count?: number } | void>
  customSuccessMessage?: string
}

export function ImportExcelModal<T>({
  isOpen,
  onClose,
  schema,
  onConfirmImport,
  customSuccessMessage,
}: ImportExcelModalProps<T>) {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Passos do Fluxo: 1. Orientações & Modelo -> 2. Upload & Validação -> 3. Resultado & Confirmação
  const [currentStep, setCurrentStep] = useState<'instrucoes' | 'upload' | 'resultado'>(
    'instrucoes',
  )
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validationResult, setValidationResult] = useState<ImportValidationResult<T> | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [showPreviewRows, setShowPreviewRows] = useState(false)

  if (!isOpen) return null

  // Resetar estado ao fechar ou reabrir
  const handleResetAndClose = () => {
    setCurrentStep('instrucoes')
    setSelectedFile(null)
    setValidationResult(null)
    setIsProcessing(false)
    setIsSubmitting(false)
    onClose()
  }

  // Ação 1: Download do Modelo Excel
  const handleDownloadTemplate = () => {
    try {
      generateExcelTemplate(schema)
      toast({
        title: 'Planilha modelo baixada!',
        description: `Arquivo "${schema.templateFileName}" gerado com as colunas na ordem correta e exemplos.`,
      })
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao gerar modelo',
        description: err?.message || 'Não foi possível baixar o modelo.',
      })
    }
  }

  // Ação 2: Processar Arquivo Selecionado
  const handleProcessFile = async (file: File) => {
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      toast({
        variant: 'destructive',
        title: 'Formato inválido',
        description: 'Por favor, selecione um arquivo Excel (.xlsx ou .xls).',
      })
      return
    }

    setSelectedFile(file)
    setIsProcessing(true)

    try {
      const result = await parseAndValidateExcelFile<T>(file, schema)
      setValidationResult(result)
      setCurrentStep('resultado')

      if (!result.isValidStructure) {
        toast({
          variant: 'destructive',
          title: 'Estrutura da planilha inválida',
          description: result.headerErrors?.message || 'Verifique as colunas e a ordem.',
        })
      } else if (result.failureCount > 0) {
        toast({
          title: 'Planilha analisada com avisos',
          description: `${result.successCount} registros válidos e ${result.failureCount} com erros.`,
        })
      } else {
        toast({
          title: 'Planilha validada com sucesso!',
          description: `Todos os ${result.successCount} registros estão prontos para importação.`,
        })
      }
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Erro na leitura do arquivo',
        description: err?.message || 'Ocorreu um erro ao processar a planilha.',
      })
    } finally {
      setIsProcessing(false)
    }
  }

  // Ação 3: Confirmar e Persistir Dados Válidos
  const handleConfirmPersist = async () => {
    if (!validationResult || validationResult.validRows.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Nenhum dado válido',
        description: 'Não há registros válidos para importar.',
      })
      return
    }

    setIsSubmitting(true)
    try {
      await onConfirmImport(validationResult.validRows)
      toast({
        title: 'Importação concluída com sucesso!',
        description:
          customSuccessMessage ||
          `${validationResult.validRows.length} registros foram incorporados ao sistema.`,
      })
      handleResetAndClose()
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Falha na persistência',
        description: err?.message || 'Não foi possível salvar os registros importados.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFile(e.dataTransfer.files[0])
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-card border border-border text-card-foreground rounded-2xl shadow-2xl overflow-hidden my-4 animate-in zoom-in-95 flex flex-col max-h-[90vh]">
        {/* Accent Bar */}
        <div className="h-1.5 bg-[#3DD68C] w-full" />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between bg-muted/30 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 flex items-center justify-center font-bold">
              <FileSpreadsheet size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-muted text-foreground border border-border">
                  {schema.moduleName}
                </span>
                <h2 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wider text-foreground">
                  {schema.title}
                </h2>
              </div>
              <p className="text-xs text-muted-foreground font-sans mt-0.5">
                Fluxo guiado via Excel (.xlsx) com validação de cabeçalhos, ordem e integridade
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X size={18} />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="bg-muted/40 border-b border-border px-4 py-2.5 flex items-center justify-between gap-2 overflow-x-auto text-xs shrink-0">
          <button
            type="button"
            onClick={() => setCurrentStep('instrucoes')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-condensed font-bold uppercase tracking-wider transition-all whitespace-nowrap',
              currentStep === 'instrucoes'
                ? 'bg-[#3DD68C] text-black shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted',
            )}
          >
            <HelpCircle size={14} />
            <span>1. Regras & Modelo</span>
          </button>

          <ChevronRight size={14} className="text-muted-foreground shrink-0" />

          <button
            type="button"
            onClick={() => setCurrentStep('upload')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-condensed font-bold uppercase tracking-wider transition-all whitespace-nowrap',
              currentStep === 'upload'
                ? 'bg-[#3DD68C] text-black shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted',
            )}
          >
            <UploadCloud size={14} />
            <span>2. Enviar Planilha</span>
          </button>

          <ChevronRight size={14} className="text-muted-foreground shrink-0" />

          <button
            type="button"
            disabled={!validationResult}
            onClick={() => validationResult && setCurrentStep('resultado')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-condensed font-bold uppercase tracking-wider transition-all whitespace-nowrap',
              currentStep === 'resultado'
                ? 'bg-[#3DD68C] text-black shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed',
            )}
          >
            <CheckCircle2 size={14} />
            <span>3. Validação & Confirmação</span>
          </button>
        </div>

        {/* Main Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {/* =========================================================================
              PASSO 1: INSTRUÇÕES EXPLÍCITAS, ORDEM DE COLUNAS E DOWNLOAD DE MODELO
             ========================================================================= */}
          {currentStep === 'instrucoes' && (
            <div className="space-y-5 animate-in fade-in">
              {/* Banner de Download do Modelo */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-[#3DD68C]/15 via-muted/30 to-transparent border border-[#3DD68C]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-condensed font-bold uppercase text-xs text-[#3DD68C] flex items-center gap-1.5">
                    <FileSpreadsheet size={15} />
                    Arquivo Modelo Pré-Formatado (.xlsx)
                  </span>
                  <p className="text-foreground font-semibold text-sm">
                    Baixe a planilha oficial com todas as colunas na ordem correta e exemplos
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Preencha seus dados a partir deste arquivo para evitar erros de validação.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#3DD68C] hover:bg-[#2fc17b] text-black font-condensed font-bold uppercase tracking-wider text-xs shadow-md shadow-[#3DD68C]/20 transition-all shrink-0 active:scale-95"
                >
                  <Download size={16} />
                  Baixar Arquivo Modelo
                </button>
              </div>

              {/* Informações Obrigatórias e Ordem Exata das Colunas */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                    <ListOrdered size={16} className="text-[#FFB020]" />
                    Ordem Exata e Descrição das Colunas Necessárias ({schema.columns.length})
                  </h3>
                  <span className="text-[11px] text-muted-foreground font-mono">
                    Planilha: <strong>{schema.sheetName}</strong>
                  </span>
                </div>

                <div className="border border-border rounded-xl overflow-hidden bg-background">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/60 font-condensed uppercase tracking-wider text-muted-foreground text-[11px] border-b border-border">
                      <tr>
                        <th className="p-3 text-center w-12">#</th>
                        <th className="p-3">Coluna na Planilha</th>
                        <th className="p-3">Obrigatoriedade</th>
                        <th className="p-3">O que preencher / Formato</th>
                        <th className="p-3">Exemplo Válido</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-sans">
                      {schema.columns.map((col, idx) => (
                        <tr key={col.header} className="hover:bg-muted/30 transition-colors">
                          <td className="p-3 text-center font-mono font-bold text-[#3DD68C]">
                            {idx + 1}º
                          </td>
                          <td className="p-3">
                            <span className="font-mono font-bold text-foreground block">
                              {col.header}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              chave: {String(col.key)}
                            </span>
                          </td>
                          <td className="p-3">
                            {col.required ? (
                              <span className="font-condensed font-bold uppercase text-[10px] px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30 inline-block">
                                Obrigatório
                              </span>
                            ) : (
                              <span className="font-condensed font-bold uppercase text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border inline-block">
                                Opcional
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-muted-foreground">
                            <div>{col.description}</div>
                            {col.allowedValues && (
                              <div className="mt-1 text-[10px] text-[#FFB020] font-mono">
                                Opções: {col.allowedValues.join(' | ')}
                              </div>
                            )}
                          </td>
                          <td className="p-3 font-mono font-semibold text-foreground">
                            <span className="px-1.5 py-0.5 rounded bg-muted">
                              {String(col.example)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Guia Rápido de Regras */}
              <div className="p-4 rounded-xl bg-muted/20 border border-border space-y-2">
                <h4 className="font-condensed font-bold uppercase text-xs text-foreground flex items-center gap-2">
                  <Info size={14} className="text-[#4DA3FF]" />
                  Diretrizes de Compatibilidade e Validação
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-muted-foreground list-disc pl-4">
                  <li>Não altere a grafia dos cabeçalhos na primeira linha.</li>
                  <li>Mantenha a ordem numérica das colunas conforme tabela acima.</li>
                  <li>Linhas com erros serão separadas e não travarão as válidas.</li>
                  <li>Evite mesclar células ou aplicar fórmulas complexas.</li>
                </ul>
              </div>

              {/* Botão de Avanço para Upload */}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground font-condensed font-bold uppercase tracking-wider text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep('upload')}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#3DD68C] hover:bg-[#2fc17b] text-black font-condensed font-bold uppercase tracking-wider text-xs shadow-sm font-semibold"
                >
                  <span>Avançar para Envio do Arquivo</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              PASSO 2: UPLOAD DO ARQUIVO (.XLSX) COM DRAG & DROP
             ========================================================================= */}
          {currentStep === 'upload' && (
            <div className="space-y-5 animate-in fade-in">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleProcessFile(e.target.files[0])
                  }
                }}
              />

              {/* Dropzone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'p-8 sm:p-12 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3',
                  isDragOver
                    ? 'border-[#3DD68C] bg-[#3DD68C]/10 scale-[0.99]'
                    : 'border-border bg-muted/20 hover:border-[#3DD68C]/50 hover:bg-muted/40',
                )}
              >
                <div className="w-16 h-16 rounded-2xl bg-[#3DD68C]/15 text-[#3DD68C] border border-[#3DD68C]/30 flex items-center justify-center">
                  <UploadCloud size={32} />
                </div>

                <div>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wider text-foreground">
                    Clique para selecionar ou arraste o arquivo Excel aqui
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Formatos aceitos: <strong>.xlsx</strong> ou <strong>.xls</strong> (Tamanho
                    máximo 10MB)
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <span className="px-3 py-1 rounded-full bg-background border border-border text-[11px] font-mono text-muted-foreground">
                    Estrutura esperada: {schema.columns.length} colunas
                  </span>
                </div>
              </div>

              {/* Dica de download rápido */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-xl bg-muted/20 border border-border">
                <span className="text-muted-foreground text-xs flex items-center gap-2">
                  <HelpCircle size={15} className="text-[#FFB020]" />
                  Ainda não preencheu a planilha no formato correto?
                </span>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-1.5 text-xs text-[#3DD68C] font-semibold hover:underline font-condensed uppercase tracking-wider"
                >
                  <Download size={13} />
                  Baixar Modelo Excel
                </button>
              </div>

              {/* Loading State */}
              {isProcessing && (
                <div className="p-4 rounded-xl bg-card border border-border flex items-center justify-center gap-3 text-foreground animate-pulse">
                  <RefreshCw size={18} className="animate-spin text-[#3DD68C]" />
                  <span className="font-condensed font-bold uppercase tracking-wider text-xs">
                    Lendo arquivo, validando cabeçalhos e checando integridade dos dados...
                  </span>
                </div>
              )}

              {/* Botões de Rodapé */}
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setCurrentStep('instrucoes')}
                  className="px-4 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground font-condensed font-bold uppercase tracking-wider text-xs"
                >
                  Voltar às Instruções
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              PASSO 3: RESUMO DE VALIDAÇÃO, SUCESSOS, ERROS E CONFIRMAÇÃO
             ========================================================================= */}
          {currentStep === 'resultado' && validationResult && (
            <div className="space-y-5 animate-in fade-in">
              {/* Card de Status da Estrutura (Cabeçalhos e Ordem) */}
              {!validationResult.isValidStructure ? (
                <div className="p-4 rounded-xl bg-[#E63946]/10 border border-[#E63946]/40 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#E63946]/20 text-[#E63946] flex items-center justify-center shrink-0">
                      <XCircle size={22} />
                    </div>
                    <div>
                      <h4 className="font-condensed text-base font-bold uppercase tracking-wider text-[#E63946]">
                        Estrutura do Arquivo Incompatível
                      </h4>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {validationResult.headerErrors?.message}
                      </p>
                    </div>
                  </div>

                  {validationResult.headerErrors?.missingHeaders &&
                    validationResult.headerErrors.missingHeaders.length > 0 && (
                      <div className="p-3 rounded-lg bg-background/80 border border-[#E63946]/30 text-xs">
                        <span className="font-bold text-[#E63946] block mb-1">
                          Colunas Ausentes ou com nome incorreto:
                        </span>
                        <ul className="list-disc pl-4 text-muted-foreground space-y-0.5 font-mono text-[11px]">
                          {validationResult.headerErrors.missingHeaders.map((mh) => (
                            <li key={mh}>{mh}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {validationResult.headerErrors?.orderMismatch && (
                    <div className="p-3 rounded-lg bg-background/80 border border-[#FFB020]/30 text-xs text-muted-foreground">
                      <span className="font-bold text-[#FFB020] block mb-1">
                        Ordem Correta Obrigatória:
                      </span>
                      <div className="font-mono text-[11px] text-foreground">
                        {validationResult.headerErrors.expectedHeaders.join(' → ')}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={handleDownloadTemplate}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground text-xs font-condensed font-bold uppercase tracking-wider"
                    >
                      <Download size={13} />
                      Baixar Modelo Correto
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null)
                        setValidationResult(null)
                        setCurrentStep('upload')
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-condensed font-bold uppercase tracking-wider shadow-sm"
                    >
                      <RefreshCw size={13} />
                      Tentar Outro Arquivo
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Resumo de Sucesso x Falha */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-card border border-border space-y-1">
                      <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-muted-foreground block">
                        TOTAL DE LINHAS ANALISADAS
                      </span>
                      <span className="font-heading font-black text-xl text-foreground">
                        {validationResult.totalRows} Registros
                      </span>
                      <span className="text-[11px] text-muted-foreground block truncate">
                        {selectedFile?.name}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#3DD68C]/10 border border-[#3DD68C]/30 space-y-1">
                      <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-[#3DD68C] block">
                        VÁLIDOS PARA IMPORTAÇÃO
                      </span>
                      <span className="font-heading font-black text-xl text-[#3DD68C]">
                        {validationResult.successCount} Prontos
                      </span>
                      <span className="text-[11px] text-muted-foreground block">
                        Estrutura e tipos 100% validados
                      </span>
                    </div>

                    <div
                      className={cn(
                        'p-3.5 rounded-xl border space-y-1',
                        validationResult.failureCount > 0
                          ? 'bg-[#E63946]/10 border-[#E63946]/30'
                          : 'bg-muted/20 border-border',
                      )}
                    >
                      <span
                        className={cn(
                          'text-[10px] font-condensed font-bold uppercase tracking-wider block',
                          validationResult.failureCount > 0
                            ? 'text-[#E63946]'
                            : 'text-muted-foreground',
                        )}
                      >
                        LINHAS COM ERRO / REJEITADAS
                      </span>
                      <span
                        className={cn(
                          'font-heading font-black text-xl',
                          validationResult.failureCount > 0
                            ? 'text-[#E63946]'
                            : 'text-muted-foreground',
                        )}
                      >
                        {validationResult.failureCount} Linhas
                      </span>
                      <span className="text-[11px] text-muted-foreground block">
                        {validationResult.failureCount > 0
                          ? 'Não serão importadas'
                          : 'Nenhum erro encontrado'}
                      </span>
                    </div>
                  </div>

                  {/* Detalhamento de Erros por Linha */}
                  {validationResult.failureCount > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-condensed text-xs font-bold uppercase tracking-wider text-[#E63946] flex items-center gap-1.5">
                        <AlertTriangle size={15} />
                        Detalhamento das Linhas com Inconsistências (
                        {validationResult.invalidRows.length})
                      </h4>
                      <div className="max-h-48 overflow-y-auto space-y-2 border border-border rounded-xl p-3 bg-background">
                        {validationResult.invalidRows.map((inv) => (
                          <div
                            key={inv.rowNumber}
                            className="p-2.5 rounded-lg bg-[#E63946]/5 border border-[#E63946]/20 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-[#E63946]">
                                Linha {inv.rowNumber} do Excel
                              </span>
                            </div>
                            <ul className="list-disc pl-4 text-muted-foreground space-y-0.5">
                              {inv.errors.map((err, i) => (
                                <li key={i}>{err}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Prévia dos Dados Válidos */}
                  {validationResult.successCount > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setShowPreviewRows(!showPreviewRows)}
                          className="text-xs text-[#3DD68C] font-semibold hover:underline flex items-center gap-1.5 font-condensed uppercase tracking-wider"
                        >
                          <CheckCircle2 size={14} />
                          {showPreviewRows
                            ? 'Ocultar prévia dos registros'
                            : `Visualizar prévia dos ${validationResult.successCount} registros válidos`}
                        </button>
                        <span className="text-[11px] text-muted-foreground font-mono">
                          {validationResult.successCount} itens prontos
                        </span>
                      </div>

                      {showPreviewRows && (
                        <div className="max-h-56 overflow-y-auto border border-border rounded-xl overflow-x-auto bg-background">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-muted/60 font-condensed uppercase text-muted-foreground text-[10px] border-b border-border sticky top-0">
                              <tr>
                                {schema.columns.map((c) => (
                                  <th key={c.header} className="p-2.5 whitespace-nowrap">
                                    {c.header}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border font-sans text-[11px]">
                              {validationResult.validRows.slice(0, 50).map((row: any, i) => (
                                <tr key={i} className="hover:bg-muted/30">
                                  {schema.columns.map((col) => (
                                    <td key={String(col.key)} className="p-2.5 whitespace-nowrap">
                                      {String(row[col.key] || '—')}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Ações de Confirmação Final */}
                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-border">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null)
                        setValidationResult(null)
                        setCurrentStep('upload')
                      }}
                      className="px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground text-xs font-condensed font-bold uppercase tracking-wider"
                    >
                      Substituir Planilha
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetAndClose}
                        className="px-3 py-2 rounded-lg bg-secondary hover:bg-muted text-secondary-foreground text-xs font-condensed font-bold uppercase tracking-wider"
                      >
                        Cancelar
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting || validationResult.successCount === 0}
                        onClick={handleConfirmPersist}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#3DD68C] hover:bg-[#2fc17b] text-black text-xs font-condensed font-bold uppercase tracking-wider shadow-sm disabled:opacity-50 disabled:cursor-not-allowed font-semibold active:scale-95 transition-all"
                      >
                        {isSubmitting ? (
                          <>
                            <RefreshCw size={14} className="animate-spin" />
                            <span>Importando Dados...</span>
                          </>
                        ) : (
                          <>
                            <Check size={15} />
                            <span>Confirmar e Importar {validationResult.successCount} Itens</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
