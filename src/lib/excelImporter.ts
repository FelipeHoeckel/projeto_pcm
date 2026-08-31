// ============================================================================
// Utilitários robustos para manipulação, validação e parsing de planilhas Excel (.xlsx)
// Usando xlsx (SheetJS)
// ============================================================================

import * as XLSX from 'xlsx'
import { StockItem, Equipment, MachineModelMaster } from '@/data/mockData'

// Tipagens de Definição de Importação Reutilizável
export interface ColumnDefinition<T> {
  key: keyof T | string
  header: string
  required?: boolean
  description: string
  example: string | number
  type?: 'string' | 'number' | 'enum'
  allowedValues?: string[]
  validate?: (
    value: any,
    rowNumber: number,
  ) => { valid: boolean; error?: string; transformed?: any }
  transform?: (value: any) => any
}

export interface ImportSchema<T> {
  id: string
  moduleName: string
  title: string
  description: string
  templateFileName: string
  sheetName: string
  columns: ColumnDefinition<T>[]
  rowValidator?: (row: T, rowNumber: number) => { valid: boolean; errors: string[] }
}

export interface RowValidationError {
  rowNumber: number
  field?: string
  value?: any
  message: string
}

export interface HeaderValidationError {
  expectedHeaders: string[]
  foundHeaders: string[]
  missingHeaders: string[]
  extraHeaders: string[]
  orderMismatch: boolean
  message: string
}

export interface ImportValidationResult<T> {
  isValidStructure: boolean
  headerErrors: HeaderValidationError | null
  totalRows: number
  validRows: T[]
  invalidRows: { rowNumber: number; data: any; errors: string[] }[]
  successCount: number
  failureCount: number
}

// ----------------------------------------------------------------------------
// ESQUEMA 1: ESTOQUE (PEÇAS / SOBRESSALENTES)
// ----------------------------------------------------------------------------
export interface StockImportRow {
  code: string
  name: string
  category: 'Rolamentos' | 'Vedações' | 'Elétrica' | 'Pneumática' | 'Lubrificantes'
  quantity: number
  minQuantity: number
  unit: string
  location: string
  lastRestock?: string
}

