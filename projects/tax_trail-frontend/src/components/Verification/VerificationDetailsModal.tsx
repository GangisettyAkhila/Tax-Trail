import React from 'react'
import { X, CheckCircle2, AlertTriangle, XCircle, ShieldCheck, ArrowRight, Building2, Calendar, DollarSign, FileText } from 'lucide-react'

interface VerificationRecordDetail {
  id: string
  receipt_id: string
  wallet_address: string
  receipt_merchant: string
  receipt_amount: number
  receipt_date: string
  matched_description?: string
  matched_amount?: number
  matched_date?: string
  merchant_match_score: number
  amount_match_score: number
  date_match_score: number
  confidence_score: number
  status: string
  reason: string
}

interface VerificationDetailsModalProps {
  record: VerificationRecordDetail | null
  onClose: () => void
  onMarkVerified?: (receiptId: string) => void
}

export const VerificationDetailsModal: React.FC<VerificationDetailsModalProps> = ({
  record,
  onClose,
  onMarkVerified
}) => {
  if (!record) return null

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'VERIFIED':
        return (
          <span className="inline-flex items-center gap-1 font-mono font-bold text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> VERIFIED
          </span>
        )
      case 'REVIEW_REQUIRED':
        return (
          <span className="inline-flex items-center gap-1 font-mono font-bold text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <AlertTriangle className="w-3.5 h-3.5" /> REVIEW REQUIRED
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 font-mono font-bold text-xs px-3 py-1 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5" /> UNVERIFIED
          </span>
        )
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-teal-500/10 text-[#14B8A6] rounded-xl border border-[#14B8A6]/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Verification Comparison Breakdown</h2>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Receipt ID: {record.receipt_id.slice(0, 8)}...</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          
          {/* Status & Final Score Header Banner */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase text-slate-400">Verification Outcome</span>
              <div>{getStatusBadge(record.status)}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 pt-1 font-medium">{record.reason}</p>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">Final Match Score</span>
              <span className={`text-2xl font-bold font-mono ${record.confidence_score >= 90 ? 'text-emerald-500' : record.confidence_score >= 70 ? 'text-amber-500' : 'text-rose-500'}`}>
                {record.confidence_score}%
              </span>
            </div>
          </div>

          {/* Comparison Side-by-Side Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Left: Receipt Info */}
            <div className="p-4 bg-slate-50/60 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-800 space-y-2">
              <span className="text-[10px] font-mono font-bold text-[#14B8A6] uppercase tracking-wider block">
                Uploaded Receipt Data
              </span>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Merchant:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{record.receipt_merchant}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Amount:</span>
                  <span className="font-bold text-[#14B8A6]">${record.receipt_amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Purchase Date:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">{record.receipt_date}</span>
                </div>
              </div>
            </div>

            {/* Right: Matched Bank Transaction */}
            <div className="p-4 bg-slate-50/60 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-800 space-y-2">
              <span className="text-[10px] font-mono font-bold text-indigo-500 uppercase tracking-wider block">
                Matched Bank Transaction
              </span>

              {record.matched_description ? (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Description:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{record.matched_description}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Amount:</span>
                    <span className="font-bold text-indigo-500">${record.matched_amount?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Transaction Date:</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300">{record.matched_date}</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-rose-500 font-medium py-2">
                  No matching transaction found in uploaded bank statements.
                </p>
              )}
            </div>

          </div>

          {/* Detailed Match Breakdown Bars */}
          <div className="space-y-3 pt-1">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">Match Criteria Breakdown</h4>

            <div className="space-y-2">
              
              {/* Merchant Match Bar */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-400">Merchant Name Similarity</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{record.merchant_match_score}%</span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-teal-500 transition-all duration-300"
                    style={{ width: `${record.merchant_match_score}%` }}
                  />
                </div>
              </div>

              {/* Amount Match Bar */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-400">Amount Match Precision</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{record.amount_match_score}%</span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${record.amount_match_score}%` }}
                  />
                </div>
              </div>

              {/* Date Match Bar */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-400">Date Proximity Match</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{record.date_match_score}%</span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 transition-all duration-300"
                    style={{ width: `${record.date_match_score}%` }}
                  />
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          {onMarkVerified && record.status !== 'VERIFIED' ? (
            <button
              onClick={() => onMarkVerified(record.receipt_id)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Mark as Verified
            </button>
          ) : <div />}

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-colors"
          >
            Close Breakdown
          </button>
        </div>

      </div>
    </div>
  )
}
