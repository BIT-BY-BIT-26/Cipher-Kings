'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Users, Calendar, Pill, FileText, ArrowRight, Stethoscope,
  Clock, AlertTriangle, CheckCircle, Shield, Activity,
  Video, MapPin, Send, Plus, ChevronRight, Sparkles,
  FlaskConical, Eye, Pencil, ExternalLink, TrendingUp,
  UserCheck, ClipboardList, Info, Zap, Loader2, User
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import {
  mockDoctorPatients, mockDoctorNotes, mockDoctors,
  DRUG_INTERACTIONS, MOCK_TX, MOCK_PDA,
  type DoctorPatient, type DoctorNote
} from '../lib/mock-data';
import { useDoctorStats, useDoctorPatients, useDoctorNotes } from '../hooks/use-api';
import { api } from '../lib/api-client';

// ── Helpers ────────────────────────────────────────────────────────────────────

function getConsentTimeLeft(expiry?: string): { label: string; urgent: boolean } {
  if (!expiry) return { label: '—', urgent: false };
  const ms = new Date(expiry).getTime() - Date.now();
  if (ms <= 0) return { label: 'Expired', urgent: true };
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  if (h < 6)  return { label: `${h}h ${m}m`, urgent: true };
  if (h < 24) return { label: `${h}h left`, urgent: false };
  return { label: `${Math.floor(h / 24)}d left`, urgent: false };
}

const CONSENT_CHIP: Record<DoctorPatient['consentStatus'], string> = {
  active:  'bg-[var(--mc-green-light)] text-[var(--mc-green)]',
  expired: 'bg-[var(--mc-red-light)] text-[var(--mc-red)]',
  pending: 'bg-[var(--mc-amber-light)] text-[var(--mc-amber)]',
  none:    'bg-secondary text-muted-foreground',
};

const URGENCY_CHIP: Record<DoctorPatient['urgencyFlag'], string> = {
  routine:   'bg-[var(--mc-blue-light)] text-[var(--mc-blue)]',
  'follow-up': 'bg-[var(--mc-amber-light)] text-[var(--mc-amber)]',
  urgent:    'bg-[var(--mc-red-light)] text-[var(--mc-red)]',
};

const NOTE_ICON: Record<DoctorNote['type'], React.ElementType> = {
  visit_note:  FileText,
  prescription: Pill,
  referral:    Send,
};

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionHeader({
  title, linkTo, linkLabel, icon: Icon, badge,
}: {
  title: string; linkTo?: string; linkLabel?: string;
  icon?: React.ElementType; badge?: number;
}) {
  return (
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-muted-foreground" />}
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</span>
        {badge !== undefined && badge > 0 && (
          <span className="bg-[var(--mc-red)] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none">
            {badge}
          </span>
        )}
      </div>
      {linkTo && (
        <Link href={linkTo} className="flex items-center gap-0.5 text-[11px] text-[var(--mc-blue)] hover:underline">
          {linkLabel ?? 'View all'}<ArrowRight className="w-2.5 h-2.5" />
        </Link>
      )}
    </div>
  );
}

function StatCard({
  label, value, sub, icon: Icon, color, trend,
}: {
  label: string; value: string; sub: string;
  icon: React.ElementType; color: string; trend?: boolean;
}) {
  return (
    <div className="bg-card border border-border rounded-lg p-3 hover:shadow-[var(--shadow-sm)] transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <div className={`w-7 h-7 rounded-md bg-[var(--${color}-light)] flex items-center justify-center`}>
          <Icon className={`w-3.5 h-3.5 text-[var(--${color})]`} />
        </div>
        {trend && <TrendingUp className="w-3 h-3 text-[var(--mc-green)]" />}
      </div>
      <p className="text-lg font-semibold text-foreground leading-none">{value}</p>
      <p className="text-[11px] text-muted-foreground mt-1">{label}</p>
      <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>
    </div>
  );
}