export const STOCK_IMPORT_SCHEMA: ImportSchema<StockImportRow> = {
  id: 'estoque-pecas',
  moduleName: 'Estoque & Almoxarifado',
  title: 'Importação de Peças e Sobressalentes',
  description:
    'Cadastre ou atualize peças do catálogo de sobressalentes com código, saldo físico, estoque mínimo e localização no almoxarifado.',
  templateFileName: 'modelo_importacao_pecas_dicorpo.xlsx',
  sheetName: 'Pecas_Estoque',
  columns: [
    {
      key: 'code',
      header: 'Código da Peça',
      required: true,
      description: 'Código de identificação interno ou Part Number único (Ex: ROL-6204-ZZ).',
      example: 'ROL-6204-ZZ',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length < 2) {
          return {
            valid: false,
            error: 'Código da peça é obrigatório e deve ter no mínimo 2 caracteres.',
          }
        }
        return { valid: true, transformed: String(val).trim().toUpperCase() }
      },
    },
    {
      key: 'name',
      header: 'Descrição da Peça',
      required: true,
      description: 'Descrição técnica detalhada da peça sobressalente.',
      example: 'Rolamento Rígido de Esferas 6204-ZZ Blindagem Dupla',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length < 3) {
          return { valid: false, error: 'Descrição da peça é obrigatória (mínimo 3 caracteres).' }
        }
        return { valid: true, transformed: String(val).trim() }
      },
    },
    {
      key: 'category',
      header: 'Categoria',
      required: true,
      description:
        'Grupo da peça. Valores válidos: Rolamentos, Vedações, Elétrica, Pneumática, Lubrificantes.',
      example: 'Rolamentos',
      type: 'enum',
      allowedValues: ['Rolamentos', 'Vedações', 'Elétrica', 'Pneumática', 'Lubrificantes'],
      validate: (val) => {
        const allowed = ['Rolamentos', 'Vedações', 'Elétrica', 'Pneumática', 'Lubrificantes']
        const clean = String(val || '').trim()
        const match = allowed.find((a) => a.toLowerCase() === clean.toLowerCase())
        if (!match) {
          return {
            valid: false,
            error: `Categoria "${clean}" inválida. Use exatamente uma das: ${allowed.join(', ')}.`,
          }
        }
        return { valid: true, transformed: match }
      },
    },
    {
      key: 'quantity',
      header: 'Saldo Físico Atual',
      required: true,
      description: 'Quantidade física atual disponível no almoxarifado (número inteiro >= 0).',
      example: 12,
      type: 'number',
      validate: (val) => {
        const num = Number(val)
        if (isNaN(num) || num < 0) {
          return { valid: false, error: 'Saldo físico deve ser um número maior ou igual a zero.' }
        }
        return { valid: true, transformed: Math.floor(num) }
      },
    },
    {
      key: 'minQuantity',
      header: 'Saldo Mínimo (Ponto de Pedido)',
      required: true,
      description: 'Quantidade mínima de segurança para gatilho de compra (número inteiro >= 1).',
      example: 4,
      type: 'number',
      validate: (val) => {
        const num = Number(val)
        if (isNaN(num) || num < 0) {
          return { valid: false, error: 'Saldo mínimo deve ser um número maior ou igual a zero.' }
        }
        return { valid: true, transformed: Math.floor(num) }
      },
    },
    {
      key: 'unit',
      header: 'Unidade de Medida',
      required: true,
      description: 'Unidade de estocagem (Ex: un, kits, kg, litros, m, pares).',
      example: 'un',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length === 0) {
          return { valid: false, error: 'Unidade de medida é obrigatória (ex: un, kits, kg).' }
        }
        return { valid: true, transformed: String(val).trim().toLowerCase() }
      },
    },
    {
      key: 'location',
      header: 'Localização Física',
      required: true,
      description: 'Endereçamento no almoxarifado (Ex: Prateleira A-02 / Gaveteiro G-05).',
      example: 'Prateleira A-02 / Gaveta 04',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length === 0) {
          return { valid: false, error: 'Localização física é obrigatória.' }
        }
        return { valid: true, transformed: String(val).trim() }
      },
    },
    {
      key: 'lastRestock',
      header: 'Data Última Entrada (Opcional)',
      required: false,
      description: 'Data do último recebimento no formato DD/MM/AAAA ou YYYY-MM-DD.',
      example: '04/09/2024',
      type: 'string',
      transform: (val) => {
        if (!val) return new Date().toLocaleDateString('pt-BR')
        if (typeof val === 'number') {
          // Serial excel date convert
          const parsed = XLSX.SSF.parse_date_code(val)
          if (parsed) {
            const d = String(parsed.d).padStart(2, '0')
            const m = String(parsed.m).padStart(2, '0')
            const y = parsed.y
            return `${d}/${m}/${y}`
          }
        }
        return String(val).trim()
      },
    },
  ],
}

// ----------------------------------------------------------------------------
// ESQUEMA 2: EQUIPAMENTOS (ATIVOS INDUSTRIAIS)
// ----------------------------------------------------------------------------
export interface EquipmentImportRow {
  code: string
  name: string
  sector: string
  location: string
  category: string
  criticality: 'Alta' | 'Média' | 'Baixa'
  status: 'Operacional' | 'Em Manutenção' | 'Atenção'
  modelCodeOrName?: string
  serialNumber?: string
  voltage?: string
  power?: string
  operatingHours?: number
  safetyGuidelines?: string
}

