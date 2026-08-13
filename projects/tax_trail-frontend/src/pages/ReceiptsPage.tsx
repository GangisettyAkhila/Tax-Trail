import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWallet } from '@txnlab/use-wallet-react'
import { useSnackbar } from 'notistack'
import { 
  FileText, 
  PlusCircle, 
  UploadCloud, 
  FileSpreadsheet, 
  Eye, 
  Edit3, 
  Trash2, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  Search,
  RefreshCw,
  Sparkles,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
  Lock
} from 'lucide-react'

import { WalletGuard } from '../components/WalletGuard'
import { ReceiptModal } from '../components/Receipts/ReceiptModal'
import { ViewReceiptModal } from '../components/Receipts/ViewReceiptModal'
import { DeleteReceiptModal } from '../components/Receipts/DeleteReceiptModal'
import { UploadReceiptModal } from '../components/Receipts/UploadReceiptModal'
import { CSVImportModal } from '../components/Receipts/CSVImportModal'
import { API_BASE, formatApiError } from '../utils/apiClient'

interface ReceiptItem {
  id: string
  wallet_address: string
  merchant_name: string
  amount: number
  currency: string
  purchase_date: string
  category: string
  notes?: string
  receipt_hash: string
  file_path?: string
  status: string
  created_at: string
  updated_at: string
}

