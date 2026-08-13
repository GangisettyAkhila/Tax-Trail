import React, { useState } from 'react'
import { X, UploadCloud, FileText, CheckCircle2, AlertCircle, Info } from 'lucide-react'

interface UploadReceiptModalProps {
  isOpen: boolean
  onClose: () => void
  onUpload: (formData: FormData) => Promise<void>
  isUploading: boolean
}

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']
const MAX_SIZE_MB = 10

export const UploadReceiptModal: React.FC<UploadReceiptModalProps> = ({
  isOpen,
  onClose,
  onUpload,
  isUploading
}) => {
  const [file, setFile] = useState<File | null>(null)
  const [merchantName, setMerchantName] = useState('')
  const [amount, setAmount] = useState('')
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0])
  const [category, setCategory] = useState('Office Supplies')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    setError('')

    if (!selectedFile) return

    const ext = selectedFile.name.split('.').pop()?.toLowerCase()
    if (!['jpg', 'jpeg', 'png', 'webp', 'pdf'].includes(ext || '')) {
      setError(`Unsupported file extension '.${ext}'. Allowed: JPG, JPEG, PNG, WEBP, PDF`)
      setFile(null)
      return
    }

    if (selectedFile.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File exceeds maximum allowed size of ${MAX_SIZE_MB}MB (${(selectedFile.size / (1024 * 1024)).toFixed(2)}MB)`)
      setFile(null)
      return
    }

    setFile(selectedFile)

    // Auto-fill merchant name from filename if empty
    if (!merchantName) {
      const cleanName = selectedFile.name.split('.')[0].replace(/[-_]/g, ' ')
      setMerchantName(cleanName.charAt(0).toUpperCase() + cleanName.slice(1))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!file) {
      setError('Please select a receipt image or document file')
      return
    }
    if (!merchantName.trim()) {
      setError('Merchant name is required')
      return
    }
    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Amount must be a positive number greater than 0')
      return
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('merchant_name', merchantName.trim())
    formData.append('amount', numAmount.toString())
    formData.append('purchase_date', purchaseDate)
    formData.append('category', category)
    if (notes.trim()) formData.append('notes', notes.trim())

    try {
      await onUpload(formData)
      setFile(null)
      setMerchantName('')
      setAmount('')
      setNotes('')
      onClose()
    } catch (err: any) {
      setError(err.message || 'Upload failed')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-scale-in">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-[#14B8A6]" />
            Upload Receipt File
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {/* Requirement 6: Explanatory Text Notice */}
          <div className="p-3 bg-teal-500/10 border border-[#14B8A6]/30 text-[#14B8A6] dark:text-teal-400 rounded-xl text-xs font-medium flex items-center gap-2">
            <Info className="w-4 h-4 flex-shrink-0" />
            <span>Upload receipt image/PDF. Transaction details must still be entered manually.</span>
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* File Picker */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Select Document / Image (Max 10MB) <span className="text-rose-500">*</span>
            </label>
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-[#14B8A6] dark:hover:border-[#14B8A6] rounded-xl p-4 text-center bg-slate-50 dark:bg-slate-800/40 transition-colors cursor-pointer relative">
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <UploadCloud className="w-8 h-8 text-[#14B8A6] mx-auto mb-2" />
              {file ? (
                <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center justify-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#14B8A6]" />
                  {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Click or drag receipt file here</p>
                  <p className="text-[10px] text-slate-400">Supports JPG, PNG, WEBP, PDF up to 10MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Merchant Name */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Merchant Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Staples, Apple Store, Home Depot"
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
            />
          </div>

          {/* Amount & Date Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Amount ($) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Purchase Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
            >
              <option value="Office Supplies">Office Supplies</option>
              <option value="Travel & Transport">Travel & Transport</option>
              <option value="Meals & Entertainment">Meals & Entertainment</option>
              <option value="Software & IT">Software & IT</option>
              <option value="Utilities">Utilities</option>
              <option value="General">General</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Scanned receipt for team meeting"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
            />
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading || !file}
              className="px-5 py-2 bg-[#14B8A6] hover:bg-[#0f9688] disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
            >
              {isUploading ? 'Uploading...' : 'Upload & Generate Hash'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}
