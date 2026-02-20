'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Lock, Shield, Sparkles, Calendar, ArrowRight, Bell,
  TrendingUp, FileText, Clock, AlertTriangle, CheckCircle,
  Plus, QrCode, Activity, ChevronRight, Stethoscope, ExternalLink
} from 'lucide-react';
import { ConsentCard } from '../components/consent-card';
import { MedicalRecordCard } from '../components/medical-record-card';
import { AIChatCard } from '../components/ai-chat-card';
import { mockRecords, mockAccessRequests, mockAIInsights, mockAppointments, MOCK_TX } from '../lib/mock-data';
import { toast, Toaster } from 'sonner';
import { useAuth } from '../providers/auth-provider';
import { usePatientStats, useRecords, usePermissions, useAppointments, useAIInsights } from '../hooks/use-api';
import { api } from '../lib/api-client';

// ── Compact stat card ──────────────────────────────────────────────────────────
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

// ── Section header ─────────────────────────────────────────────────────────────
function SectionHeader({ title, linkTo, linkLabel, icon: Icon, badge }: {
  title: string; linkTo?: string; linkLabel?: string;
  icon?: React.ElementType; badge?: number;
}) {
  return (
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-muted-foreground" />}
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</span>
        {badge !== undefined && badge > 0 && (
          <span className="bg-[var(--mc-amber)] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none">
            {badge}
          </span>
        )}
      </div>
      {linkTo && (
        <Link
          href={linkTo}
          className="flex items-center gap-0.5 text-[11px] text-[var(--mc-blue)] hover:underline"
        >
          {linkLabel ?? 'View all'}<ArrowRight className="w-2.5 h-2.5" />
        </Link>
      )}
    </div>
  );
}