export const EQUIPMENT_IMPORT_SCHEMA: ImportSchema<EquipmentImportRow> = {
  id: 'equipamentos-ativos',
  moduleName: 'Equipamentos & Ativos',
  title: 'Importação de Ativos e Máquinas',
  description:
    'Cadastre máquinas do parque fabril com código/tag, setor, localização física, criticidade, status operacional e modelo associado.',
  templateFileName: 'modelo_importacao_ativos_dicorpo.xlsx',
  sheetName: 'Ativos_Industriais',
  columns: [
    {
      key: 'code',
      header: 'Tag / Código do Ativo',
      required: true,
      description:
        'Tag identificadora única da máquina no chão de fábrica (Ex: PRE-001, CNC-002, CMP-003).',
      example: 'PRE-005',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length < 2) {
          return { valid: false, error: 'Tag/Código do ativo é obrigatório.' }
        }
        return { valid: true, transformed: String(val).trim().toUpperCase() }
      },
    },
    {
      key: 'name',
      header: 'Nome do Equipamento',
      required: true,
      description: 'Nome operacional ou identificação da máquina.',
      example: 'Prensa Hidráulica 250T Linha C',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length < 3) {
          return { valid: false, error: 'Nome do equipamento é obrigatório.' }
        }
        return { valid: true, transformed: String(val).trim() }
      },
    },
    {
      key: 'sector',
      header: 'Setor Fabril',
      required: true,
      description:
        'Setor de lotação (Ex: Estamparia A, Solda & Montagem, Usinagem CNC, Utilidades, Pintura).',
      example: 'Estamparia A',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length === 0) {
          return { valid: false, error: 'Setor fabril é obrigatório.' }
        }
        return { valid: true, transformed: String(val).trim() }
      },
    },
    {
      key: 'location',
      header: 'Localização / Posto',
      required: true,
      description:
        'Posto de trabalho, linha ou galpão (Ex: Galpão 01 - Posto 03, Linha de Corte 2).',
      example: 'Galpão 02 - Linha 2',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length === 0) {
          return { valid: false, error: 'Localização física é obrigatória.' }
        }
        return { valid: true, transformed: String(val).trim() }
      },
    },
    {
      key: 'category',
      header: 'Família / Categoria',
      required: true,
      description:
        'Família do ativo (Ex: Hidráulica Pesada, Usinagem & CNC, Utilidades & Compressores, Solda Robotizada).',
      example: 'Hidráulica Pesada',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length === 0) {
          return { valid: false, error: 'Categoria do equipamento é obrigatória.' }
        }
        return { valid: true, transformed: String(val).trim() }
      },
    },
    {
      key: 'criticality',
      header: 'Criticidade',
      required: true,
      description: 'Impacto na linha se o ativo parar: Alta, Média ou Baixa.',
      example: 'Alta',
      type: 'enum',
      allowedValues: ['Alta', 'Média', 'Baixa'],
      validate: (val) => {
        const clean = String(val || '').trim()
        const map: Record<string, 'Alta' | 'Média' | 'Baixa'> = {
          alta: 'Alta',
          critica: 'Alta',
          crítica: 'Alta',
          media: 'Média',
          média: 'Média',
          baixa: 'Baixa',
        }
        const match = map[clean.toLowerCase()]
        if (!match) {
          return {
            valid: false,
            error: `Criticidade "${clean}" inválida. Use Alta, Média ou Baixa.`,
          }
        }
        return { valid: true, transformed: match }
      },
    },
    {
      key: 'status',
      header: 'Status Operacional',
      required: true,
      description: 'Condição atual: Operacional, Em Manutenção ou Atenção.',
      example: 'Operacional',
      type: 'enum',
      allowedValues: ['Operacional', 'Em Manutenção', 'Atenção'],
      validate: (val) => {
        const clean = String(val || '').trim()
        const map: Record<string, 'Operacional' | 'Em Manutenção' | 'Atenção'> = {
          operacional: 'Operacional',
          ativo: 'Operacional',
          ok: 'Operacional',
          'em manutencao': 'Em Manutenção',
          'em manutenção': 'Em Manutenção',
          manutencao: 'Em Manutenção',
          atencao: 'Atenção',
          atenção: 'Atenção',
          alerta: 'Atenção',
        }
        const match = map[clean.toLowerCase()]
        if (!match) {
          return {
            valid: false,
            error: `Status "${clean}" inválido. Use Operacional, Em Manutenção ou Atenção.`,
          }
        }
        return { valid: true, transformed: match }
      },
    },
    {
      key: 'modelCodeOrName',
      header: 'Modelo Vinculado (Opcional)',
      required: false,
      description:
        'Código ou nome do modelo de máquina mestre (Ex: MOD-SCHULER-300T, MOD-ATLAS-GA75).',
      example: 'MOD-SCHULER-300T',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : ''),
    },
    {
      key: 'serialNumber',
      header: 'Número de Série (Opcional)',
      required: false,
      description: 'Número de série da plaqueta do fabricante.',
      example: 'SCH-2023-8891',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : ''),
    },
    {
      key: 'voltage',
      header: 'Tensão Elétrica (Opcional)',
      required: false,
      description: 'Alimentação elétrica (Ex: 380V Trifásico 60Hz, 220V).',
      example: '380V Trifásico 60Hz',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : '380V Trifásico 60Hz'),
    },
    {
      key: 'power',
      header: 'Potência do Motor (Opcional)',
      required: false,
      description: 'Potência instalada (Ex: 45 kW / 60 CV).',
      example: '45 kW / 60 CV',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : ''),
    },
    {
      key: 'operatingHours',
      header: 'Horímetro Atual (Opcional)',
      required: false,
      description: 'Horas totais de operação acumuladas.',
      example: 4500,
      type: 'number',
      transform: (val) => (val ? Number(val) || 0 : 0),
    },
    {
      key: 'safetyGuidelines',
      header: 'Normas de Segurança LOTO (Opcional)',
      required: false,
      description: 'Instruções de bloqueio mecânico/elétrico conforme NR-12/NR-10.',
      example: 'Bloqueio obrigatório no disjuntor geral e calço mecânico na descida.',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : ''),
    },
  ],
}

