import React from 'react'
import { X, Hash, Store, Calendar, DollarSign, Tag, FileText, CheckCircle2, Copy } from 'lucide-react'
import { useSnackbar } from 'notistack'

interface ViewReceiptModalProps {
  receipt: any | null
  onClose: () => void
}

export const ViewReceiptModal: React.FC<ViewReceiptModalProps> = ({ receipt, onClose }) => {
  const { enqueueSnackbar } = useSnackbar()

  if (!receipt) return null

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    enqueueSnackbar(`${label} copied to clipboard`, { variant: 'info' })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-scale-in">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#14B8A6]" />
            Receipt Details
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          
          {/* Status Banner */}
          <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Receipt Status</span>
            <span className="uppercase font-mono font-bold text-[10px] px-2.5 py-1 rounded-full bg-teal-500/10 text-[#14B8A6] border border-[#14B8A6]/20">
              {receipt.status}
            </span>
          </div>

          {/* Amount & Merchant Grid */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
            <div>
              <span className="text-slate-400 font-medium block">Merchant</span>
              <span className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 block truncate">
                {receipt.merchant_name}
              </span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block">Amount</span>
              <span className="text-sm font-bold text-[#14B8A6] mt-0.5 block">
                ${receipt.amount.toFixed(2)} {receipt.currency}
              </span>
            </div>
          </div>

          {/* Info Rows */}
          <div className="space-y-2">
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Purchase Date
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{receipt.purchase_date}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-400" /> Category
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{receipt.category}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                Receipt ID
              </span>
              <span className="font-mono text-[10px] text-slate-600 dark:text-slate-400">{receipt.id}</span>
            </div>
          </div>

          {/* SHA-256 Hash */}
          <div className="space-y-1 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-[#14B8A6]" /> SHA-256 Fingerprint Hash
              </span>
              <button
                onClick={() => copyToClipboard(receipt.receipt_hash, 'Hash')}
                className="text-[#14B8A6] hover:underline flex items-center gap-1 text-[10px]"
              >
                <Copy className="w-3 h-3" /> Copy
              </button>
            </div>
            <p className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 break-all">
              {receipt.receipt_hash}
            </p>
          </div>

          {/* Notes if present */}
          {receipt.notes && (
            <div className="pt-2">
              <span className="text-slate-500 dark:text-slate-400 font-medium block mb-1">Notes</span>
              <p className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/50 dark:border-slate-800/50 text-slate-700 dark:text-slate-300">
                {receipt.notes}
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