// ── Appointment queue row ──────────────────────────────────────────────────────
function QueueRow({ patient, onStart }: { patient: DoctorPatient; onStart: () => void }) {
  return (
    <div className="flex items-center gap-2.5 py-2 border-b border-border last:border-0 group">
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[var(--mc-blue)] to-[var(--mc-teal)] flex items-center justify-center shrink-0 text-white text-[10px] font-semibold">
        {patient.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-[12px] font-medium text-foreground truncate">{patient.name}</p>
          <span className={`text-[9px] px-1 py-0.5 rounded font-medium shrink-0 ${URGENCY_CHIP[patient.urgencyFlag]}`}>
            {patient.urgencyFlag}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
            <Clock className="w-2.5 h-2.5" />{patient.todaySlot}
          </span>
          <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
            {patient.visitType === 'telemedicine'
              ? <><Video className="w-2.5 h-2.5" />Tele</>
              : <><MapPin className="w-2.5 h-2.5" />In-person</>}
          </span>
        </div>
      </div>
      <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium shrink-0 ${CONSENT_CHIP[patient.consentStatus]}`}>
        {patient.consentStatus}
      </span>
      <button
        onClick={onStart}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded bg-[var(--mc-blue)] text-white hover:bg-[var(--mc-blue-dark)]"
        title="Start Visit"
      >
        <ChevronRight className="w-3 h-3" />
      </button>
    </div>
  );
}

// ── Patient consent row ────────────────────────────────────────────────────────
function PatientRow({ patient }: { patient: DoctorPatient }) {
  const time = getConsentTimeLeft(patient.consentExpiry);
  return (
    <div className="flex items-center gap-2.5 py-2 border-b border-border last:border-0 group">
      <div className="w-7 h-7 rounded-md bg-[var(--mc-teal-light)] flex items-center justify-center shrink-0">
        <User className="w-3.5 h-3.5 text-[var(--mc-teal)]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <p className="text-[12px] font-medium text-foreground truncate">{patient.name}</p>
          {time.urgent && patient.consentStatus === 'active' && (
            <AlertTriangle className="w-2.5 h-2.5 text-[var(--mc-amber)] shrink-0" />
          )}
        </div>
        <p className="text-[10px] text-muted-foreground truncate">{patient.primaryCondition}</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${CONSENT_CHIP[patient.consentStatus]}`}>
          {patient.consentStatus}
        </span>
        <span className={`text-[10px] ${time.urgent ? 'text-[var(--mc-amber)]' : 'text-muted-foreground'}`}>
          {time.label}
        </span>
      </div>
      <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => toast.info(`${patient.recordCount} records for ${patient.name}`)}
          className="p-1 rounded hover:bg-secondary"
          title="View Records"
        >
          <Eye className="w-3 h-3 text-[var(--mc-teal)]" />
        </button>
        <button
          onClick={() => toast.info(`Writing note for ${patient.name}`)}
          className="p-1 rounded hover:bg-secondary"
          title="Write Note"
        >
          <Pencil className="w-3 h-3 text-[var(--mc-blue)]" />
        </button>
      </div>
    </div>
  );
}

// ── Note row ──────────────────────────────────────────────────────────────────
function NoteRow({ note, onPublish }: { note: DoctorNote; onPublish?: () => void }) {
  const Icon = NOTE_ICON[note.type];
  const typeColor = {
    visit_note:  'bg-[var(--mc-blue-light)] text-[var(--mc-blue)]',
    prescription:'bg-[var(--mc-teal-light)] text-[var(--mc-teal)]',
    referral:    'bg-[var(--mc-purple-light)] text-[var(--mc-purple)]',
  }[note.type];

  return (
    <div className="flex items-center gap-2.5 py-2 border-b border-border last:border-0 group">
      <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${typeColor}`}>
        <Icon className="w-3.5 h-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[12px] font-medium text-foreground truncate">{note.title}</p>
        <p className="text-[10px] text-muted-foreground">{note.patientName} · {note.date}</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {note.status === 'draft' && onPublish && (
          <button
            onClick={onPublish}
            className="text-[10px] px-2 py-0.5 rounded bg-[var(--mc-amber)] text-white hover:opacity-90 font-medium"
          >
            Publish
          </button>
        )}
        <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${
          note.status === 'published'
            ? 'bg-[var(--mc-green-light)] text-[var(--mc-green)]'
            : 'bg-[var(--mc-amber-light)] text-[var(--mc-amber)]'
        }`}>
          {note.status}
        </span>
        {note.txSignature && (
          <button
            onClick={() => toast.info(`TX: ${note.txSignature}`)}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            title="View TX"
          >
            <ExternalLink className="w-3 h-3 text-muted-foreground" />
          </button>
        )}
      </div>
    </div>
  );
}

