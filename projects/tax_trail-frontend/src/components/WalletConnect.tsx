import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useWallet } from '@txnlab/use-wallet-react'
import { Wallet, LogOut, Loader2, CheckCircle2 } from 'lucide-react'

export const WalletConnect: React.FC = () => {
  const { wallets, activeAccount, isReady } = useWallet()
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false)
    }
    if (isModalOpen) window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isModalOpen])

  const handleConnect = async (wallet: any) => {
    try {
      setIsModalOpen(false)
      await wallet.connect()
    } catch (e) {
      console.error("Wallet connection failed:", e)
    }
  }

  const handleDisconnect = () => {
    wallets?.forEach((wallet) => {
      if (wallet.isConnected) {
        wallet.disconnect()
      }
    })
  }

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`

  if (!isReady) {
    return (
      <button className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-full text-xs font-medium cursor-not-allowed border border-slate-200 dark:border-slate-700">
        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading Wallet
      </button>
    )
  }

  if (activeAccount) {
    return (
      <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 shadow-sm backdrop-blur-md transition-all">
        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold font-mono text-slate-900 dark:text-slate-100">
            {formatAddress(activeAccount.address)}
          </span>
          <span className="text-[9px] uppercase font-mono font-bold text-[#14B8A6] bg-[#14B8A6]/10 px-1.5 py-0.5 rounded border border-[#14B8A6]/20">
            TESTNET
          </span>
        </div>
        <button 
          onClick={handleDisconnect}
          className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-full transition-colors ml-1"
          title="Disconnect Wallet"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    )
  }

  return (
    <>
      <button 
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-full text-xs font-semibold transition-all shadow-sm hover-lift focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
      >
        <Wallet className="w-3.5 h-3.5" /> Connect Wallet
      </button>

      {isModalOpen && createPortal(
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Connect Your Algorand Wallet</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Select a provider to access TaxTrail features</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 p-2 text-xl leading-none transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                &times;
              </button>
            </div>
            <div className="p-3 space-y-2">
              {wallets?.map((wallet) => (
                <button
                  key={wallet.id}
                  onClick={() => handleConnect(wallet)}
                  className="w-full flex items-center gap-4 p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 rounded-xl transition-all text-left group"
                >
                  <img src={wallet.metadata.icon} alt={wallet.metadata.name} className="w-9 h-9 rounded-lg border border-slate-100 dark:border-slate-700 shadow-sm bg-white" />
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900 dark:text-white text-xs group-hover:text-[#14B8A6] transition-colors">{wallet.metadata.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Algorand TestNet Ready</p>
                  </div>
                  <div className="text-slate-300 dark:text-slate-600 group-hover:text-[#14B8A6] transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
