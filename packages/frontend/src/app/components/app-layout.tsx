'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, FileText, Shield, Calendar, Pill, ScrollText,
  Settings, QrCode, Sparkles, Menu, X, Sun, Moon, Bell,
  Building2, ChevronDown, User, LogOut, Stethoscope, FlaskConical,
  BarChart3, Users, ChevronRight
} from 'lucide-react';
import { useAuth } from '../providers/auth-provider';

const patientNav = [
  { label: 'Dashboard',     icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Records',       icon: FileText,        path: '/records' },
  { label: 'Permissions',   icon: Shield,          path: '/permissions' },
  { label: 'Appointments',  icon: Calendar,        path: '/appointments' },
  { label: 'Prescriptions', icon: Pill,            path: '/prescriptions' },
  { label: 'Doctor Visit',  icon: Stethoscope,     path: '/doctor-visit' },
  { label: 'AI Insights',   icon: Sparkles,        path: '/ai-insights' },
  { label: 'Emergency QR',  icon: QrCode,          path: '/emergency' },
  { label: 'Audit Log',     icon: ScrollText,      path: '/audit' },
  { label: 'Pharmacy',      icon: FlaskConical,    path: '/pharmacy' },
  { label: 'Admin',         icon: BarChart3,       path: '/admin' },
  { label: 'Settings',      icon: Settings,        path: '/settings' },
];

const doctorNav = [
  { label: 'Dashboard',     icon: LayoutDashboard, path: '/doctor-dashboard' },
  { label: 'My Patients',   icon: Users,           path: '/appointments' },
  { label: 'Doctor Visit',  icon: Stethoscope,     path: '/doctor-visit' },
  { label: 'Prescriptions', icon: Pill,            path: '/prescriptions' },
  { label: 'Appointments',  icon: Calendar,        path: '/appointments' },
  { label: 'AI Insights',   icon: Sparkles,        path: '/ai-insights' },
  { label: 'Audit Log',     icon: ScrollText,      path: '/audit' },
  { label: 'Settings',      icon: Settings,        path: '/settings' },
];

const NAV_SECTIONS_PATIENT = [
  { heading: 'Overview',  items: patientNav.slice(0, 3) },
  { heading: 'Care',      items: patientNav.slice(3, 7) },
  { heading: 'Tools',     items: patientNav.slice(7) },
];

const NAV_SECTIONS_DOCTOR = [
  { heading: 'Overview',  items: doctorNav.slice(0, 2) },
  { heading: 'Clinical',  items: doctorNav.slice(2, 5) },
  { heading: 'Tools',     items: doctorNav.slice(5) },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifCount] = useState(3);
  const [role, setRole] = useState<'patient' | 'doctor'>(
    user?.role === 'DOCTOR' ? 'doctor' : pathname.startsWith('/doctor') ? 'doctor' : 'patient'
  );

  const sections = role === 'doctor' ? NAV_SECTIONS_DOCTOR : NAV_SECTIONS_PATIENT;
  const displayName = user?.name ?? (role === 'doctor' ? 'Dr. Priya M.' : 'Arjun V.');
  const walletAddr  = user?.walletAddress
    ? `${user.walletAddress.slice(0, 4)}...${user.walletAddress.slice(-4)}`
    : (role === 'doctor' ? '4xY2...pQrS' : '7vK8...mN3p');

  const toggleDark = () => {
    setDark(!dark);
    document.documentElement.classList.toggle('dark');
  };

  const switchRole = (newRole: 'patient' | 'doctor') => {
    setRole(newRole);
    router.push(newRole === 'doctor' ? '/doctor-dashboard' : '/dashboard');
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-[220px] bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-sidebar-border">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--mc-blue)] to-[var(--mc-teal)] flex items-center justify-center shrink-0">
            <Stethoscope className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-sidebar-foreground leading-none">MediChain AI</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Solana-powered health</p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden p-1 rounded hover:bg-sidebar-accent"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Role switcher — the key feature */}
        <div className="px-3 py-2.5 border-b border-sidebar-border">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 px-0.5">View as</p>
          <div className="grid grid-cols-2 gap-1 bg-secondary rounded-lg p-0.5">
            <button
              onClick={() => switchRole('patient')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded text-[11px] font-medium transition-all ${
                role === 'patient'
                  ? 'bg-[var(--mc-blue)] text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <User className="w-3 h-3" />
              Patient
            </button>
            <button
              onClick={() => switchRole('doctor')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded text-[11px] font-medium transition-all ${
                role === 'doctor'
                  ? 'bg-[var(--mc-teal)] text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Stethoscope className="w-3 h-3" />
              Doctor
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1.5 px-0.5">
            {role === 'doctor' ? (user?.name ?? 'Dr. Priya Mehta') + ' · Doctor' : (user?.name ?? 'Arjun Verma') + ' · Patient'}
          </p>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-3">
          {sections.map((section) => (
            <div key={section.heading}>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-2 mb-1">
                {section.heading}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = pathname === item.path;
                  return (
                    <Link
                      key={item.path + item.label}
                      href={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[12.5px] transition-colors ${
                        isActive
                          ? role === 'doctor'
                            ? 'bg-[var(--mc-teal-light)] text-[var(--mc-teal-dark)] font-medium'
                            : 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                          : 'text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/60'
                      }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <item.icon className="w-3.5 h-3.5 shrink-0" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Wallet */}
        <div className="px-3 pb-2">
          <div className="bg-secondary rounded-lg px-3 py-2">
            <div className="flex items-center gap-1.5 mb-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--mc-green)]" />
              <span className="text-[11px] font-medium text-foreground">Wallet Connected</span>
            </div>
            <p className="text-[10px] text-muted-foreground font-mono">{walletAddr}</p>
            {role === 'doctor' && (
              <p className="text-[10px] text-[var(--mc-teal)] mt-0.5">✓ License on-chain</p>
            )}
          </div>
        </div>

        {/* Developer */}
        <div className="px-3 pb-3">
          <Link href="/developer"
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[11px] text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/60 transition-colors"
          >
            <Building2 className="w-3 h-3" />
            Developer Handoff
          </Link>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="shrink-0 bg-card/90 backdrop-blur-md border-b border-border px-4 lg:px-5 h-11 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-1.5 rounded hover:bg-secondary"
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Breadcrumb-style role indicator */}
          <div className={`hidden sm:flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium ${
            role === 'doctor'
              ? 'bg-[var(--mc-teal-light)] text-[var(--mc-teal-dark)]'
              : 'bg-[var(--mc-blue-light)] text-[var(--mc-blue-dark)]'
          }`}>
            {role === 'doctor' ? <Stethoscope className="w-3 h-3" /> : <User className="w-3 h-3" />}
            <span>{role === 'doctor' ? 'Doctor View' : 'Patient View'}</span>
          </div>

          <div className="flex-1" />

          <button
            className="relative p-1.5 rounded hover:bg-secondary transition-colors"
            aria-label={`${notifCount} notifications`}
          >
            <Bell className="w-4 h-4 text-muted-foreground" />
            {notifCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[var(--mc-red)] text-white text-[9px] flex items-center justify-center font-semibold">
                {notifCount}
              </span>
            )}
          </button>

          <button
            onClick={toggleDark}
            className="p-1.5 rounded hover:bg-secondary transition-colors"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="w-4 h-4 text-muted-foreground" /> : <Moon className="w-4 h-4 text-muted-foreground" />}
          </button>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-secondary transition-colors"
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white ${
                role === 'doctor'
                  ? 'bg-gradient-to-br from-[var(--mc-teal)] to-[var(--mc-blue-dark)]'
                  : 'bg-gradient-to-br from-[var(--mc-blue)] to-[var(--mc-teal)]'
              }`}>
                {role === 'doctor'
                  ? <Stethoscope className="w-3 h-3" />
                  : <User className="w-3 h-3" />}
              </div>
              <span className="text-[12.5px] text-foreground hidden sm:block">{displayName}</span>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>

            {userMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-1 z-50 bg-popover border border-border rounded-xl shadow-[var(--shadow-lg)] py-1 w-52">
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-[11px] text-muted-foreground">Signed in as</p>
                    <p className="text-xs font-medium text-foreground">{user?.name ?? (role === 'doctor' ? 'Dr. Priya Mehta' : 'Arjun Verma')}</p>
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{walletAddr}</p>
                  </div>
                  <button
                    onClick={() => { switchRole(role === 'doctor' ? 'patient' : 'doctor'); setUserMenuOpen(false); }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-secondary transition-colors text-left"
                  >
                    {role === 'doctor' ? <User className="w-3.5 h-3.5" /> : <Stethoscope className="w-3.5 h-3.5" />}
                    Switch to {role === 'doctor' ? 'Patient' : 'Doctor'} view
                  </button>
                  <Link href="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs hover:bg-secondary transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5" /> Settings
                  </Link>
                  <div className="border-t border-border mt-1 pt-1">
                    <button
                      onClick={async () => { await logout(); setUserMenuOpen(false); router.push('/'); }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-xs text-[var(--mc-red)] hover:bg-[var(--mc-red-light)] transition-colors text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
