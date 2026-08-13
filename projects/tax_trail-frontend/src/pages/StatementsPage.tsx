import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWallet } from '@txnlab/use-wallet-react'
import { useSnackbar } from 'notistack'
import { 
  FileSpreadsheet, 
  UploadCloud, 
  Eye, 
  Trash2, 
  Building2, 
  CheckCircle2, 
  Clock, 
  Search, 
  RefreshCw, 
  Sparkles, 
  RotateCcw, 
  ArrowRight, 
  FileText,
  CreditCard,
  Layers
} from 'lucide-react'

import { WalletGuard } from '../components/WalletGuard'
import { UploadStatementPDFModal } from '../components/Statements/UploadStatementPDFModal'
import { ImportStatementCSVModal } from '../components/Statements/ImportStatementCSVModal'
import { ViewStatementModal } from '../components/Statements/ViewStatementModal'
import { DeleteStatementModal } from '../components/Statements/DeleteStatementModal'
import { API_BASE, formatApiError } from '../utils/apiClient'

interface StatementItem {
  id: string
  wallet_address: string
  bank_name: string
  account_holder: string
  account_number_masked: string
  statement_period: string
  file_name: string
  statement_type: string
  total_transactions: number
  upload_date: string
  status: string
}

export const StatementsPage: React.FC = () => {
  const navigate = useNavigate()
  const { activeAccount } = useWallet()
  const { enqueueSnackbar } = useSnackbar()

  // State
  const [statements, setStatements] = useState<StatementItem[]>([])
  const [metrics, setMetrics] = useState({
    statements_uploaded: 0,
    total_transactions: 0,
    matched_transactions: 0,
    unmatched_transactions: 0
  })
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // Modals
  const [isPDFModalOpen, setIsPDFModalOpen] = useState(false)
  const [isCSVModalOpen, setIsCSVModalOpen] = useState(false)
  const [viewingStatement, setViewingStatement] = useState<any | null>(null)
  const [deletingStatement, setDeletingStatement] = useState<StatementItem | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch statement records and database metrics
  const fetchStatementData = async () => {
    if (!activeAccount?.address) return
    setIsLoading(true)

    try {
      const addr = encodeURIComponent(activeAccount.address)
      const [listRes, metricsRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/statements?wallet_address=${addr}`),
        fetch(`${API_BASE}/api/v1/statements/metrics?wallet_address=${addr}`)
      ])

      if (listRes.ok) {
        const data = await listRes.json()
        setStatements(data)
      }
      if (metricsRes.ok) {
        const m = await metricsRes.json()
        setMetrics(m)
      }
    } catch (e: any) {
      console.error('Error fetching statements:', e)
      enqueueSnackbar(formatApiError(e), { variant: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchStatementData()
  }, [activeAccount?.address])

  const handleActionClick = (actionFn: () => void) => {
    if (!activeAccount) {
      enqueueSnackbar('Connect wallet to continue.', { variant: 'warning' })
      return
    }
    actionFn()
  }

  const handlePDFUpload = async (formData: FormData) => {
    if (!activeAccount) return
    setIsSubmitting(true)
    try {
      formData.append('wallet_address', activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/statements/upload-pdf`, {
        method: 'POST',
        body: formData
      })

      if (res.ok) {
        enqueueSnackbar('PDF Bank Statement Uploaded Successfully!', { variant: 'success' })
        fetchStatementData()
      } else {
        const err = await res.json()
        throw new Error(err.detail || 'PDF Upload failed')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCSVImport = async (formData: FormData) => {
    if (!activeAccount) throw new Error('Wallet required')
    setIsSubmitting(true)
    try {
      formData.append('wallet_address', activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/statements/import-csv`, {
        method: 'POST',
        body: formData
      })

      const data = await res.json()
      if (res.ok) {
        enqueueSnackbar(`Successfully imported CSV Statement (${data.total_transactions} transactions)!`, { variant: 'success' })
        fetchStatementData()
        return data
      } else {
        throw new Error(data.detail || 'CSV Import failed')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFetchDetails = async (stmt: StatementItem) => {
    if (!activeAccount) return
    try {
      const addr = encodeURIComponent(activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/statements/${stmt.id}?wallet_address=${addr}`)
      if (res.ok) {
        const detail = await res.json()
        setViewingStatement(detail)
      } else {
        setViewingStatement(stmt)
      }
    } catch (e) {
      setViewingStatement(stmt)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!activeAccount || !deletingStatement) return
    setIsSubmitting(true)
    try {
      const addr = encodeURIComponent(activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/statements/${deletingStatement.id}?wallet_address=${addr}`, {
        method: 'DELETE'
      })

      if (res.ok) {
        enqueueSnackbar('Bank statement deleted successfully', { variant: 'info' })
        setDeletingStatement(null)
        fetchStatementData()
      } else {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to delete statement')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  // Demo Dataset Management
  const handleLoadDemoData = async () => {
    if (!activeAccount) return
    setIsLoading(true)
    try {
      const addr = encodeURIComponent(activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/statements/seed-sample?wallet_address=${addr}`, {
        method: 'POST'
      })

      if (res.ok) {
        enqueueSnackbar('Demo bank statement dataset loaded!', { variant: 'success' })
        await fetchStatementData()
      } else {
        enqueueSnackbar('Failed to load demo statement', { variant: 'error' })
      }
    } catch (e) {
      enqueueSnackbar('Error loading demo statement', { variant: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleClearDemoData = async () => {
    if (!activeAccount) return
    setIsLoading(true)
    try {
      const addr = encodeURIComponent(activeAccount.address)
      const res = await fetch(`${API_BASE}/api/v1/statements/clear-sample?wallet_address=${addr}`, {
        method: 'DELETE'
      })

      if (res.ok) {
        enqueueSnackbar('Demo statement data removed.', { variant: 'info' })
        setStatements([])
        setMetrics({ statements_uploaded: 0, total_transactions: 0, matched_transactions: 0, unmatched_transactions: 0 })
        await fetchStatementData()
      } else {
        enqueueSnackbar('Failed to clear demo statement', { variant: 'error' })
      }
    } catch (e) {
      enqueueSnackbar('Error clearing demo statement', { variant: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  const isDemoDataLoaded = statements.some(s => 
    s.bank_name.toLowerCase().includes('demo') || 
    s.bank_name.toLowerCase().includes('sample') ||
    s.file_name.toLowerCase().includes('sample')
  )

  const filteredStatements = statements.filter(s => 
    s.bank_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.account_number_masked.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.statement_period.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-[#14B8A6]" />
          Bank Statement Management
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Upload and manage bank statements for transaction verification.
        </p>
      </div>

      {/* Upload Methods Cards (Option A: PDF, Option B: CSV) */}
      <div className="p-4 bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <h2 className="text-xs font-bold text-slate-800 dark:text-slate-200">
          Select Bank Statement Upload Method
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          
          {/* Option A: Upload PDF Statement */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between space-y-2 hover:border-[#14B8A6]/40 transition-colors">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Option A: Upload PDF Statement</span>
                <UploadCloud className="w-4 h-4 text-[#14B8A6]" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Upload bank statement PDF.
              </p>
            </div>

            <button
              onClick={() => handleActionClick(() => setIsPDFModalOpen(true))}
              className="w-full py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <UploadCloud className="w-3.5 h-3.5" /> Upload PDF
            </button>
          </div>

          {/* Option B: Upload CSV Statement */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between space-y-2 hover:border-emerald-500/40 transition-colors">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Option B: Upload CSV Statement</span>
                <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Import statement transactions from CSV.
              </p>
            </div>

            <button
              onClick={() => handleActionClick(() => setIsCSVModalOpen(true))}
              className="w-full py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Import CSV
            </button>
          </div>

        </div>
      </div>

      <WalletGuard featureName="bank statements">
        
        {/* Statistics Summary Cards (4 Cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-teal-500/10 text-[#14B8A6] rounded-xl border border-[#14B8A6]/20">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Statements Uploaded</span>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{metrics.statements_uploaded}</p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl border border-indigo-500/20">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Transactions</span>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{metrics.total_transactions}</p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Matched Transactions</span>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{metrics.matched_transactions}</p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Unmatched Transactions</span>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">{metrics.unmatched_transactions}</p>
            </div>
          </div>

        </div>

        {/* Workflow Progress Guidance */}
        <div className="space-y-3">
          <div className="p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider font-mono">
                Verification Workflow Progress
              </h3>
              <span className="text-[10px] font-mono font-bold text-[#14B8A6] bg-teal-500/10 px-2 py-0.5 rounded">
                Step 2 of 5 Active
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
              
              {/* Step 1: Upload Receipts (Completed) */}
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-semibold space-y-1">
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Upload Receipts</span>
                </div>
              </div>

              {/* Step 2: Upload Statement (Active) */}
              <div className="p-2.5 rounded-xl bg-teal-500/10 border-2 border-[#14B8A6] text-[#14B8A6] font-bold space-y-1">
                <div className="flex items-center justify-center gap-1 text-[11px]">
                  {statements.length > 0 ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <span className="w-4 h-4 rounded-full bg-[#14B8A6] text-white text-[10px] flex items-center justify-center">2</span>}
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

              {/* Step 4: Generate Proof */}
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

          {/* Success Workflow Card when statement exists */}
          {statements.length > 0 && (
            <div className="p-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-500 text-white rounded-xl shadow-sm">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>Bank Statement Uploaded Successfully</span>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                      {statements.length} Statement(s) Recorded
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    Next Step: Verify receipt transactions against bank records.
                  </p>
                </div>
              </div>

              <button
                onClick={() => navigate('/verify')}
                className="w-full sm:w-auto px-5 py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Start Verification</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Toolbar & Filter */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search bank or period..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            
            {/* Demo Data buttons */}
            {statements.length === 0 ? (
              <button
                onClick={handleLoadDemoData}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 rounded-xl text-xs font-semibold transition-colors border border-indigo-500/20"
              >
                <Sparkles className="w-3.5 h-3.5" /> Load Demo Data
              </button>
            ) : isDemoDataLoaded ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-[10px] font-mono text-indigo-500 bg-indigo-500/10 px-2 py-1 rounded-lg border border-indigo-500/20">
                  Demo Dataset Loaded
                </span>
                <button
                  onClick={handleClearDemoData}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 rounded-xl text-xs font-semibold transition-colors border border-rose-500/20"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Remove Demo Data
                </button>
              </div>
            ) : null}

            <button
              onClick={fetchStatementData}
              className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 rounded-xl transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Statements Table / Empty State */}
        <div className="bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          
          {filteredStatements.length === 0 ? (
            /* Empty State */
            <div className="p-8 text-center space-y-3">
              <div className="w-12 h-12 bg-teal-500/10 text-[#14B8A6] rounded-2xl flex items-center justify-center mx-auto border border-[#14B8A6]/20">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Bank Statements Uploaded</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Upload a PDF or CSV bank statement to begin transaction verification.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => setIsPDFModalOpen(true)}
                  className="px-4 py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <UploadCloud className="w-3.5 h-3.5" /> Upload PDF Statement
                </button>
                <button
                  onClick={() => setIsCSVModalOpen(true)}
                  className="px-4 py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Import CSV Statement
                </button>
              </div>
            </div>
          ) : (
            /* Statements Table */
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-mono border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Statement ID</th>
                    <th className="px-4 py-3">Bank Name</th>
                    <th className="px-4 py-3">Account Number</th>
                    <th className="px-4 py-3">Period</th>
                    <th className="px-4 py-3">Transactions</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Upload Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredStatements.map((stmt) => (
                    <tr key={stmt.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {stmt.id.slice(0, 8)}...
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#14B8A6]" />
                        <span>{stmt.bank_name}</span>
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-[#14B8A6]">
                        {stmt.account_number_masked}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                        {stmt.statement_period}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-800 dark:text-slate-200">
                        {stmt.total_transactions} txs
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="uppercase font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full bg-teal-500/10 text-[#14B8A6] border border-[#14B8A6]/20">
                          {stmt.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400 text-[11px]">
                        {new Date(stmt.upload_date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleFetchDetails(stmt)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            title="View Statement Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingStatement(stmt)}
                            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                            title="Delete Statement"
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
          )}

        </div>
      </WalletGuard>

      {/* Modals */}
      <UploadStatementPDFModal
        isOpen={isPDFModalOpen}
        onClose={() => setIsPDFModalOpen(false)}
        onUpload={handlePDFUpload}
        isUploading={isSubmitting}
      />

      <ImportStatementCSVModal
        isOpen={isCSVModalOpen}
        onClose={() => setIsCSVModalOpen(false)}
        onImport={handleCSVImport}
        isImporting={isSubmitting}
      />

      <ViewStatementModal
        statement={viewingStatement}
        onClose={() => setViewingStatement(null)}
      />

      <DeleteStatementModal
        isOpen={!!deletingStatement}
        onClose={() => setDeletingStatement(null)}
        onConfirm={handleDeleteConfirm}
        statementBank={deletingStatement?.bank_name || ''}
        isDeleting={isSubmitting}
      />
    </div>
  )
}
