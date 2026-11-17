import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export const RiskBanner = () => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-amber-950/40 border-b border-amber-800/40 text-amber-200/90 text-xs py-2 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <p className="leading-tight">
            <strong className="text-amber-300 font-semibold">High-Risk Investment Warning:</strong> Online trading in Forex, CFDs, and Synthetic Indices involves significant risk of loss. 74% to 89% of retail investor accounts lose money. Please consider whether you understand how these financial instruments work and whether you can afford to take the high risk of losing your capital.
          </p>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-amber-400/80 hover:text-amber-200 p-0.5 rounded transition-colors shrink-0"
          aria-label="Dismiss warning"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};