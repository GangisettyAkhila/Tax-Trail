import React from 'react'
import { WalletGuard } from '../components/WalletGuard'
import { Settings, Shield, Server, Database } from 'lucide-react'

export const SettingsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-[#14B8A6]" />
          Platform Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure API connections, network endpoints, and system parameters.
        </p>
      </div>

      <WalletGuard>
        <div className="p-6 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Configuration Parameters</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-800/60 flex items-start gap-3">
              <Server className="w-5 h-5 text-[#14B8A6] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200">Backend API URL</span>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5 font-mono">http://localhost:8000</p>
              </div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-800/60 flex items-start gap-3">
              <Database className="w-5 h-5 text-[#14B8A6] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200">Algorand Node Endpoint</span>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5 font-mono">https://testnet-api.algonode.cloud</p>
              </div>
            </div>
          </div>
        </div>
      </WalletGuard>
    </div>
  )
}
