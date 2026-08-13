import React, { useState, useEffect } from 'react'
import { useWallet } from '@txnlab/use-wallet-react'
import { useSnackbar } from 'notistack'
import { 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Download, 
  Eye, 
  Copy, 
  Search, 
  Sparkles, 
  FileText, 
  Lock,
  Layers,
  ArrowUpRight,
  RefreshCw
} from 'lucide-react'

import { WalletGuard } from '../components/WalletGuard'
import { ProofDetailsModal } from '../components/Proofs/ProofDetailsModal'
import { API_BASE, formatApiError } from '../utils/apiClient'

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

export const ProofVaultPage: React.FC = () => {
  const { activeAccount } = useWallet()
  const { enqueueSnackbar } = useSnackbar()

  const [summary, setSummary] = useState({
    total_proofs: 0,
    latest_proof_status: 'None',
    total_verified_records: 0,
    blockchain_transactions_count: 0,
    proofs: [] as Proof[]
  })

  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [viewingProof, setViewingProof] = useState<Proof | null>(null)

  const fetchProofsSummary = async () => {
    if (!activeAccount?.address) return
    setIsLoading(true)
    try {
      const addr = encodeURIComponent(activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/proofs/summary?wallet_address=${addr}`)
      if (res.ok) {
        const data = await res.json()
        setSummary(data)
      } else {
        const err = await res.json()
        enqueueSnackbar(formatApiError(err), { variant: 'error' })
      }
    } catch (e: any) {
      console.error('Error fetching proof vault summary:', e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchProofsSummary()
  }, [activeAccount?.address])

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    enqueueSnackbar(`${label} copied to clipboard!`, { variant: 'success' })
  }

  const handleExportPDF = (proofId: string) => {
    window.open(`${API_BASE}/api/v1/proofs/${proofId}/export`, '_blank')
    enqueueSnackbar('Downloading proof audit certificate PDF...', { variant: 'info' })
  }

  const filteredProofs = summary.proofs.filter(p =>
    p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.proof_hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.tx_id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#14B8A6]" />
            Blockchain Proof Vault
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Immutable cryptographic records of transaction verification anchored on the Algorand blockchain.
          </p>
        </div>

        <button
          onClick={fetchProofsSummary}
          className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 self-start sm:self-auto border border-slate-200 dark:border-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh Vault
        </button>
      </div>

      <WalletGuard featureName="proof vault">
        
        {/* Dashboard Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="p-2.5 bg-teal-500/10 text-[#14B8A6] rounded-xl border border-[#14B8A6]/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Total Proofs</span>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{summary.total_proofs}</p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Latest Proof Status</span>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{summary.latest_proof_status}</p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 text-indigo-500 rounded-xl border border-indigo-500/20">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Total Verified Records</span>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{summary.total_verified_records}</p>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-br from-teal-500/10 to-emerald-500/10 rounded-2xl border border-[#14B8A6]/30 shadow-sm flex items-center gap-3">
            <div className="p-2.5 bg-[#14B8A6] text-white rounded-xl shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Algorand Transactions</span>
              <p className="text-xl font-bold text-[#14B8A6] font-mono">{summary.blockchain_transactions_count}</p>
            </div>
          </div>

        </div>

        {/* Toolbar & Search */}
        <div className="flex items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Proof ID, SHA-256 Hash, or Tx ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Proof Vault Table */}
        <div className="bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          {filteredProofs.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="w-12 h-12 bg-teal-500/10 text-[#14B8A6] rounded-2xl flex items-center justify-center mx-auto border border-[#14B8A6]/20">
                <Lock className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Blockchain Proofs Found</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Verify your transactions in the Verification module, then click "Generate Blockchain Proof" to anchor your audit trail.
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-mono border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Proof ID</th>
                    <th className="px-4 py-3">Created Date</th>
                    <th className="px-4 py-3">Records Included</th>
                    <th className="px-4 py-3">SHA-256 Hash</th>
                    <th className="px-4 py-3">Transaction ID</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredProofs.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-900 dark:text-white">
                        {p.id}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 font-mono">
                        {new Date(p.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-emerald-600 dark:text-emerald-400">
                        {p.record_count} Records
                      </td>
                      <td className="px-4 py-3.5 max-w-xs truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <span>{p.proof_hash.slice(0, 14)}...</span>
                          <button onClick={() => handleCopy(p.proof_hash, 'SHA-256 Hash')} className="text-slate-400 hover:text-[#14B8A6]">
                            <Copy className="w-3 h-3" />
                          </button>
                        </span>
                      </td>
                      <td className="px-4 py-3.5 max-w-xs truncate font-mono text-[11px] text-[#14B8A6] font-bold">
                        <span className="flex items-center gap-1">
                          <span>{p.tx_id.slice(0, 14)}...</span>
                          <button onClick={() => handleCopy(p.tx_id, 'Transaction ID')} className="text-slate-400 hover:text-[#14B8A6]">
                            <Copy className="w-3 h-3" />
                          </button>
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="uppercase font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3" /> {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-1">
                        <button
                          onClick={() => setViewingProof(p)}
                          className="p-1.5 text-slate-400 hover:text-[#14B8A6] hover:bg-teal-500/10 rounded-lg transition-colors inline-flex items-center gap-1 text-xs font-semibold"
                          title="View Proof Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleExportPDF(p.id)}
                          className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-indigo-500/10 rounded-lg transition-colors inline-flex items-center gap-1 text-xs font-semibold"
                          title="Export PDF Audit Certificate"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </WalletGuard>

      {/* Proof Details Modal */}
      <ProofDetailsModal
        proof={viewingProof}
        onClose={() => setViewingProof(null)}
      />

    </div>
  )
}
