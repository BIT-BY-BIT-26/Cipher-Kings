'use client';

import { CheckCircle, Clock, AlertTriangle, ExternalLink, Copy } from 'lucide-react';
import { useState } from 'react';

type VerificationStatus = 'verified' | 'pending' | 'tampered';

interface VerificationBadgeProps {
  status: VerificationStatus;
  txSignature?: string;
  slot?: number;
  compact?: boolean;
}

const statusConfig = {
  verified: {
    label: 'Verified',
    icon: CheckCircle,
    bg: 'bg-[var(--mc-green-light)]',
    text: 'text-[var(--mc-teal)]',
    border: 'border-[var(--mc-teal)]/20',
  },
  pending: {
    label: 'Pending',
    icon: Clock,
    bg: 'bg-[var(--mc-amber-light)]',
    text: 'text-[var(--mc-amber)]',
    border: 'border-[var(--mc-amber)]/20',
  },
  tampered: {
    label: 'Tampered',
    icon: AlertTriangle,
    bg: 'bg-[var(--mc-red-light)]',
    text: 'text-[var(--mc-red)]',
    border: 'border-[var(--mc-red)]/20',
  },
};

export function VerificationBadge({ status, txSignature, slot, compact = false }: VerificationBadgeProps) {
  const [copied, setCopied] = useState(false);
  const config = statusConfig[status];
  const Icon = config.icon;

  const copyTx = () => {
    if (txSignature) {
      navigator.clipboard.writeText(txSignature);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${config.bg} ${config.text} border ${config.border}`}
        role="status"
        aria-label={`Verification status: ${config.label}`}
      >
        <Icon className="w-3 h-3" />
        <span className="text-xs">{config.label}</span>
      </span>
    );
  }

  return (
    <div className={`rounded-lg border ${config.border} ${config.bg} p-3`} role="status" aria-label={`Verification status: ${config.label}`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${config.text}`} />
        <span className={`text-sm ${config.text}`}>{config.label} on Solana</span>
      </div>
      {txSignature && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-mono truncate max-w-[180px]">{txSignature}</span>
          <button onClick={copyTx} className="hover:text-foreground transition-colors" aria-label="Copy transaction signature">
            {copied ? <CheckCircle className="w-3 h-3 text-[var(--mc-teal)]" /> : <Copy className="w-3 h-3" />}
          </button>
          <a
            href={`https://explorer.solana.com/tx/${txSignature}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
            aria-label="View on Solana Explorer"
          >
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
      {slot && <div className="text-xs text-muted-foreground mt-1">Slot: {slot.toLocaleString()}</div>}
    </div>
  );
}
