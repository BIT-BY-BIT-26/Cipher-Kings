'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Shield,
  Lock,
  Zap,
  Stethoscope,
  ArrowRight,
  CheckCircle,
  Globe,
  Users,
  FileText,
  Sparkles,
  QrCode,
  ChevronRight,
  Star,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { WalletAuthModal } from '@/app/components/wallet-auth-modal';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';

const features = [
  {
    icon: Lock,
    title: 'Client-Side Encryption',
    description:
      'Your medical data is encrypted before it leaves your device. Only you control the keys.',
    color: 'mc-blue',
  },
  {
    icon: Shield,
    title: 'On-Chain Permissions',
    description: 'Every access grant and revocation is recorded on Solana PDAs. Full transparency.',
    color: 'mc-teal',
  },
  {
    icon: Sparkles,
    title: 'AI-Assisted Insights',
    description:
      'Get intelligent health summaries with full explainability. AI never auto-publishes.',
    color: 'mc-purple',
  },
  {
    icon: QrCode,
    title: 'Emergency Access',
    description: 'Generate QR codes for emergency responders. Break-glass access logged on-chain.',
    color: 'mc-red',
  },
  {
    icon: FileText,
    title: 'IPFS-Pinned Records',
    description: 'Encrypted records pinned to IPFS with SHA-256 hashes verified on Solana.',
    color: 'mc-amber',
  },
  {
    icon: Zap,
    title: 'Solana-Fast Finality',
    description: 'Sub-second transaction finality. Minimal gas costs with relayer fallback.',
    color: 'mc-green',
  },
];

const stats = [
  { value: '50K+', label: 'Patients' },
  { value: '12K+', label: 'Doctors' },
  { value: '2M+', label: 'Records Secured' },
  { value: '99.9%', label: 'Uptime' },
];