// ----------------------------------------------------------------------------
// ESQUEMA 3: MODELOS DE MÁQUINAS (EQUIPAMENTOS / CADASTROS MESTRES)
// ----------------------------------------------------------------------------
export interface MachineModelImportRow {
  code: string
  name: string
  manufacturer: string
  category: string
  year?: number
  power?: string
  voltage?: string
  pressure?: string
  capacity?: string
  lubricantType?: string
  machineUnderstanding?: string
  maintenanceNotes?: string
  safetyInstructions?: string
}

export const MACHINE_MODEL_IMPORT_SCHEMA: ImportSchema<MachineModelImportRow> = {
  id: 'equipamentos-modelos',
  moduleName: 'Modelos de Máquinas',
  title: 'Importação de Modelos de Máquinas',
  description:
    'Cadastre famílias e modelos de máquinas com especificações técnicas de engenharia, princípio de funcionamento e procedimentos de manutenção.',
  templateFileName: 'modelo_importacao_modelos_maquinas_dicorpo.xlsx',
  sheetName: 'Modelos_Maquinas',
  columns: [
    {
      key: 'code',
      header: 'Código do Modelo',
      required: true,
      description:
        'Identificador único do modelo de engenharia (Ex: MOD-SCHULER-300T, MOD-ROMI-GL240).',
      example: 'MOD-SCHULER-300T',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length < 2) {
          return { valid: false, error: 'Código do modelo é obrigatório.' }
        }
        return { valid: true, transformed: String(val).trim().toUpperCase() }
      },
    },
    {
      key: 'name',
      header: 'Nome / Família do Modelo',
      required: true,
      description: 'Nome comercial ou técnico da máquina.',
      example: 'Prensa Hidráulica Série H-300',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length < 3) {
          return { valid: false, error: 'Nome do modelo é obrigatório.' }
        }
        return { valid: true, transformed: String(val).trim() }
      },
    },
    {
      key: 'manufacturer',
      header: 'Fabricante / Marca',
      required: true,
      description: 'Nome do fabricante da máquina (Ex: Schuler, Atlas Copco, Romi, Festo, WEG).',
      example: 'Schuler / Gutmann',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length < 2) {
          return { valid: false, error: 'Fabricante é obrigatório.' }
        }
        return { valid: true, transformed: String(val).trim() }
      },
    },
    {
      key: 'category',
      header: 'Categoria / Tipo',
      required: true,
      description:
        'Classificação (Ex: Prensas & Estamparia, Compressores & Ar Comprimido, Usinagem & CNC).',
      example: 'Prensas & Estamparia',
      type: 'string',
      validate: (val) => {
        if (!val || String(val).trim().length === 0) {
          return { valid: false, error: 'Categoria é obrigatória.' }
        }
        return { valid: true, transformed: String(val).trim() }
      },
    },
    {
      key: 'year',
      header: 'Ano do Projeto (Opcional)',
      required: false,
      description: 'Ano de fabricação / especificação.',
      example: 2023,
      type: 'number',
      transform: (val) => (val ? Number(val) || 2023 : 2023),
    },
    {
      key: 'power',
      header: 'Potência Instalada (Opcional)',
      required: false,
      description: 'Potência em kW / CV (Ex: 45 kW / 60 CV).',
      example: '45 kW / 60 CV',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : ''),
    },
    {
      key: 'voltage',
      header: 'Tensão Elétrica (Opcional)',
      required: false,
      description: 'Tensão de alimentação.',
      example: '380V Trifásico 60Hz',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : '380V Trifásico 60Hz'),
    },
    {
      key: 'pressure',
      header: 'Pressão Nominal (Opcional)',
      required: false,
      description: 'Pressão de trabalho (Ex: 210 bar nominal, 7.5 bar).',
      example: '210 bar nominal',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : ''),
    },
    {
      key: 'capacity',
      header: 'Capacidade de Carga (Opcional)',
      required: false,
      description: 'Capacidade nominal (Ex: 300 Toneladas, 12 m³/min).',
      example: '300 Toneladas',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : ''),
    },
    {
      key: 'lubricantType',
      header: 'Óleo / Lubrificante Padrão (Opcional)',
      required: false,
      description: 'Especificação do fluido (Ex: Óleo Hidráulico ISO VG 68 - Cárter 450L).',
      example: 'Óleo Hidráulico ISO VG 68 (Cárter 450L)',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : ''),
    },
    {
      key: 'machineUnderstanding',
      header: 'Entendimento da Máquina (Opcional)',
      required: false,
      description: 'Princípio de funcionamento e ciclo operacional.',
      example: 'Acionamento eletro-hidráulico com ciclo contínuo/simples controlado por CLP.',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : 'Acionamento industrial controlado por CLP.'),
    },
    {
      key: 'maintenanceNotes',
      header: 'Cuidados de Manutenção (Opcional)',
      required: false,
      description: 'Recomendações técnicas e periodicidade de intervenções.',
      example: 'Verificar vazamentos quinzenalmente e trocar filtros de retorno a cada 1000h.',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : 'Realizar inspeções visuais periódicas.'),
    },
    {
      key: 'safetyInstructions',
      header: 'Segurança & NR-12 (Opcional)',
      required: false,
      description: 'Requisitos de segurança e bloqueio LOTO.',
      example: 'Obrigatório bloqueio físico LOTO mecânico e cortinas ópticas ativas.',
      type: 'string',
      transform: (val) => (val ? String(val).trim() : ''),
    },
  ],
}

