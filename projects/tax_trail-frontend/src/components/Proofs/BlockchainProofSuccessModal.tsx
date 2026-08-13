import React from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, ShieldCheck, Copy, ArrowRight, X, ExternalLink, Sparkles } from 'lucide-react'
import { useSnackbar } from 'notistack'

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
  created_at: string
}

interface BlockchainProofSuccessModalProps {
  isOpen: boolean
  proof: Proof | null
  onClose: () => void
}

export const BlockchainProofSuccessModal: React.FC<BlockchainProofSuccessModalProps> = ({
  isOpen,
  proof,
  onClose
}) => {
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  if (!isOpen || !proof) return null

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    enqueueSnackbar(`${label} copied!`, { variant: 'success' })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500 text-white rounded-xl shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Blockchain Proof Generated</h2>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Algorand TestNet Confirmation</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          
          <div className="py-2 text-center space-y-2">
            <div className="w-14 h-14 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto border border-emerald-500/20 shadow-sm animate-bounce-short">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              ✓ Blockchain Proof Successfully Generated
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your verified transaction records have been hashed and anchored onto the Algorand blockchain.
            </p>
          </div>

          {/* Proof Summary Cards */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-0.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase">Proof Status</span>
              <p className="font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase">{proof.status}</p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-0.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase">Hash Algorithm</span>
              <p className="font-bold text-slate-800 dark:text-slate-200 font-mono">{proof.hash_algorithm}</p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-0.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase">Network</span>
              <p className="font-bold text-[#14B8A6] font-mono">{proof.network}</p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-0.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase">Verified Records</span>
              <p className="font-bold text-slate-800 dark:text-slate-200 font-mono">{proof.record_count} Records</p>
            </div>
          </div>

          {/* Transaction ID & Hash Badges */}
          <div className="p-3 bg-slate-900 text-white rounded-xl border border-slate-800 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-mono text-[10px] uppercase">Transaction ID</span>
              <button onClick={() => handleCopy(proof.tx_id, 'Transaction ID')} className="text-[#14B8A6] font-mono text-[10px] hover:underline">
                Copy Tx ID
              </button>
            </div>
            <p className="font-mono text-[11px] text-[#14B8A6] font-bold break-all">{proof.tx_id}</p>

            <div className="flex items-center justify-between pt-1 border-t border-slate-800">
              <span className="text-slate-400 font-mono text-[10px] uppercase">SHA-256 Hash</span>
              <button onClick={() => handleCopy(proof.proof_hash, 'SHA-256 Hash')} className="text-teal-400 font-mono text-[10px] hover:underline">
                Copy Hash
              </button>
            </div>
            <p className="font-mono text-[10px] text-slate-300 break-all">{proof.proof_hash}</p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopy(proof.proof_hash, 'SHA-256 Proof Hash')}
              className="px-3 py-1.5 bg-slate-200/60 dark:bg-slate-700/60 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold"
            >
              Copy Hash
            </button>

            <button
              onClick={() => handleCopy(proof.tx_id, 'Transaction ID')}
              className="px-3 py-1.5 bg-slate-200/60 dark:bg-slate-700/60 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold"
            >
              Copy Tx ID
            </button>
          </div>

          <button
            onClick={() => {
              onClose()
              navigate('/proofs')
            }}
            className="px-5 py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
          >
            <span>Proceed to Proof Vault</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  )
}
