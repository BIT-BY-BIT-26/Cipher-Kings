'use client';

import { Shield, Clock, Eye, FileText, AlertCircle, Wallet, X, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import type { AccessRequest } from '../lib/mock-data';

interface ConsentCardProps {
  request: AccessRequest;
  onGrant?: () => void;
  onDeny?: () => void;
  onViewDetails?: () => void;
}

export function ConsentCard({ request, onGrant, onDeny, onViewDetails }: ConsentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [signing, setSigning] = useState(false);

  const handleGrant = () => {
    setSigning(true);
    setTimeout(() => {
      setSigning(false);
      onGrant?.();
    }, 2000);
  };

  return (
    <div className="bg-card border border-[var(--mc-blue)]/20 rounded-xl overflow-hidden shadow-[var(--shadow-md)]" role="region" aria-label="Access consent request">
      {/* Header */}
      <div className="bg-[var(--mc-blue-light)] px-5 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[var(--mc-blue)] flex items-center justify-center">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm text-[var(--mc-blue-dark)]">Access Request</p>
          <p className="text-xs text-muted-foreground">Requires your wallet signature</p>
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <p className="text-sm text-foreground mb-4">
          <span className="font-semibold">{request.doctorName}</span>{' '}
          <span className="text-muted-foreground">({request.doctorSpecialization})</span>{' '}
          is requesting access to view your{' '}
          <span className="font-medium">{request.fieldsRequested.join(', ').toLowerCase()}</span>{' '}
          for the next <span className="font-medium">{request.duration}</span>.
          This action will create an on-chain permission record. You can revoke anytime;
          revocations are recorded publicly.
        </p>

        {/* What will be shared */}
        <div className="bg-secondary/50 rounded-lg p-3 mb-4">
          <p className="text-xs text-muted-foreground mb-2">Fields to be shared:</p>
          <div className="flex flex-wrap gap-2">
            {request.fieldsRequested.map((field) => (
              <span key={field} className="inline-flex items-center gap-1 bg-card text-xs px-2 py-1 rounded-md border border-border">
                <Eye className="w-3 h-3 text-[var(--mc-blue)]" />
                {field}
              </span>
            ))}
          </div>
        </div>

        {/* On-chain details expandable */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-[var(--mc-blue)] hover:underline mb-3"
          aria-expanded={expanded}
        >
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          What will be on-chain
        </button>

        {expanded && (
          <div className="bg-secondary/30 rounded-lg p-3 mb-4 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <FileText className="w-3 h-3 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-foreground">AccessPermission PDA</p>
                <p className="text-muted-foreground font-mono text-[10px]">{request.pdaAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-3 h-3 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-foreground">Duration: {request.duration}</p>
                <p className="text-muted-foreground">Auto-expires, or revoke anytime</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <AlertCircle className="w-3 h-3 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-foreground">Gas estimate: ~0.00025 SOL (~$0.04)</p>
                <p className="text-muted-foreground">Relayer fallback available (gasless)</p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleGrant}
            disabled={signing}
            className="flex-1 flex items-center justify-center gap-2 bg-[var(--mc-blue)] text-white rounded-lg px-4 py-2.5 hover:bg-[var(--mc-blue-dark)] transition-colors disabled:opacity-60"
            aria-label="Grant access and sign with wallet"
          >
            <Wallet className="w-4 h-4" />
            {signing ? 'Waiting for signature...' : 'Sign & Grant Access'}
          </button>
          <button
            onClick={onDeny}
            className="px-4 py-2.5 rounded-lg border border-border text-muted-foreground hover:bg-secondary transition-colors"
            aria-label="Deny access request"
          >
            Deny
          </button>
        </div>

        <button
          onClick={onViewDetails}
          className="mt-3 text-xs text-[var(--mc-blue)] hover:underline w-full text-center"
        >
          View details
        </button>
      </div>
    </div>
  );
}
