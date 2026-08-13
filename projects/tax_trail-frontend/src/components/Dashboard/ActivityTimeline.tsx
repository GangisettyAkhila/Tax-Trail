import React from 'react';
import { FileText, FileSpreadsheet, CheckCircle2, Shield } from 'lucide-react';

export interface ActivityItem {
  id: string;
  type: 'receipt' | 'statement' | 'verification' | 'proof';
  title: string;
  timestamp: string;
  status: 'success' | 'pending' | 'failed';
}

interface ActivityTimelineProps {
  activities: ActivityItem[];
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ activities }) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'receipt': return <FileText className="w-4 h-4 text-blue-500" />;
      case 'statement': return <FileSpreadsheet className="w-4 h-4 text-indigo-500" />;
      case 'verification': return <CheckCircle2 className="w-4 h-4 text-teal-500" />;
      case 'proof': return <Shield className="w-4 h-4 text-purple-500" />;
      default: return <FileText className="w-4 h-4 text-slate-500" />;
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case 'receipt': return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
      case 'statement': return 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800';
      case 'verification': return 'bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800';
      case 'proof': return 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800';
      default: return 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/40 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Recent Activity</h3>
      
      {activities.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-slate-500 dark:text-slate-400">No recent activity found.</p>
        </div>
      ) : (
        <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 space-y-8">
          {activities.map((activity, idx) => (
            <div key={activity.id || idx} className="relative pl-6">
              <span className={`absolute -left-[17px] top-1 flex h-8 w-8 items-center justify-center rounded-full border bg-white dark:bg-slate-900 ${getBg(activity.type)}`}>
                {getIcon(activity.type)}
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{activity.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{activity.timestamp}</p>
                </div>
                <div className="mt-2 sm:mt-0">
                  <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                    {activity.status === 'success' ? 'Completed' : activity.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
