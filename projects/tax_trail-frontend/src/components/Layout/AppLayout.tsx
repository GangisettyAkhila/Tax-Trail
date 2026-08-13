import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  ShieldCheck, 
  Home, 
  FileText, 
  FileSpreadsheet, 
  CheckCircle2, 
  Lock, 
  Settings, 
  Sun, 
  Moon
} from 'lucide-react'

import { WalletConnect } from '../WalletConnect'
import { AmbientBackground } from './AmbientBackground'
import { BackendOfflineBanner } from '../BackendOfflineBanner'
import { checkBackendHealth, BackendStatus } from '../../utils/apiClient'

interface AppLayoutProps {
  children: React.ReactNode
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const location = useLocation()
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark'
  })

  const [backendStatus, setBackendStatus] = useState<BackendStatus>({
    online: true,
    message: ''
  })

  const verifyBackend = async () => {
    const status = await checkBackendHealth()
    setBackendStatus(status)
  }

  useEffect(() => {
    verifyBackend()
    const timer = setInterval(verifyBackend, 10000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
      document.documentElement.setAttribute('data-theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      document.documentElement.setAttribute('data-theme', 'light')
    }
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  // Requirement 2: Clean, ordered workflow navigation labels
  const primaryNavItems = [
    { path: '/', label: 'Dashboard', icon: Home, step: '1' },
    { path: '/receipts', label: 'Receipts', icon: FileText, step: '2' },
    { path: '/statements', label: 'Statements', icon: FileSpreadsheet, step: '3' },
    { path: '/verify', label: 'Verification', icon: CheckCircle2, step: '4' },
    { path: '/proofs', label: 'Proof Vault', icon: Lock, step: '5' },
  ]

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0f1d] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200 overflow-x-hidden flex flex-col">
      <AmbientBackground />

      {/* Floating Glassmorphism Navbar */}
      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3">
        <div className="max-w-7xl mx-auto bg-white/75 dark:bg-[#0a0f1d]/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-lg shadow-slate-900/5 px-4 py-2.5 flex items-center justify-between transition-all">
          
          {/* LEFT: Branding Area */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#14B8A6] to-teal-400 flex items-center justify-center text-white shadow-md shadow-[#14B8A6]/20 transition-transform group-hover:scale-105">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                TaxTrail
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium tracking-wide hidden sm:inline">
                Verification Platform
              </span>
            </div>
          </Link>

          {/* CENTER: Primary Guided Workflow Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/70 dark:bg-slate-900/60 p-1.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60">
            {primaryNavItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-[#14B8A6] dark:text-[#14B8A6] shadow-sm font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* RIGHT: Secondary Items */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Settings Link */}
            <Link
              to="/settings"
              className={`p-2 rounded-xl text-xs transition-colors ${
                location.pathname === '/settings'
                  ? 'bg-slate-200 dark:bg-slate-800 text-[#14B8A6]'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </Link>

            {/* API Status */}
            <div 
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono font-medium border ${
                backendStatus.online
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
              }`}
              title={backendStatus.message}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${backendStatus.online ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span>{backendStatus.online ? 'Online' : 'Offline'}</span>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Wallet Button */}
            <WalletConnect />
          </div>

        </div>
      </header>

      {/* Mobile Navigation Scrollbar */}
      <div className="lg:hidden flex overflow-x-auto gap-2 px-4 py-2 mt-2 bg-white/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md">
        {primaryNavItems.concat([{ path: '/settings', label: 'Settings', icon: Settings, step: '6' }]).map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#14B8A6] text-white font-medium'
                  : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>

      {/* Main Viewport Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <BackendOfflineBanner isOffline={!backendStatus.online} onRetry={verifyBackend} />
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>TaxTrail Platform &copy; 2026. Built on Algorand Blockchain.</span>
          <span className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">
            x402 Monetization Engine Active
          </span>
        </div>
      </footer>
    </div>
  )
}
