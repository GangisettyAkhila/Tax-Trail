import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWallet } from '@txnlab/use-wallet-react'
import { useSnackbar } from 'notistack'
import { 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  Download, 
  Eye, 
  ArrowRight, 
  FileText, 
  FileSpreadsheet, 
  CheckSquare, 
  Square,
  Search,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  AlertCircle,
  Lock,
  CreditCard,
  Clock,
  Wallet
} from 'lucide-react'

import { WalletGuard } from '../components/WalletGuard'
import { VerificationDetailsModal } from '../components/Verification/VerificationDetailsModal'
import { PaymentModal } from '../components/x402/PaymentModal'
import { BlockchainProofSuccessModal } from '../components/Proofs/BlockchainProofSuccessModal'
import { API_BASE, formatApiError } from '../utils/apiClient'

interface VerificationRecord {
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

interface UnmatchedTransaction {
  id: string
  statement_id: string
  transaction_date: string
  description: string
  amount: number
  transaction_type: string
  verification_status: string
}

interface PaymentDetails {
  payment_id: string
  wallet_address: string
  dataset_hash: string
  tx_id: string
  amount_paid_algo: number
  timestamp: string
}

export const VerifyPage: React.FC = () => {
  const navigate = useNavigate()
  const { activeAccount } = useWallet()
  const { enqueueSnackbar } = useSnackbar()

  const [summary, setSummary] = useState({
    total_receipts: 0,
    total_transactions: 0,
    verified_count: 0,
    review_required_count: 0,
    unverified_count: 0,
    unverified_bank_transactions_count: 0,
    match_percentage: 0.0,
    records: [] as VerificationRecord[],
    unmatched_bank_transactions: [] as UnmatchedTransaction[],
    payment_details: null as PaymentDetails | null
  })

  const [isLoading, setIsLoading] = useState(false)
  const [isGeneratingProof, setIsGeneratingProof] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [selectedReceiptIds, setSelectedReceiptIds] = useState<string[]>([])
  const [viewingRecord, setViewingRecord] = useState<VerificationRecord | null>(null)
  const [activeTab, setActiveTab] = useState<'RECEIPTS' | 'UNMATCHED_BANK'>('RECEIPTS')

  // x402 Payment Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [x402Metadata, setX402Metadata] = useState<any>(null)
  const [pendingAction, setPendingAction] = useState<((txId: string) => Promise<void>) | null>(null)

  // Blockchain Proof Success Modal State
  const [isProofSuccessModalOpen, setIsProofSuccessModalOpen] = useState(false)
  const [generatedProof, setGeneratedProof] = useState<any>(null)

  const isWalletConnected = Boolean(activeAccount?.address)

  const fetchVerificationSummary = async () => {
    if (!activeAccount?.address) return
    setIsLoading(true)
    try {
      const addr = encodeURIComponent(activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/verify/summary?wallet_address=${addr}`)
      if (res.ok) {
        const data = await res.json()
        setSummary(data)
      } else {
        const err = await res.json()
        enqueueSnackbar(formatApiError(err), { variant: 'error' })
      }
    } catch (e: any) {
      console.error('Error fetching verification summary:', e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchVerificationSummary()
  }, [activeAccount?.address])

  // Generate Blockchain Proof handler
  const handleGenerateBlockchainProof = async () => {
    if (!isWalletConnected) {
      enqueueSnackbar('Connect your Algorand wallet to generate blockchain proof.', { variant: 'warning' })
      return
    }

    setIsGeneratingProof(true)
    try {
      const res = await fetch(`${API_BASE}/api/v1/proofs/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet_address: activeAccount!.address })
      })

