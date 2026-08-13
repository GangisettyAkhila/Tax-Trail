import React, { useState } from 'react'
import { X, FileSpreadsheet, Download, UploadCloud, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

interface ImportStatementCSVModalProps {
  isOpen: boolean
  onClose: () => void
  onImport: (formData: FormData) => Promise<any>
  isImporting: boolean
}

export const ImportStatementCSVModal: React.FC<ImportStatementCSVModalProps> = ({
  isOpen,
  onClose,
  onImport,
  isImporting
}) => {
  const [bankName, setBankName] = useState('')
  const [accountHolder, setAccountHolder] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [statementPeriod, setStatementPeriod] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [importResult, setImportResult] = useState<any>(null)

  if (!isOpen) return null

  const handleDownloadSampleCSV = () => {
    const sampleContent = "date,description,amount,type\n2026-08-01,STARBUCKS,-250.00,DEBIT\n2026-08-02,UBER RIDE,-100.00,DEBIT\n2026-08-04,SALARY CREDIT,35000.00,CREDIT\n2026-08-05,WALMART SUPERCENTER,-150.00,DEBIT"
    const blob = new Blob([sampleContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', 'taxtrail_statement_sample.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('')
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setError('Only .csv files are supported.')
        setSelectedFile(null)
        return
      }
      setSelectedFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!bankName.trim()) { setError('Please enter Bank Name.'); return }
    if (!accountHolder.trim()) { setError('Please enter Account Holder Name.'); return }
    if (!accountNumber.trim()) { setError('Please enter Account Number.'); return }
    if (!statementPeriod.trim()) { setError('Please enter Statement Period.'); return }
    if (!selectedFile) { setError('Please select a CSV file.'); return }

    const formData = new FormData()
    formData.append('bank_name', bankName.trim())
    formData.append('account_holder', accountHolder.trim())
    formData.append('account_number', accountNumber.trim())
    formData.append('statement_period', statementPeriod.trim())
    formData.append('file', selectedFile)

    try {
      const res = await onImport(formData)
      setImportResult(res)
    } catch (err: any) {
      setError(err.message || 'CSV Import failed')
    }
  }

  const handleModalClose = () => {
    setBankName('')
    setAccountHolder('')
    setAccountNumber('')
    setStatementPeriod('')
    setSelectedFile(null)
    setError('')
    setImportResult(null)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Import Bank Statement CSV</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Import statement transactions from spreadsheet</p>
            </div>
          </div>
          <button
            onClick={handleModalClose}
            disabled={isImporting}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">

          {importResult ? (
            /* Success Screen Summary */
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto border border-emerald-500/20">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Statement CSV Imported Successfully!</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Transactions imported for {bankName || 'Bank Statement'}.
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 grid grid-cols-2 gap-2 text-center text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Total Transactions</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 text-base">{importResult.total_transactions || importResult.imported || 0}</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Status</span>
                  <span className="font-mono font-bold text-[#14B8A6]">{importResult.status || 'PROCESSED'}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleModalClose}
                  className="w-full py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-bold transition-all shadow-md"
                >
                  View Uploaded Statements
                </button>
              </div>
            </div>
          ) : (
            /* Import Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Expected Format Box */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300">Expected Format: date,description,amount,type</span>
                  <button
                    type="button"
                    onClick={handleDownloadSampleCSV}
                    className="text-[10px] font-bold text-[#14B8A6] hover:underline flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" /> Sample CSV
                  </button>
                </div>
                <div className="font-mono text-[10px] bg-white dark:bg-slate-900 p-2 rounded border border-slate-200/60 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                  2026-08-01,STARBUCKS,-250.00,DEBIT<br />
                  2026-08-04,SALARY CREDIT,35000.00,CREDIT
                </div>
              </div>

              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Bank Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chase Bank"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Account Holder Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Doe"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Account Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 123456789"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Statement Period *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. August 2026"
                    value={statementPeriod}
                    onChange={(e) => setStatementPeriod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
                  />
                </div>
              </div>

              {/* File Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Statement CSV *
                </label>
                <div className="relative border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 text-center hover:border-emerald-500 transition-colors">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <FileSpreadsheet className="w-8 h-8 text-emerald-500 mx-auto mb-1" />
                  {selectedFile ? (
                    <span className="text-xs font-bold text-emerald-500 block">{selectedFile.name}</span>
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">Click or drag & drop CSV file</span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleModalClose}
                  disabled={isImporting}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isImporting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isImporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                  <span>Import Statement CSV</span>
                </button>
              </div>

            </form>
          )}

        </div>
      </div>
    </div>
  )
}
