import { X } from 'lucide-react';
import { useState } from 'react';

export default function ProposalBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      role="region"
      aria-label="Aviso de propuesta"
      className="relative z-40 border-b border-buey-yellow/25 bg-[#0f0c05] px-4 py-1.5 text-center text-[11px] font-medium text-[#e9d8b4] sm:text-xs"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 pr-7">
        <span className="truncate">
          Propuesta de rediseño para <strong className="text-buey-yellow">Take a buey</strong> · por{' '}
          <span className="text-white">Kal Digital Solutions</span>
        </span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Cerrar aviso de propuesta"
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
