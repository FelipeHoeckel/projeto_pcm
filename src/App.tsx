/* Main App Component - Handles routing (using react-router-dom), providers and shell */
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ThemeProvider } from '@/context/ThemeContext'
import Layout from '@/components/Layout'

// Route Pages
import Index from '@/pages/Index'
import OrdensDeServico from '@/pages/OrdensDeServico'
import Equipamentos from '@/pages/Equipamentos'
import Planejamento from '@/pages/Planejamento'
import Indicadores from '@/pages/Indicadores'
import Configuracoes from '@/pages/Configuracoes'
import NotFound from '@/pages/NotFound'

const App = () => (
  <ThemeProvider>
    <BrowserRouter>
      <TooltipProvider delayDuration={150}>
        <Toaster />
        <Sonner position="top-right" />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Index />} />
            <Route path="/ordens-de-servico" element={<OrdensDeServico />} />
            <Route path="/equipamentos" element={<Equipamentos />} />
            <Route path="/planejamento" element={<Planejamento />} />
            <Route path="/indicadores" element={<Indicadores />} />
            <Route path="/configuracoes" element={<Configuracoes />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </BrowserRouter>
  </ThemeProvider>
)

export default App
