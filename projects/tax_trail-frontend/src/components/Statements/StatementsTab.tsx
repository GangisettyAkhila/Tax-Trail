import React from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { Transaction } from '../../interfaces/Transaction';

interface StatementsTabProps {
  transactions: Transaction[];
  isUploadingCSV: boolean;
  handleCSVUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isLoading: boolean;
}

export const StatementsTab: React.FC<StatementsTabProps> = ({
  transactions,
  isUploadingCSV,
  handleCSVUpload,
  isLoading
}) => {
  return (
    <div id="statements" className="scroll-mt-32">
      <div className="space-y-6 animate-in fade-in">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Bank Statements</h2>
        </div>

        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-3xl border border-white/40 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden mb-8 p-8">
          {/* Primary Upload Zone */}
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileSpreadsheet className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Upload Bank Statement</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md mx-auto">Import a CSV or PDF statement to match transactions with your uploaded receipts.</p>
            
            <div className="flex justify-center items-center">
              <label className={`cursor-pointer px-6 py-3 ${isUploadingCSV ? 'bg-slate-100 dark:bg-slate-800 text-slate-400' : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover-lift'} rounded-xl font-medium transition-all shadow-sm`}>
                <span>{isUploadingCSV ? 'Uploading...' : 'Select File (CSV/PDF)'}</span>
                <input type="file" className="hidden" accept=".csv,.pdf" onChange={handleCSVUpload} disabled={isUploadingCSV} />
              </label>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-4">Supports CSV, PDF up to 10MB</p>
          </div>
        </div>

        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Recent Transactions</h3>
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-3xl border border-white/40 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-xs uppercase text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Description</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Receipt Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {isLoading ? (
                  [...Array(3)].map((_, i) => (
                    <tr key={`tx-skeleton-${i}`} className="animate-pulse">
                      <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-20"></div></td>
                      <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-32"></div></td>
                      <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-16"></div></td>
                      <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-16"></div></td>
                      <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-20"></div></td>
                    </tr>
                  ))
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-full mb-4">
                          <FileSpreadsheet className="w-10 h-10 text-slate-400" />
                        </div>
                        <h4 className="text-slate-900 dark:text-white font-medium text-lg mb-1">No statements uploaded</h4>
                        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm">Import a statement (CSV or PDF) to match transactions with your receipts.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  transactions.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-5 text-sm text-slate-600 dark:text-slate-400">{t.date}</td>
                      <td className="px-6 py-5 text-sm font-medium text-slate-900 dark:text-white">{t.description}</td>
                      <td className="px-6 py-5 text-sm text-slate-600 dark:text-slate-400">
                        <span className={t.amount < 0 ? 'text-rose-600 dark:text-rose-400 font-medium' : 'text-teal-600 dark:text-teal-400 font-medium'}>
                          {t.amount < 0 ? '-' : ''}${Math.abs(t.amount).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${t.status === 'MATCHED' ? 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-500 dark:text-slate-400 font-mono">
                        {t.receipt_id ? t.receipt_id.substring(0, 8) + '...' : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