export default function LandingPage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  return (
    <div className="bg-background min-h-screen">
      {/* Nav */}
      <nav className="bg-background/80 border-border sticky top-0 z-40 border-b backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--mc-blue)] to-[var(--mc-teal)]">
              <Stethoscope className="h-5 w-5 text-white" />
            </div>
            <span className="text-foreground tracking-tight">MediChain AI</span>
          </div>

          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              How it Works
            </a>
            <a
              href="#security"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              Security
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => setAuthOpen(true)}
              className="text-muted-foreground hover:text-foreground px-3 py-2 text-sm transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-[var(--mc-blue)] px-4 py-2 text-sm text-white transition-colors hover:bg-[var(--mc-blue-dark)]"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="border-border bg-background space-y-3 border-t px-4 py-4 md:hidden">
            <a href="#features" className="text-muted-foreground block text-sm">
              Features
            </a>
            <a href="#how-it-works" className="text-muted-foreground block text-sm">
              How it Works
            </a>
            <a href="#security" className="text-muted-foreground block text-sm">
              Security
            </a>
            <button
              onClick={() => setAuthOpen(true)}
              className="w-full rounded-lg bg-[var(--mc-blue)] px-4 py-2.5 text-sm text-white"
            >
              Get Started
            </button>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="to-background absolute inset-0 bg-gradient-to-b from-[var(--mc-blue-light)]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, var(--foreground) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pb-32 lg:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="bg-card border-border mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 shadow-[var(--shadow-sm)]">
              <div className="h-2 w-2 animate-pulse rounded-full bg-[var(--mc-green)]" />
              <span className="text-muted-foreground text-xs">
                Built on Solana &middot; HIPAA Ready &middot; NDHM Compatible
              </span>
            </div>

            <h1
              className="text-foreground mb-6 text-3xl tracking-tight sm:text-4xl lg:text-5xl"
              style={{ lineHeight: 1.15 }}
            >
              Your Medical Records,{' '}
              <span className="bg-gradient-to-r from-[var(--mc-blue)] to-[var(--mc-teal)] bg-clip-text text-transparent">
                Your Sovereignty
              </span>
            </h1>

            <p className="text-muted-foreground mx-auto mb-8 max-w-xl">
              Encrypted client-side. Referenced on Solana. AI-powered insights. Full consent
              control. MediChain AI puts you in charge of your health data.
            </p>

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                onClick={() => setAuthOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--mc-blue)] px-6 py-3 text-white shadow-[var(--shadow-md)] transition-colors hover:bg-[var(--mc-blue-dark)] sm:w-auto"
              >
                <Shield className="h-5 w-5" /> Connect Wallet & Start
              </button>
              <a
                href="#how-it-works"
                className="border-border text-muted-foreground hover:bg-secondary flex w-full items-center justify-center gap-2 rounded-xl border px-6 py-3 transition-colors sm:w-auto"
              >
                Learn More <ChevronRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="relative mx-auto mt-16 max-w-4xl">
            <div className="bg-card border-border overflow-hidden rounded-2xl border shadow-[var(--shadow-xl)]">
              <div className="border-border bg-secondary/30 flex items-center gap-1.5 border-b px-4 py-3">
                <div className="bg-[var(--mc-red)]/60 h-3 w-3 rounded-full" />
                <div className="bg-[var(--mc-amber)]/60 h-3 w-3 rounded-full" />
                <div className="bg-[var(--mc-green)]/60 h-3 w-3 rounded-full" />
                <span className="text-muted-foreground ml-3 text-xs">
                  MediChain AI — Patient Dashboard
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-3">
                <div className="rounded-xl bg-[var(--mc-blue-light)] p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[var(--mc-blue)]" />
                    <span className="text-xs text-[var(--mc-blue)]">Encrypted Records</span>
                  </div>
                  <p className="text-foreground text-2xl">24</p>
                  <p className="text-muted-foreground text-xs">All verified on-chain</p>
                </div>
                <div className="rounded-xl bg-[var(--mc-teal-light)] p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[var(--mc-teal)]" />
                    <span className="text-xs text-[var(--mc-teal)]">Active Permissions</span>
                  </div>
                  <p className="text-foreground text-2xl">3</p>
                  <p className="text-muted-foreground text-xs">2 expiring soon</p>
                </div>
                <div className="rounded-xl bg-[var(--mc-purple-light)] p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[var(--mc-purple)]" />
                    <span className="text-xs text-[var(--mc-purple)]">AI Insights</span>
                  </div>
                  <p className="text-foreground text-2xl">5</p>
                  <p className="text-muted-foreground text-xs">2 new this week</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-border bg-card border-y py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-foreground text-3xl">{stat.value}</p>
                <p className="text-muted-foreground mt-1 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-foreground mb-3 text-2xl sm:text-3xl">
              Patient-First Architecture
            </h2>
            <p className="text-muted-foreground mx-auto max-w-lg">
              Every feature designed with patient sovereignty at its core. Your data never leaves
              your control.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-card border-border group rounded-xl border p-6 transition-all hover:shadow-[var(--shadow-md)]"
              >
                <div
                  className={`h-10 w-10 rounded-lg bg-[var(--${f.color}-light)] mb-4 flex items-center justify-center`}
                >
                  <f.icon className={`h-5 w-5 text-[var(--${f.color})]`} />
                </div>
                <h3 className="text-foreground mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-card border-border border-y py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-foreground mb-3 text-2xl sm:text-3xl">How It Works</h2>
            <p className="text-muted-foreground mx-auto max-w-lg">
              Simple, secure, sovereign. Three steps to take control of your medical data.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Connect & Encrypt',
                description:
                  'Connect your Phantom wallet or sign in with email. Your encryption keys are generated client-side.',
              },
              {
                step: '02',
                title: 'Upload & Verify',
                description:
                  'Upload records — they are encrypted, pinned to IPFS, and their hash is registered on Solana.',
              },
              {
                step: '03',
                title: 'Control & Share',
                description:
                  'Grant time-bound access to doctors via on-chain permissions. Revoke anytime with a wallet signature.',
              },
            ].map((s) => (
              <div key={s.step} className="relative">
                <span className="text-[var(--mc-blue)]/10 text-5xl">{s.step}</span>
                <h3 className="text-foreground mb-2 mt-2">{s.title}</h3>
                <p className="text-muted-foreground text-sm">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="from-[var(--mc-blue)]/5 to-[var(--mc-teal)]/5 border-border rounded-2xl border bg-gradient-to-r p-8 md:p-12">
            <div className="grid items-center gap-8 md:grid-cols-2">
              <div>
                <h2 className="text-foreground mb-4 text-2xl sm:text-3xl">Security by Design</h2>
                <p className="text-muted-foreground mb-6">
                  MediChain AI is built with HIPAA and NDHM compliance in mind. Your data is
                  encrypted client-side with AES-256-GCM before it ever leaves your device.
                </p>
                <div className="space-y-3">
                  {[
                    'AES-256-GCM client-side encryption',
                    'Ed25519 wallet signatures for all consent',
                    'SHA-256 hash verification on Solana',
                    'IPFS content-addressed storage',
                    'Time-bound access with auto-expiry',
                    'On-chain audit trail for all actions',
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 shrink-0 text-[var(--mc-teal)]" />
                      <span className="text-foreground">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="hidden md:block">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1676799909994-e3f26590eaf5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxibG9ja2NoYWluJTIwdGVjaG5vbG9neSUyMGFic3RyYWN0JTIwYmx1ZXxlbnwxfHx8fDE3NzE0MjY4Njd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Blockchain technology illustration"
                  className="h-64 w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="from-background bg-gradient-to-b to-[var(--mc-blue-light)] py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-foreground mb-4 text-2xl sm:text-3xl">
            Take Control of Your Health Data
          </h2>
          <p className="text-muted-foreground mb-8">
            Join thousands of patients and doctors already using MediChain AI for sovereign,
            transparent medical records.
          </p>
          <button
            onClick={() => setAuthOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--mc-blue)] px-8 py-3.5 text-white shadow-[var(--shadow-lg)] transition-colors hover:bg-[var(--mc-blue-dark)]"
          >
            <Shield className="h-5 w-5" /> Get Started Free
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-border bg-card border-t py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:px-6 md:flex-row lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--mc-blue)] to-[var(--mc-teal)]">
              <Stethoscope className="h-4 w-4 text-white" />
            </div>
            <span className="text-muted-foreground text-sm">MediChain AI &copy; 2026</span>
          </div>
          <div className="text-muted-foreground flex items-center gap-6 text-sm">
            <a href="#" className="hover:text-foreground transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Terms
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              HIPAA
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Docs
            </a>
          </div>
        </div>
      </footer>

      <WalletAuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => {
          setAuthOpen(false);
          router.push('/dashboard');
        }}
      />
    </div>
  );
}
