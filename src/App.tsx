/* Main App Component - Handles routing (using react-router-dom), providers and shell */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ThemeProvider } from '@/context/ThemeContext'
import Layout from '@/components/Layout'

// 8 Core Module Route Pages
import Index from '@/pages/Index' // 1. Dashboard
import ChamadosOS from '@/pages/ChamadosOS' // 2. Chamados / OS (unifica Serviços de Terceiros)
import DetalheOS from '@/pages/DetalheOS' // 2.1 Detalhe de OS
import Calendario from '@/pages/Calendario' // 3. Calendário
import Estoque from '@/pages/Estoque' // 4. Estoque
import QrCode from '@/pages/QrCode' // 5. QR Code
import Relatorios from '@/pages/Relatorios' // 6. Relatórios
import Administracao from '@/pages/Administracao' // 7. Administração

// Secondary / Alias Pages & Fallbacks
import Equipamentos from '@/pages/Equipamentos'
import CadastrosMestre from '@/pages/CadastrosMestre'
import NotFound from '@/pages/NotFound'

const App = () => (
  <ThemeProvider>
    <BrowserRouter>
      <TooltipProvider delayDuration={150}>
        <Toaster />
        <Sonner position="top-right" />
        <Routes>
          <Route element={<Layout />}>
            {/* 1. Dashboard */}
            <Route path="/" element={<Index />} />
            <Route path="/dashboard" element={<Navigate to="/" replace />} />

            {/* 2. Chamados / OS */}
            <Route path="/chamados-os" element={<ChamadosOS />} />
            <Route path="/chamados-os/:id" element={<DetalheOS />} />
            <Route path="/ordens-de-servico" element={<Navigate to="/chamados-os" replace />} />
            <Route path="/ordens-de-servico/:id" element={<DetalheOS />} />
            <Route path="/os" element={<Navigate to="/chamados-os" replace />} />
            <Route path="/os/:id" element={<DetalheOS />} />

            {/* 3. Calendário */}
            <Route path="/calendario" element={<Calendario />} />
            <Route path="/planejamento" element={<Navigate to="/calendario" replace />} />

            {/* 4. Estoque */}
            <Route path="/estoque" element={<Estoque />} />
            <Route path="/almoxarifado" element={<Navigate to="/estoque" replace />} />

            {/* 5. Redirecionamento de Terceirizados para OS filtrada */}
            <Route
              path="/terceirizados"
              element={<Navigate to="/chamados-os?type=terceiros" replace />}
            />

            {/* 6. Redirecionamento de Preventivas isoladas para visão filtrada de OS */}
            <Route
              path="/preventivas"
              element={<Navigate to="/chamados-os?type=preventiva" replace />}
            />

            {/* 7. QR Code */}
            <Route path="/qr-code" element={<QrCode />} />
            <Route path="/qrcode" element={<Navigate to="/qr-code" replace />} />

            {/* 8. Relatórios */}
            <Route path="/relatorios" element={<Relatorios />} />
            <Route path="/indicadores" element={<Navigate to="/relatorios" replace />} />

            {/* 9. Administração */}
            <Route path="/administracao" element={<Administracao />} />
            <Route path="/configuracoes" element={<Navigate to="/administracao" replace />} />

            {/* 10. Equipamentos & Ativos */}
            <Route path="/equipamentos" element={<Equipamentos />} />
            <Route path="/ativos" element={<Navigate to="/equipamentos" replace />} />

            {/* 11. Cadastros Mestre */}
            <Route path="/cadastros" element={<CadastrosMestre />} />
            <Route path="/cadastros-mestre" element={<Navigate to="/cadastros" replace />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </BrowserRouter>
  </ThemeProvider>
)

export default App
