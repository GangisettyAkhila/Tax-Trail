import React from 'react';
import { RefreshCw } from 'lucide-react';
import { Metrics } from '../../interfaces/Metrics';

interface VerifyTabProps {
  metrics: Metrics;
  handleRunReconciliation: () => void;
  reconciliationLoading: boolean;
  reconciliationResults: any | null; // Keep any for now based on original code
}

export const VerifyTab: React.FC<VerifyTabProps> = ({
  metrics,
  handleRunReconciliation,
  reconciliationLoading,
  reconciliationResults
}) => {
  return (
    <div id="verification" className="scroll-mt-32">
      <div className="space-y-8 animate-in fade-in">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Verification</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-8 rounded-3xl border border-white/40 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">Verification Preview</h3>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center py-3 border-b border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Receipts Ready</span>
                <span className="font-semibold text-slate-900 dark:text-white">{metrics.total_receipts}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Statement Transactions</span>
                <span className="font-semibold text-slate-900 dark:text-white">{metrics.total_transactions}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Verification Cost</span>
                <span className="font-semibold text-teal-600 dark:text-teal-400">0.001 USDC</span>
              </div>
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
              TaxTrail will securely compare your receipts against bank statements and generate cryptographic proofs on the Algorand blockchain for verified matches.
            </p>
            
            <button 
              onClick={handleRunReconciliation}
              disabled={reconciliationLoading || metrics.total_receipts === 0 || metrics.total_transactions === 0}
              className="w-full py-3.5 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl font-medium transition-all shadow-sm hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover-lift"
            >
              {reconciliationLoading ? (
                <><RefreshCw className="w-5 h-5 animate-spin" /> Processing Verification...</>
              ) : (
                'Run Verification (0.001 USDC)'
              )}
            </button>
            
            {(metrics.total_receipts === 0 || metrics.total_transactions === 0) && (
              <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200/50 dark:border-amber-800/30 rounded-xl text-center">
                <p className="text-sm font-medium text-amber-700 dark:text-amber-400">Action Required</p>
                <p className="text-sm text-amber-600 dark:text-amber-500 mt-1">Upload a receipt and a bank statement to start verification.</p>
              </div>
            )}
          </div>

          {reconciliationResults && (
            <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-8 rounded-3xl border border-white/40 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)] animate-in fade-in slide-in-from-bottom-2 duration-500">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">Verification Results</h3>
              
              <div className="grid grid-cols-1 gap-4">
                <div className="p-6 bg-teal-50 dark:bg-teal-900/10 rounded-2xl border border-teal-100 dark:border-teal-900/30">
                  <p className="text-sm text-teal-600 dark:text-teal-400 font-medium mb-1">Successfully Matched</p>
                  <div className="flex items-end gap-2">
                    <p className="text-4xl font-bold text-teal-700 dark:text-[#14B8A6]">{reconciliationResults.matched_count}</p>
                    <p className="text-teal-600 dark:text-teal-400 mb-1">records</p>
                  </div>
                </div>
                
                <div className="p-6 bg-rose-50 dark:bg-rose-900/10 rounded-2xl border border-rose-100 dark:border-rose-900/30">
                  <p className="text-sm text-rose-600 dark:text-rose-400 font-medium mb-1">Unmatched / Exceptions</p>
                  <div className="flex items-end gap-2">
                    <p className="text-4xl font-bold text-rose-700 dark:text-rose-500">{reconciliationResults.mismatch_count}</p>
                    <p className="text-rose-600 dark:text-rose-400 mb-1">records</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Matched records are now eligible to be anchored on-chain. Go to the Receipts tab to create proofs.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