export const ReceiptsPage: React.FC = () => {
  const navigate = useNavigate()
  const { activeAccount } = useWallet()
  const { enqueueSnackbar } = useSnackbar()

  // Data states
  const [receipts, setReceipts] = useState<ReceiptItem[]>([])
  const [metrics, setMetrics] = useState({
    total_receipts: 0,
    total_amount: 0.0,
    verified_receipts: 0,
    pending_receipts: 0
  })
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isUploadOpen, setIsUploadOpen] = useState(false)
  const [isCSVOpen, setIsCSVOpen] = useState(false)

  const [viewingReceipt, setViewingReceipt] = useState<ReceiptItem | null>(null)
  const [editingReceipt, setEditingReceipt] = useState<ReceiptItem | null>(null)
  const [deletingReceipt, setDeletingReceipt] = useState<ReceiptItem | null>(null)

  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch receipts and database metrics
  const fetchReceiptData = async () => {
    if (!activeAccount?.address) return
    setIsLoading(true)

    try {
      const addr = encodeURIComponent(activeAccount.address)
      const [listRes, metricsRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/receipts?wallet_address=${addr}`),
        fetch(`${API_BASE}/api/v1/receipts/metrics?wallet_address=${addr}`)
      ])

      if (listRes.ok) {
        const data = await listRes.json()
        setReceipts(data)
      }
      if (metricsRes.ok) {
        const m = await metricsRes.json()
        setMetrics(m)
      }
    } catch (e: any) {
      console.error('Error fetching receipts:', e)
      enqueueSnackbar(formatApiError(e), { variant: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchReceiptData()
  }, [activeAccount?.address])

  const handleActionClick = (actionFn: () => void) => {
    if (!activeAccount) {
      enqueueSnackbar('Connect wallet to continue.', { variant: 'warning' })
      return
    }
    actionFn()
  }

  const handleCreateSubmit = async (data: any) => {
    if (!activeAccount) return
    setIsSubmitting(true)
    try {
      const res = await fetch(`${API_BASE}/api/v1/receipts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          wallet_address: activeAccount.address
        })
      })

      if (res.ok) {
        enqueueSnackbar('Receipt created successfully!', { variant: 'success' })
        fetchReceiptData()
      } else {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to create receipt')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditSubmit = async (data: any) => {
    if (!activeAccount || !editingReceipt) return
    setIsSubmitting(true)
    try {
      const addr = encodeURIComponent(activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/receipts/${editingReceipt.id}?wallet_address=${addr}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (res.ok) {
        enqueueSnackbar('Receipt updated & hash regenerated!', { variant: 'success' })
        fetchReceiptData()
      } else {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to update receipt')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!activeAccount || !deletingReceipt) return
    setIsSubmitting(true)
    try {
      const addr = encodeURIComponent(activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/receipts/${deletingReceipt.id}?wallet_address=${addr}`, {
        method: 'DELETE'
      })

      if (res.ok) {
        enqueueSnackbar('Receipt deleted permanently', { variant: 'info' })
        setDeletingReceipt(null)
        fetchReceiptData()
      } else {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to delete receipt')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFileUpload = async (formData: FormData) => {
    if (!activeAccount) return
    setIsSubmitting(true)
    try {
      const res = await fetch(`${API_BASE}/api/v1/receipts/upload`, {
        method: 'POST',
        body: formData
      })

      if (res.ok) {
        enqueueSnackbar('Upload Success: Receipt Stored & Hash Generated!', { variant: 'success' })
        fetchReceiptData()
      } else {
        const err = await res.json()
        throw new Error(err.detail || 'Upload failed')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCSVImport = async (file: File) => {
    if (!activeAccount) throw new Error('Wallet required')
    setIsSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('wallet_address', activeAccount.address)

      const res = await fetch(`${API_BASE}/api/v1/receipts/import-csv`, {
        method: 'POST',
        body: formData
      })

      const result = await res.json()
      if (res.ok) {
        await fetchReceiptData()
        if (result.imported > 0) {
          enqueueSnackbar(`Successfully imported ${result.imported} receipts!`, { variant: 'success' })
        } else {
          enqueueSnackbar(`Import completed: 0 imported, ${result.failed} duplicates/failed`, { variant: 'info' })
        }
        return result
      } else {
        throw new Error(result.detail || 'CSV import failed')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  // Demo Data Management
  const handleLoadTestData = async () => {
    if (!activeAccount) return
    setIsLoading(true)
    const testItems = [
      { merchant_name: 'Walmart', amount: 150.00, purchase_date: '2026-08-05', category: 'Grocery', notes: 'Sample Test Data' },
      { merchant_name: 'Amazon', amount: 100.00, purchase_date: '2026-08-01', category: 'Shopping', notes: 'Sample Test Data' },
      { merchant_name: 'Uber', amount: 250.00, purchase_date: '2026-08-02', category: 'Travel & Transport', notes: 'Sample Test Data' },
      { merchant_name: 'Starbucks', amount: 50.00, purchase_date: '2026-08-03', category: 'Meals & Entertainment', notes: 'Sample Test Data' }
    ]

    try {
      for (const item of testItems) {
        await fetch(`${API_BASE}/api/v1/receipts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...item, wallet_address: activeAccount.address })
        })
      }
      enqueueSnackbar('Demo dataset loaded successfully!', { variant: 'success' })
      await fetchReceiptData()
    } catch (e) {
      enqueueSnackbar('Error loading demo data', { variant: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  // Requirement 4: Fix Sample Data Reset Bug (Returns UI to empty state immediately)
  const handleClearSampleData = async () => {
    if (!activeAccount) return
    setIsLoading(true)
    try {
      const addr = encodeURIComponent(activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/receipts/clear-sample?wallet_address=${addr}`, {
        method: 'DELETE'
      })

      if (res.ok) {
        enqueueSnackbar('Demo data removed. UI reset to empty state.', { variant: 'info' })
        setReceipts([])
        setMetrics({ total_receipts: 0, total_amount: 0.0, verified_receipts: 0, pending_receipts: 0 })
        await fetchReceiptData()
      } else {
        enqueueSnackbar('Failed to remove demo data', { variant: 'error' })
      }
    } catch (e) {
      enqueueSnackbar('Error removing demo data', { variant: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  const isDemoDataLoaded = receipts.some(r => 
    r.notes?.toLowerCase().includes('sample') || 
    r.notes?.toLowerCase().includes('test') ||
    ['walmart', 'amazon', 'uber', 'starbucks'].includes(r.merchant_name.toLowerCase())
  )

  const filteredReceipts = receipts.filter(r => {
    const matchesSearch = r.merchant_name.toLowerCase().includes(searchTerm.toLowerCase()) || r.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'ALL' || r.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Requirement 5: Support distinct status badges
  const renderStatusBadge = (status: string) => {
    const s = status.toUpperCase()
    switch (s) {
      case 'VERIFIED':
        return (
          <span className="uppercase font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            VERIFIED
          </span>
        )
      case 'MATCHED':
        return (
          <span className="uppercase font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
            MATCHED
          </span>
        )
      case 'ON-CHAIN':
        return (
          <span className="uppercase font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
            ON-CHAIN
          </span>
        )
      default:
        return (
          <span className="uppercase font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full bg-teal-500/10 text-[#14B8A6] border border-[#14B8A6]/20">
            UPLOADED
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#14B8A6]" />
          Receipt Management
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Add receipt records to generate tamper-proof SHA-256 fingerprint hashes on Algorand.
        </p>
      </div>

      {/* Shrunk Method Choice Cards */}
      <div className="p-4 bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <h2 className="text-xs font-bold text-slate-800 dark:text-slate-200">
          How would you like to add receipts?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          {/* Card 1: Add Receipt */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between space-y-2 hover:border-[#14B8A6]/40 transition-colors">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white">Add Receipt</span>
                <PlusCircle className="w-4 h-4 text-[#14B8A6]" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Manually enter receipt details.
              </p>
            </div>

            <button
              onClick={() => handleActionClick(() => setIsCreateOpen(true))}
              className="w-full py-1.5 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Add Receipt
            </button>
          </div>

          {/* Card 2: Upload Receipt */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between space-y-2 hover:border-slate-400 dark:hover:border-slate-600 transition-colors">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white">Upload Receipt</span>
                <UploadCloud className="w-4 h-4 text-slate-400" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Upload receipt image or PDF.
              </p>
            </div>

            <button
              onClick={() => handleActionClick(() => setIsUploadOpen(true))}
              className="w-full py-1.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-lg text-xs font-bold transition-all border border-slate-700 flex items-center justify-center gap-1.5"
            >
              <UploadCloud className="w-3.5 h-3.5" /> Upload File
            </button>
          </div>

          {/* Card 3: CSV Import */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between space-y-2 hover:border-emerald-500/40 transition-colors">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white">CSV Import</span>
                <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Import receipts from a CSV file.
              </p>
            </div>

            <button
              onClick={() => handleActionClick(() => setIsCSVOpen(true))}
              className="w-full py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-bold transition-all border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" /> Import CSV
            </button>
          </div>

        </div>
      </div>

      <WalletGuard featureName="receipt records">
        
        {/* Live Database Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-teal-500/10 text-[#14B8A6] rounded-xl border border-[#14B8A6]/20">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Receipts</span>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{metrics.total_receipts}</p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Amount</span>
              <p className="text-2xl font-bold text-[#14B8A6] mt-0.5">${metrics.total_amount.toFixed(2)}</p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Verified Receipts</span>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{metrics.verified_receipts}</p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Pending Receipts</span>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">{metrics.pending_receipts}</p>
            </div>
          </div>
        </div>

        {/* Requirement 1: Workflow Guidance Progress Tracker & Next Step Card */}
        <div className="space-y-3">
          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider font-mono">
                Verification Workflow Progress
              </h3>
              <span className="text-[10px] font-mono font-bold text-[#14B8A6] bg-teal-500/10 px-2 py-0.5 rounded">
                Step 1 of 5 Active
              </span>
            </div>

            {/* Workflow Progress Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
              
              {/* Step 1: Active */}
              <div className="p-2.5 rounded-xl bg-teal-500/10 border-2 border-[#14B8A6] text-[#14B8A6] font-bold space-y-1">
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  {metrics.total_receipts > 0 ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <span className="w-4 h-4 rounded-full bg-[#14B8A6] text-white text-[10px] flex items-center justify-center">1</span>}
                  <span>Upload Receipts</span>
                </div>
              </div>

              {/* Step 2: Bank Statement */}
              <div className="p-2.5 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-medium space-y-1">
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  <span className="w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-[10px] flex items-center justify-center">2</span>
                  <span>Upload Statement</span>
                </div>
              </div>

              {/* Step 3: Verify Records */}
              <div className="p-2.5 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-medium space-y-1">
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  <span className="w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-[10px] flex items-center justify-center">3</span>
                  <span>Verify Records</span>
                </div>
              </div>

              {/* Step 4: Blockchain Proof */}
              <div className="p-2.5 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-medium space-y-1">
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  <span className="w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-[10px] flex items-center justify-center">4</span>
                  <span>Generate Proof</span>
                </div>
              </div>

              {/* Step 5: Proof Vault */}
              <div className="p-2.5 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-medium space-y-1">
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  <span className="w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-[10px] flex items-center justify-center">5</span>
                  <span>Proof Vault</span>
                </div>
              </div>

            </div>
          </div>

          {/* Success Workflow Card when receipts > 0 */}
          {metrics.total_receipts > 0 && (
            <div className="p-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-500 text-white rounded-xl shadow-sm">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>Receipts Uploaded Successfully</span>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                      {metrics.total_receipts} Recorded
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    Next Step: Upload your bank statement to begin transaction matching.
                  </p>
                </div>
              </div>

              <button
                onClick={() => navigate('/statements')}
                className="w-full sm:w-auto px-5 py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Upload Bank Statement</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Toolbar Controls with Dynamic Relevant Demo Data Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search merchant or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            
            {/* Requirement 3: Demo actions shown ONLY when relevant */}
            {receipts.length === 0 ? (
              <button
                onClick={handleLoadTestData}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 rounded-xl text-xs font-semibold transition-colors border border-indigo-500/20"
                title="Load Demo Dataset"
              >
                <Sparkles className="w-3.5 h-3.5" /> Load Demo Data
              </button>
            ) : isDemoDataLoaded ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-[10px] font-mono text-indigo-500 bg-indigo-500/10 px-2 py-1 rounded-lg border border-indigo-500/20">
                  Demo Dataset Loaded
                </span>
                <button
                  onClick={handleClearSampleData}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 rounded-xl text-xs font-semibold transition-colors border border-rose-500/20"
                  title="Remove Demo Dataset"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Remove Demo Data
                </button>
              </div>
            ) : null}

            <button
              onClick={fetchReceiptData}
              className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 rounded-xl transition-colors"
              title="Refresh Receipt Table"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Data Table / Empty State */}
        <div className="bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          
          {filteredReceipts.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-10 h-10 bg-teal-500/10 text-[#14B8A6] rounded-xl flex items-center justify-center mx-auto border border-[#14B8A6]/20">
                <FileText className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Receipts Recorded Yet</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose one method above or click "Load Demo Data" to get started.
                </p>
              </div>

              <div className="pt-2 flex justify-center gap-3">
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="px-4 py-2 bg-[#14B8A6] text-white rounded-xl text-xs font-bold shadow-sm hover-lift"
                >
                  Add Receipt
                </button>
                <button
                  onClick={handleLoadTestData}
                  className="px-4 py-2 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-bold border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors"
                >
                  Load Demo Data
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Table Layout */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-mono border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-3">Receipt ID</th>
                      <th className="px-4 py-3">Merchant</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {filteredReceipts.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          {r.id.slice(0, 8)}...
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                          {r.merchant_name}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-[#14B8A6]">
                          ${r.amount.toFixed(2)}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                          {r.purchase_date}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                          <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md border border-slate-200/60 dark:border-slate-700">
                            {r.category}
                          </span>
                        </td>
                        
                        {/* Requirement 5: Render status badge with distinct colors */}
                        <td className="px-4 py-3.5">
                          {renderStatusBadge(r.status)}
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setViewingReceipt(r)}
                              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingReceipt(r)}
                              className="p-1.5 text-slate-400 hover:text-[#14B8A6] hover:bg-teal-500/10 rounded-lg transition-colors"
                              title="Edit Receipt"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingReceipt(r)}
                              className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                              title="Delete Receipt"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile & Tablet Responsive Card Layout */}
              <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800 p-3 space-y-3">
                {filteredReceipts.map((r) => (
                  <div key={r.id} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/50 dark:border-slate-800/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">{r.merchant_name}</span>
                      <span className="font-bold text-[#14B8A6] text-sm">${r.amount.toFixed(2)}</span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{r.purchase_date} • {r.category}</span>
                      {renderStatusBadge(r.status)}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/40 dark:border-slate-800/40">
                      <button
                        onClick={() => setViewingReceipt(r)}
                        className="px-2.5 py-1 text-xs bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg"
                      >
                        View
                      </button>
                      <button
                        onClick={() => setEditingReceipt(r)}
                        className="px-2.5 py-1 text-xs bg-teal-500/10 text-[#14B8A6] rounded-lg"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeletingReceipt(r)}
                        className="px-2.5 py-1 text-xs bg-rose-500/10 text-rose-500 rounded-lg"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </WalletGuard>

      {/* Modals */}
      <ReceiptModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateSubmit}
        title="Add New Receipt"
        isSubmitting={isSubmitting}
      />

      <ReceiptModal
        isOpen={!!editingReceipt}
        onClose={() => setEditingReceipt(null)}
        onSubmit={handleEditSubmit}
        initialData={editingReceipt}
        title="Edit Receipt"
        isSubmitting={isSubmitting}
      />

      <ViewReceiptModal
        receipt={viewingReceipt}
        onClose={() => setViewingReceipt(null)}
      />

      <DeleteReceiptModal
        isOpen={!!deletingReceipt}
        onClose={() => setDeletingReceipt(null)}
        onConfirm={handleDeleteConfirm}
        receiptMerchant={deletingReceipt?.merchant_name || ''}
        isDeleting={isSubmitting}
      />

      <UploadReceiptModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUpload={handleFileUpload}
        isUploading={isSubmitting}
      />

      <CSVImportModal
        isOpen={isCSVOpen}
        onClose={() => setIsCSVOpen(false)}
        onImport={handleCSVImport}
        isImporting={isSubmitting}
      />
    </div>
  )
}
