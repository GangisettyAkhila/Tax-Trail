import React, { useState } from 'react'
import { X, FileSpreadsheet, CheckCircle2, AlertTriangle, Info, Download, Loader2, ArrowRight, RefreshCw } from 'lucide-react'

interface CSVImportModalProps {
  isOpen: boolean
  onClose: () => void
  onImport: (file: File) => Promise<{ imported: number; failed: number; errors: string[] }>
  isImporting: boolean
}

export const CSVImportModal: React.FC<CSVImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
  isImporting
}) => {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState<{ 
    imported: number; 
    duplicatesSkipped: number; 
    failed: number; 
    errors: string[] 
  } | null>(null)

  if (!isOpen) return null

  const handleDownloadSampleCSV = () => {
    const sampleContent = "merchant,amount,date,category\nAmazon,100.00,2026-08-01,Shopping\nUber,250.00,2026-08-02,Transport\nWalmart,150.00,2026-08-05,Grocery\nStarbucks,50.00,2026-08-03,Meals"
    const blob = new Blob([sampleContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'sample_receipts.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    setError('')
    setSummary(null)

    if (!selected) return

    if (!selected.name.endsWith('.csv')) {
      setError('Please select a valid .csv file')
      setFile(null)
      return
    }

    setFile(selected)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      setError('Please select a CSV file to import')
      return
    }

    setError('')
    try {
      const result = await onImport(file)
      
      // Requirement 5: Differentiate imported records, duplicate records skipped, and actual failures
      const duplicateErrors = result.errors.filter(err => err.toLowerCase().includes('duplicate'))
      const otherErrors = result.errors.filter(err => !err.toLowerCase().includes('duplicate'))
      
      setSummary({
        imported: result.imported,
        duplicatesSkipped: duplicateErrors.length,
        failed: otherErrors.length,
        errors: result.errors
      })
    } catch (err: any) {
      setError(err.message || 'CSV Import failed')
    }
  }

  const handleResetModal = () => {
    setFile(null)
    setSummary(null)
    setError('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-scale-in">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#14B8A6]" />
            Bulk CSV Receipt Import
          </h3>
          <button
            onClick={() => {
              handleResetModal()
              onClose()
            }}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-4">
          
          {/* Success State View */}
          {summary ? (
            <div className="space-y-4 animate-fade-in">
              {/* Requirement 2: Prominent Success Message */}
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-1">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Successfully imported {summary.imported} {summary.imported === 1 ? 'receipt' : 'receipts'}!
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your receipt records and SHA-256 fingerprint hashes are stored and ready.
                </p>
              </div>

              {/* Requirement 5: Clear Breakdown Cards */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                  <span className="text-[10px] uppercase font-mono font-bold text-emerald-600 dark:text-emerald-400">Imported</span>
                  <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">{summary.imported}</p>
                </div>

                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                  <span className="text-[10px] uppercase font-mono font-bold text-amber-600 dark:text-amber-400">Duplicates Skipped</span>
                  <p className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">{summary.duplicatesSkipped}</p>
                </div>

                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                  <span className="text-[10px] uppercase font-mono font-bold text-rose-600 dark:text-rose-400">Failed</span>
                  <p className="text-xl font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">{summary.failed}</p>
                </div>
              </div>

              {/* Detailed Errors / Warning Log */}
              {summary.errors.length > 0 && (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-amber-500" /> Log details:
                  </span>
                  <ul className="text-[10px] text-slate-500 dark:text-slate-400 list-disc list-inside max-h-24 overflow-y-auto font-mono space-y-0.5">
                    {summary.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Requirement 3: Action Buttons */}
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleResetModal}
                  className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Import Another File
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleResetModal()
                    onClose()
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center justify-center gap-1.5"
                >
                  <span>View Imported Receipts</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Upload Form View */
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Format Guideline with Download Sample CSV Button */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-800/60 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-[#14B8A6]" /> Expected CSV Format
                  </div>
                  
                  <button
                    type="button"
                    onClick={handleDownloadSampleCSV}
                    className="flex items-center gap-1 px-2.5 py-1 bg-[#14B8A6]/10 text-[#14B8A6] hover:bg-[#14B8A6]/20 rounded-lg font-bold text-[11px] transition-colors border border-[#14B8A6]/20"
                  >
                    <Download className="w-3 h-3" /> Download Sample CSV
                  </button>
                </div>

                <p className="text-slate-500 dark:text-slate-400">
                  CSV file must include header row with merchant, amount, date, and category:
                </p>
                <pre className="font-mono text-[10px] bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                  merchant,amount,date,category{'\n'}
                  Amazon,100.00,2026-08-01,Shopping{'\n'}
                  Uber,250.00,2026-08-02,Transport
                </pre>
              </div>

              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* File Picker */}
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Select CSV File
                </label>
                <input
                  type="file"
                  accept=".csv"
                  disabled={isImporting}
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-500 dark:text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#14B8A6] file:text-white hover:file:bg-[#0f9688] cursor-pointer disabled:opacity-50"
                />
                {file && (
                  <p className="text-[11px] text-[#14B8A6] font-mono mt-1">
                    Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
                  </p>
                )}
              </div>

              {/* Requirement 6: Modal Footer Actions with Double Submission Prevention */}
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isImporting}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isImporting || !file}
                  className="px-5 py-2 bg-[#14B8A6] hover:bg-[#0f9688] disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
                >
                  {isImporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing CSV...</span>
                    </>
                  ) : (
                    'Import CSV Data'
                  )}
                </button>
              </div>

            </form>
          )}

        </div>
      </div>
    </div>
  )
}
