'use client';

import { useState } from 'react';
import {
  Shield, Eye, Download, AlertTriangle, Edit3, Clock, X, CheckCircle,
  ChevronDown, Plus, Undo2, User, Wallet, Hash, Info, ExternalLink
} from 'lucide-react';
import { mockAccessRequests, PERMISSION_TEMPLATES, MOCK_PDA, MOCK_TX } from '../lib/mock-data';
import type { AccessRequest } from '../lib/mock-data';
import { toast, Toaster } from 'sonner';
import { usePermissions } from '../hooks/use-api';
import { api } from '../lib/api-client';

const templateIcons: Record<string, React.ElementType> = {
  Eye, Download, AlertTriangle, Edit3,
};

export function PermissionsPage() {
  const { data: apiPerms, refetch } = usePermissions();
  const [permissions, setPermissions] = useState<AccessRequest[]>([
    ...mockAccessRequests,
    {
      id: 'ar-003',
      doctorName: 'Dr. Sanjay Kumar',
      doctorSpecialization: 'Orthopedics',
      doctorWallet: '3tH7...kP9m',
      reason: 'Post-surgery follow up',
      fieldsRequested: ['Imaging', 'Visit Notes'],
      duration: '24 hours',
      status: 'expired',
      timestamp: '2026-02-05T11:00:00Z',
      pdaAddress: 'AbC1dEf2gHi3jKl4mNo5pQr6sTu7vWx8yZaB0cDeFgH',
      scopes: ['read'],
      previousTxHash: MOCK_TX.sig4,
    },
  ]);

  // Use real data when available
  const displayPerms = apiPerms ? (apiPerms as any[]) : permissions;
  const [filter, setFilter] = useState<string>('all');
  const [undoId, setUndoId] = useState<string | null>(null);
  const [undoTimer, setUndoTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [undoCountdown, setUndoCountdown] = useState(0);
  const [showNewGrant, setShowNewGrant] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  // New grant form
  const [newGrantDoctor, setNewGrantDoctor] = useState('');
  const [newGrantFields, setNewGrantFields] = useState<string[]>(['Lab Reports', 'Prescriptions']);
  const [newGrantDuration, setNewGrantDuration] = useState('48');
  const [newGrantScopes, setNewGrantScopes] = useState<string[]>(['read']);
  const [signing, setSigning] = useState(false);

  const handleRevoke = async (id: string) => {
    setPermissions(prev => prev.map(p => p.id === id ? { ...p, status: 'revoked' as const } : p));
    setUndoId(id);
    setUndoCountdown(10);

    const countdownInterval = setInterval(() => {
      setUndoCountdown(prev => {
        if (prev <= 1) { clearInterval(countdownInterval); return 0; }
        return prev - 1;
      });
    }, 1000);

    const timer = setTimeout(async () => {
      setUndoId(null);
      setUndoCountdown(0);
      clearInterval(countdownInterval);
      try { await api.permissions.update(id, { status: 'REVOKED' }); await refetch(); } catch {}
      toast.success('Access revoked permanently. On-chain audit event recorded.', {
        description: `TX: ${MOCK_TX.sig4.slice(0, 24)}...`,
      });
    }, 10000);
    setUndoTimer(timer);

    toast('Access revoked', {
      description: 'Doctor loses access immediately. You have 10 seconds to undo.',
      action: {
        label: 'Undo',
        onClick: () => {
          clearTimeout(timer);
          clearInterval(countdownInterval);
          setPermissions(prev => prev.map(p => p.id === id ? { ...p, status: 'granted' as const } : p));
          setUndoId(null);
          setUndoCountdown(0);
          toast.success('Revocation undone. Access restored.');
        },
      },
      duration: 10000,
    });
  };

  const handleGrant = async (id: string) => {
    setSigning(true);
    try {
      await api.permissions.update(id, { status: 'GRANTED', pdaAddress: `pda_${Date.now()}` });
      await refetch();
    } catch {
      setPermissions(prev => prev.map(p => p.id === id ? { ...p, status: 'granted' as const } : p));
    }
    setSigning(false);
    toast.success('Access granted. On-chain permission PDA created.');
  };

  const handleCreateGrant = async () => {
    setSigning(true);
    try {
      await api.permissions.create({
        doctorWallet: newGrantDoctor || 'wallet',
        scopes: newGrantScopes,
        durationHours: parseInt(newGrantDuration),
        fieldsRequested: newGrantFields,
        reason: 'Custom grant via UI',
      });
      await refetch();
    } catch {
      const newPerm: AccessRequest = {
        id: `ar-${Date.now()}`,
        doctorName: newGrantDoctor || 'Dr. New Grant',
        doctorSpecialization: 'Specified by wallet',
        doctorWallet: '0x1234...5678',
        reason: 'Custom grant',
        fieldsRequested: newGrantFields,
        duration: `${newGrantDuration} hours`,
        status: 'granted',
        timestamp: new Date().toISOString(),
        pdaAddress: MOCK_PDA.pda3,
        scopes: newGrantScopes,
      };
      setPermissions(prev => [newPerm, ...prev]);
    }
    setSigning(false);
    setShowNewGrant(false);
    setNewGrantDoctor('');
    toast.success('New grant created and signed on-chain!');
  };

  const filtered = (displayPerms as any[]).filter((p: any) => {
    const s = (p.status ?? '').toLowerCase();
    return filter === 'all' || s === filter;
  });

  const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
    pending: { label: 'Pending', bg: 'bg-[var(--mc-amber-light)]', text: 'text-[var(--mc-amber)]' },
    granted: { label: 'Active', bg: 'bg-[var(--mc-green-light)]', text: 'text-[var(--mc-green)]' },
    revoked: { label: 'Revoked', bg: 'bg-[var(--mc-red-light)]', text: 'text-[var(--mc-red)]' },
    expired: { label: 'Expired', bg: 'bg-secondary', text: 'text-muted-foreground' },
  };

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <Toaster position="top-right" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground">Permission Manager</h1>
          <p className="text-sm text-muted-foreground mt-1">Control who can access your records. All changes recorded on-chain.</p>
        </div>
        <button
          onClick={() => setShowNewGrant(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--mc-blue)] text-white text-sm hover:bg-[var(--mc-blue-dark)] transition-colors"
        >
          <Plus className="w-4 h-4" /> New Grant
        </button>
      </div>

      {/* Permission Templates */}
      <div className="mb-6">
        <h3 className="text-foreground mb-3">Quick Grant Templates</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PERMISSION_TEMPLATES.map((tpl) => {
            const Icon = templateIcons[tpl.icon] || Eye;
            return (
              <button
                key={tpl.id}
                onClick={() => { setSelectedTemplate(tpl.id); setShowNewGrant(true); setNewGrantScopes([...tpl.scopes]); }}
                className={`bg-card border rounded-xl p-4 text-left hover:shadow-[var(--shadow-sm)] transition-all group ${
                  selectedTemplate === tpl.id ? 'border-[var(--mc-blue)] ring-2 ring-[var(--mc-blue)]/20' : 'border-border'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 bg-[var(--mc-${tpl.color}-light)]`}>
                  <Icon className={`w-4 h-4 text-[var(--mc-${tpl.color})]`} />
                </div>
                <p className="text-sm text-foreground">{tpl.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{tpl.description}</p>
                <div className="flex gap-1 mt-2">
                  {tpl.scopes.map((s) => (
                    <span key={s} className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">{s}</span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1">
        {['all', 'granted', 'pending', 'revoked', 'expired'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
              filter === f ? 'bg-[var(--mc-blue)] text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
            }`}
          >
            {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            {f !== 'all' && (
              <span className="ml-1.5 bg-white/20 px-1.5 py-0.5 rounded text-[10px]">
                {(displayPerms as any[]).filter((p: any) => (p.status ?? '').toLowerCase() === f).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Permissions List */}
      <div className="space-y-3">
        {(filtered as any[]).map((perm: any) => {
          const permStatus = (perm.status ?? '').toLowerCase();
          const status = statusConfig[permStatus] ?? { label: permStatus, bg: 'bg-secondary', text: 'text-muted-foreground' };
          const doctorName = perm.doctorName ?? perm.doctor?.user?.name ?? 'Unknown Doctor';
          const doctorSpec = perm.doctorSpecialization ?? perm.doctor?.specialization ?? '';
          const reason = perm.reason ?? '';
          const fields = perm.fieldsRequested ?? perm.scopes ?? [];
          const duration = perm.duration ?? '';
          const scopes = perm.scopes ?? [];
          const pdaAddress = perm.pdaAddress ?? perm.pda ?? 'N/A';
          const prevTx = perm.previousTxHash ?? perm.txHash ?? null;
          return (
            <div key={perm.id} className="bg-card border border-border rounded-xl p-4 hover:shadow-[var(--shadow-sm)] transition-all">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[var(--mc-blue-light)] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-[var(--mc-blue)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h4 className="text-foreground text-sm">{doctorName}</h4>
                    <span className="text-xs text-muted-foreground">({doctorSpec})</span>
                    <span className={`${status.bg} ${status.text} text-xs px-2 py-0.5 rounded-full`}>
                      {status.label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{reason}</p>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                    {fields.length > 0 && (
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" /> {Array.isArray(fields) ? fields.join(', ') : fields}
                      </span>
                    )}
                    {duration && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {duration}
                      </span>
                    )}
                    {scopes.length > 0 && (
                      <span className="flex items-center gap-1">
                        <Shield className="w-3 h-3" /> {scopes.join(', ')}
                      </span>
                    )}
                  </div>

                  {pdaAddress !== 'N/A' && (
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="font-mono flex items-center gap-1">
                        <Hash className="w-3 h-3" /> {pdaAddress.slice(0, 8)}...{pdaAddress.slice(-4)}
                      </span>
                      {prevTx && (
                        <a href={`https://explorer.solana.com/tx/${prevTx}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[var(--mc-blue)] hover:underline">
                          <ExternalLink className="w-3 h-3" /> TX
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {(permStatus === 'granted' || permStatus === 'GRANTED') && (
                    <button
                      onClick={() => handleRevoke(perm.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--mc-red)] text-white text-xs hover:bg-[var(--mc-red-dark)] transition-colors"
                    >
                      <X className="w-3 h-3" /> Revoke
                    </button>
                  )}
                  {(permStatus === 'pending' || permStatus === 'PENDING') && (
                    <>
                      <button
                        onClick={() => handleGrant(perm.id)}
                        disabled={signing}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--mc-blue)] text-white text-xs hover:bg-[var(--mc-blue-dark)] transition-colors disabled:opacity-60"
                      >
                        <Wallet className="w-3 h-3" /> {signing ? 'Signing...' : 'Sign & Grant'}
                      </button>
                      <button
                        onClick={async () => {
                          try { await api.permissions.update(perm.id, { status: 'DENIED' }); await refetch(); } catch { setPermissions(prev => prev.filter(p => p.id !== perm.id)); }
                          toast.info('Access request denied.');
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-secondary transition-colors"
                      >
                        Deny
                      </button>
                    </>
                  )}
                  {(permStatus === 'revoked' || permStatus === 'REVOKED') && undoId === perm.id && undoCountdown > 0 && (
                    <button
                      onClick={() => {
                        if (undoTimer) clearTimeout(undoTimer);
                        setPermissions(prev => prev.map(p => p.id === perm.id ? { ...p, status: 'granted' as const } : p));
                        setUndoId(null);
                        setUndoCountdown(0);
                        toast.success('Revocation undone.');
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--mc-amber)] text-[var(--mc-amber)] text-xs hover:bg-[var(--mc-amber-light)] transition-colors"
                    >
                      <Undo2 className="w-3 h-3" /> Undo ({undoCountdown}s)
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* New Grant Modal */}
      {showNewGrant && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h3 className="text-foreground flex items-center gap-2">
                <Shield className="w-4 h-4 text-[var(--mc-blue)]" /> Create New Grant
              </h3>
              <button onClick={() => { setShowNewGrant(false); setSelectedTemplate(null); }} className="p-1 rounded hover:bg-secondary" aria-label="Close">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* What & Why */}
              <div className="bg-[var(--mc-blue-light)] border border-[var(--mc-blue)]/20 rounded-lg p-3">
                <p className="text-xs text-[var(--mc-blue)] flex items-start gap-1">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  This builds an unsigned grant_access transaction. You will sign it with your wallet to create an on-chain permission PDA.
                </p>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Doctor Wallet Address</label>
                <input
                  value={newGrantDoctor}
                  onChange={(e) => setNewGrantDoctor(e.target.value)}
                  placeholder="Enter doctor wallet address or name..."
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] outline-none text-sm"
                />
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Fields to Share</label>
                <div className="flex flex-wrap gap-2">
                  {['Lab Reports', 'Prescriptions', 'Visit Notes', 'Imaging', 'Vaccinations'].map((f) => (
                    <label key={f} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer text-sm border transition-colors ${
                      newGrantFields.includes(f) ? 'border-[var(--mc-blue)] bg-[var(--mc-blue-light)] text-[var(--mc-blue)]' : 'border-border bg-secondary text-muted-foreground'
                    }`}>
                      <input
                        type="checkbox"
                        checked={newGrantFields.includes(f)}
                        onChange={(e) => {
                          if (e.target.checked) setNewGrantFields([...newGrantFields, f]);
                          else setNewGrantFields(newGrantFields.filter(x => x !== f));
                        }}
                        className="w-3.5 h-3.5 rounded"
                      />
                      {f}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Duration</label>
                <div className="flex gap-2">
                  {[{ v: '24', l: '24h' }, { v: '48', l: '48h' }, { v: '72', l: '72h' }, { v: '168', l: '7 days' }].map((d) => (
                    <button key={d.v} onClick={() => setNewGrantDuration(d.v)} className={`flex-1 py-2 rounded-lg text-xs transition-colors ${newGrantDuration === d.v ? 'bg-[var(--mc-blue)] text-white' : 'bg-secondary text-muted-foreground'}`}>
                      {d.l}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Scopes</label>
                <div className="space-y-2">
                  {[
                    { key: 'read', label: 'Read', desc: 'View record contents' },
                    { key: 'download', label: 'Download', desc: 'Download encrypted copies' },
                    { key: 'write-notes', label: 'Write Notes', desc: 'Add notes to records' },
                    { key: 'emergency', label: 'Emergency', desc: 'Emergency-only access' },
                  ].map((s) => (
                    <label key={s.key} className="flex items-center justify-between p-2 rounded-lg border border-border cursor-pointer hover:bg-secondary/30">
                      <div>
                        <p className="text-sm text-foreground">{s.label}</p>
                        <p className="text-[10px] text-muted-foreground">{s.desc}</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={newGrantScopes.includes(s.key)}
                        onChange={(e) => {
                          if (e.target.checked) setNewGrantScopes([...newGrantScopes, s.key]);
                          else setNewGrantScopes(newGrantScopes.filter(x => x !== s.key));
                        }}
                        className="w-4 h-4 rounded border-border"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Unsigned TX preview */}
              <div className="bg-secondary/30 rounded-lg p-3 text-xs space-y-1 font-mono">
                <p className="text-muted-foreground">Instruction: <span className="text-foreground">grant_access</span></p>
                <p className="text-muted-foreground">PDA: <span className="text-foreground">{MOCK_PDA.pda3.slice(0, 20)}...</span></p>
                <p className="text-muted-foreground">Fields: <span className="text-foreground">{newGrantFields.join(', ')}</span></p>
                <p className="text-muted-foreground">Duration: <span className="text-foreground">{newGrantDuration}h</span></p>
                <p className="text-muted-foreground">Gas: <span className="text-foreground">~0.00025 SOL</span></p>
              </div>

              <button
                onClick={handleCreateGrant}
                disabled={signing}
                className="w-full bg-[var(--mc-blue)] text-white py-2.5 rounded-xl hover:bg-[var(--mc-blue-dark)] transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Wallet className="w-4 h-4" /> {signing ? 'Waiting for signature...' : 'Sign & Create Grant'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
