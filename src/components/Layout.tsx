import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { DesktopSidebar, TabletRail, MobileBottomNav } from '@/components/navigation/Sidebar'
import { Header } from '@/components/navigation/Header'

export default function Layout() {
  const location = useLocation()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-row">
      {/* 1. Desktop Sidebar (>=1024px) - Fixed / Collapsible */}
      <DesktopSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      {/* 2. Tablet Rail (768px - 1023px) */}
      <TabletRail />

      {/* 3. Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-6">
        {/* Top Header */}
        <Header onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)} />

        {/* Dynamic Route Content with Smooth Fade Transition */}
        <main
          key={location.pathname}
          className="flex-1 w-full max-w-[1240px] mx-auto p-4 sm:p-6 lg:p-8 animate-pcm-fade-up"
        >
          <Outlet />
        </main>

        {/* Global Footer (discrete on all pages) */}
        <footer className="w-full border-t border-border/60 py-6 px-4 mt-auto text-center text-xs text-muted-foreground/80 font-sans">
          <div className="max-w-[1240px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="font-condensed uppercase tracking-wider text-[11px] text-muted-foreground">
              PCM Dicorpo — Plataforma interna de Planejamento e Controle da Manutenção
            </p>
            <p className="text-[11px] text-muted-foreground/60">
              © Dicorpo Planta 01 • Shell v1.0 com 8 módulos
            </p>
          </div>
        </footer>
      </div>

      {/* 4. Mobile Bottom Nav (<768px) */}
      <MobileBottomNav />
    </div>
  )
}
