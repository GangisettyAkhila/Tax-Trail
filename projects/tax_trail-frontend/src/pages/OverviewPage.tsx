import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWallet } from '@txnlab/use-wallet-react'
import { useSnackbar } from 'notistack'
import { 
  ShieldCheck, 
  FileText, 
  FileSpreadsheet, 
  CheckCircle2, 
  Lock, 
  ArrowRight,
  Sparkles,
  HelpCircle,
  ChevronDown,
  UploadCloud,
  X,
  Wallet
} from 'lucide-react'

import { WalletGuard } from '../components/WalletGuard'
import { ProgressStepper } from '../components/Dashboard/ProgressStepper'
import { MetricsSkeleton } from '../components/SkeletonLoader'
import { API_BASE, formatApiError } from '../utils/apiClient'

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate()
  const { activeAccount, wallets } = useWallet()
  const { enqueueSnackbar } = useSnackbar()

  const [showOnboarding, setShowOnboarding] = useState(true)

  const [metrics, setMetrics] = useState({
    total_receipts: 0,
    total_amount: 0.0,
    verified_receipts: 0,
    pending_receipts: 0
  })
  const [isLoading, setIsLoading] = useState(false)

  const fetchOverviewMetrics = async () => {
    if (!activeAccount?.address) return
    setIsLoading(true)

    try {
      const addr = encodeURIComponent(activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/receipts/metrics?wallet_address=${addr}`)

      if (res.ok) {
        const data = await res.json()
        setMetrics(data)
      } else {
        const err = await res.json()
        enqueueSnackbar(formatApiError(err), { variant: 'error' })
      }
    } catch (e: any) {
      enqueueSnackbar(formatApiError(e), { variant: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchOverviewMetrics()
  }, [activeAccount?.address])

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Requirement 5: Progress calculation
  let currentStep = 1
  if (activeAccount) currentStep = 2
  if (metrics.total_receipts > 0) currentStep = 3

  // Requirement 9: Context-Aware Hero CTA Action
  const handleHeroCTA = () => {
    if (!activeAccount) {
      // Connect wallet action
      const firstWallet = wallets?.[0]
      if (firstWallet) {
        firstWallet.connect().catch((e) => console.error(e))
      } else {
        scrollToSection('how-it-works')
      }
    } else {
      // Wallet connected -> Start Verification workflow
      if (metrics.total_receipts === 0) {
        navigate('/receipts')
      } else {
        navigate('/verify')
      }
    }
  }

  return (
    <div className="space-y-12 pb-8">
      
      {/* Requirement 4: Lightweight Dismissible Onboarding Guide */}
      {showOnboarding && (
        <div className="p-4 bg-[#14B8A6]/10 border border-[#14B8A6]/30 rounded-2xl flex items-center justify-between gap-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#14B8A6] text-white rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">First Time Using TaxTrail?</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                1. Connect Wallet &rarr; 2. Upload Receipts &rarr; 3. Upload Bank Statements &rarr; 4. Verify Matches &rarr; 5. Store Proofs
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowOnboarding(false)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
            title="Dismiss Guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Hero Landing Section (Fits cleanly within 100vh Viewport) */}
      <section 
        id="hero" 
        className="min-h-[calc(100vh-6rem)] flex flex-col justify-between items-center text-center px-4 py-6 relative bg-gradient-to-b from-teal-500/5 via-transparent to-transparent rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-6"
      >
        <div className="max-w-3xl mx-auto space-y-5 my-auto">
          
          {/* Floating Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-[#14B8A6] border border-[#14B8A6]/20 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Algorand Blockchain Verification Platform</span>
          </div>

          {/* Hero Title */}
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Verify Financial Records with <span className="bg-gradient-to-r from-[#14B8A6] to-teal-400 bg-clip-text text-transparent">Blockchain</span>
          </h1>

          {/* Hero Subtitle */}
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            TaxTrail helps individuals and businesses upload receipts and bank statements, verify transactions, and store tamper-proof proofs on Algorand blockchain.
          </p>

          {/* Requirement 9: Context-Aware Hero CTA Button */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={handleHeroCTA}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#14B8A6] hover:bg-[#0f9688] text-white font-bold rounded-xl text-sm transition-all shadow-md hover-lift flex items-center justify-center gap-2"
            >
              {!activeAccount ? (
                <>
                  <Wallet className="w-4 h-4" />
                  <span>Connect Wallet</span>
                </>
              ) : (
                <>
                  <span>Start Verification</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              onClick={() => scrollToSection('how-it-works')}
              className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-xl text-sm transition-all border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2"
            >
              <HelpCircle className="w-4 h-4 text-[#14B8A6]" />
              <span>Learn How It Works</span>
            </button>
          </div>

          {/* Requirement 3: 3 Benefit Cards Below Hero Content */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 text-left">
            <div className="p-3.5 bg-white/80 dark:bg-slate-900/80 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
              <div className="flex items-center gap-2 font-bold text-xs text-slate-900 dark:text-white">
                <UploadCloud className="w-4 h-4 text-[#14B8A6]" />
                <span>Upload Receipts</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Add receipts manually, via document upload, or CSV import.
              </p>
            </div>

            <div className="p-3.5 bg-white/80 dark:bg-slate-900/80 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
              <div className="flex items-center gap-2 font-bold text-xs text-slate-900 dark:text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Verify Transactions</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Match receipts with bank records using SHA-256 fingerprinting.
              </p>
            </div>

            <div className="p-3.5 bg-white/80 dark:bg-slate-900/80 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
              <div className="flex items-center gap-2 font-bold text-xs text-slate-900 dark:text-white">
                <Lock className="w-4 h-4 text-amber-500" />
                <span>Store Blockchain Proofs</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Generate tamper-proof audit records directly on Algorand.
              </p>
            </div>
          </div>

        </div>

        {/* Scroll Indicator */}
        <button
          onClick={() => scrollToSection('how-it-works')}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 animate-bounce transition-colors text-xs flex flex-col items-center gap-1"
        >
          <span>Scroll to Explore Workflow</span>
          <ChevronDown className="w-4 h-4" />
        </button>
      </section>

      {/* Requirement 5: Persistent Workflow Progress Tracker Section */}
      <section id="how-it-works" className="space-y-4 pt-4 scroll-mt-20">
        <div className="text-center space-y-1">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Workflow Progress Tracker
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Current session status across the 5 verification stages.
          </p>
        </div>

        <ProgressStepper
          currentStep={currentStep}
          isWalletConnected={!!activeAccount}
          hasReceipts={metrics.total_receipts > 0}
          hasStatements={false}
          isVerified={false}
          hasProofs={false}
          onNavigateStep={(path) => navigate(path)}
        />
      </section>

      {/* Live Session Dashboard Section */}
      <section id="dashboard" className="pt-4 space-y-4 scroll-mt-20">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#14B8A6]" />
            Your Live Session Dashboard
          </h3>
        </div>

        <WalletGuard featureName="your live dashboard metrics">
          {isLoading ? (
            <MetricsSkeleton />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-teal-500/10 text-[#14B8A6] rounded-xl border border-[#14B8A6]/20">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Receipts Recorded</span>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{metrics.total_receipts}</p>
                </div>
              </div>

              <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Volume</span>
                  <p className="text-2xl font-bold text-[#14B8A6] mt-0.5">${metrics.total_amount.toFixed(2)}</p>
                </div>
              </div>

              <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl border border-indigo-500/20">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Verified Records</span>
                  <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">{metrics.verified_receipts}</p>
                </div>
              </div>

              <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Algorand Network</span>
                  <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">TestNet</p>
                </div>
              </div>
            </div>
          )}
        </WalletGuard>
      </section>

    </div>
  )
}
