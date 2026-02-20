'use client';

import { useState } from 'react';
import {
  Code, Copy, CheckCircle, Palette, Type, Layers, Zap, Database,
  ChevronDown, ChevronUp, Box, Terminal, FileJson
} from 'lucide-react';
import { toast, Toaster } from 'sonner';

const tokenJSON = `{
  "color": {
    "mc-blue": { "value": "#0066FF", "type": "color" },
    "mc-blue-light": { "value": "#EFF6FF", "type": "color" },
    "mc-blue-dark": { "value": "#1E40AF", "type": "color" },
    "mc-teal": { "value": "#0D9488", "type": "color" },
    "mc-teal-light": { "value": "#F0FDFA", "type": "color" },
    "mc-amber": { "value": "#F59E0B", "type": "color" },
    "mc-amber-light": { "value": "#FFFBEB", "type": "color" },
    "mc-red": { "value": "#EF4444", "type": "color" },
    "mc-red-light": { "value": "#FEF2F2", "type": "color" },
    "mc-green": { "value": "#10B981", "type": "color" },
    "mc-purple": { "value": "#8B5CF6", "type": "color" },
    "background": { "value": "#F8FAFB", "type": "color" },
    "foreground": { "value": "#0F172A", "type": "color" },
    "card": { "value": "#FFFFFF", "type": "color" },
    "border": { "value": "#E2E8F0", "type": "color" },
    "muted": { "value": "#F1F5F9", "type": "color" },
    "muted-foreground": { "value": "#64748B", "type": "color" }
  },
  "spacing": {
    "1": "4px", "2": "8px", "3": "12px", "4": "16px",
    "5": "20px", "6": "24px", "8": "32px", "10": "40px",
    "12": "48px", "16": "64px"
  },
  "radius": {
    "xs": "4px", "sm": "6px", "md": "8px", "lg": "12px",
    "xl": "16px", "2xl": "20px", "full": "9999px"
  },
  "typography": {
    "fontFamily": "'Inter', system-ui, sans-serif",
    "fontMono": "'JetBrains Mono', monospace",
    "scale": {
      "h1": { "size": "30px", "weight": 600, "lineHeight": 1.3, "tracking": "-0.025em" },
      "h2": { "size": "24px", "weight": 600, "lineHeight": 1.35, "tracking": "-0.02em" },
      "h3": { "size": "20px", "weight": 500, "lineHeight": 1.4 },
      "h4": { "size": "16px", "weight": 500, "lineHeight": 1.5 },
      "body": { "size": "14px", "weight": 400, "lineHeight": 1.6 },
      "caption": { "size": "12px", "weight": 400, "lineHeight": 1.5 },
      "overline": { "size": "10px", "weight": 500, "lineHeight": 1.5, "transform": "uppercase" }
    }
  },
  "elevation": {
    "xs": "0 1px 2px rgba(15,23,42,0.04)",
    "sm": "0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)",
    "md": "0 4px 6px -1px rgba(15,23,42,0.06), 0 2px 4px -2px rgba(15,23,42,0.04)",
    "lg": "0 10px 15px -3px rgba(15,23,42,0.06), 0 4px 6px -4px rgba(15,23,42,0.04)",
    "xl": "0 20px 25px -5px rgba(15,23,42,0.08), 0 8px 10px -6px rgba(15,23,42,0.04)"
  },
  "motion": {
    "fast": "150ms ease-out",
    "normal": "200ms ease-out",
    "slow": "300ms ease-in-out",
    "spring": "500ms cubic-bezier(0.34, 1.56, 0.64, 1)"
  }
}`;

const walletSignJSX = `// WalletSign Modal — React/Tailwind Example
import { Wallet, Shield, X } from 'lucide-react';

function WalletSignModal({ title, description, onSign, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-card rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-mc-blue" />
            <h3>{title}</h3>
          </div>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
        {/* What & Why panel */}
        <div className="bg-blue-50 rounded-lg p-3 mb-4 text-xs">
          <p><strong>What:</strong> Creates an AccessPermission PDA</p>
          <p><strong>Why:</strong> Required for consent verification</p>
          <p><strong>Gas:</strong> ~0.00025 SOL (~$0.04)</p>
        </div>
        <button onClick={onSign}
          className="w-full bg-mc-blue text-white py-3 rounded-xl flex items-center justify-center gap-2">
          <Wallet className="w-4 h-4" /> Sign with Wallet
        </button>
      </div>
    </div>
  );
}`;

