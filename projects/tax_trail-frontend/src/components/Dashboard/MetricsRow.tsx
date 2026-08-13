import React from 'react';
import { FileText, FileSpreadsheet, CheckCircle2, Shield } from 'lucide-react';
import { Metrics } from '../../interfaces/Metrics';

interface MetricsRowProps {
  metrics: Metrics | null;
}

export const MetricsRow: React.FC<MetricsRowProps> = ({ metrics }) => {
  const cards = [
    { label: "Receipts", value: metrics?.total_receipts || 0, icon: FileText, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { label: "Statements", value: metrics?.total_transactions || 0, icon: FileSpreadsheet, color: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-900/20" },
    { label: "Verified Matches", value: metrics?.matched_records || 0, icon: CheckCircle2, color: "text-[#14B8A6]", bg: "bg-teal-50 dark:bg-teal-900/20" },
    { label: "Blockchain Proofs", value: metrics?.proofs_created || 0, icon: Shield, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20" }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
      {cards.map((card, idx) => (
        <div key={idx} className="bg-white dark:bg-slate-900/70 rounded-2xl p-6 border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 flex flex-col items-start justify-center">
          <div className="flex items-center justify-between w-full mb-4">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
            <div className={`p-2 rounded-xl ${card.bg}`}>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
          </div>
          <p className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">{card.value}</p>
        </div>
      ))}
    </div>
  );
};
