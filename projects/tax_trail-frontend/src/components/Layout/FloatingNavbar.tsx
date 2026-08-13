import React from 'react';
import { ShieldCheck, Sun, Moon, RefreshCw, Activity, FileText, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { WalletConnect } from '../WalletConnect';

export const TABS = [
  { id: 'overview', icon: Activity, label: 'Overview' },
  { id: 'receipts', icon: FileText, label: 'Receipts' },
  { id: 'statements', icon: FileSpreadsheet, label: 'Statements' },
  { id: 'verification', icon: CheckCircle2, label: 'Verify' },
] as const;

export type TabId = typeof TABS[number]['id'];

interface FloatingNavbarProps {
  activeTab: TabId;
  scrollToSection: (id: TabId) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  refreshData: () => void;
}

export const FloatingNavbar: React.FC<FloatingNavbarProps> = ({
  activeTab,
  scrollToSection,
  theme,
  toggleTheme,
  refreshData
}) => {
  return (
    <>
      {/* Desktop Floating Navbar */}
      <header className="hidden md:flex fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-5xl px-6 py-3 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl rounded-full items-center justify-between transition-all">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#14B8A6]" />
            <h1 className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">TaxTrail</h1>
          </div>
          
          <nav className="flex space-x-1">
            {TABS.map((tab) => (
              <button 
                key={tab.id}
                onClick={() => scrollToSection(tab.id as TabId)} 
                className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === tab.id ? 'text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
              >
                {activeTab === tab.id && (
                  <div className="absolute inset-0 bg-[#14B8A6] rounded-full shadow-md z-0 animate-scale-in"></div>
                )}
                <span className="relative z-10 flex items-center gap-2"><tab.icon className="h-4 w-4" /> {tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
        
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button onClick={refreshData} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            <RefreshCw className="h-4 w-4" />
          </button>
          <WalletConnect />
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] px-4 py-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-slate-200/50 dark:border-slate-800 shadow-xl rounded-full flex justify-between items-center transition-all">
        {TABS.map((tab) => (
          <button 
            key={tab.id}
            onClick={() => scrollToSection(tab.id as TabId)} 
            className={`flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-colors ${activeTab === tab.id ? 'text-[#14B8A6]' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <tab.icon className="h-5 w-5" /> 
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </>
  );
};