// ── Drug Interaction Checker ───────────────────────────────────────────────────
function DrugCheckerPanel() {
  const [drug1, setDrug1] = useState('');
  const [drug2, setDrug2] = useState('');
  const [result, setResult] = useState<null | typeof DRUG_INTERACTIONS[0]>(null);
  const [checking, setChecking] = useState(false);

  const check = () => {
    if (!drug1.trim() || !drug2.trim()) { toast.error('Enter both drug names.'); return; }
    setChecking(true);
    setTimeout(() => {
      const match = DRUG_INTERACTIONS.find(
        (d) =>
          (d.drug1.toLowerCase() === drug1.trim().toLowerCase() &&
           d.drug2.toLowerCase() === drug2.trim().toLowerCase()) ||
          (d.drug1.toLowerCase() === drug2.trim().toLowerCase() &&
           d.drug2.toLowerCase() === drug1.trim().toLowerCase())
      );
      setResult(match ?? {
        drug1: drug1.trim(), drug2: drug2.trim(),
        severity: 'none' as const,
        description: 'No known interaction found in MediChain database.',
      });
      setChecking(false);
    }, 700);
  };

  const SEV = {
    none:     { cls: 'bg-[var(--mc-green-light)] text-[var(--mc-green)]',   icon: CheckCircle, label: 'No Interaction' },
    mild:     { cls: 'bg-[var(--mc-blue-light)] text-[var(--mc-blue)]',     icon: Info,         label: 'Mild' },
    moderate: { cls: 'bg-[var(--mc-amber-light)] text-[var(--mc-amber)]',   icon: AlertTriangle,label: 'Moderate' },
    severe:   { cls: 'bg-[var(--mc-red-light)] text-[var(--mc-red)]',       icon: AlertTriangle,label: 'SEVERE' },
  };

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="flex items-center gap-1.5 mb-2.5">
        <FlaskConical className="w-3.5 h-3.5 text-[var(--mc-purple)]" />
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Drug Interaction Check</p>
      </div>
      <div className="space-y-1.5">
        <input
          value={drug1}
          onChange={(e) => { setDrug1(e.target.value); setResult(null); }}
          placeholder="Drug A  (e.g. Amlodipine)"
          className="w-full px-2.5 py-1.5 text-[12px] rounded-md bg-secondary border border-border focus:outline-none focus:ring-1 focus:ring-[var(--mc-blue)] text-foreground placeholder:text-muted-foreground"
          onKeyDown={(e) => e.key === 'Enter' && check()}
        />
        <p className="text-center text-[10px] text-muted-foreground">vs.</p>
        <input
          value={drug2}
          onChange={(e) => { setDrug2(e.target.value); setResult(null); }}
          placeholder="Drug B  (e.g. Simvastatin)"
          className="w-full px-2.5 py-1.5 text-[12px] rounded-md bg-secondary border border-border focus:outline-none focus:ring-1 focus:ring-[var(--mc-blue)] text-foreground placeholder:text-muted-foreground"
          onKeyDown={(e) => e.key === 'Enter' && check()}
        />
        <button
          onClick={check}
          disabled={checking}
          className="w-full py-1.5 rounded-md bg-[var(--mc-purple)] text-white text-[11px] font-medium hover:opacity-90 disabled:opacity-60 transition-opacity flex items-center justify-center gap-1.5"
        >
          {checking ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
          {checking ? 'Checking…' : 'Check Interaction'}
        </button>
      </div>

      {result && (() => {
        const cfg = SEV[result.severity];
        const Icon = cfg.icon;
        return (
          <div className={`mt-2 p-2.5 rounded-md ${cfg.cls}`}>
            <div className="flex items-center gap-1.5 mb-1">
              <Icon className="w-3 h-3" />
              <span className="text-[11px] font-semibold">{cfg.label}</span>
            </div>
            <p className="text-[10px] leading-relaxed">{result.description}</p>
          </div>
        );
      })()}

      <p className="mt-1.5 text-[10px] text-muted-foreground">
        Try: Amlodipine/Simvastatin · Warfarin/Aspirin
      </p>
    </div>
  );
}

