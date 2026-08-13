import React from 'react';
import { ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { Metrics } from '../../interfaces/Metrics';

interface NextActionCardProps {
  metrics: Metrics | null;
  scrollToSection: (id: string) => void;
}

export const NextActionCard: React.FC<NextActionCardProps> = ({ metrics, scrollToSection }) => {
  const receipts = metrics?.total_receipts || 0;
  const statements = metrics?.total_transactions || 0;
  const proofs = metrics?.proofs_created || 0;
  const matches = metrics?.matched_records || 0;

  let title = "Ready to start";
  let description = "Upload your first receipt to begin.";
  let actionText = "Upload Receipt";
  let actionTarget = "receipts";
  let Icon = ArrowRight;
  let color = "text-[#14B8A6]";
  let bg = "bg-teal-50 dark:bg-teal-900/20";

  if (receipts === 0) {
    title = "Missing Receipts";
    description = "You haven't uploaded any receipts yet. Start by adding a receipt.";
    actionText = "Go to Receipts";
    actionTarget = "receipts";
    Icon = AlertCircle;
    color = "text-amber-500";
    bg = "bg-amber-50 dark:bg-amber-900/20";
  } else if (statements === 0) {
    title = "Missing Statements";
    description = "You have receipts but no bank statements to match them against.";
    actionText = "Go to Statements";
    actionTarget = "statements";
    Icon = AlertCircle;
    color = "text-amber-500";
    bg = "bg-amber-50 dark:bg-amber-900/20";
  } else if (matches < receipts) {
    title = "Pending Verification";
    description = "You have documents ready to be verified and reconciled.";
    actionText = "Run Verification";
    actionTarget = "verification";
    color = "text-blue-500";
    bg = "bg-blue-50 dark:bg-blue-900/20";
  } else if (proofs < matches) {
    title = "Proofs Missing";
    description = "Some verified matches are missing blockchain proofs.";
    actionText = "Generate Proofs";
    actionTarget = "verification";
    color = "text-indigo-500";
    bg = "bg-indigo-50 dark:bg-indigo-900/20";
  } else if (receipts > 0) {
    title = "All Up To Date";
    description = "All your documents are verified and secured on the blockchain.";
    actionText = "View Dashboard";
    actionTarget = "overview";
    Icon = CheckCircle;
    color = "text-emerald-500";
    bg = "bg-emerald-50 dark:bg-emerald-900/20";
  }

  return (
    <div className="bg-white dark:bg-slate-900/70 rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="flex items-center gap-6">
        <div className={`p-4 rounded-2xl ${bg}`}>
          <Icon className={`h-8 w-8 ${color}`} />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-1">{title}</h3>
          <p className="text-slate-500 dark:text-slate-400">{description}</p>
        </div>
      </div>
      <button 
        onClick={() => scrollToSection(actionTarget)}
        className="w-full md:w-auto px-6 py-3 bg-[#14B8A6] hover:bg-teal-600 text-white font-medium rounded-xl transition-all shadow-lg hover:shadow-xl shadow-teal-500/30 hover:-translate-y-0.5 flex items-center justify-center gap-2"
      >
        {actionText}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
};
