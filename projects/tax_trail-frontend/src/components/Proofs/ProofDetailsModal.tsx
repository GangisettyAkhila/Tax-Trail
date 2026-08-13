import React from 'react'
import { X, ShieldCheck, Copy, Download, ExternalLink, Hash, CheckCircle2, Lock, FileText } from 'lucide-react'
import { useSnackbar } from 'notistack'
import { API_BASE } from '../../utils/apiClient'

interface Proof {
  id: string
  wallet_address: string
  proof_hash: string
  hash_algorithm: string
  tx_id: string
  round_number: number
  network: string
  status: string
  record_count: number
  canonical_payload?: string
  created_at: string
}

interface ProofDetailsModalProps {
  proof: Proof | null
  onClose: () => void
}

export const ProofDetailsModal: React.FC<ProofDetailsModalProps> = ({ proof, onClose }) => {
  const { enqueueSnackbar } = useSnackbar()

  if (!proof) return null

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    enqueueSnackbar(`${label} copied to clipboard!`, { variant: 'success' })
  }

  const handleExportPDF = () => {
    window.open(`${API_BASE}/api/v1/proofs/${proof.id}/export`, '_blank')
    enqueueSnackbar('Downloading PDF proof audit certificate...', { variant: 'info' })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-teal-500/10 via-emerald-500/5 to-transparent border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#14B8A6] text-white rounded-2xl shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Algorand Blockchain Proof Certificate</span>
                <span className="text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  {proof.status.toUpperCase()}
                </span>
              </h2>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                ID: {proof.id}
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-5 overflow-y-auto">
          
          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Hash Algorithm</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">{proof.hash_algorithm}</span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Network</span>
              <span className="font-bold text-[#14B8A6] font-mono">{proof.network}</span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Block Round Number</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">#{proof.round_number}</span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Records Included</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">{proof.record_count} Verified Records</span>
            </div>

          </div>

          {/* Cryptographic Hash Card */}
          <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono uppercase text-[10px]">SHA-256 Merkle Proof Hash</span>
              <button
                onClick={() => handleCopy(proof.proof_hash, 'SHA-256 Proof Hash')}
                className="text-[#14B8A6] hover:text-teal-300 font-mono text-[10px] flex items-center gap-1"
              >
                <Copy className="w-3 h-3" /> Copy Hash
              </button>
            </div>
            <p className="font-mono text-xs text-[#14B8A6] break-all leading-relaxed bg-slate-950/80 p-2.5 rounded-xl border border-teal-500/20">
              {proof.proof_hash}
            </p>
          </div>

          {/* Algorand Transaction ID Card */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono uppercase text-[10px]">Algorand TestNet Transaction ID</span>
              <button
                onClick={() => handleCopy(proof.tx_id, 'Algorand Transaction ID')}
                className="text-[#14B8A6] hover:text-teal-600 font-mono text-[10px] flex items-center gap-1"
              >
                <Copy className="w-3 h-3" /> Copy Tx ID
              </button>
            </div>
            <p className="font-mono text-xs text-slate-900 dark:text-white font-bold break-all">
              {proof.tx_id}
            </p>
          </div>

          {/* Wallet & Timestamp Info */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-800 text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-[10px] font-mono">Sender Wallet:</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">{proof.wallet_address}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-[10px] font-mono">Timestamp:</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">{new Date(proof.created_at).toLocaleString()}</span>
            </div>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopy(proof.proof_hash, 'SHA-256 Proof Hash')}
              className="px-3 py-1.5 bg-slate-200/60 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" /> Copy Hash
            </button>

            <button
              onClick={() => handleCopy(proof.tx_id, 'Transaction ID')}
              className="px-3 py-1.5 bg-slate-200/60 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" /> Copy Tx ID
            </button>
          </div>

          <button
            onClick={handleExportPDF}
            className="px-4 py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export Proof PDF
          </button>
        </div>

      </div>
    </div>
  )
}
