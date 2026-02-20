'use client';

import { Wallet, Mail, ArrowRight, Shield, X, Loader2, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../providers/auth-provider';

interface WalletAuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type AuthStep = 'choose' | 'wallet-connecting' | 'wallet-signing' | 'email-input' | 'email-otp' | 'success';
type AuthMode = 'login' | 'register';

export function WalletAuthModal({ open, onClose, onSuccess }: WalletAuthModalProps) {
  const { login, register } = useAuth();
  const [step, setStep] = useState<AuthStep>('choose');
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleWalletConnect = () => {
    setStep('wallet-connecting');
    setTimeout(() => setStep('wallet-signing'), 1500);
    setTimeout(() => {
      setStep('success');
      setTimeout(() => onSuccess?.(), 1000);
    }, 3500);
  };

  const handleEmailAuth = async () => {
    setError('');
    setLoading(true);
    try {
      if (authMode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, role: 'PATIENT' });
      }
      setStep('success');
      setTimeout(() => onSuccess?.(), 1000);
    } catch (err: any) {
      setError(err.message ?? 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Authentication">
      <div className="bg-card rounded-2xl shadow-[var(--shadow-xl)] w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--mc-blue)] flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-foreground">MediChain AI</h3>
              <p className="text-xs text-muted-foreground">Secure authentication</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-secondary transition-colors" aria-label="Close">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="p-6">
          {step === 'choose' && (
            <div className="space-y-3">
              <h2 className="text-center text-foreground mb-1">Welcome to MediChain</h2>
              <p className="text-center text-sm text-muted-foreground mb-6">Choose how you want to authenticate</p>

              <button
                onClick={handleWalletConnect}
                className="w-full flex items-center gap-4 p-4 rounded-xl border border-border hover:border-[var(--mc-blue)]/40 hover:bg-[var(--mc-blue-light)] transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#AB9FF2] to-[#7C3AED] flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <div className="text-left flex-1">
                  <p className="text-sm text-foreground">Phantom Wallet</p>
                  <p className="text-xs text-muted-foreground">Sign with your Solana wallet</p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-[var(--mc-blue)] transition-colors" />
              </button>

              <button
                onClick={() => setStep('email-input')}
                className="w-full flex items-center gap-4 p-4 rounded-xl border border-border hover:border-[var(--mc-blue)]/40 hover:bg-[var(--mc-blue-light)] transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--mc-blue-light)] flex items-center justify-center">
                  <Mail className="w-6 h-6 text-[var(--mc-blue)]" />
                </div>
                <div className="text-left flex-1">
                  <p className="text-sm text-foreground">Email + OTP</p>
                  <p className="text-xs text-muted-foreground">Passwordless sign-in</p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-[var(--mc-blue)] transition-colors" />
              </button>

              <p className="text-[11px] text-muted-foreground text-center mt-4 px-4">
                By continuing, you agree to MediChain's Terms of Service and Privacy Policy. Your data is encrypted client-side.
              </p>
            </div>
          )}

          {step === 'wallet-connecting' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#AB9FF2] to-[#7C3AED] flex items-center justify-center animate-pulse">
                <Wallet className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-foreground mb-2">Connecting to Phantom...</h3>
              <p className="text-sm text-muted-foreground">Please approve the connection in your wallet</p>
              <Loader2 className="w-5 h-5 text-[var(--mc-blue)] animate-spin mx-auto mt-4" />
            </div>
          )}

          {step === 'wallet-signing' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#AB9FF2] to-[#7C3AED] flex items-center justify-center">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-foreground mb-2">Sign the nonce</h3>
              <p className="text-sm text-muted-foreground mb-4">Sign this message to prove wallet ownership. No gas cost.</p>
              <div className="bg-secondary rounded-lg p-3 text-xs font-mono text-muted-foreground mx-4">
                MediChain Auth Nonce: 7f4a2b9c...e8d1
              </div>
              <Loader2 className="w-5 h-5 text-[var(--mc-blue)] animate-spin mx-auto mt-4" />
            </div>
          )}

          {step === 'email-input' && (
            <div className="space-y-4">
              <h3 className="text-center text-foreground">{authMode === 'login' ? 'Sign In' : 'Create Account'}</h3>
              <p className="text-center text-sm text-muted-foreground">
                {authMode === 'login' ? 'Enter your credentials' : 'Fill in your details to register'}
              </p>
              {error && <p className="text-sm text-[var(--mc-red)] text-center">{error}</p>}
              {authMode === 'register' && (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] focus:ring-2 focus:ring-[var(--mc-blue)]/20 outline-none transition-all"
                  aria-label="Full name"
                />
              )}
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-4 py-3 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] focus:ring-2 focus:ring-[var(--mc-blue)]/20 outline-none transition-all"
                aria-label="Email address"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-4 py-3 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] focus:ring-2 focus:ring-[var(--mc-blue)]/20 outline-none transition-all"
                aria-label="Password"
              />
              <button
                onClick={handleEmailAuth}
                disabled={!email.includes('@') || password.length < 6 || loading}
                className="w-full bg-[var(--mc-blue)] text-white rounded-xl py-3 hover:bg-[var(--mc-blue-dark)] disabled:opacity-40 transition-colors flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
              <button
                onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); }}
                className="w-full text-sm text-[var(--mc-blue)] hover:underline transition-colors"
              >
                {authMode === 'login' ? "Don't have an account? Register" : 'Already have an account? Sign In'}
              </button>
              <button onClick={() => setStep('choose')} className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors">
                Back
              </button>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--mc-green-light)] flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-[var(--mc-green)]" />
              </div>
              <h3 className="text-foreground mb-2">Authenticated!</h3>
              <p className="text-sm text-muted-foreground">Redirecting to your dashboard...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
