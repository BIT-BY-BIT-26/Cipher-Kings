'use client';

import { useState } from 'react';
import {
  ScrollText, Filter, Search, ExternalLink, Copy, CheckCircle,
  Shield, FileText, AlertTriangle, Clock, ChevronDown, Bell, X
} from 'lucide-react';
import { mockAuditEntries } from '../lib/mock-data';
import { toast, Toaster } from 'sonner';
import { useAuditLogs } from '../hooks/use-api';

const actionIcons: Record<string, { icon: React.ElementType; color: string }> = {
  ACCESS_GRANTED: { icon: Shield, color: 'mc-teal' },
  ACCESS_REVOKED: { icon: X, color: 'mc-red' },
  RECORD_CREATED: { icon: FileText, color: 'mc-blue' },
  PRESCRIPTION_ISSUED: { icon: FileText, color: 'mc-purple' },
  EMERGENCY_ACCESS: { icon: AlertTriangle, color: 'mc-red' },
};

export function AuditLogPage() {
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { data: apiLogs } = useAuditLogs();
  const entries = (apiLogs as any[] | null) ?? mockAuditEntries;

  const filtered = entries.filter((e: any) => {
    const matchSearch = (e.details ?? e.description ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (e.actor ?? e.actorName ?? '').toLowerCase().includes(search.toLowerCase());
    const matchAction = filterAction === 'all' || (e.action ?? '') === filterAction;
    return matchSearch && matchAction;
  });

  const copyTx = (tx: string, id: string) => {
    navigator.clipboard.writeText(tx);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast.success('Transaction signature copied');
  };

  const actions = ['all', ...new Set(entries.map((e: any) => e.action))];

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <Toaster position="top-right" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-[var(--mc-blue)]" />
            Audit Log & Notifications
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Immutable on-chain entries. Every action recorded transparently.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audit entries..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] text-sm outline-none focus:border-[var(--mc-blue)]"
            aria-label="Search audit log"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {actions.map((a) => (
            <button
              key={a}
              onClick={() => setFilterAction(a)}
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
                filterAction === a ? 'bg-[var(--mc-blue)] text-white' : 'bg-secondary text-muted-foreground'
              }`}
            >
              {a === 'all' ? 'All' : a.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-6 top-0 bottom-0 w-px bg-border" aria-hidden="true" />

        <div className="space-y-4">
          {filtered.map((entry: any) => {
            const config = actionIcons[entry.action] || { icon: FileText, color: 'mc-blue' };
            const Icon = config.icon;
            const txSig = entry.txSignature ?? entry.txHash ?? 'N/A';
            const slot = entry.slot ?? 0;
            const actor = entry.actor ?? entry.actorName ?? 'System';
            const details = entry.details ?? entry.description ?? entry.action;
            const actorRole = (entry.actorRole ?? 'system').toLowerCase();
            return (
              <div key={entry.id} className="relative flex gap-4 pl-2">
                {/* Timeline dot */}
                <div className={`relative z-10 w-8 h-8 rounded-full bg-[var(--${config.color}-light)] flex items-center justify-center shrink-0 border-2 border-background`}>
                  <Icon className={`w-4 h-4 text-[var(--${config.color})]`} />
                </div>

                {/* Entry card */}
                <div className="flex-1 bg-card border border-border rounded-xl p-4 hover:shadow-[var(--shadow-sm)] transition-all">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className={`text-xs bg-[var(--${config.color}-light)] text-[var(--${config.color})] px-2 py-0.5 rounded-full`}>
                          {entry.action.replace(/_/g, ' ')}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          actorRole === 'emergency' ? 'bg-[var(--mc-red-light)] text-[var(--mc-red)]' :
                          actorRole === 'patient' ? 'bg-[var(--mc-teal-light)] text-[var(--mc-teal)]' :
                          'bg-[var(--mc-blue-light)] text-[var(--mc-blue)]'
                        }`}>
                          {actorRole}
                        </span>
                      </div>
                      <p className="text-sm text-foreground mb-1">{details}</p>
                      <p className="text-xs text-muted-foreground">
                        by {actor}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(entry.timestamp ?? entry.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Transaction details */}
                  <div className="mt-3 pt-3 border-t border-border flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                    {txSig !== 'N/A' && (
                      <span className="flex items-center gap-1">
                        TX: <span className="font-mono">{txSig.slice(0, 12)}...{txSig.slice(-4)}</span>
                        <button
                          onClick={() => copyTx(txSig, entry.id)}
                          className="hover:text-foreground transition-colors"
                          aria-label="Copy transaction signature"
                        >
                          {copiedId === entry.id ? (
                            <CheckCircle className="w-3 h-3 text-[var(--mc-teal)]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </span>
                    )}
                    {slot > 0 && <span>Slot: {slot.toLocaleString()}</span>}
                    {txSig !== 'N/A' && (
                      <a
                        href={`https://explorer.solana.com/tx/${txSig}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[var(--mc-blue)] hover:underline"
                      >
                        Explorer <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