const consentCardJSX = `// Smart Contract Consent Card
function ConsentCard({ doctorName, fields, duration, pdaAddress, onGrant, onDeny }) {
  return (
    <div className="border border-mc-blue/20 rounded-xl overflow-hidden">
      <div className="bg-mc-blue-light px-5 py-3">
        <p className="text-sm text-mc-blue-dark">Access Request</p>
      </div>
      <div className="p-5">
        <p className="text-sm mb-4">
          {doctorName} is requesting access to view your{' '}
          {fields.join(', ')} for the next {duration}.
          This action creates an on-chain permission record.
          You can revoke anytime; revocations are recorded publicly.
        </p>
        <div className="bg-gray-50 rounded-lg p-3 mb-4">
          <p className="text-xs text-gray-500">PDA: {pdaAddress}</p>
          <p className="text-xs text-gray-500">Gas: ~0.00025 SOL</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onGrant}
            className="flex-1 bg-mc-blue text-white py-2.5 rounded-lg">
            Sign & Grant
          </button>
          <button onClick={onDeny}
            className="px-4 py-2.5 rounded-lg border">Deny</button>
        </div>
      </div>
    </div>
  );
}`;

const apiPayloads = `// === API Call Payloads ===

// 1. Build Transaction (Anchor)
POST /api/v1/tx/build
{
  "instruction": "grant_access",
  "params": {
    "patient_wallet": "7vK8fGn4pLm2qRs9tUwX3zAb5cDe6Hj7kLmN3p",
    "doctor_wallet": "4xY2bN6cP8rQ1sT3uV5wX7yZ9aB0dE2fG4hI6kL",
    "fields": ["lab_reports", "prescriptions", "visit_notes"],
    "duration_seconds": 259200,
    "permission_type": "read_only"
  }
}

// 2. Submit Transaction
POST /api/v1/tx/submit
{
  "signed_transaction": "base64_encoded_signed_tx...",
  "wallet_pubkey": "7vK8fGn4pLm2qRs9tUwX3zAb5cDe6Hj7kLmN3p"
}

// 3. Grant Access Payload
{
  "access_type": "READ_ONLY",
  "patient_pubkey": "7vK8...mN3p",
  "doctor_pubkey": "4xY2...hG7k",
  "fields_granted": ["lab_reports", "prescriptions", "visit_notes"],
  "expires_at": "2026-02-22T09:30:00Z",
  "consent_signature": "ed25519_sig_base64...",
  "pda_address": "HzJ9qK8rL2mN3oP4qR5sT6uV7wX8yZ9aB0cD1eF2gH"
}

// 4. Create Prescription Payload
{
  "prescription_id": "RX-2026-0215-0451",
  "doctor_wallet": "9pL5...rT2w",
  "patient_wallet": "7vK8...mN3p",
  "diagnosis": "Essential Hypertension (I10)",
  "medications": [
    {
      "name": "Amlodipine",
      "dosage": "5mg",
      "frequency": "Once daily (morning)",
      "duration": "30 days",
      "side_effects": ["Dizziness", "Swelling of ankles"]
    }
  ],
  "ipfs_cid": "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco",
  "content_hash": "sha256:a3f8c1d2e4b5a6c7d8e9f0...",
  "doctor_signature": "ed25519_sig_base64..."
}

// 5. Upload Record Pipeline
// Step 1: Encrypt
POST /api/v1/records/encrypt
{ "content": "<raw_file_bytes>", "patient_pubkey": "7vK8...mN3p" }
// Response: { "encrypted_content": "base64...", "content_hash": "sha256:..." }

// Step 2: Upload to S3 (staging)
POST /api/v1/records/upload
{ "encrypted_content": "base64...", "content_type": "application/pdf" }
// Response: { "s3_key": "records/7vK8.../abc123.enc" }

// Step 3: Pin to IPFS
POST /api/v1/records/pin
{ "s3_key": "records/7vK8.../abc123.enc" }
// Response: { "cid": "QmXoypizjW3W..." }

// Step 4: Register on-chain
POST /api/v1/tx/build
{
  "instruction": "register_record",
  "params": {
    "patient_wallet": "7vK8...mN3p",
    "content_hash": "sha256:a3f8c1d2...",
    "ipfs_cid": "QmXoypizjW3W...",
    "record_type": "lab_report",
    "metadata": { "title": "CBC Report", "author": "PathLab Central" }
  }
}
// Response: { "transaction": "base64_unsigned_tx...", "estimated_fee": 0.00025 }`;

