import React from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 animate-pcm-fade-up">
      <div className="w-16 h-16 rounded-2xl bg-[#E63946]/15 border border-[#E63946]/30 text-[#E63946] flex items-center justify-center mb-4">
        <AlertTriangle size={32} />
      </div>

      <span className="font-condensed text-5xl font-bold text-[#E63946] tracking-tight mb-2">
        404
      </span>

      <h1 className="font-condensed text-2xl font-bold uppercase tracking-wider text-foreground mb-2">
        Página Não Encontrada
      </h1>

      <p className="text-sm text-muted-foreground font-sans max-w-md mb-6">
        A rota solicitada não existe ou foi realocada no sistema PCM Dicorpo.
      </p>

      <Link
        to="/"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#F15460] text-white text-xs font-semibold font-condensed uppercase tracking-wider transition-all duration-150 active:scale-95 shadow-md shadow-[#E63946]/25"
      >
        <Home size={16} />
        Voltar para o Início
      </Link>
    </div>
  )
}
