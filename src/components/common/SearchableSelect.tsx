import React, { useState, useRef, useEffect } from 'react'
import { Search, ChevronDown, Plus, Check, X, ExternalLink, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SearchableOption {
  value: string
  label: string
  sublabel?: string
  badge?: string
  badgeColor?: string
  group?: string
  icon?: React.ReactNode
  meta?: any
}

interface SearchableSelectProps {
  label?: string
  sublabel?: string
  placeholder?: string
  searchPlaceholder?: string
  options: SearchableOption[]
  value?: string
  onChange: (value: string, option?: SearchableOption) => void
  onAddNew?: (query: string) => void
  addNewLabel?: string
  addNewModuleTitle?: string
  required?: boolean
  disabled?: boolean
  className?: string
  buttonClassName?: string
  clearable?: boolean
  error?: string
  hint?: string
  allowDirectInput?: boolean
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  sublabel,
  placeholder = 'Selecione uma opção...',
  searchPlaceholder = 'Digitar para pesquisar...',
  options,
  value,
  onChange,
  onAddNew,
  addNewLabel = '+ Criar novo registro',
  addNewModuleTitle,
  required = false,
  disabled = false,
  className,
  buttonClassName,
  clearable = false,
  error,
  hint,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Find selected option object
  const selectedOption = options.find((opt) => opt.value === value)

  // Filter options
  const filteredOptions = options.filter((opt) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase().trim()
    const matchLabel = opt.label.toLowerCase().includes(q)
    const matchValue = opt.value.toLowerCase().includes(q)
    const matchSublabel = opt.sublabel ? opt.sublabel.toLowerCase().includes(q) : false
    const matchBadge = opt.badge ? opt.badge.toLowerCase().includes(q) : false
    const matchGroup = opt.group ? opt.group.toLowerCase().includes(q) : false
    return matchLabel || matchValue || matchSublabel || matchBadge || matchGroup
  })

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Focus search input when open
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('')
      setHighlightedIndex(0)
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 50)
    }
  }, [isOpen])

  // Reset highlight if filtered items change
  useEffect(() => {
    setHighlightedIndex(0)
  }, [searchQuery])

  const handleSelectOption = (opt: SearchableOption) => {
    onChange(opt.value, opt)
    setIsOpen(false)
    setSearchQuery('')
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange('')
  }

  const handleCreateNewClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onAddNew) {
      onAddNew(searchQuery.trim())
      setIsOpen(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault()
        setIsOpen(true)
      }
      return
    }

    if (e.key === 'Escape') {
      e.preventDefault()
      setIsOpen(false)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const maxIdx = onAddNew ? filteredOptions.length : filteredOptions.length - 1
      setHighlightedIndex((prev) => (prev < maxIdx ? prev + 1 : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const maxIdx = onAddNew ? filteredOptions.length : filteredOptions.length - 1
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : maxIdx))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (highlightedIndex < filteredOptions.length) {
        const item = filteredOptions[highlightedIndex]
        if (item) handleSelectOption(item)
      } else if (onAddNew) {
        onAddNew(searchQuery.trim())
        setIsOpen(false)
      }
    }
  }

  return (
    <div className={cn('relative w-full space-y-1', className)} ref={containerRef}>
      {/* Label header */}
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-[11px] font-condensed font-bold uppercase tracking-wider text-muted-foreground">
            {label} {required && <span className="text-[#E63946]">*</span>}
          </label>
          {sublabel && (
            <span className="text-[10px] text-muted-foreground font-mono">{sublabel}</span>
          )}
        </div>
      )}

      {/* Main Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className={cn(
          'w-full h-9 px-3 rounded-lg bg-background border text-left text-xs transition-all flex items-center justify-between gap-2 outline-none select-none font-sans',
          isOpen
            ? 'border-[#E63946] ring-2 ring-[#E63946]/20'
            : error
              ? 'border-[#E63946]'
              : 'border-border hover:border-border/80',
          disabled && 'opacity-60 cursor-not-allowed bg-muted/40',
          buttonClassName,
        )}
      >
        <div className="flex items-center gap-2 truncate flex-1 min-w-0">
          {selectedOption ? (
            <>
              {selectedOption.icon && (
                <span className="shrink-0 text-muted-foreground">{selectedOption.icon}</span>
              )}
              <span className="truncate font-medium text-foreground">{selectedOption.label}</span>
              {selectedOption.badge && (
                <span
                  className={cn(
                    'text-[10px] font-condensed font-bold uppercase px-1.5 py-0.5 rounded border shrink-0',
                    selectedOption.badgeColor || 'bg-muted text-foreground border-border',
                  )}
                >
                  {selectedOption.badge}
                </span>
              )}
              {selectedOption.sublabel && (
                <span className="text-[10px] text-muted-foreground truncate hidden sm:inline">
                  • {selectedOption.sublabel}
                </span>
              )}
            </>
          ) : (
            <span className="text-muted-foreground truncate">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0 text-muted-foreground">
          {clearable && value && !disabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={handleClear}
              className="p-1 hover:text-foreground hover:bg-muted rounded"
              title="Limpar seleção"
            >
              <X size={13} />
            </span>
          )}
          <ChevronDown
            size={14}
            className={cn(
              'transition-transform duration-200',
              isOpen && 'rotate-180 text-[#E63946]',
            )}
          />
        </div>
      </button>

      {/* Floating Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-card border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 origin-top">
          {/* Search Header */}
          <div className="p-2 border-b border-border bg-muted/30 flex items-center gap-2">
            <Search size={14} className="text-muted-foreground shrink-0 ml-1" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Options List */}
          <div
            ref={listRef}
            className="max-h-56 overflow-y-auto p-1.5 space-y-0.5 scrollbar-thin divide-y-0"
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === value
                const isHighlighted = highlightedIndex === idx

                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    type="button"
                    onClick={() => handleSelectOption(opt)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={cn(
                      'w-full p-2 rounded-lg text-left text-xs transition-colors flex items-center justify-between gap-2 font-sans',
                      isSelected
                        ? 'bg-[#E63946]/10 text-foreground font-semibold'
                        : isHighlighted
                          ? 'bg-muted text-foreground'
                          : 'text-foreground hover:bg-muted/60',
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {opt.icon && (
                        <span className="text-muted-foreground shrink-0">{opt.icon}</span>
                      )}
                      <div className="truncate">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={cn('truncate', isSelected && 'text-[#E63946] font-bold')}
                          >
                            {opt.label}
                          </span>
                          {opt.badge && (
                            <span
                              className={cn(
                                'text-[9px] font-condensed font-bold uppercase px-1.5 py-0.2 rounded border shrink-0',
                                opt.badgeColor || 'bg-muted text-foreground border-border',
                              )}
                            >
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        {opt.sublabel && (
                          <div className="text-[10px] text-muted-foreground truncate">
                            {opt.sublabel}
                          </div>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <Check size={14} className="text-[#E63946] shrink-0 font-bold" />
                    )}
                  </button>
                )
              })
            ) : (
              <div className="p-3 text-center text-xs text-muted-foreground space-y-1">
                <p>Nenhum item correspondente a &quot;{searchQuery}&quot;</p>
              </div>
            )}

            {/* Inline "Criar Novo" Option */}
            {onAddNew && (
              <div className="pt-1 mt-1 border-t border-border/80">
                <button
                  type="button"
                  onClick={handleCreateNewClick}
                  onMouseEnter={() => setHighlightedIndex(filteredOptions.length)}
                  className={cn(
                    'w-full p-2.5 rounded-lg text-left text-xs transition-all flex items-center justify-between gap-2 border border-dashed border-[#E63946]/40 bg-[#E63946]/5 hover:bg-[#E63946]/15 text-[#E63946] font-condensed font-bold uppercase tracking-wider',
                    highlightedIndex === filteredOptions.length &&
                      'bg-[#E63946]/20 ring-1 ring-[#E63946]',
                  )}
                >
                  <div className="flex items-center gap-2 truncate">
                    <Plus size={14} className="shrink-0 text-[#E63946]" />
                    <span className="truncate">
                      {searchQuery.trim() ? `Cadastrar "${searchQuery.trim()}"` : addNewLabel}
                    </span>
                  </div>

                  {addNewModuleTitle && (
                    <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1 font-normal lowercase shrink-0">
                      <span>abrir {addNewModuleTitle}</span>
                      <ExternalLink size={11} />
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Quick Helper Footer */}
          <div className="px-3 py-1.5 bg-muted/40 border-t border-border text-[10px] text-muted-foreground flex items-center justify-between">
            <span className="flex items-center gap-1 font-mono">
              <Sparkles size={10} className="text-[#FFB020]" />
              {filteredOptions.length} opções disponíveis
            </span>
            <span className="hidden sm:inline">Use ↑↓ para navegar e Enter para escolher</span>
          </div>
        </div>
      )}

      {/* Error or hint */}
      {error ? (
        <p className="text-[10px] text-[#E63946] font-medium">{error}</p>
      ) : hint ? (
        <p className="text-[10px] text-muted-foreground font-sans">{hint}</p>
      ) : null}
    </div>
  )
}