// ----------------------------------------------------------------------------
// FUNÇÃO: GERAR ARQUIVO EXCEL MODELO (.XLSX) PARA DOWNLOAD
// ----------------------------------------------------------------------------
export function generateExcelTemplate<T>(schema: ImportSchema<T>): void {
  // 1. Cabeçalho na ordem exata
  const headers = schema.columns.map((c) => c.header)

  // 2. Linhas de exemplo para guiar o usuário
  const exampleRow1: Record<string, any> = {}
  const exampleRow2: Record<string, any> = {}

  schema.columns.forEach((col) => {
    exampleRow1[col.header] = col.example
  })

  // Segunda linha com variações úteis
  if (schema.id === 'estoque-pecas') {
    exampleRow2['Código da Peça'] = 'VED-ORING-NBR70'
    exampleRow2['Descrição da Peça'] = 'Anel O-Ring Nitrílico 45x3mm NBR 70 Shore'
    exampleRow2['Categoria'] = 'Vedações'
    exampleRow2['Saldo Físico Atual'] = 35
    exampleRow2['Saldo Mínimo (Ponto de Pedido)'] = 10
    exampleRow2['Unidade de Medida'] = 'kits'
    exampleRow2['Localização Física'] = 'Gaveteiro G-12 / Gaveta 03'
    exampleRow2['Data Última Entrada (Opcional)'] = '01/09/2024'
  } else if (schema.id === 'equipamentos-ativos') {
    exampleRow2['Tag / Código do Ativo'] = 'CMP-004'
    exampleRow2['Nome do Equipamento'] = 'Compressor de Parafuso 75CV'
    exampleRow2['Setor Fabril'] = 'Utilidades'
    exampleRow2['Localização / Posto'] = 'Central de Ar Comprimido'
    exampleRow2['Família / Categoria'] = 'Utilidades & Compressores'
    exampleRow2['Criticidade'] = 'Alta'
    exampleRow2['Status Operacional'] = 'Operacional'
    exampleRow2['Modelo Vinculado (Opcional)'] = 'MOD-ATLAS-GA75'
    exampleRow2['Número de Série (Opcional)'] = 'ATL-2022-7712'
    exampleRow2['Tensão Elétrica (Opcional)'] = '380V Trifásico 60Hz'
    exampleRow2['Potência do Motor (Opcional)'] = '55 kW / 75 CV'
    exampleRow2['Horímetro Atual (Opcional)'] = 12400
    exampleRow2['Normas de Segurança LOTO (Opcional)'] =
      'Despressurizar reservatório antes da manutenção.'
  } else if (schema.id === 'equipamentos-modelos') {
    exampleRow2['Código do Modelo'] = 'MOD-ATLAS-GA75'
    exampleRow2['Nome / Família do Modelo'] = 'Compressor Rotativo de Parafuso GA-75 VSD'
    exampleRow2['Fabricante / Marca'] = 'Atlas Copco'
    exampleRow2['Categoria / Tipo'] = 'Compressores & Ar Comprimido'
    exampleRow2['Ano do Projeto (Opcional)'] = 2022
    exampleRow2['Potência Instalada (Opcional)'] = '55 kW / 75 CV'
    exampleRow2['Tensão Elétrica (Opcional)'] = '380V Trifásico 60Hz'
    exampleRow2['Pressão Nominal (Opcional)'] = '8.5 bar'
    exampleRow2['Capacidade de Carga (Opcional)'] = '12.8 m³/min'
    exampleRow2['Óleo / Lubrificante Padrão (Opcional)'] =
      'Óleo Sintético Roto-Inject Fluid (Cárter 38L)'
    exampleRow2['Entendimento da Máquina (Opcional)'] =
      'Compressão contínua por rotores helicoidais com inversor.'
    exampleRow2['Cuidados de Manutenção (Opcional)'] =
      'Troca de elemento separador e filtro a cada 2000h.'
    exampleRow2['Segurança & NR-12 (Opcional)'] =
      'Bloqueio do disjuntor principal e purga de ar total.'
  }

  const rowsData = [
    exampleRow1,
    Object.keys(exampleRow2).length > 0 ? exampleRow2 : undefined,
  ].filter(Boolean)

  const worksheet = XLSX.utils.json_to_sheet(rowsData, { header: headers })

  // Ajustar larguras das colunas
  const colWidths = headers.map((h) => ({
    wch: Math.max(h.length + 4, 18),
  }))
  worksheet['!cols'] = colWidths

  // Criar aba de Instruções / Metadados no mesmo arquivo
  const instructionsData = [
    {
      'GUIA DE PREENCHIMENTO PCM DICORPO':
        'Siga rigorosamente as instruções abaixo para garantir a importação com sucesso:',
    },
    {
      'GUIA DE PREENCHIMENTO PCM DICORPO':
        '1. Mantenha os nomes das colunas e a ordem exata na primeira linha da planilha.',
    },
    {
      'GUIA DE PREENCHIMENTO PCM DICORPO':
        '2. Não remova nem altere os cabeçalhos esperados pelo sistema.',
    },
    {
      'GUIA DE PREENCHIMENTO PCM DICORPO':
        '3. Preencha todos os campos marcados como OBRIGATÓRIOS.',
    },
    {
      'GUIA DE PREENCHIMENTO PCM DICORPO':
        '4. Utilize valores numéricos válidos (ex: 10, 25.5) sem símbolos monetários.',
    },
    {
      'GUIA DE PREENCHIMENTO PCM DICORPO':
        '5. Respeite as opções permitidas para campos de seleção (ex: categorias, criticidade).',
    },
    {
      'GUIA DE PREENCHIMENTO PCM DICORPO':
        '6. Salve o arquivo no formato Excel (.xlsx) antes de carregar no PCM.',
    },
    { 'GUIA DE PREENCHIMENTO PCM DICORPO': '' },
    { 'GUIA DE PREENCHIMENTO PCM DICORPO': '--- DETALHAMENTO DAS COLUNAS ESPERADAS ---' },
    ...schema.columns.map((c, i) => ({
      'GUIA DE PREENCHIMENTO PCM DICORPO': `${i + 1}. [${c.header}] ${c.required ? '(OBRIGATÓRIO)' : '(OPCIONAL)'}: ${c.description} Exemplo: "${c.example}"`,
    })),
  ]

  const instructionsSheet = XLSX.utils.json_to_sheet(instructionsData)
  instructionsSheet['!cols'] = [{ wch: 95 }]

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, schema.sheetName)
  XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instruções_e_Regras')

  // Download do arquivo .xlsx
  XLSX.writeFile(workbook, schema.templateFileName)
}