// ── On-chain status widget ─────────────────────────────────────────────────────
function OnChainWidget() {
  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="flex items-center gap-1.5 mb-2.5">
        <Activity className="w-3.5 h-3.5 text-[var(--mc-teal)]" />
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">On-Chain Status</p>
      </div>
      <div className="space-y-1.5">
        {[
          { label: 'Network',        value: <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[var(--mc-green)]" />Solana Mainnet</span> },
          { label: 'Last TX',        value: <button onClick={() => toast.info(`TX: ${MOCK_TX.sig1}`)} className="font-mono text-[11px] hover:underline text-[var(--mc-blue)]">{MOCK_TX.sig1.slice(0, 8)}…</button> },
          { label: 'Record PDAs',    value: '24 active' },
          { label: 'Permission PDAs',value: '3 active' },
        ].map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground">{label}</span>
            <span className="text-[11px] text-foreground">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Appointment mini row ───────────────────────────────────────────────────────
function AppointmentRow({ apt }: { apt: typeof mockAppointments[0] }) {
  return (
    <div className="flex items-center gap-2.5 py-2 border-b border-border last:border-0">
      <div className="w-7 h-7 rounded-md bg-[var(--mc-blue-light)] flex items-center justify-center shrink-0">
        <Calendar className="w-3.5 h-3.5 text-[var(--mc-blue)]" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[12px] text-foreground truncate font-medium">{apt.doctorName}</p>
        <p className="text-[10px] text-muted-foreground">{apt.date} · {apt.time}</p>
      </div>
      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
        apt.status === 'approved'
          ? 'bg-[var(--mc-green-light)] text-[var(--mc-green)]'
          : 'bg-[var(--mc-amber-light)] text-[var(--mc-amber)]'
      }`}>
        {apt.status}
      </span>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export function PatientDashboard() {
  const { user } = useAuth();
  const { data: stats } = usePatientStats();
  const { data: records } = useRecords();
  const { data: permissions } = usePermissions();
  const { data: aptData } = useAppointments();
  const { data: insights } = useAIInsights();

  // Pending access requests from real API (fall back to mock)
  const allPermissions = permissions ?? mockAccessRequests;
  const [pendingRequests, setPendingRequests] = useState<typeof mockAccessRequests>(
    (allPermissions as typeof mockAccessRequests).filter((r: any) => r.status === 'pending')
  );

  // Sync pending with real data when it arrives
  const apiPending = permissions
    ? (permissions as any[]).filter((p: any) => p.status === 'PENDING')
    : null;

  const displayRecords = records ?? mockRecords;
  const displayAppointments = (aptData as any[] | null) ?? mockAppointments;
  const displayInsights = insights ?? mockAIInsights;

  const handleGrant = async (id: string) => {
    try {
      await api.permissions.update(id, { status: 'GRANTED', pdaAddress: `pda_${Date.now()}` });
      setPendingRequests(prev => prev.filter(r => r.id !== id));
      toast.success('Access granted. On-chain permission PDA created.');
    } catch {
      // fall back to optimistic update
      setPendingRequests(prev => prev.filter(r => r.id !== id));
      toast.success('Access granted.');
    }
  };

  const handleDeny = async (id: string) => {
    try {
      await api.permissions.update(id, { status: 'DENIED' });
      setPendingRequests(prev => prev.filter(r => r.id !== id));
      toast.info('Access request denied.');
    } catch {
      setPendingRequests(prev => prev.filter(r => r.id !== id));
      toast.info('Access request denied.');
    }
  };

  return (
    <div className="p-4 lg:p-5 max-w-7xl mx-auto">
      <Toaster position="top-right" richColors />

      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-sm font-semibold text-foreground">Welcome back, {user?.name?.split(' ')[0] ?? 'Arjun'}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Your health vault is secure · {stats?.totalRecords ?? (displayRecords as any[]).length} records encrypted
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/emergency"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--mc-red)]/25 text-[var(--mc-red)] text-[12px] font-medium hover:bg-[var(--mc-red-light)] transition-colors"
          >
            <QrCode className="w-3.5 h-3.5" /> Emergency QR
          </Link>
          <Link
            href="/records"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[var(--mc-blue)] text-white text-[12px] font-medium hover:bg-[var(--mc-blue-dark)] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add Record
          </Link>
        </div>
      </div>

      {/* ── Stats grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Encrypted Records"    value={String(stats?.totalRecords ?? (displayRecords as any[]).length)} sub="+3 this month"   icon={Lock}      color="mc-blue"   trend />
        <StatCard label="Active Permissions"   value={String(stats?.activeConsents ?? allPermissions.filter((p: any) => p.status === 'granted' || p.status === 'GRANTED').length)}  sub="2 expiring soon" icon={Shield}    color="mc-teal" />
        <StatCard label="AI Insights"          value={String(displayInsights.length)}  sub="2 new"           icon={Sparkles}  color="mc-purple" trend />
        <StatCard label="Upcoming Appts"       value={String(stats?.upcomingAppointments ?? displayAppointments.filter((a: any) => a.status !== 'completed').length)}  sub="Next: Feb 20"    icon={Calendar}  color="mc-amber" />
      </div>

      {/* ── Body ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left col */}
        <div className="lg:col-span-2 space-y-4">

          {/* Pending access requests */}
          {pendingRequests.length > 0 && (
            <div>
              <SectionHeader
                title="Pending Access Requests"
                icon={Bell}
                badge={pendingRequests.length}
              />
              <div className="space-y-2">
                {pendingRequests.map((req) => (
                  <ConsentCard
                    key={req.id}
                    request={req}
                    onGrant={() => handleGrant(req.id)}
                    onDeny={() => handleDeny(req.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Recent records */}
          <div>
            <SectionHeader title="Recent Records" linkTo="/records" icon={FileText} />
            <div className="space-y-2">
              {(displayRecords as any[]).slice(0, 3).map((record: any) => (
                <MedicalRecordCard
                  key={record.id}
                  record={record}
                  onView={() => toast.info('Opening record viewer…')}
                  onShare={() => toast.info('Opening share dialog…')}
                />
              ))}
            </div>
          </div>

          {/* AI insight */}
          <div>
            <SectionHeader title="AI Insights" linkTo="/ai-insights" icon={Sparkles} />
            <AIChatCard insight={(displayInsights as any[])[0] ?? mockAIInsights[0]} />
          </div>
        </div>

        {/* Right col */}
        <div className="space-y-3">
          <OnChainWidget />

          {/* Upcoming appointments */}
          <div className="bg-card border border-border rounded-lg p-3">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Upcoming</span>
              </div>
              <Link href="/appointments" className="text-[11px] text-[var(--mc-blue)] hover:underline">
                Manage
              </Link>
            </div>
            <div>
              {(displayAppointments as any[])
                .filter((a: any) => a.status !== 'completed' && a.status !== 'COMPLETED')
                .map((apt: any) => <AppointmentRow key={apt.id} apt={apt} />)}
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">Quick Actions</p>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: 'Upload Record',    icon: Plus,        path: '/records',     color: 'mc-blue' },
                { label: 'Permissions',      icon: Shield,      path: '/permissions', color: 'mc-teal' },
                { label: 'Emergency QR',     icon: QrCode,      path: '/emergency',   color: 'mc-red' },
                { label: 'AI Analysis',      icon: Sparkles,    path: '/ai-insights', color: 'mc-purple' },
              ].map((action) => (
                <Link
                  key={action.path}
                  href={action.path}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-md bg-[var(--${action.color}-light)] hover:shadow-[var(--shadow-xs)] transition-all text-center`}
                >
                  <action.icon className={`w-4 h-4 text-[var(--${action.color})]`} />
                  <span className="text-[10px] text-foreground leading-tight">{action.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Switch view hint */}
          <div className="bg-[var(--mc-teal-light)] border border-[var(--mc-teal)]/20 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <Stethoscope className="w-3.5 h-3.5 text-[var(--mc-teal)] shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-medium text-[var(--mc-teal-dark)]">Doctor view available</p>
                <p className="text-[10px] text-[var(--mc-teal-dark)]/70 mt-0.5">
                  Use the <strong>View as</strong> switcher in the sidebar to access the Doctor Dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