      if (res.ok) {
        const proofData = await res.json()
        setGeneratedProof(proofData)
        setIsProofSuccessModalOpen(true)
        enqueueSnackbar('Blockchain Proof generated successfully!', { variant: 'success' })
      } else {
        const err = await res.json()
        throw new Error(err.detail || 'Proof generation failed')
      }
    } catch (e: any) {
      enqueueSnackbar(e.message || 'Failed to generate blockchain proof', { variant: 'error' })
    } finally {
      setIsGeneratingProof(false)
    }
  }

  // Execute verification engine strictly after confirmed payment
  const executeVerificationEngine = async (actionEndpoint: string, bodyPayload?: any) => {
    if (!activeAccount?.address) return
    setIsLoading(true)
    try {
      const addr = encodeURIComponent(activeAccount.address)
      const fetchOpts: RequestInit = bodyPayload ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      } : { method: 'POST' }

      const res = await fetch(`${API_BASE}/api/v1/verify/${actionEndpoint}?wallet_address=${addr}`, fetchOpts)
      if (res.ok) {
        const data = await res.json()
        setSummary(data)
        enqueueSnackbar('Verification completed successfully!', { variant: 'success' })
      } else {
        const err = await res.json()
        throw new Error(err.detail || 'Verification execution failed')
      }
    } catch (e: any) {
      enqueueSnackbar(e.message || 'Verification error', { variant: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  // Trigger action with mandatory x402 payment check
  const triggerGatedVerificationAction = async (actionEndpoint: string, bodyPayload?: any) => {
    if (!isWalletConnected) {
      enqueueSnackbar('Connect your Algorand wallet to perform verification actions.', { variant: 'warning' })
      return
    }

    setIsLoading(true)
    try {
      const addr = encodeURIComponent(activeAccount!.address)
      
      // Check payment status first
      const statusRes = await fetch(`${API_BASE}/api/v1/x402/payment-status?wallet_address=${addr}`)
      const statusData = await statusRes.json()

      if (statusData.is_paid) {
        // Payment already confirmed for current dataset hash -> execute directly
        await executeVerificationEngine(actionEndpoint, bodyPayload)
      } else {
        // Payment required -> open x402 payment modal
        setX402Metadata({
          dataset_hash: statusData.dataset_hash,
          price_algo: statusData.price_algo || 0.10,
          price_microalgos: (statusData.price_algo || 0.10) * 1_000_000,
          receiver_address: statusData.receiver_address,
          payment_id: `pay_${Date.now()}`,
          verification_count: summary.total_receipts || 10,
          cost_per_item: (statusData.price_algo || 0.10) / (summary.total_receipts || 10)
        })
        setPendingAction(() => async () => {
          await executeVerificationEngine(actionEndpoint, bodyPayload)
        })
        setIsPaymentModalOpen(true)
      }
    } catch (e: any) {
      enqueueSnackbar('Failed to check x402 payment status', { variant: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRunVerification = () => triggerGatedVerificationAction('run')
  const handleVerifyAll = () => triggerGatedVerificationAction('verify-all')
  const handleVerifySelected = () => triggerGatedVerificationAction('verify-selected', selectedReceiptIds)

  const handleSingleMarkVerified = async (receiptId: string) => {
    await triggerGatedVerificationAction('verify-selected', [receiptId])
    setViewingRecord(null)
  }

  const handleExportReport = () => {
    if (!isWalletConnected) return
    const addr = encodeURIComponent(activeAccount!.address)
    window.open(`${API_BASE}/api/v1/verify/export?wallet_address=${addr}`, '_blank')
    enqueueSnackbar('Downloading verification audit report...', { variant: 'info' })
  }

  const toggleSelectRecord = (receiptId: string) => {
    setSelectedReceiptIds(prev => 
      prev.includes(receiptId) ? prev.filter(id => id !== receiptId) : [...prev, receiptId]
    )
  }

  const toggleSelectAll = () => {
    if (selectedReceiptIds.length === summary.records.length) {
      setSelectedReceiptIds([])
    } else {
      setSelectedReceiptIds(summary.records.map(r => r.receipt_id))
    }
  }

  const filteredRecords = summary.records.filter(r => {
    const matchesSearch = r.receipt_merchant.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (r.matched_description && r.matched_description.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const filteredUnmatchedTxs = (summary.unmatched_bank_transactions || []).filter(tx =>
    tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.transaction_date.includes(searchTerm)
  )

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'VERIFIED':
        return (
          <span className="uppercase font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1 w-fit">
            <CheckCircle2 className="w-3 h-3" /> VERIFIED
          </span>
        )
      case 'REVIEW_REQUIRED':
        return (
          <span className="uppercase font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1 w-fit">
            <AlertTriangle className="w-3 h-3" /> REVIEW REQUIRED
          </span>
        )
      default:
        return (
          <span className="uppercase font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center gap-1 w-fit">
            <XCircle className="w-3 h-3" /> UNVERIFIED
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#14B8A6]" />
          Transaction Verification Dashboard
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Automated cross-matching of uploaded receipts against bank statement records protected by Algorand x402 payments.
        </p>
      </div>

      <WalletGuard featureName="verification engine">
        
        {/* Verification Summary Cards (7 Cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          
          <div className="p-3 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="p-2 bg-teal-500/10 text-[#14B8A6] rounded-xl border border-[#14B8A6]/20">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Total Receipts</span>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{summary.total_receipts}</p>
            </div>
          </div>

          <div className="p-3 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-xl border border-indigo-500/20">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Bank Txs</span>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{summary.total_transactions}</p>
            </div>
          </div>

          <div className="p-3 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Verified Receipts</span>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{summary.verified_count}</p>
            </div>
          </div>

          <div className="p-3 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Review Req.</span>
              <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{summary.review_required_count}</p>
            </div>
          </div>

          <div className="p-3 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="p-2 bg-rose-500/10 text-rose-500 rounded-xl border border-rose-500/20">
              <XCircle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Unverified Receipt</span>
              <p className="text-lg font-bold text-rose-600 dark:text-rose-400">{summary.unverified_count}</p>
            </div>
          </div>

          <div className="p-3 bg-white dark:bg-slate-900/80 rounded-2xl border border-rose-500/30 shadow-sm flex items-center gap-3">
            <div className="p-2 bg-rose-500/10 text-rose-500 rounded-xl border border-rose-500/20">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Unmatched Txs</span>
              <p className="text-lg font-bold text-rose-600 dark:text-rose-400">{summary.unverified_bank_transactions_count}</p>
            </div>
          </div>

          <div className="p-3 bg-gradient-to-br from-teal-500/10 to-emerald-500/10 rounded-2xl border border-[#14B8A6]/30 shadow-sm flex items-center gap-3">
            <div className="p-2 bg-[#14B8A6] text-white rounded-xl shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">Overall Match Rate</span>
              <p className="text-lg font-bold text-[#14B8A6] font-mono">{summary.match_percentage}%</p>
            </div>
          </div>

        </div>

        {/* Verification Payment Details Section */}
        {summary.payment_details && (
          <div className="p-4 bg-slate-900/90 dark:bg-slate-900 text-white rounded-2xl border border-teal-500/40 shadow-md space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#14B8A6] flex items-center gap-2 uppercase tracking-wider font-mono">
                <Lock className="w-4 h-4" /> Verification Payment Details (x402 Unlocked)
              </h3>
              <span className="text-[10px] font-mono bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded border border-teal-500/30">
                0.10 ALGO PAID
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs pt-1">
              <div>
                <span className="text-slate-400 text-[10px] block font-mono">Payment ID</span>
                <span className="font-mono text-slate-200">{summary.payment_details.payment_id.slice(0, 8)}...</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block font-mono">Wallet Address</span>
                <span className="font-mono text-slate-200">{summary.payment_details.wallet_address.slice(0, 8)}...</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block font-mono">Payment TX ID</span>
                <span className="font-mono text-[#14B8A6] font-bold">{summary.payment_details.tx_id.slice(0, 14)}...</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block font-mono">Amount Paid</span>
                <span className="font-mono font-bold text-emerald-400">{summary.payment_details.amount_paid_algo.toFixed(2)} ALGO</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block font-mono">Payment Time</span>
                <span className="font-mono text-slate-300">{new Date(summary.payment_details.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Workflow Guidance Progress Tracker */}
        <div className="space-y-3">
          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider font-mono">
                Verification Workflow Progress
              </h3>
              <span className="text-[10px] font-mono font-bold text-[#14B8A6] bg-teal-500/10 px-2 py-0.5 rounded">
                Step 3 of 5 Active
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-semibold space-y-1">
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Upload Receipts</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-semibold space-y-1">
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Upload Statement</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-teal-500/10 border-2 border-[#14B8A6] text-[#14B8A6] font-bold space-y-1">
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  {summary.verified_count > 0 ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <span className="w-4 h-4 rounded-full bg-[#14B8A6] text-white text-[10px] flex items-center justify-center">3</span>}
                  <span>Verify Records</span>
                </div>
              </div>

              <div 
                onClick={handleGenerateBlockchainProof}
                className="p-2.5 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold space-y-1 cursor-pointer hover:border-[#14B8A6] hover:text-[#14B8A6] transition-colors"
              >
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  <span className="w-4 h-4 rounded-full bg-[#14B8A6] text-white text-[10px] flex items-center justify-center font-bold">4</span>
                  <span>Generate Proof</span>
                </div>
              </div>

              <div 
                onClick={() => navigate('/proofs')}
                className="p-2.5 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold space-y-1 cursor-pointer hover:border-[#14B8A6] hover:text-[#14B8A6] transition-colors"
              >
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  <span className="w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-[10px] flex items-center justify-center font-bold">5</span>
                  <span>Proof Vault</span>
                </div>
              </div>
            </div>
          </div>

          {/* Success Banner & Generate Blockchain Proof CTA */}
          {summary.total_receipts > 0 && (
            <div className="p-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-500 text-white rounded-xl shadow-sm">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Transaction Verification Completed</span>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      {summary.verified_count} Verified Receipts • {summary.unverified_bank_transactions_count} Unmatched Bank Txs
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    Overall Verification Rate: <span className="font-mono font-bold text-[#14B8A6]">{summary.match_percentage}%</span> ({summary.verified_count} of {summary.total_receipts + summary.unverified_bank_transactions_count} total records verified).
                  </p>
                </div>
              </div>

              <button
                onClick={handleGenerateBlockchainProof}
                disabled={isGeneratingProof || !isWalletConnected}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#14B8A6] hover:bg-[#0f9688] disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {isGeneratingProof ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>Generate Blockchain Proof</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Toolbar & Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setActiveTab('RECEIPTS')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'RECEIPTS'
                    ? 'bg-white dark:bg-slate-900 text-[#14B8A6] shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Receipt Verification ({summary.records.length})
              </button>
              <button
                onClick={() => setActiveTab('UNMATCHED_BANK')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'UNMATCHED_BANK'
                    ? 'bg-white dark:bg-slate-900 text-rose-500 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span>Unmatched Bank Txs</span>
                <span className="px-1.5 py-0.2 bg-rose-500/10 text-rose-500 rounded-md text-[10px] font-mono">
                  {summary.unverified_bank_transactions_count}
                </span>
              </button>
            </div>

            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            
            {activeTab === 'RECEIPTS' && selectedReceiptIds.length > 0 && (
              <button
                onClick={handleVerifySelected}
                disabled={!isWalletConnected || isLoading}
                title={!isWalletConnected ? "Connect wallet to verify selected records" : "Verify selected records with x402 payment"}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
              >
                <CheckSquare className="w-3.5 h-3.5" /> Verify Selected ({selectedReceiptIds.length})
              </button>
            )}

            {activeTab === 'RECEIPTS' && (
              <button
                onClick={handleVerifyAll}
                disabled={!isWalletConnected || isLoading}
                title={!isWalletConnected ? "Connect wallet to run verification" : "Verify all records with x402 payment"}
                className="px-3 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-40 disabled:cursor-not-allowed border border-emerald-500/20 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Verify All
              </button>
            )}

            <button
              onClick={handleRunVerification}
              disabled={!isWalletConnected || isLoading}
              title={!isWalletConnected ? "Connect wallet to run verification engine" : "Re-run verification engine with x402 payment"}
              className="px-3 py-1.5 bg-[#14B8A6] hover:bg-[#0f9688] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Re-run Engine
            </button>

            <button
              onClick={handleExportReport}
              disabled={!isWalletConnected}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Report
            </button>

          </div>

        </div>

        {/* Tab 1: Receipt Verification Table */}
        {activeTab === 'RECEIPTS' && (
          <div className="bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            {filteredRecords.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-12 h-12 bg-teal-500/10 text-[#14B8A6] rounded-2xl flex items-center justify-center mx-auto border border-[#14B8A6]/20">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-1 max-w-sm mx-auto">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Verification Records Found</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click "Re-run Engine" to match uploaded receipts against bank statements.
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-mono border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-3 w-8">
                        <button onClick={toggleSelectAll} className="text-slate-400 hover:text-slate-600">
                          {selectedReceiptIds.length === summary.records.length ? <CheckSquare className="w-4 h-4 text-[#14B8A6]" /> : <Square className="w-4 h-4" />}
                        </button>
                      </th>
                      <th className="px-4 py-3">Receipt ID</th>
                      <th className="px-4 py-3">Merchant</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Receipt Date</th>
                      <th className="px-4 py-3">Matched Transaction</th>
                      <th className="px-4 py-3">Verification Status</th>
                      <th className="px-4 py-3">Confidence Score</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {filteredRecords.map((r) => {
                      const isSelected = selectedReceiptIds.includes(r.receipt_id)
                      return (
                        <tr key={r.id} className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors ${isSelected ? 'bg-teal-500/5' : ''}`}>
                          <td className="px-4 py-3.5">
                            <button onClick={() => toggleSelectRecord(r.receipt_id)} className="text-slate-400 hover:text-slate-600">
                              {isSelected ? <CheckSquare className="w-4 h-4 text-[#14B8A6]" /> : <Square className="w-4 h-4" />}
                            </button>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            {r.receipt_id.slice(0, 8)}...
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                            {r.receipt_merchant}
                          </td>
                          <td className="px-4 py-3.5 font-bold text-[#14B8A6]">
                            ${r.receipt_amount.toFixed(2)}
                          </td>
                          <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 font-mono">
                            {r.receipt_date}
                          </td>
                          <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300 max-w-xs truncate">
                            {r.matched_description ? (
                              <div>
                                <span className="font-semibold">{r.matched_description}</span>
                                <span className="text-[10px] font-mono text-slate-400 block">${r.matched_amount?.toFixed(2)} • {r.matched_date}</span>
                              </div>
                            ) : (
                              <span className="text-rose-400 italic text-[11px]">No transaction match</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            {renderStatusBadge(r.status)}
                          </td>
                          <td className="px-4 py-3.5 font-mono font-bold">
                            <span className={r.confidence_score >= 90 ? 'text-emerald-500' : r.confidence_score >= 70 ? 'text-amber-500' : 'text-rose-500'}>
                              {r.confidence_score}%
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <button
                              onClick={() => setViewingRecord(r)}
                              className="p-1.5 text-slate-400 hover:text-[#14B8A6] hover:bg-teal-500/10 rounded-lg transition-colors inline-flex items-center gap-1 text-xs font-semibold"
                              title="View Verification Breakdown"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Unmatched Bank Transactions Table */}
        {activeTab === 'UNMATCHED_BANK' && (
          <div className="bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden space-y-3 p-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Unmatched Bank Statement Transactions</span>
                  <span className="px-2 py-0.5 bg-rose-500/10 text-rose-500 rounded-full font-mono text-[10px] border border-rose-500/20 font-bold">
                    {summary.unverified_bank_transactions_count} Unmatched
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Bank statement entries that do not have a corresponding uploaded receipt record.
                </p>
              </div>
            </div>

            {filteredUnmatchedTxs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No unmatched bank statement transactions found! All bank records have been verified against uploaded receipts.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-mono border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-2.5">Tx Date</th>
                      <th className="px-4 py-2.5">Bank Description</th>
                      <th className="px-4 py-2.5">Amount</th>
                      <th className="px-4 py-2.5">Tx Type</th>
                      <th className="px-4 py-2.5">Verification Status</th>
                      <th className="px-4 py-2.5">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {filteredUnmatchedTxs.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-400">{tx.transaction_date}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{tx.description}</td>
                        <td className={`px-4 py-3 font-bold ${tx.transaction_type === 'DEBIT' ? 'text-rose-500' : 'text-emerald-500'}`}>
                          {tx.transaction_type === 'DEBIT' ? '-' : '+'}${tx.amount.toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                            tx.transaction_type === 'DEBIT'
                              ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                              : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                          }`}>
                            {tx.transaction_type === 'DEBIT' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownLeft className="w-3 h-3" />}
                            {tx.transaction_type}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="uppercase font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20">
                            UNMATCHED
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-[11px] italic">
                          No matching receipt uploaded
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </WalletGuard>

      {/* Verification Breakdown Modal */}
      <VerificationDetailsModal
        record={viewingRecord}
        onClose={() => setViewingRecord(null)}
        onMarkVerified={handleSingleMarkVerified}
      />

      {/* Algorand x402 Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false)
          setPendingAction(null)
          enqueueSnackbar('Verification cancelled. Successful x402 payment required.', { variant: 'warning' })
        }}
        metadata={x402Metadata}
        onPaymentSuccess={async (confirmedTxId, walletType) => {
          if (pendingAction) {
            await pendingAction(confirmedTxId)
            setPendingAction(null)
          }
        }}
      />

      {/* Blockchain Proof Success Modal */}
      <BlockchainProofSuccessModal
        isOpen={isProofSuccessModalOpen}
        proof={generatedProof}
        onClose={() => setIsProofSuccessModalOpen(false)}
      />
    </div>
  )
}
