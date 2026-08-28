import React from 'react'
import { Inbox, AlertCircle, Clock, CheckCircle2, Hourglass, Plus } from 'lucide-react'
import { OSStatus, WorkOrder } from '@/data/mockData'
import { OsCard } from '@/components/os/OsCard'
import { cn } from '@/lib/utils'

interface OsKanbanColumnProps {
  status: OSStatus
  orders: WorkOrder[]
  onSelectOrder?: (order: WorkOrder) => void
  onNewOrderInStatus?: (status: OSStatus) => void
}

const COLUMN_CONFIG: Record<
  OSStatus,
  {
    title: string
    accent: string
    borderAccent: string
    badgeBg: string
    badgeText: string
    icon: React.ComponentType<{ size?: number; className?: string }>
    emptyMessage: string
  }
> = {
  Aberta: {
    title: 'Aberta',
    accent: 'bg-[#FF5A67]',
    borderAccent: 'border-t-[#FF5A67]',
    badgeBg: 'bg-[#FF5A67]/15',
    badgeText: 'text-[#FF5A67]',
    icon: Inbox,
    emptyMessage: 'Nenhum chamado aberto na fila.',
  },
  'Em Andamento': {
    title: 'Em Andamento',
    accent: 'bg-[#FFB020]',
    borderAccent: 'border-t-[#FFB020]',
    badgeBg: 'bg-[#FFB020]/15',
    badgeText: 'text-[#FFB020]',
    icon: Clock,
    emptyMessage: 'Nenhuma OS em execução no momento.',
  },
  'Aguardando Peça / Terceiro': {
    title: 'Aguardando Peça / Terceiro',
    accent: 'bg-[#4DA3FF]',
    borderAccent: 'border-t-[#4DA3FF]',
    badgeBg: 'bg-[#4DA3FF]/15',
    badgeText: 'text-[#4DA3FF]',
    icon: Hourglass,
    emptyMessage: 'Nenhuma OS bloqueada por insumo.',
  },
  'Aguardando Validação': {
    title: 'Aguardando Validação',
    accent: 'bg-[#C084FC]',
    borderAccent: 'border-t-[#C084FC]',
    badgeBg: 'bg-[#C084FC]/15',
    badgeText: 'text-[#C084FC]',
    icon: AlertCircle,
    emptyMessage: 'Sem ordens pendentes de validação.',
  },
  Concluída: {
    title: 'Concluída',
    accent: 'bg-[#3DD68C]',
    borderAccent: 'border-t-[#3DD68C]',
    badgeBg: 'bg-[#3DD68C]/15',
    badgeText: 'text-[#3DD68C]',
    icon: CheckCircle2,
    emptyMessage: 'Nenhuma OS concluída no período.',
  },
}

export const OsKanbanColumn: React.FC<OsKanbanColumnProps> = ({
  status,
  orders,
  onSelectOrder,
  onNewOrderInStatus,
}) => {
  const config = COLUMN_CONFIG[status] || COLUMN_CONFIG['Aberta']
  const Icon = config.icon
  const criticalCount = orders.filter((o) => o.priority === 'Crítica' || o.isCritical).length
  const overdueCount = orders.filter((o) => o.isOverdue).length

  return (
    <div className="flex flex-col min-w-[280px] sm:min-w-[310px] flex-1 bg-muted/30 dark:bg-[#131519]/70 rounded-[10px] border border-border overflow-hidden">
      {/* 3px Top Status Colored Line */}
      <div className={cn('h-[3px] w-full', config.accent)} />

      {/* Column Header */}
      <div className="p-3.5 pb-2.5 flex items-center justify-between border-b border-border/60 bg-card/60 backdrop-blur-sm">
        <div className="flex items-center gap-2 min-w-0">
          <Icon size={16} className={config.badgeText} />
          <h3 className="font-condensed font-bold text-sm uppercase tracking-wider text-foreground truncate">
            {config.title}
          </h3>
          <span
            className={cn(
              'font-condensed font-bold text-xs px-2 py-0.5 rounded-full flex-shrink-0',
              config.badgeBg,
              config.badgeText,
            )}
          >
            {orders.length}
          </span>
        </div>

        {onNewOrderInStatus && status === 'Aberta' && (
          <button
            type="button"
            onClick={() => onNewOrderInStatus(status)}
            aria-label="Adicionar chamado rápido nesta coluna"
            className="w-6 h-6 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
          >
            <Plus size={14} />
          </button>
        )}
      </div>

      {/* Column Alerts Strip (if any critical / overdue) */}
      {(criticalCount > 0 || overdueCount > 0) && (
        <div className="px-3 py-1.5 bg-background/50 border-b border-border/40 flex items-center gap-2 text-[10px] font-condensed uppercase tracking-wider">
          {criticalCount > 0 && (
            <span className="text-[#FF5A67] font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E63946] animate-pulse" />
              {criticalCount} crítica{criticalCount > 1 ? 's' : ''}
            </span>
          )}
          {overdueCount > 0 && (
            <span className="text-[#FFB020] font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFB020]" />
              {overdueCount} atrasada{overdueCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      {/* Cards Scrollable Body */}
      <div className="flex-1 p-2.5 space-y-2.5 overflow-y-auto max-h-[calc(100vh-280px)] min-h-[220px]">
        {orders.length > 0 ? (
          orders.map((order) => (
            <OsCard key={order.id} order={order} onSelect={onSelectOrder} showStatus={false} />
          ))
        ) : (
          /* Industrial Clean Empty State */
          <div className="h-44 flex flex-col items-center justify-center text-center p-4 rounded-lg border border-dashed border-border/70 bg-background/20 text-muted-foreground/70">
            <Icon size={24} className="mb-2 opacity-50" />
            <p className="text-xs font-sans font-medium text-muted-foreground">
              {config.emptyMessage}
            </p>
            <span className="text-[10px] font-condensed uppercase tracking-wider text-muted-foreground/50 mt-1">
              Fluxo atualizado
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