// ── Consent Request Panel ──────────────────────────────────────────────────────
function ConsentRequestPanel() {
  const [walletId, setWalletId] = useState('');
  const [scopes, setScopes] = useState<string[]>(['Lab Reports']);
  const [duration, setDuration] = useState('48h');
  const [sending, setSending] = useState(false);

  const SCOPE_OPTIONS = ['Lab Reports', 'Prescriptions', 'Visit Notes', 'Imaging'];
  const DURATION_OPTIONS = ['24h', '48h', '72h', '7 days'];

  const toggle = (s: string) =>
    setScopes((p) => p.includes(s) ? p.filter(x => x !== s) : [...p, s]);

  const send = () => {
    if (!walletId.trim()) { toast.error('Enter a patient wallet or ID.'); return; }
    if (!scopes.length)   { toast.error('Select at least one record type.'); return; }
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setWalletId('');
      toast.success('Consent request sent on-chain', {
        description: `TX: ${MOCK_TX.sig1.slice(0, 12)}… PDA: ${MOCK_PDA.pda1.slice(0, 10)}…`,
      });
    }, 1000);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="flex items-center gap-1.5 mb-2.5">
        <Shield className="w-3.5 h-3.5 text-[var(--mc-teal)]" />
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Request Patient Access</p>
      </div>
      <div className="space-y-2.5">
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Patient Wallet / ID</label>
          <input
            value={walletId}
            onChange={(e) => setWalletId(e.target.value)}
            placeholder="7vK8...mN3p or P-001"
            className="w-full px-2.5 py-1.5 text-[12px] rounded-md bg-secondary border border-border focus:outline-none focus:ring-1 focus:ring-[var(--mc-teal)] text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Record Types</label>
          <div className="flex flex-wrap gap-1">
            {SCOPE_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => toggle(s)}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                  scopes.includes(s)
                    ? 'bg-[var(--mc-teal)] text-white'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Duration</label>
          <div className="flex gap-1">
            {DURATION_OPTIONS.map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                className={`flex-1 py-1 rounded text-[10px] font-medium transition-colors ${
                  duration === d
                    ? 'bg-[var(--mc-blue)] text-white'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={send}
          disabled={sending}
          className="w-full py-1.5 rounded-md bg-[var(--mc-teal)] text-white text-[11px] font-medium hover:opacity-90 disabled:opacity-60 transition-opacity flex items-center justify-center gap-1.5"
        >
          {sending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
          {sending ? 'Signing & Sending…' : 'Send Consent Request'}
        </button>
      </div>
    </div>
  );
}

// ── On-chain status (doctor) ───────────────────────────────────────────────────
function OnChainWidget({ consentCount }: { consentCount: number }) {
  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="flex items-center gap-1.5 mb-2.5">
        <Activity className="w-3.5 h-3.5 text-[var(--mc-teal)]" />
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">On-Chain Status</p>
      </div>
      <div className="space-y-1.5">
        {[
          { label: 'Network',     value: <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[var(--mc-green)] animate-pulse" />Solana Mainnet</span> },
          { label: 'My Wallet',   value: <span className="font-mono">4xY2…pQrS</span> },
          { label: 'License PDA', value: <button onClick={() => toast.info(MOCK_PDA.pda3)} className="font-mono text-[var(--mc-blue)] hover:underline">{MOCK_PDA.pda3.slice(0, 8)}…</button> },
          { label: 'Active PDAs', value: `${consentCount} permissions` },
          { label: 'Last TX',     value: <button onClick={() => toast.info(MOCK_TX.sig1)} className="font-mono text-[var(--mc-blue)] hover:underline">{MOCK_TX.sig1.slice(0, 8)}…</button> },
        ].map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground">{label}</span>
            <span className="text-[11px] text-foreground">{value}</span>
          </div>
        ))}
        <div className="pt-1.5 border-t border-border flex items-center gap-1">
          <CheckCircle className="w-3 h-3 text-[var(--mc-green)]" />
          <span className="text-[10px] text-[var(--mc-green)]">License verified on-chain</span>
        </div>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export function DoctorDashboard() {
  const doctor = mockDoctors[0];
  const { data: apiStats } = useDoctorStats();
  const { data: apiPatients, refetch: refetchPatients } = useDoctorPatients();
  const { data: apiNotes, refetch: refetchNotes } = useDoctorNotes();

  const allPatients: DoctorPatient[] = (apiPatients as DoctorPatient[] | null) ?? mockDoctorPatients;

  const todayPatients    = allPatients.filter((p) => p.todaySlot);
  const consentedPatients= allPatients.filter((p) => (p.consentStatus ?? '').toLowerCase() === 'active');
  const expiredConsents  = allPatients.filter((p) => (p.consentStatus ?? '').toLowerCase() === 'expired');
  const pendingConsents  = allPatients.filter((p) => (p.consentStatus ?? '').toLowerCase() === 'pending');

  const [notes, setNotes]       = useState(mockDoctorNotes);
  const [patientTab, setPatientTab] = useState<'all' | 'active' | 'expired' | 'pending'>('all');

  const displayNotes: DoctorNote[] = (apiNotes as DoctorNote[] | null) ?? notes;
  const draftNotes = displayNotes.filter((n) => n.status === 'draft');

  const filteredPatients = allPatients.filter((p) => {
    if (patientTab === 'all') return true;
    return (p.consentStatus ?? '').toLowerCase() === patientTab;
  });

  const handlePublish = async (id: string) => {
    try {
      await api.doctorNotes.publish(id);
      await refetchNotes();
      toast.success('Note anchored on-chain');
    } catch {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === id
            ? { ...n, status: 'published' as const, txSignature: MOCK_TX.sig4, ipfsCid: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco' }
            : n
        )
      );
      toast.success('Note anchored on-chain', { description: `TX: ${MOCK_TX.sig4.slice(0, 14)}…` });
    }
  };

  const urgentAlerts = [
    ...expiredConsents.map((p) => ({ patient: p, msg: 'consent expired' })),
    ...allPatients
      .filter((p) => (p.consentStatus ?? '').toLowerCase() === 'active' && getConsentTimeLeft(p.consentExpiry).urgent)
      .map((p) => ({ patient: p, msg: getConsentTimeLeft(p.consentExpiry).label })),
  ];

  return (
    <div className="p-4 lg:p-5 max-w-7xl mx-auto">
      <Toaster position="top-right" richColors />

      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--mc-teal)] to-[var(--mc-blue-dark)] flex items-center justify-center shrink-0">
            <Stethoscope className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Good morning, Dr. {doctor.name.replace('Dr. ', '')}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {doctor.specialization} · License {doctor.licenseNo}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {draftNotes.length > 0 && (
            <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[var(--mc-amber-light)] border border-[var(--mc-amber)]/20 text-[var(--mc-amber)] text-[11px] font-medium">
              <ClipboardList className="w-3.5 h-3.5" />
              {draftNotes.length} draft{draftNotes.length > 1 ? 's' : ''} pending
            </span>
          )}
          <Link
            href="/prescriptions"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--mc-teal)]/30 text-[var(--mc-teal)] text-[12px] font-medium hover:bg-[var(--mc-teal-light)] transition-colors"
          >
            <Pill className="w-3.5 h-3.5" /> New Prescription
          </Link>
          <Link
            href="/doctor-visit"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[var(--mc-blue)] text-white text-[12px] font-medium hover:bg-[var(--mc-blue-dark)] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Start Visit
          </Link>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Today's Patients"    value={apiStats?.todaysAppointments != null ? String(apiStats.todaysAppointments) : String(todayPatients.length)}     sub={`${todayPatients.filter(p => p.visitType === 'telemedicine').length} telemedicine`} icon={Users}         color="mc-blue"   trend />
        <StatCard label="Active Consents"     value={apiStats?.totalPatients != null ? String(apiStats.totalPatients) : String(consentedPatients.length)} sub={`${expiredConsents.length} expired · ${pendingConsents.length} pending`}           icon={UserCheck}    color="mc-teal" />
        <StatCard label="Prescriptions/week"  value="3"                               sub="1 dispensed"                                                                       icon={Pill}         color="mc-purple" trend />
        <StatCard label="Pending Notes"       value={String(draftNotes.length)}        sub="Need IPFS publish"                                                                 icon={ClipboardList} color={draftNotes.length > 0 ? 'mc-amber' : 'mc-green'} />
      </div>

      {/* ── Alerts ── */}
      {urgentAlerts.length > 0 && (
        <div className="flex items-start gap-2 bg-[var(--mc-amber-light)] border border-[var(--mc-amber)]/30 rounded-lg px-3 py-2.5 mb-4">
          <AlertTriangle className="w-3.5 h-3.5 text-[var(--mc-amber)] shrink-0 mt-0.5" />
          <div>
            <p className="text-[11px] font-semibold text-[var(--mc-amber-dark)]">Consent Alerts</p>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {urgentAlerts.map(({ patient, msg }) => (
                <span key={patient.id} className="text-[10px] bg-white/60 rounded px-1.5 py-0.5 text-foreground">
                  <strong>{patient.name}</strong> — {msg}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Main layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2/3 */}
        <div className="lg:col-span-2 space-y-4">

          {/* Today's queue */}
          <div className="bg-card border border-border rounded-lg p-3">
            <SectionHeader
              title="Today's Queue"
              linkTo="/appointments"
              linkLabel="Manage"
              icon={Calendar}
              badge={todayPatients.length}
            />
            {todayPatients.length === 0 ? (
              <p className="text-[12px] text-muted-foreground py-4 text-center">No appointments today.</p>
            ) : (
              <div>
                {todayPatients
                  .sort((a, b) => (a.todaySlot ?? '').localeCompare(b.todaySlot ?? ''))
                  .map((p) => (
                    <QueueRow
                      key={p.id}
                      patient={p}
                      onStart={() => toast.success(`Starting visit with ${p.name}`, { description: 'Opening Doctor Visit…' })}
                    />
                  ))}
              </div>
            )}
          </div>

          {/* My patients with tabs */}
          <div className="bg-card border border-border rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">My Patients</span>
              </div>
              <div className="flex items-center gap-0.5">
                {(['all', 'active', 'expired', 'pending'] as const).map((tab) => {
                  const count = tab === 'active' ? consentedPatients.length
                    : tab === 'expired' ? expiredConsents.length
                    : tab === 'pending' ? pendingConsents.length
                    : allPatients.length;
                  return (
                    <button
                      key={tab}
                      onClick={() => setPatientTab(tab)}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors capitalize ${
                        patientTab === tab
                          ? 'bg-[var(--mc-teal)] text-white'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {tab} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
            {filteredPatients.length === 0 ? (
              <p className="text-[12px] text-muted-foreground py-4 text-center">No patients in this category.</p>
            ) : (
              <div>
                {filteredPatients.map((p) => <PatientRow key={p.id ?? p.name} patient={p} />)}
              </div>
            )}
          </div>

          {/* Recent notes */}
          <div className="bg-card border border-border rounded-lg p-3">
            <SectionHeader title="Recent Notes & Records" linkTo="/doctor-visit" linkLabel="New note" icon={FileText} />
            <div>
              {displayNotes.map((note) => (
                <NoteRow
                  key={note.id}
                  note={note}
                  onPublish={note.status === 'draft' ? () => handlePublish(note.id) : undefined}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right 1/3 */}
        <div className="space-y-3">
          <OnChainWidget consentCount={consentedPatients.length} />

          {/* AI copilot teaser */}
          <div className="bg-gradient-to-br from-[var(--mc-purple-light)] to-[var(--mc-blue-light)] border border-[var(--mc-purple)]/20 rounded-lg p-3">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--mc-purple)]" />
              <p className="text-[11px] font-semibold text-foreground">AI Copilot</p>
            </div>
            <p className="text-[11px] text-muted-foreground mb-2 leading-relaxed">
              Sunita Sharma (T2D) — potential HbA1c trend suggesting insulin resistance. Confidence: 87%.
            </p>
            <Link
              href="/ai-insights"
              className="flex items-center justify-center gap-1 w-full py-1.5 rounded-md bg-[var(--mc-purple)] text-white text-[11px] font-medium hover:opacity-90 transition-opacity"
            >
              <Sparkles className="w-3 h-3" /> View AI Insights
            </Link>
          </div>

          <ConsentRequestPanel />
          <DrugCheckerPanel />

          {/* Quick actions */}
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">Quick Actions</p>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: 'Doctor Visit',  icon: Stethoscope,   path: '/doctor-visit',  color: 'mc-blue' },
                { label: 'Prescriptions', icon: Pill,          path: '/prescriptions', color: 'mc-teal' },
                { label: 'Appointments',  icon: Calendar,      path: '/appointments',  color: 'mc-amber' },
                { label: 'Audit Log',     icon: ClipboardList, path: '/audit',         color: 'mc-purple' },
              ].map((a) => (
                <Link
                  key={a.path}
                  href={a.path}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-md bg-[var(--${a.color}-light)] hover:shadow-[var(--shadow-xs)] transition-all text-center`}
                >
                  <a.icon className={`w-4 h-4 text-[var(--${a.color})]`} />
                  <span className="text-[10px] text-foreground leading-tight">{a.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
