import React from 'react';
import { UploadCloud, PlusCircle, RefreshCw, Inbox, Calendar } from 'lucide-react';
import { Receipt } from '../../interfaces/Receipt';

interface ReceiptsTabProps {
  receipts: Receipt[];
  newReceipt: any;
  setNewReceipt: any;
  handleCreateReceipt: (e: React.FormEvent) => void;
  fingerprintingFile: File | null;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fingerprintResult: string | null;
  handleAddHashedReceipt: () => void;
  isUploadingReceipt: boolean;
  handleVerifyReceipt: (id: string) => void;
}

export const ReceiptsTab: React.FC<ReceiptsTabProps> = ({
  receipts,
  newReceipt,
  setNewReceipt,
  handleCreateReceipt,
  fingerprintingFile,
  handleFileChange,
  fingerprintResult,
  handleAddHashedReceipt,
  isUploadingReceipt,
  handleVerifyReceipt
}) => {
  return (
    <div id="receipts" className="scroll-mt-32">
      <div className="space-y-6 animate-in fade-in">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Receipts</h2>
        </div>
        
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-3xl border border-white/40 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden mb-8 p-8">
          {/* Primary Upload Zone */}
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors mb-6">
            <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Upload Receipt Document</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md mx-auto">Upload a photo or PDF of your receipt. Our system will extract the details automatically.</p>
            
            <div className="flex justify-center items-center">
              <label className="cursor-pointer px-6 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm hover-lift">
                <span>{fingerprintingFile ? fingerprintingFile.name : 'Select File'}</span>
                <input type="file" className="hidden" accept=".jpg,.jpeg,.png,.pdf" onChange={handleFileChange} />
              </label>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-4">Supports JPG, PNG, PDF up to 10MB</p>
            
            {fingerprintResult && (
              <div className="mt-6 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-left max-w-md mx-auto">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">SHA-256 Fingerprint</p>
                <p className="text-xs font-mono text-slate-800 dark:text-slate-200 break-all mb-4">{fingerprintResult}</p>
                <button 
                  onClick={handleAddHashedReceipt}
                  disabled={isUploadingReceipt}
                  className="w-full py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 shadow-sm text-slate-700 dark:text-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 hover-lift"
                >
                  {isUploadingReceipt ? 'Saving...' : 'Save Hashed Receipt'}
                </button>
              </div>
            )}
          </div>

          {/* Collapsible Manual Entry */}
          <details className="group border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <summary className="flex items-center justify-between cursor-pointer p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <span className="font-medium text-slate-700 dark:text-slate-300">Enter receipt details manually</span>
              <span className="text-slate-400 group-open:rotate-180 transition-transform">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
              </span>
            </summary>
            <div className="p-6 bg-white dark:bg-[#111827] border-t border-slate-200 dark:border-slate-800">
              <form onSubmit={handleCreateReceipt} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Merchant Name</label>
                    <input type="text" value={newReceipt.merchant || ''} onChange={e => setNewReceipt({...newReceipt, merchant: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all placeholder:text-slate-400" placeholder="e.g. Amazon, Uber" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Amount</label>
                    <input type="number" step="0.01" value={newReceipt.amount || ''} onChange={e => setNewReceipt({...newReceipt, amount: Number(e.target.value) || 0})} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all placeholder:text-slate-400" placeholder="0.00" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Date</label>
                    <input type="date" value={newReceipt.date || ''} onChange={e => setNewReceipt({...newReceipt, date: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all" required />
                  </div>
                </div>
                <div className="pt-2 flex justify-end">
                  <button type="submit" disabled={isUploadingReceipt} className="px-6 py-2.5 bg-[#14B8A6] hover:bg-[#0f9688] text-white rounded-xl font-medium transition-all shadow-sm hover:shadow-md hover-lift flex items-center gap-2 disabled:opacity-50">
                    {isUploadingReceipt ? <RefreshCw className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                    Save Receipt
                  </button>
                </div>
              </form>
            </div>
          </details>
        </div>

        {/* Receipts List */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Recent Receipts</h3>
          {receipts.length === 0 ? (
            <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-3xl border border-white/40 dark:border-white/10 p-12 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
              <Inbox className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h4 className="text-slate-900 dark:text-white font-medium mb-1">No receipts uploaded yet</h4>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Upload a receipt or add one manually to begin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {receipts.map((receipt) => (
                <div key={receipt.id} className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-5 rounded-2xl border border-white/40 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover-lift transition-shadow group">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-semibold text-slate-900 dark:text-white truncate">{receipt.merchant || 'Unknown Merchant'}</h3>
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${receipt.status === 'VERIFIED' ? 'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                      {receipt.status}
                    </span>
                  </div>
                  <div className="space-y-1 mb-4">
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">${receipt.amount.toFixed(2)}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1"><Calendar className="w-3 h-3" /> {receipt.date}</p>
                  </div>
                  
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <p className="text-xs text-slate-500 dark:text-slate-500 truncate" title={receipt.id}>ID: {receipt.id.substring(0, 8)}...</p>
                    {receipt.status !== 'VERIFIED' && (
                      <button onClick={() => handleVerifyReceipt(receipt.id)} className="text-xs text-teal-600 hover:text-teal-700 dark:text-[#14B8A6] dark:hover:text-teal-400 font-medium">
                        Anchor Proof
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
