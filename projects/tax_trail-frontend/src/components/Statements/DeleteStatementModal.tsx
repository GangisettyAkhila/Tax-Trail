import React from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'

interface DeleteStatementModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
  statementBank: string
  isDeleting: boolean
}

export const DeleteStatementModal: React.FC<DeleteStatementModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  statementBank,
  isDeleting
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full shadow-2xl overflow-hidden p-6 text-center space-y-4">
        
        <div className="w-12 h-12 bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center mx-auto border border-rose-500/20">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Delete Bank Statement?</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Are you sure you want to delete statement for <span className="font-semibold text-slate-800 dark:text-slate-200">"{statementBank}"</span>? All associated transactions will be removed.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Delete Statement</span>
          </button>
        </div>

      </div>
    </div>
  )
}