// ----------------------------------------------------------------------------
// FUNÇÃO: PARSING E VALIDAÇÃO ESTRITA DE ARQUIVO .XLSX
// ----------------------------------------------------------------------------
export async function parseAndValidateExcelFile<T>(
  file: File,
  schema: ImportSchema<T>,
): Promise<ImportValidationResult<T>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array', cellDates: true })

        if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
          return resolve({
            isValidStructure: false,
            headerErrors: {
              expectedHeaders: schema.columns.map((c) => c.header),
              foundHeaders: [],
              missingHeaders: schema.columns.map((c) => c.header),
              extraHeaders: [],
              orderMismatch: false,
              message: 'O arquivo Excel fornecido está vazio ou não possui planilhas legíveis.',
            },
            totalRows: 0,
            validRows: [],
            invalidRows: [],
            successCount: 0,
            failureCount: 0,
          })
        }

        // Tentar pegar a primeira planilha ou a com nome igual ao schema
        const targetSheetName =
          workbook.SheetNames.find((s) => s.toLowerCase() === schema.sheetName.toLowerCase()) ||
          workbook.SheetNames[0]

        const worksheet = workbook.Sheets[targetSheetName]
        if (!worksheet) {
          return resolve({
            isValidStructure: false,
            headerErrors: {
              expectedHeaders: schema.columns.map((c) => c.header),
              foundHeaders: [],
              missingHeaders: schema.columns.map((c) => c.header),
              extraHeaders: [],
              orderMismatch: false,
              message: `Não foi possível ler a planilha "${targetSheetName}".`,
            },
            totalRows: 0,
            validRows: [],
            invalidRows: [],
            successCount: 0,
            failureCount: 0,
          })
        }

        // Ler matriz bruta incluindo cabeçalhos
        const rawMatrix: any[][] = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          defval: '',
          raw: false,
        })

        if (!rawMatrix || rawMatrix.length === 0) {
          return resolve({
            isValidStructure: false,
            headerErrors: {
              expectedHeaders: schema.columns.map((c) => c.header),
              foundHeaders: [],
              missingHeaders: schema.columns.map((c) => c.header),
              extraHeaders: [],
              orderMismatch: false,
              message: 'A planilha selecionada está completamente vazia.',
            },
            totalRows: 0,
            validRows: [],
            invalidRows: [],
            successCount: 0,
            failureCount: 0,
          })
        }

        // 1. Validar Linha de Cabeçalho
        const rawHeaders = (rawMatrix[0] || []).map((h) => String(h || '').trim())
        const expectedHeaders = schema.columns.map((c) => c.header)

        // Normalização para comparação insensível a maiúsculas/espaços múltiplos
        const normalize = (str: string) =>
          str
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, ' ')
            .trim()

        const normalizedExpected = expectedHeaders.map(normalize)
        const normalizedFound = rawHeaders.filter((h) => h.length > 0).map(normalize)

        const missingHeaders: string[] = []
        const extraHeaders: string[] = []

        expectedHeaders.forEach((exp) => {
          const normExp = normalize(exp)
          if (!normalizedFound.includes(normExp)) {
            missingHeaders.push(exp)
          }
        })

        rawHeaders
          .filter((h) => h.length > 0)
          .forEach((found) => {
            const normFound = normalize(found)
            if (!normalizedExpected.includes(normFound)) {
              extraHeaders.push(found)
            }
          })

        // Checar ordem das colunas
        let orderMismatch = false
        const cleanFoundNonEmpty = rawHeaders.filter((h) => h.length > 0)
        for (let i = 0; i < Math.min(expectedHeaders.length, cleanFoundNonEmpty.length); i++) {
          if (normalize(expectedHeaders[i]) !== normalize(cleanFoundNonEmpty[i])) {
            orderMismatch = true
            break
          }
        }

        // Se houver cabeçalhos ausentes ou ordem incorreta
        if (missingHeaders.length > 0 || orderMismatch) {
          let errorMsg = ''
          if (missingHeaders.length > 0) {
            errorMsg = `Colunas obrigatórias ausentes na planilha: ${missingHeaders.join(', ')}.`
          } else if (orderMismatch) {
            errorMsg = `A ordem das colunas na planilha está incorreta. A ordem esperada é: [${expectedHeaders.join(' → ')}].`
          }

          return resolve({
            isValidStructure: false,
            headerErrors: {
              expectedHeaders,
              foundHeaders: rawHeaders.filter((h) => h.length > 0),
              missingHeaders,
              extraHeaders,
              orderMismatch,
              message: errorMsg,
            },
            totalRows: 0,
            validRows: [],
            invalidRows: [],
            successCount: 0,
            failureCount: 0,
          })
        }

        // Mapeamento de colunas encontradas para as chaves do schema
        const headerIndexMap: Record<string, number> = {}
        schema.columns.forEach((col) => {
          const normColHeader = normalize(col.header)
          const foundIdx = rawHeaders.findIndex((rh) => normalize(rh) === normColHeader)
          headerIndexMap[col.key as string] = foundIdx
        })

        // 2. Validar Linhas de Dados
        const dataRows = rawMatrix.slice(1).filter((row) => {
          // Ignorar linhas totalmente vazias
          return (
            row && row.some((cell: any) => cell !== undefined && String(cell).trim().length > 0)
          )
        })

        const validRows: T[] = []
        const invalidRows: { rowNumber: number; data: any; errors: string[] }[] = []

        dataRows.forEach((row, idx) => {
          const rowNumber = idx + 2 // +2 por causa do cabeçalho (linha 1) e índice 0
          const rowErrors: string[] = []
          const parsedItem: Record<string, any> = {}

          schema.columns.forEach((col) => {
            const colIdx = headerIndexMap[col.key as string]
            const rawValue = colIdx !== undefined && colIdx >= 0 ? row[colIdx] : undefined
            const stringVal =
              rawValue !== undefined && rawValue !== null ? String(rawValue).trim() : ''

            // Checagem de obrigatoriedade
            if (col.required && (!stringVal || stringVal.length === 0)) {
              rowErrors.push(`Coluna "${col.header}" é obrigatória e está vazia.`)
              return
            }

            // Validação customizada da coluna
            if (col.validate) {
              const valResult = col.validate(rawValue, rowNumber)
              if (!valResult.valid) {
                rowErrors.push(valResult.error || `Valor inválido na coluna "${col.header}".`)
              } else {
                parsedItem[col.key as string] =
                  valResult.transformed !== undefined ? valResult.transformed : rawValue
              }
            } else if (col.transform) {
              parsedItem[col.key as string] = col.transform(rawValue)
            } else {
              parsedItem[col.key as string] = rawValue
            }
          })

          // Validação em nível de linha, se houver
          if (schema.rowValidator) {
            const rowValResult = schema.rowValidator(parsedItem as T, rowNumber)
            if (!rowValResult.valid) {
              rowErrors.push(...rowValResult.errors)
            }
          }

          if (rowErrors.length > 0) {
            invalidRows.push({
              rowNumber,
              data: parsedItem,
              errors: rowErrors,
            })
          } else {
            validRows.push(parsedItem as T)
          }
        })

        return resolve({
          isValidStructure: true,
          headerErrors: null,
          totalRows: dataRows.length,
          validRows,
          invalidRows,
          successCount: validRows.length,
          failureCount: invalidRows.length,
        })
      } catch (err: any) {
        return reject(new Error(err?.message || 'Erro ao processar arquivo Excel.'))
      }
    }

    reader.onerror = () => {
      reject(new Error('Falha na leitura do arquivo.'))
    }

    reader.readAsArrayBuffer(file)
  })
}
