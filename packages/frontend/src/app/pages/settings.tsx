'use client';

import { useState } from 'react';
import {
  Settings as SettingsIcon, Key, Download, Trash2, Shield, Globe,
  Lock, Eye, EyeOff, AlertTriangle, CheckCircle, ExternalLink,
  FileText, Database, Server, Copy, Info
} from 'lucide-react';
import { toast, Toaster } from 'sonner';

export function SettingsPage() {
  const [activeSection, setActiveSection] = useState('keys');
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [language, setLanguage] = useState('en');
  const [exportFormat, setExportFormat] = useState('encrypted-zip');

  const sections = [
    { id: 'keys', label: 'Keys & Security', icon: Key },
    { id: 'export', label: 'Data Export', icon: Download },
    { id: 'ipfs', label: 'IPFS Management', icon: Server },
    { id: 'locale', label: 'Language & Region', icon: Globe },
    { id: 'compliance', label: 'Legal & Compliance', icon: Shield },
  ];

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <Toaster position="top-right" />

      <h1 className="text-foreground mb-6 flex items-center gap-2">
        <SettingsIcon className="w-6 h-6" /> Settings & Compliance
      </h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <nav className="lg:w-56 shrink-0">
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`w-full flex items-center gap-2 px-4 py-3 text-sm transition-colors ${
                  activeSection === s.id ? 'bg-[var(--mc-blue-light)] text-[var(--mc-blue)]' : 'text-muted-foreground hover:bg-secondary/50'
                }`}
              >
                <s.icon className="w-4 h-4" /> {s.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Content */}
        <div className="flex-1 space-y-6">
          {activeSection === 'keys' && (
            <>
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-foreground mb-4">Wallet & Encryption Keys</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Wallet Address</label>
                    <div className="flex items-center gap-2 bg-secondary/50 rounded-lg p-3">
                      <span className="text-sm text-foreground font-mono flex-1">7vK8fGn4pLm2qRs9tUwX3zAb5cDe6Hj7kLmN3p</span>
                      <button onClick={() => { navigator.clipboard.writeText('7vK8fGn4pLm2qRs9tUwX3zAb5cDe6Hj7kLmN3p'); toast.success('Copied'); }} aria-label="Copy wallet address">
                        <Copy className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Encryption Public Key</label>
                    <div className="flex items-center gap-2 bg-secondary/50 rounded-lg p-3">
                      <span className="text-sm text-foreground font-mono flex-1 truncate">
                        {showPrivateKey ? 'ed25519:8HzK3mNpQrStUvWxYz1aBcDeFgHiJkLm...' : '•••••••••••••••••••••••••••••••••'}
                      </span>
                      <button onClick={() => setShowPrivateKey(!showPrivateKey)} aria-label={showPrivateKey ? 'Hide key' : 'Show key'}>
                        {showPrivateKey ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-muted-foreground" />}
                      </button>
                    </div>
                  </div>

                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm hover:bg-secondary transition-colors">
                    <Key className="w-4 h-4" /> Rotate Encryption Key
                  </button>
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-foreground mb-4">Recovery</h3>
                <div className="bg-[var(--mc-amber-light)] border border-[var(--mc-amber)]/20 rounded-lg p-4 mb-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-[var(--mc-amber)] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-foreground">Backup your recovery phrase</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        If you lose access to your wallet, you can recover your encryption keys with this phrase.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--mc-blue)] text-white text-sm hover:bg-[var(--mc-blue-dark)] transition-colors">
                    <Download className="w-4 h-4" /> Download Backup
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm hover:bg-secondary transition-colors">
                    <Eye className="w-4 h-4" /> View Recovery Phrase
                  </button>
                </div>
              </div>
            </>
          )}

          {activeSection === 'export' && (
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-foreground mb-4">Data Export</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Export all your medical records as an encrypted archive. Only you can decrypt this file.
              </p>

              <div className="space-y-3 mb-4">
                {[
                  { value: 'encrypted-zip', label: 'Encrypted ZIP', description: 'AES-256-GCM encrypted archive with your key' },
                  { value: 'json', label: 'JSON (Metadata only)', description: 'Record metadata and hashes, no encrypted content' },
                  { value: 'fhir', label: 'FHIR R4 Bundle', description: 'HL7 FHIR-compliant export for interoperability' },
                ].map((format) => (
                  <label key={format.value} className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    exportFormat === format.value ? 'border-[var(--mc-blue)]/30 bg-[var(--mc-blue-light)]' : 'border-border hover:bg-secondary/50'
                  }`}>
                    <input
                      type="radio"
                      name="format"
                      value={format.value}
                      checked={exportFormat === format.value}
                      onChange={(e) => setExportFormat(e.target.value)}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-sm text-foreground">{format.label}</p>
                      <p className="text-xs text-muted-foreground">{format.description}</p>
                    </div>
                  </label>
                ))}
              </div>

              <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--mc-blue)] text-white text-sm hover:bg-[var(--mc-blue-dark)] transition-colors">
                <Download className="w-4 h-4" /> Export Data
              </button>
            </div>
          )}

          {activeSection === 'ipfs' && (
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-foreground mb-4">IPFS Pin Management</h3>
              <p className="text-sm text-muted-foreground mb-4">
                You can request to unpin records from IPFS. This sets a nullify flag on-chain but does not delete the on-chain hash reference.
              </p>

              <div className="bg-[var(--mc-amber-light)] border border-[var(--mc-amber)]/20 rounded-lg p-3 mb-4">
                <p className="text-xs text-[var(--mc-amber)] flex items-start gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  Unpinning removes the encrypted content from IPFS but the hash remains on Solana permanently. This is an irreversible action.
                </p>
              </div>

              <div className="space-y-2">
                {[
                  { cid: 'QmXoypizjW3W...', size: '2.4 KB', pinned: true },
                  { cid: 'QmYwAPJzv5CZ...', size: '1.8 KB', pinned: true },
                  { cid: 'QmT5NvUtoM5n...', size: '3.1 KB', pinned: true },
                ].map((pin) => (
                  <div key={pin.cid} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-foreground font-mono">{pin.cid}</span>
                      <span className="text-xs text-muted-foreground">{pin.size}</span>
                    </div>
                    <button className="text-xs text-[var(--mc-red)] hover:underline">
                      Request Unpin
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'locale' && (
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-foreground mb-4">Language & Internationalization</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Display Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                  </select>
                </div>
                <p className="text-xs text-muted-foreground flex items-start gap-1">
                  <Info className="w-3 h-3 mt-0.5 shrink-0" />
                  Currently supports English and Hindi. More languages coming soon. All UI strings are localizable.
                </p>
              </div>
            </div>
          )}

          {activeSection === 'compliance' && (
            <div className="space-y-4">
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-foreground mb-4">Legal & Compliance</h3>
                <div className="space-y-3">
                  {[
                    { title: 'HIPAA Compliance', description: 'MediChain AI is designed with HIPAA technical safeguards. PHI is encrypted client-side.', status: 'Aligned' },
                    { title: 'NDHM / ABDM', description: 'Compatible with India\'s National Digital Health Mission standards for health data exchange.', status: 'Compatible' },
                    { title: 'GDPR', description: 'Right to erasure supported via IPFS unpin + on-chain nullify flag.', status: 'Supported' },
                    { title: 'IT Act 2000', description: 'Digital signatures via Ed25519 comply with Information Technology Act requirements.', status: 'Compliant' },
                  ].map((item) => (
                    <div key={item.title} className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg">
                      <CheckCircle className="w-4 h-4 text-[var(--mc-teal)] shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-foreground">{item.title}</p>
                          <span className="text-xs bg-[var(--mc-green-light)] text-[var(--mc-green)] px-2 py-0.5 rounded-full">
                            {item.status}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-foreground mb-3">Legal Documents</h3>
                <div className="space-y-2">
                  {['Terms of Service', 'Privacy Policy', 'Data Processing Agreement', 'HIPAA Business Associate Agreement'].map((doc) => (
                    <a key={doc} href="#" className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                      <span className="text-sm text-foreground flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" /> {doc}
                      </span>
                      <ExternalLink className="w-4 h-4 text-muted-foreground" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}