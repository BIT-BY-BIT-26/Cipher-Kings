'use client';

import { useState } from 'react';
import {
  Search, Filter, Upload, Grid, List, Lock, ExternalLink, Copy, CheckCircle,
  FileText, Eye, Download, Hash, Calendar, Clock, ChevronDown, X, Shield,
  Share2, User, Wallet, Info
} from 'lucide-react';
import { MedicalRecordCard } from '../components/medical-record-card';
import { VerificationBadge } from '../components/verification-badge';
import { mockRecords, MOCK_CID } from '../lib/mock-data';
import type { MedicalRecord } from '../lib/mock-data';
import { toast, Toaster } from 'sonner';
import { useRecords } from '../hooks/use-api';

export function RecordsPage() {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [decrypted, setDecrypted] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareDoctor, setShareDoctor] = useState('');
  const [shareDuration, setShareDuration] = useState('48');
  const [shareScopes, setShareScopes] = useState({ read: true, download: false });

  const { data: apiRecords, loading } = useRecords(filterType !== 'all' ? filterType.toUpperCase() : undefined);
  const records = (apiRecords as any[] | null) ?? mockRecords;

  const filtered = records.filter((r: any) => {
    const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
      (r.author ?? r.authorName ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || (r.type ?? '').toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesType;
  });

  const types = ['all', 'lab_report', 'prescription', 'visit_note', 'imaging', 'vaccination', 'discharge'];

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <Toaster position="top-right" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground">Medical Records</h1>
          <p className="text-sm text-muted-foreground mt-1">{loading ? 'Loading…' : `${records.length} records, all encrypted & verified on-chain`}</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--mc-blue)] text-white text-sm hover:bg-[var(--mc-blue-dark)] transition-colors">
          <Upload className="w-4 h-4" /> Upload Record
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search records..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] focus:ring-2 focus:ring-[var(--mc-blue)]/20 outline-none transition-all text-sm"
            aria-label="Search records"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
                filterType === t ? 'bg-[var(--mc-blue)] text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              {t === 'all' ? 'All' : t.replace('_', ' ').replace(/^\w/, c => c.toUpperCase())}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
          <button onClick={() => setViewMode('list')} className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-card shadow-sm' : ''}`} aria-label="List view">
            <List className="w-4 h-4" />
          </button>
          <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-card shadow-sm' : ''}`} aria-label="Grid view">
            <Grid className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Records list */}
        <div className={`flex-1 ${selectedRecord ? 'hidden lg:block' : ''}`}>
          {viewMode === 'list' ? (
            <div className="space-y-3">
              {filtered.map((record) => (
                <MedicalRecordCard
                  key={record.id}
                  record={record}
                  onView={() => { setSelectedRecord(record); setDecrypted(false); }}
                  onShare={() => { setSelectedRecord(record); setShowShareModal(true); }}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((record) => (
                <MedicalRecordCard
                  key={record.id}
                  record={record}
                  onView={() => { setSelectedRecord(record); setDecrypted(false); }}
                  onShare={() => { setSelectedRecord(record); setShowShareModal(true); }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Record Viewer Panel */}
        {selectedRecord && !showShareModal && (
          <div className={`${selectedRecord ? 'w-full lg:w-[440px]' : 'hidden'} shrink-0`}>
            <div className="bg-card border border-border rounded-xl overflow-hidden sticky top-20">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <h3 className="text-foreground text-sm">Record Viewer</h3>
                <button onClick={() => setSelectedRecord(null)} className="p-1 rounded hover:bg-secondary" aria-label="Close viewer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                {/* Title */}
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{selectedRecord.type.replace('_', ' ').toUpperCase()}</p>
                  <h3 className="text-foreground">{selectedRecord.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{selectedRecord.author}</p>
                </div>

                {/* PDF Preview placeholder */}
                <div className="bg-secondary/50 rounded-lg p-6 flex flex-col items-center justify-center border border-border">
                  <FileText className="w-10 h-10 text-muted-foreground mb-2" />
                  <p className="text-xs text-muted-foreground">PDF Preview</p>
                  <p className="text-[10px] text-muted-foreground">{selectedRecord.encrypted ? 'Decrypt to view contents' : 'Click to open full view'}</p>
                </div>

                {/* Verification badge */}
                <VerificationBadge
                  status={selectedRecord.verificationStatus}
                  txSignature={selectedRecord.txSignature}
                  slot={selectedRecord.slot}
                />

                {/* Metadata panel */}
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Metadata</p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Date:</span>
                      <span className="text-foreground">{new Date(selectedRecord.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Hash className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">IPFS CID:</span>
                      <span className="text-foreground font-mono text-xs truncate">{selectedRecord.ipfsCid.slice(0, 20)}...</span>
                      <button onClick={() => { navigator.clipboard.writeText(selectedRecord.ipfsCid); toast.success('CID copied'); }} aria-label="Copy CID">
                        <Copy className="w-3 h-3 text-muted-foreground hover:text-foreground" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Shield className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">SHA-256:</span>
                      <span className="text-foreground font-mono text-xs truncate">{selectedRecord.sha256Hash.slice(0, 16)}...</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <ExternalLink className="w-4 h-4 text-muted-foreground" />
                      <a href={`https://explorer.solana.com/tx/${selectedRecord.txSignature}`} target="_blank" rel="noopener noreferrer" className="text-[var(--mc-blue)] text-xs hover:underline">
                        View on Solana Explorer
                      </a>
                    </div>
                  </div>
                </div>

                {/* Encryption / Decrypt */}
                {selectedRecord.encrypted && (
                  <div className="bg-[var(--mc-amber-light)] border border-[var(--mc-amber)]/20 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Lock className="w-4 h-4 text-[var(--mc-amber)]" />
                      <span className="text-sm text-foreground">Encrypted Content</span>
                    </div>
                    {!decrypted ? (
                      <>
                        <p className="text-xs text-muted-foreground mb-2">Only accessible if you have an active permission grant for this record.</p>
                        <button
                          onClick={() => setDecrypted(true)}
                          className="w-full bg-[var(--mc-blue)] text-white rounded-lg py-2 text-sm hover:bg-[var(--mc-blue-dark)] transition-colors flex items-center justify-center gap-2"
                        >
                          <Eye className="w-4 h-4" /> Decrypt &amp; View
                        </button>
                      </>
                    ) : (
                      <div className="bg-card rounded-lg p-3 text-xs text-muted-foreground">
                        <p className="text-foreground mb-2 text-sm">Decrypted Preview</p>
                        <p>Patient: Arjun Verma | DOB: 15-Mar-1992</p>
                        <p>Test: Complete Blood Count</p>
                        <p>Hemoglobin: 14.2 g/dL (Normal)</p>
                        <p>WBC: 7,200 /mcL (Normal)</p>
                        <p>Platelets: 250,000 /mcL (Normal)</p>
                        <p>RBC: 5.1 M/mcL (Normal)</p>
                        <p className="mt-2 text-[var(--mc-teal)]">All values within normal range.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Version History */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1 uppercase tracking-wider">
                    <Clock className="w-3 h-3" /> Version History
                  </p>
                  <div className="space-y-2">
                    {(selectedRecord.versions || [{ version: 1, date: selectedRecord.date, txSignature: selectedRecord.txSignature, ipfsCid: selectedRecord.ipfsCid, label: 'Current' }]).map((v) => (
                      <div key={v.version} className="flex items-start gap-2 text-xs">
                        <div className={`w-2 h-2 rounded-full mt-1.5 ${v.label === 'Current' ? 'bg-[var(--mc-teal)]' : 'bg-[var(--mc-gray-300)]'}`} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-foreground">v{v.version} &#8212; {v.label}</span>
                          </div>
                          <p className="text-muted-foreground">{v.date}</p>
                          <p className="text-muted-foreground font-mono text-[10px]">TX: {v.txSignature.slice(0, 16)}...</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2 border-t border-border">
                  <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-border text-sm hover:bg-secondary transition-colors text-muted-foreground">
                    <Download className="w-4 h-4" /> Download
                  </button>
                  <button
                    onClick={() => setShowShareModal(true)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[var(--mc-blue)] text-white text-sm hover:bg-[var(--mc-blue-dark)] transition-colors"
                  >
                    <Share2 className="w-4 h-4" /> Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Share / Permission Modal */}
      {showShareModal && selectedRecord && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-foreground flex items-center gap-2">
                <Share2 className="w-4 h-4 text-[var(--mc-blue)]" /> Share Record
              </h3>
              <button onClick={() => setShowShareModal(false)} className="p-1 rounded hover:bg-secondary" aria-label="Close">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="bg-secondary/50 rounded-lg p-3">
              <p className="text-sm text-foreground">{selectedRecord.title}</p>
              <p className="text-xs text-muted-foreground">{selectedRecord.author} &#183; {selectedRecord.date}</p>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Share with (Doctor Wallet Address)</label>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <input
                  value={shareDoctor}
                  onChange={(e) => setShareDoctor(e.target.value)}
                  placeholder="Enter wallet address or search doctor..."
                  className="flex-1 px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none focus:border-[var(--mc-blue)]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Access Duration</label>
              <div className="flex gap-2">
                {[{ v: '24', l: '24h' }, { v: '48', l: '48h' }, { v: '72', l: '72h' }, { v: '168', l: '7 days' }].map((d) => (
                  <button key={d.v} onClick={() => setShareDuration(d.v)} className={`flex-1 py-2 rounded-lg text-xs transition-colors ${shareDuration === d.v ? 'bg-[var(--mc-blue)] text-white' : 'bg-secondary text-muted-foreground'}`}>
                    {d.l}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Scopes</label>
              <div className="space-y-2">
                {[
                  { key: 'read' as const, label: 'Read Access', desc: 'View encrypted record contents' },
                  { key: 'download' as const, label: 'Download', desc: 'Download encrypted copy' },
                ].map((s) => (
                  <label key={s.key} className="flex items-center justify-between p-2.5 rounded-lg border border-border cursor-pointer hover:bg-secondary/30">
                    <div>
                      <p className="text-sm text-foreground">{s.label}</p>
                      <p className="text-xs text-muted-foreground">{s.desc}</p>
                    </div>
                    <input type="checkbox" checked={shareScopes[s.key]} onChange={(e) => setShareScopes({ ...shareScopes, [s.key]: e.target.checked })} className="w-4 h-4 rounded border-border" />
                  </label>
                ))}
              </div>
            </div>

            {/* What & Why */}
            <div className="bg-[var(--mc-blue-light)] border border-[var(--mc-blue)]/20 rounded-lg p-3">
              <p className="text-xs text-[var(--mc-blue)] flex items-start gap-1">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                This creates an on-chain grant_access transaction. The doctor can only decrypt this record for the specified duration. You can revoke at any time.
              </p>
            </div>

            <button
              onClick={() => { setShowShareModal(false); toast.success('Permission grant transaction created. Sign with wallet to confirm.'); }}
              className="w-full bg-[var(--mc-blue)] text-white py-2.5 rounded-xl hover:bg-[var(--mc-blue-dark)] transition-colors text-sm flex items-center justify-center gap-2"
            >
              <Wallet className="w-4 h-4" /> Create &amp; Sign Grant
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
