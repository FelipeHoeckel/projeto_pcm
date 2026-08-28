import React from 'react'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  subtitle?: string
  date?: string
  shift?: string
  badgeText?: string
  actions?: React.ReactNode
  className?: string
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  date,
  shift,
  badgeText,
  actions,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-border/60 animate-pcm-fade-up',
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="font-condensed text-2xl sm:text-3xl font-bold tracking-tight uppercase text-foreground">
            {title}
          </h1>
          {badgeText && (
            <span className="font-condensed text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-[#E63946]/15 text-[#E63946] border border-[#E63946]/30">
              {badgeText}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="text-xs sm:text-sm text-muted-foreground font-sans">{subtitle}</p>
        )}
      </div>

      {/* Meta details & Actions (e.g. shift, date, buttons) */}
      {(date || shift || actions) && (
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          {date && (
            <div className="text-xs text-muted-foreground font-medium hidden md:block capitalize font-sans">
              {date}
            </div>
          )}

          {shift && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-muted/80 text-foreground border border-border">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3DD68C] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3DD68C]" />
              </span>
              <span className="font-condensed uppercase tracking-wider text-[11px]">{shift}</span>
            </span>
          )}

          {actions}
        </div>
      )}
    </div>
  )
}
