import React from 'react';

export const AmbientBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-[#fafafa] dark:bg-[#020617]">
      {/* Layer 1: Subtle grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.4] dark:opacity-[0.1]"></div>
      
      {/* Layer 2: Teal radial glow */}
      <div className="absolute -top-64 -right-64 w-[800px] h-[800px] bg-[#14B8A6] rounded-full mix-blend-multiply filter blur-[150px] opacity-[0.08] dark:opacity-15 animate-float-slow"></div>
      
      {/* Layer 3: Indigo radial glow */}
      <div className="absolute -bottom-64 -left-64 w-[800px] h-[800px] bg-[#6366f1] rounded-full mix-blend-multiply filter blur-[150px] opacity-[0.08] dark:opacity-15 animate-float-slow" style={{ animationDelay: '10s' }}></div>
    </div>
  );
};
