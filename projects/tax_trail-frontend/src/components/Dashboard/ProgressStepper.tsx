import React from 'react'
import { Check, Circle, Wallet, FileText, FileSpreadsheet, CheckCircle2, Lock } from 'lucide-react'

interface ProgressStepperProps {
  currentStep: number // 1 to 5
  isWalletConnected: boolean
  hasReceipts: boolean
  hasStatements: boolean
  isVerified: boolean
  hasProofs: boolean
  onNavigateStep?: (path: string) => void
}

export const ProgressStepper: React.FC<ProgressStepperProps> = ({
  currentStep,
  isWalletConnected,
  hasReceipts,
  hasStatements,
  isVerified,
  hasProofs,
  onNavigateStep
}) => {
  const steps = [
    {
      id: 1,
      title: 'Connect Wallet',
      description: 'Link Algorand TestNet wallet',
      icon: Wallet,
      completed: isWalletConnected,
      path: '/'
    },
    {
      id: 2,
      title: 'Add Receipts',
      description: 'Upload or input receipt records',
      icon: FileText,
      completed: hasReceipts,
      path: '/receipts'
    },
    {
      id: 3,
      title: 'Import Statements',
      description: 'Import bank statement CSVs',
      icon: FileSpreadsheet,
      completed: hasStatements,
      path: '/statements'
    },
    {
      id: 4,
      title: 'Run Verification',
      description: 'Execute matching algorithm',
      icon: CheckCircle2,
      completed: isVerified,
      path: '/verify'
    },
    {
      id: 5,
      title: 'Store Proof',
      description: 'Anchor proof to Algorand Box',
      icon: Lock,
      completed: hasProofs,
      path: '/proofs'
    }
  ]

  // Calculate percentage
  const completedCount = steps.filter(s => s.completed).length
  const progressPercent = Math.round((completedCount / steps.length) * 100)

  return (
    <div className="bg-white dark:bg-slate-900/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      {/* Header & Progress Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            Guided Financial Verification Stepper
            <span className="text-[10px] font-mono font-semibold bg-teal-500/10 text-[#14B8A6] px-2 py-0.5 rounded-full border border-[#14B8A6]/20">
              {progressPercent}% Complete
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Follow the 5-step guided journey to anchor tamper-proof financial proofs on Algorand.
          </p>
        </div>
      </div>

      {/* Progress Bar Line */}
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
        <div 
          className="bg-gradient-to-r from-[#14B8A6] to-emerald-400 h-full transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Stepper Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
        {steps.map((step) => {
          const Icon = step.icon
          const isCurrent = currentStep === step.id

          return (
            <div
              key={step.id}
              onClick={() => onNavigateStep && onNavigateStep(step.path)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                step.completed
                  ? 'bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-300'
                  : isCurrent
                  ? 'bg-teal-500/10 border-[#14B8A6] text-slate-900 dark:text-white shadow-sm ring-1 ring-[#14B8A6]'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`p-1.5 rounded-lg ${
                  step.completed 
                    ? 'bg-emerald-500 text-white' 
                    : isCurrent 
                    ? 'bg-[#14B8A6] text-white' 
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                }`}>
                  {step.completed ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                </div>

                <span className="text-[10px] font-mono font-bold text-slate-400">
                  Step {step.id}
                </span>
              </div>

              <div>
                <p className="text-xs font-bold truncate">{step.title}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {step.description}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
