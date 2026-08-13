import React, { useState } from 'react'
import { X, UploadCloud, AlertCircle, Loader2, FileText } from 'lucide-react'
import { useSnackbar } from 'notistack'

interface UploadStatementPDFModalProps {
  isOpen: boolean
  onClose: () => void
  onUpload: (formData: FormData) => Promise<void>
  isUploading: boolean
}

export const UploadStatementPDFModal: React.FC<UploadStatementPDFModalProps> = ({
  isOpen,
  onClose,
  onUpload,
  isUploading
}) => {
  const { enqueueSnackbar } = useSnackbar()
  const [bankName, setBankName] = useState('')
  const [accountHolder, setAccountHolder] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [statementPeriod, setStatementPeriod] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('')
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      const ext = file.name.split('.').pop()?.toLowerCase()
      if (ext !== 'pdf') {
        setError('Only PDF files are allowed for PDF uploads.')
        setSelectedFile(null)
        return
      }
      if (file.size > 20 * 1024 * 1024) {
        setError('File size exceeds the 20MB limit.')
        setSelectedFile(null)
        return
      }
      setSelectedFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!bankName.trim()) {
      setError('Please enter Bank Name.')
      return
    }
    if (!accountHolder.trim()) {
      setError('Please enter Account Holder Name.')
      return
    }
    if (!accountNumber.trim()) {
      setError('Please enter Account Number.')
      return
    }
    if (!statementPeriod.trim()) {
      setError('Please enter Statement Period.')
      return
    }
    if (!selectedFile) {
      setError('Please select a PDF file.')
      return
    }

    const formData = new FormData()
    formData.append('bank_name', bankName.trim())
    formData.append('account_holder', accountHolder.trim())
    formData.append('account_number', accountNumber.trim())
    formData.append('statement_period', statementPeriod.trim())
    formData.append('file', selectedFile)

    try {
      await onUpload(formData)
      // Reset form
      setBankName('')
      setAccountHolder('')
      setAccountNumber('')
      setStatementPeriod('')
      setSelectedFile(null)
      onClose()
    } catch (err: any) {
      setError(err.message || 'Upload failed')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-teal-500/10 text-[#14B8A6] rounded-xl border border-[#14B8A6]/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Upload Bank Statement PDF</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">PDF bank statements only (Max 20MB)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isUploading}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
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
              <span className="text-[10px] text-slate-400 mt-0.5 block">Will be automatically masked (XXXX4321)</span>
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

          {/* PDF File Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Select Statement PDF *
            </label>
            <div className="relative border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 text-center hover:border-[#14B8A6] transition-colors">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-1" />
              {selectedFile ? (
                <span className="text-xs font-bold text-[#14B8A6] block">{selectedFile.name} ({(selectedFile.size / (1024*1024)).toFixed(2)} MB)</span>
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400 block">Click or drag & drop bank statement PDF file</span>
              )}
              <span className="text-[10px] text-slate-400 mt-1 block">Maximum file size: 20MB</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="px-5 py-2 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
              <span>Upload Statement</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  )
}
