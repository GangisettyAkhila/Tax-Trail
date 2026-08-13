import React, { useState } from 'react'
import { X, Building2, User, CreditCard, Calendar, FileText, Search, ArrowUpRight, ArrowDownLeft } from 'lucide-react'

interface StatementTransaction {
  id: string
  statement_id: string
  transaction_date: string
  description: string
  amount: number
  transaction_type: string
  verification_status: string
  created_at: string
}

interface StatementDetail {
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
  transactions?: StatementTransaction[]
}

interface ViewStatementModalProps {
  statement: StatementDetail | null
  onClose: () => void
}

export const ViewStatementModal: React.FC<ViewStatementModalProps> = ({ statement, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('ALL')

  if (!statement) return null

  const transactions = statement.transactions || []

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) || tx.transaction_date.includes(searchTerm)
    const matchesType = filterType === 'ALL' || tx.transaction_type === filterType
    return matchesSearch && matchesType
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-teal-500/10 text-[#14B8A6] rounded-xl border border-[#14B8A6]/20">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">{statement.bank_name} Statement</h2>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">ID: {statement.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          
          {/* Bank Info Summary Grid */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-mono">Bank Name</span>
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1 mt-0.5">
                <Building2 className="w-3.5 h-3.5 text-[#14B8A6]" /> {statement.bank_name}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-mono">Account Holder</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                <User className="w-3.5 h-3.5 text-slate-400" /> {statement.account_holder}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-mono">Account Number</span>
              <span className="font-mono font-bold text-[#14B8A6] flex items-center gap-1 mt-0.5">
                <CreditCard className="w-3.5 h-3.5 text-[#14B8A6]" /> {statement.account_number_masked}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-mono">Period</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> {statement.statement_period}
              </span>
            </div>
          </div>

          {/* Statement Summary & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white">Transactions ({transactions.length})</span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-500/10 text-[#14B8A6] border border-[#14B8A6]/20">
                {statement.statement_type} STATEMENT
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  placeholder="Filter transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
                />
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="ALL">All Types</option>
                <option value="DEBIT">Debit Only</option>
                <option value="CREDIT">Credit Only</option>
              </select>
            </div>
          </div>

          {/* Transaction Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            {filteredTransactions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No transactions found matching filter.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-mono border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5">Amount</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-2.5 font-mono text-slate-600 dark:text-slate-400">{tx.transaction_date}</td>
                      <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{tx.description}</td>
                      <td className={`px-4 py-2.5 font-bold ${tx.transaction_type === 'DEBIT' ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {tx.transaction_type === 'DEBIT' ? '-' : '+'}${tx.amount.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                          tx.transaction_type === 'DEBIT'
                            ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                        }`}>
                          {tx.transaction_type === 'DEBIT' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownLeft className="w-3 h-3" />}
                          {tx.transaction_type}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`uppercase font-mono font-bold text-[9px] px-2 py-0.5 rounded ${
                          tx.verification_status === 'MATCHED'
                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        }`}>
                          {tx.verification_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-colors"
          >
            Close View
          </button>
        </div>

      </div>
    </div>
  )
}