export function DeveloperHandoffPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['tokens']));

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast.success('Copied to clipboard');
  };

  const sections = [
    {
      id: 'tokens',
      title: 'Design Tokens (JSON)',
      icon: Palette,
      description: 'Full token set: colors, spacing, radii, type scale, elevation, motion. Compatible with Tailwind & Style Dictionary.',
      code: tokenJSON,
    },
    {
      id: 'wallet-sign',
      title: 'WalletSign Modal Component',
      icon: Box,
      description: 'React/Tailwind JSX for the wallet signature modal with What & Why panel and gas estimate.',
      code: walletSignJSX,
    },
    {
      id: 'consent-card',
      title: 'Consent Card Component',
      icon: Layers,
      description: 'Smart Contract Consent Card showing PDAs, shared fields, duration, and plain-language summary.',
      code: consentCardJSX,
    },
    {
      id: 'api-payloads',
      title: 'API Payloads & Endpoints',
      icon: Terminal,
      description: 'Example API call payloads for build-tx, submit-tx, grant_access, create_prescription, and upload pipeline.',
      code: apiPayloads,
    },
  ];

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto">
      <Toaster position="top-right" />

      <div className="mb-8">
        <h1 className="text-foreground flex items-center gap-2">
          <Code className="w-6 h-6 text-[var(--mc-blue)]" />
          Developer Handoff
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Token names, component specs, example JSX snippets, and API endpoint payloads.
        </p>
      </div>

      {/* Component variants table */}
      <div className="bg-card border border-border rounded-xl p-5 mb-6 overflow-x-auto">
        <h3 className="text-foreground mb-4">Component Variants & Props</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 pr-4 text-muted-foreground">Component</th>
              <th className="text-left py-2 pr-4 text-muted-foreground">Variants</th>
              <th className="text-left py-2 pr-4 text-muted-foreground">Key Props</th>
            </tr>
          </thead>
          <tbody className="text-foreground">
            {[
              { name: 'VerificationBadge', variants: 'verified | pending | tampered', props: 'status, txSignature, slot, compact' },
              { name: 'ConsentCard', variants: 'pending | expanded', props: 'request, onGrant, onDeny, onViewDetails' },
              { name: 'MedicalRecordCard', variants: 'list | grid', props: 'record, onView, onShare' },
              { name: 'WalletAuthModal', variants: 'choose | wallet | email | otp | success', props: 'open, onClose, onSuccess' },
              { name: 'AIChatCard', variants: 'readonly | editable', props: 'insight, isEditable, onAccept, onPublish' },
              { name: 'PermissionTemplate', variants: 'read-only | read+download | emergency | write-limited', props: 'template, onSelect' },
              { name: 'EmergencyQR', variants: 'generate | scanner | log', props: 'jwt, expiresIn, onRotate' },
              { name: 'AuditTimeline', variants: 'compact | expanded', props: 'entries, onCopyTx, onViewExplorer' },
              { name: 'FileUpload', variants: 'idle | uploading | processed', props: 'onUpload, progress, extractedFields' },
            ].map((comp) => (
              <tr key={comp.name} className="border-b border-border last:border-0">
                <td className="py-2 pr-4 font-mono text-[var(--mc-blue)]">{comp.name}</td>
                <td className="py-2 pr-4 text-xs">{comp.variants}</td>
                <td className="py-2 font-mono text-xs text-muted-foreground">{comp.props}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Interaction states */}
      <div className="bg-card border border-border rounded-xl p-5 mb-6">
        <h3 className="text-foreground mb-4">Interaction States</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {['Default', 'Hover', 'Active', 'Disabled', 'Loading'].map((state) => (
            <div key={state} className="text-center">
              <div className={`rounded-lg p-3 mb-1 ${
                state === 'Default' ? 'bg-[var(--mc-blue)] text-white' :
                state === 'Hover' ? 'bg-[var(--mc-blue-dark)] text-white' :
                state === 'Active' ? 'bg-[var(--mc-blue-dark)] text-white ring-2 ring-[var(--mc-blue)]/30' :
                state === 'Disabled' ? 'bg-[var(--mc-blue)]/40 text-white/60 cursor-not-allowed' :
                'bg-[var(--mc-blue)] text-white animate-pulse'
              }`}>
                <p className="text-xs">Button</p>
              </div>
              <span className="text-xs text-muted-foreground">{state}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {['Skeleton', 'Empty State', 'Error State'].map((state) => (
            <div key={state} className="bg-secondary/50 rounded-lg p-3 text-center">
              {state === 'Skeleton' && (
                <div className="space-y-2">
                  <div className="h-3 bg-secondary rounded animate-pulse" />
                  <div className="h-3 bg-secondary rounded animate-pulse w-2/3" />
                </div>
              )}
              {state === 'Empty State' && <p className="text-xs text-muted-foreground">No data available</p>}
              {state === 'Error State' && <p className="text-xs text-[var(--mc-red)]">Failed to load</p>}
              <span className="text-[10px] text-muted-foreground mt-1 block">{state}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Demo TX signatures */}
      <div className="bg-card border border-border rounded-xl p-5 mb-6">
        <h3 className="text-foreground mb-3">Sample Demo TX Signatures</h3>
        <div className="space-y-2">
          {[
            { label: 'Access Grant', sig: '5Tz9fRbKn8vYkJp2m3LqNfS7wXtgD6hA4zRcE1Mv9aBpC2dFgH3jKlMn5QrStUv' },
            { label: 'Record Create', sig: '3xYz7wVuTsRqPo4nMlKjIhGfEdCbA9z8y7x6w5v4u3t2s1r0qponmlkjihgfedcb' },
            { label: 'Prescription', sig: '7aB3cD4eF5gH6iJ7kL8mN9oP0qR1sT2uV3wX4yZ5aB6cD7eF8gH9iJ0kL1mN2oP' },
            { label: 'Emergency', sig: '2pQ3rS4tU5vW6xY7zA8bC9dE0fG1hI2jK3lM4nO5pQ6rS7tU8vW9xY0zA1bC2dE' },
          ].map((tx) => (
            <div key={tx.label} className="flex items-center gap-3 bg-secondary/50 rounded-lg p-2">
              <span className="text-xs text-muted-foreground w-28">{tx.label}</span>
              <code className="text-[11px] text-foreground font-mono flex-1 truncate">{tx.sig}</code>
              <button
                onClick={() => copyCode(tx.sig, tx.label)}
                className="shrink-0"
                aria-label={`Copy ${tx.label} signature`}
              >
                {copiedId === tx.label ? (
                  <CheckCircle className="w-3.5 h-3.5 text-[var(--mc-teal)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Code sections */}
      {sections.map((section) => (
        <div key={section.id} className="bg-card border border-border rounded-xl mb-4 overflow-hidden">
          <button
            onClick={() => toggleSection(section.id)}
            className="w-full flex items-center gap-3 px-5 py-4 hover:bg-secondary/30 transition-colors"
            aria-expanded={expandedSections.has(section.id)}
          >
            <section.icon className="w-5 h-5 text-[var(--mc-blue)]" />
            <div className="text-left flex-1">
              <p className="text-sm text-foreground">{section.title}</p>
              <p className="text-xs text-muted-foreground">{section.description}</p>
            </div>
            {expandedSections.has(section.id) ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
          {expandedSections.has(section.id) && (
            <div className="border-t border-border">
              <div className="flex items-center justify-between px-5 py-2 bg-secondary/30">
                <span className="text-xs text-muted-foreground">
                  {section.id === 'tokens' ? 'JSON' : section.id === 'api-payloads' ? 'HTTP / JSON' : 'TSX'}
                </span>
                <button
                  onClick={() => copyCode(section.code, section.id)}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {copiedId === section.id ? (
                    <><CheckCircle className="w-3 h-3 text-[var(--mc-teal)]" /> Copied</>
                  ) : (
                    <><Copy className="w-3 h-3" /> Copy</>
                  )}
                </button>
              </div>
              <pre className="p-5 overflow-x-auto text-xs text-foreground font-mono bg-secondary/10 max-h-[500px]">
                <code>{section.code}</code>
              </pre>
            </div>
          )}
        </div>
      ))}

      {/* Microcopy reference */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-foreground mb-4 flex items-center gap-2">
          <Type className="w-4 h-4 text-[var(--mc-purple)]" /> Microcopy Reference
        </h3>
        <div className="space-y-4">
          {[
            {
              context: 'Consent Request',
              copy: 'Dr. Mehta is requesting access to view your lab reports, prescriptions and visit notes for the next 72 hours. This action will create an on-chain permission record. You can revoke anytime; revocations are recorded publicly. View details',
            },
            {
              context: 'Mid-Prescription Revoke',
              copy: 'Access revoked. Doctor can no longer view your records. This event is recorded on-chain.',
            },
            {
              context: 'Publish Record',
              copy: 'This will save an encrypted copy to IPFS and register a tamper-proof hash on Solana. Proceed?',
            },
            {
              context: 'Emergency Access',
              copy: 'Emergency break-glass access activated. Critical fields exposed. This event is immutably recorded on-chain. Patient will be notified.',
            },
            {
              context: 'Wallet Sign Prompt',
              copy: 'Sign this transaction to confirm your consent. No funds will be transferred. Estimated gas: ~0.00025 SOL.',
            },
          ].map((mc) => (
            <div key={mc.context} className="border-b border-border pb-3 last:border-0 last:pb-0">
              <p className="text-xs text-[var(--mc-blue)] mb-1">{mc.context}</p>
              <p className="text-sm text-foreground italic">"{mc.copy}"</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
