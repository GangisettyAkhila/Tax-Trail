import React from 'react'
import { AlertTriangle, Server, RefreshCw } from 'lucide-react'

interface BackendOfflineBannerProps {
  isOffline: boolean
  onRetry?: () => void
}

export const BackendOfflineBanner: React.FC<BackendOfflineBannerProps> = ({ isOffline, onRetry }) => {
  if (!isOffline) return null

  return (
    <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-2xl p-4 mb-6 shadow-sm animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-rose-500/10 text-rose-500 rounded-xl border border-rose-500/20 flex-shrink-0 mt-0.5 sm:mt-0">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-rose-900 dark:text-rose-300 flex items-center gap-2">
              FastAPI Backend Service Offline
              <span className="text-[10px] bg-rose-500/20 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded-full font-mono uppercase">
                http://localhost:8000
              </span>
            </h4>
            <p className="text-xs text-rose-700 dark:text-rose-400/90 mt-0.5">
              Unable to reach TaxTrail backend server. Ensure Uvicorn is running: <code className="font-mono bg-rose-100 dark:bg-rose-900/40 px-1 py-0.5 rounded text-[11px]">python main.py</code>
            </p>
          </div>
        </div>

        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Recheck Connection
          </button>
        )}
      </div>
    </div>
  )
}
