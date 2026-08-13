import React, { useState } from 'react'
import { useWallet } from '@txnlab/use-wallet-react'
import { Wallet, ShieldAlert, ArrowRight } from 'lucide-react'

interface WalletGuardProps {
  children?: React.ReactNode
  featureName?: string
}

export const WalletGuard: React.FC<WalletGuardProps> = ({ children, featureName = 'this feature' }) => {
  const { activeAccount, wallets } = useWallet()

  const handleConnectClick = async () => {
    if (wallets && wallets.length > 0) {
      try {
        await wallets[0].connect()
      } catch (e) {
        console.error('Wallet connection error:', e)
      }
    }
  }

  if (!activeAccount) {
    return (
      <div className="p-8 my-6 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/30 rounded-2xl text-center shadow-sm animate-slide-up">
        <div className="w-12 h-12 bg-amber-500/20 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-500/30">
          <ShieldAlert className="w-6 h-6" />
        </div>
        
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
          Wallet Connection Required
        </h3>
        
        <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-6 leading-relaxed">
          You must connect an Algorand wallet to access {featureName}, generate SHA-256 fingerprint records, run reconciliation, and anchor tamper-proof proofs on TestNet.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={handleConnectClick}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-semibold transition-all shadow-sm hover-lift"
          >
            <Wallet className="w-4 h-4" /> Connect Algorand Wallet <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-amber-500/20 text-[10px] font-mono text-amber-700 dark:text-amber-400">
          Rule 1 Enforced: Wallet-First Architecture Active
        </div>
      </div>
    )
  }

  return <>{children}</>
}
