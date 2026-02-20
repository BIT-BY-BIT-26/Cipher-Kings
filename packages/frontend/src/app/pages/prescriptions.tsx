'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Pill, Shield, CheckCircle, Clock, AlertTriangle, FileText, Send,
  Plus, Save, Eye, Wallet, ArrowRight, X, User, Stethoscope, Hash,
  Bell, Undo2, XCircle, ArrowLeft, Lock, Info, Loader2, ToggleLeft, ToggleRight
} from 'lucide-react';
import { VerificationBadge } from '../components/verification-badge';
import { mockPrescription, MOCK_TX, MOCK_PDA, mockPatient } from '../lib/mock-data';
import { toast, Toaster } from 'sonner';
import { usePrescriptions } from '../hooks/use-api';
import { api } from '../lib/api-client';

type PrescriptionStep = 'request' | 'consent' | 'create' | 'review' | 'published';
type PDAState = 'none' | 'active' | 'revoked';

export function PrescriptionsPage() {
  const [activeTab, setActiveTab] = useState<'active' | 'create'>('active');
  const [step, setStep] = useState<PrescriptionStep>('request');
  const [diagnosis, setDiagnosis] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [medications, setMedications] = useState([
    { name: '', dosage: '', frequency: '', duration: '', sideEffects: '' },
  ]);
  const [draftSaved, setDraftSaved] = useState(false);
  const [pdaState, setPdaState] = useState<PDAState>('none');
  const [previousTxHash, setPreviousTxHash] = useState('');
  const [cancelledBy, setCancelledBy] = useState<'patient' | 'doctor' | null>(null);
  const [undoTimer, setUndoTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [undoCountdown, setUndoCountdown] = useState(0);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Patient consent modal state
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [consentSigning, setConsentSigning] = useState(false);
  const [permissionToggles, setPermissionToggles] = useState({
    labReports: true,
    prescriptions: true,
    visitNotes: true,
    imaging: false,
  });
  const [consentDuration, setConsentDuration] = useState('72');

  const rx = mockPrescription;

  const { data: apiPrescriptions, refetch: refetchRx } = usePrescriptions();

  const addMedication = () => {
    setMedications([...medications, { name: '', dosage: '', frequency: '', duration: '', sideEffects: '' }]);
  };

  const removeMedication = (index: number) => {
    if (medications.length > 1) {
      setMedications(medications.filter((_, i) => i !== index));
    }
  };

  // Cancel with 10s undo
  const handleCancel = (by: 'patient' | 'doctor') => {
    setCancelledBy(by);
    setPdaState('revoked');
    setPreviousTxHash(MOCK_TX.sig2);
    setUndoCountdown(10);

    const interval = setInterval(() => {
      setUndoCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    countdownRef.current = interval;

    const timer = setTimeout(() => {
      setCancelledBy(null);
      clearInterval(interval);
      toast.success(`Access ${by === 'patient' ? 'revoked' : 'request cancelled'}. On-chain audit event recorded.`, {
        description: `TX: ${MOCK_TX.sig4.slice(0, 20)}...`,
      });
    }, 10000);
    setUndoTimer(timer);

    toast(`Access ${by === 'patient' ? 'revoked' : 'cancelled'}`, {
      description: `You have 10 seconds to undo. ${by === 'patient' ? 'Doctor loses access immediately.' : 'Patient will be notified.'}`,
      duration: 10000,
    });
  };

  const handleUndo = () => {
    if (undoTimer) clearTimeout(undoTimer);
    if (countdownRef.current) clearInterval(countdownRef.current);
    setCancelledBy(null);
    setPdaState('active');
    setUndoCountdown(0);
    toast.success('Cancellation undone. Access restored.');
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (undoTimer) clearTimeout(undoTimer);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [undoTimer]);

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <Toaster position="top-right" />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-foreground">Prescriptions</h1>
          <p className="text-sm text-muted-foreground mt-1">Create and manage prescriptions on-chain</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-secondary rounded-xl p-1 mb-6 w-fit">
        <button onClick={() => setActiveTab('active')} className={`px-4 py-2 rounded-lg text-sm transition-colors ${activeTab === 'active' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}>
          Active Prescriptions
        </button>
        <button onClick={() => setActiveTab('create')} className={`px-4 py-2 rounded-lg text-sm transition-colors ${activeTab === 'create' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}>
          Create Prescription
        </button>
      </div>

      {activeTab === 'active' && (
        <div className="space-y-4">
          {/* Real prescriptions from API */}
          {apiPrescriptions && (apiPrescriptions as any[]).length > 0 && (apiPrescriptions as any[]).map((prx: any) => (
            <div key={prx.id} className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-3 border-b border-border bg-[var(--mc-blue-light)]">
                <Pill className="w-5 h-5 text-[var(--mc-blue)]" />
                <div>
                  <p className="text-sm text-foreground">{prx.id}</p>
                  <p className="text-xs text-muted-foreground">{prx.date ?? prx.createdAt} · {prx.doctorName ?? prx.doctor?.user?.name ?? 'Doctor'}</p>
                </div>
                <span className="ml-auto bg-[var(--mc-green-light)] text-[var(--mc-green)] text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> {(prx.status ?? 'ACTIVE').toLowerCase()}
                </span>
              </div>
              <div className="p-5 space-y-2">
                <p className="text-sm text-foreground">{prx.diagnosis}</p>
                {(prx.medications ?? []).map((med: any, i: number) => (
                  <div key={i} className="bg-secondary/50 rounded-lg p-3 text-xs">
                    <span className="text-foreground">{med.name} — {med.dosage}</span>
                    <span className="text-muted-foreground ml-2">{med.frequency} · {med.duration}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {/* Mock fallback prescription */}
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-3 border-b border-border bg-[var(--mc-blue-light)]">
              <Pill className="w-5 h-5 text-[var(--mc-blue)]" />
              <div>
                <p className="text-sm text-foreground">{rx.prescriptionId}</p>
                <p className="text-xs text-muted-foreground">{rx.date} · {rx.doctorName}</p>
              </div>
              <span className="ml-auto bg-[var(--mc-green-light)] text-[var(--mc-green)] text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Active
              </span>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Diagnosis</p>
                  <p className="text-sm text-foreground">{rx.diagnosis}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Patient</p>
                  <p className="text-sm text-foreground">{rx.patientName}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2">Medications</p>
                <div className="space-y-2">
                  {rx.medications.map((med, i) => (
                    <div key={i} className="bg-secondary/50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-foreground">{med.name} &#8212; {med.dosage}</span>
                        <span className="text-xs text-muted-foreground">{med.duration}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{med.frequency}</p>
                      {med.sideEffects.length > 0 && (
                        <div className="flex items-center gap-1 mt-2 flex-wrap">
                          <AlertTriangle className="w-3 h-3 text-[var(--mc-amber)]" />
                          {med.sideEffects.map((se) => (
                            <span key={se} className="text-[10px] bg-[var(--mc-amber-light)] text-[var(--mc-amber)] px-1.5 py-0.5 rounded">{se}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Patient mid-prescription cancel */}
              <div className="flex items-center gap-2 pt-2 border-t border-border">
                <button
                  onClick={() => handleCancel('patient')}
                  disabled={cancelledBy !== null}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--mc-red)] text-white text-xs hover:bg-[var(--mc-red-dark)] transition-colors disabled:opacity-50"
                >
                  <XCircle className="w-3 h-3" /> Cancel Access (Patient)
                </button>
                {cancelledBy === 'patient' && undoCountdown > 0 && (
                  <button onClick={handleUndo} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--mc-amber)] text-[var(--mc-amber)] text-xs hover:bg-[var(--mc-amber-light)] transition-colors">
                    <Undo2 className="w-3 h-3" /> Undo ({undoCountdown}s)
                  </button>
                )}
              </div>

              <VerificationBadge status="verified" txSignature={rx.txSignature} slot={298421105} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {/* Step indicator */}
            <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-2">
              {['Request Access', 'Patient Consent', 'Create Rx', 'Review', 'Published'].map((s, i) => {
                const stepKeys: PrescriptionStep[] = ['request', 'consent', 'create', 'review', 'published'];
                const stepIndex = stepKeys.indexOf(step);
                return (
                  <div key={s} className="flex items-center gap-1 flex-1 min-w-0">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                      i <= stepIndex ? 'bg-[var(--mc-blue)] text-white' : 'bg-secondary text-muted-foreground'
                    }`}>
                      {i < stepIndex ? <CheckCircle className="w-3 h-3" /> : i + 1}
                    </div>
                    <span className={`text-xs hidden sm:block truncate ${i <= stepIndex ? 'text-foreground' : 'text-muted-foreground'}`}>{s}</span>
                    {i < 4 && <div className={`flex-1 h-0.5 ${i < stepIndex ? 'bg-[var(--mc-blue)]' : 'bg-secondary'}`} />}
                  </div>
                );
              })}
            </div>

            {step === 'request' && (
              <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[var(--mc-blue-light)] flex items-center justify-center">
                    <Send className="w-5 h-5 text-[var(--mc-blue)]" />
                  </div>
                  <div>
                    <h3 className="text-foreground">Request Patient Access</h3>
                    <p className="text-xs text-muted-foreground">Select patient and specify reason for access</p>
                  </div>
                </div>

                {/* What & Why */}
                <div className="bg-[var(--mc-blue-light)] border border-[var(--mc-blue)]/20 rounded-lg p-3">
                  <p className="text-xs text-[var(--mc-blue)] flex items-start gap-1">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    This sends an off-chain AccessRequest notification to the patient. They must approve via wallet signature before you can access their records or create a prescription.
                  </p>
                </div>

                <div>
                  <label className="text-sm text-foreground mb-1 block">Patient</label>
                  <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-[var(--mc-blue-light)] flex items-center justify-center">
                      <User className="w-4 h-4 text-[var(--mc-blue)]" />
                    </div>
                    <div>
                      <p className="text-sm text-foreground">Arjun Verma</p>
                      <p className="text-xs text-muted-foreground font-mono">7vK8...mN3p</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm text-foreground mb-1 block">Reason for Access</label>
                  <input placeholder="e.g., Cardiac assessment and prescription" className="w-full px-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] outline-none text-sm" />
                </div>

                <div>
                  <label className="text-sm text-foreground mb-1 block">Fields Needed</label>
                  <div className="flex flex-wrap gap-2">
                    {['Lab Reports', 'Prescriptions', 'Visit Notes', 'Imaging'].map((f) => (
                      <label key={f} className="flex items-center gap-1.5 bg-secondary px-3 py-1.5 rounded-lg cursor-pointer text-sm">
                        <input type="checkbox" defaultChecked className="w-3.5 h-3.5 rounded" /> {f}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => { setStep('consent'); setShowConsentModal(true); setPdaState('none'); }}
                    className="flex-1 bg-[var(--mc-blue)] text-white py-2.5 rounded-xl hover:bg-[var(--mc-blue-dark)] transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    <Send className="w-4 h-4" /> Send Access Request
                  </button>
                  <button className="px-4 py-2.5 rounded-xl border border-border text-sm text-muted-foreground hover:bg-secondary transition-colors flex items-center gap-1">
                    <Bell className="w-4 h-4" /> Push Notify
                  </button>
                </div>
              </div>
            )}

            {step === 'consent' && !showConsentModal && (
              <div className="bg-card border border-[var(--mc-amber)]/20 rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[var(--mc-amber-light)] flex items-center justify-center animate-pulse">
                    <Clock className="w-5 h-5 text-[var(--mc-amber)]" />
                  </div>
                  <div>
                    <h3 className="text-foreground">Waiting for Patient Consent</h3>
                    <p className="text-xs text-muted-foreground">Patient must sign with their wallet to grant access</p>
                  </div>
                </div>

                <div className="bg-[var(--mc-amber-light)] rounded-lg p-4 text-sm">
                  <p className="text-foreground mb-2">What the patient sees:</p>
                  <p className="text-muted-foreground text-xs italic">
                    &quot;Dr. Mehta is requesting access to view your lab reports, prescriptions and visit notes for the next 72 hours.
                    This action will create an on-chain permission record. You can revoke anytime.&quot;
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button onClick={() => setShowConsentModal(true)} className="flex-1 bg-[var(--mc-teal)] text-white py-2.5 rounded-xl hover:bg-[var(--mc-teal-dark)] transition-colors text-sm">
                    Open Patient Consent Modal
                  </button>
                  <button
                    onClick={() => handleCancel('doctor')}
                    disabled={cancelledBy !== null}
                    className="flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[var(--mc-red)] text-white text-sm hover:bg-[var(--mc-red-dark)] transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" /> Cancel Request
                  </button>
                </div>

                {cancelledBy === 'doctor' && undoCountdown > 0 && (
                  <button onClick={handleUndo} className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-[var(--mc-amber)] text-[var(--mc-amber)] text-sm">
                    <Undo2 className="w-4 h-4" /> Undo Cancellation ({undoCountdown}s)
                  </button>
                )}
              </div>
            )}

            {step === 'create' && (
              <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--mc-green-light)] flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-[var(--mc-green)]" />
                    </div>
                    <div>
                      <h3 className="text-foreground">Create Prescription</h3>
                      <p className="text-xs text-muted-foreground">Access granted. Draft is saved client-side encrypted.</p>
                    </div>
                  </div>
                  {draftSaved && (
                    <span className="text-xs text-[var(--mc-teal)] flex items-center gap-1">
                      <Save className="w-3 h-3" /> Draft saved
                    </span>
                  )}
                </div>

                {/* Patient mid-prescription cancel */}
                <div className="bg-[var(--mc-amber-light)] border border-[var(--mc-amber)]/20 rounded-lg p-3 flex items-center justify-between">
                  <p className="text-xs text-[var(--mc-amber)] flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Patient can revoke access at any time during prescription creation.
                  </p>
                  <button
                    onClick={() => handleCancel('patient')}
                    disabled={cancelledBy !== null}
                    className="text-xs text-[var(--mc-red)] hover:underline shrink-0 ml-2 disabled:opacity-50"
                  >
                    Cancel Access
                  </button>
                </div>

                {cancelledBy === 'patient' && (
                  <div className="bg-[var(--mc-red-light)] border border-[var(--mc-red)]/20 rounded-lg p-3 flex items-center justify-between">
                    <p className="text-sm text-[var(--mc-red)] flex items-center gap-1">
                      <XCircle className="w-4 h-4" /> Access revoked by patient. Prescription creation paused.
                    </p>
                    {undoCountdown > 0 && (
                      <button onClick={handleUndo} className="flex items-center gap-1 text-xs text-[var(--mc-amber)] hover:underline">
                        <Undo2 className="w-3 h-3" /> Undo ({undoCountdown}s)
                      </button>
                    )}
                  </div>
                )}

                <div>
                  <label className="text-sm text-foreground mb-1 block">Symptoms / Remarks</label>
                  <textarea value={symptoms} onChange={(e) => setSymptoms(e.target.value)} placeholder="Patient reports intermittent chest pain..." className="w-full px-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] outline-none text-sm min-h-[80px]" />
                </div>

                <div>
                  <label className="text-sm text-foreground mb-1 block">Diagnosis</label>
                  <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="e.g., Essential Hypertension (I10)" className="w-full px-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] outline-none text-sm" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-foreground">Medications</label>
                    <button onClick={addMedication} className="text-xs text-[var(--mc-blue)] flex items-center gap-1">
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </div>
                  {medications.map((med, i) => (
                    <div key={i} className="bg-secondary/50 rounded-lg p-3 mb-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Medication {i + 1}</span>
                        {medications.length > 1 && (
                          <button onClick={() => removeMedication(i)} className="text-xs text-[var(--mc-red)] hover:underline">Remove</button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input placeholder="Drug name" value={med.name} onChange={(e) => { const next = [...medications]; next[i].name = e.target.value; setMedications(next); }} className="px-3 py-2 rounded-lg border border-border bg-card text-sm outline-none" />
                        <input placeholder="Dosage" value={med.dosage} onChange={(e) => { const next = [...medications]; next[i].dosage = e.target.value; setMedications(next); }} className="px-3 py-2 rounded-lg border border-border bg-card text-sm outline-none" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input placeholder="Frequency" value={med.frequency} onChange={(e) => { const next = [...medications]; next[i].frequency = e.target.value; setMedications(next); }} className="px-3 py-2 rounded-lg border border-border bg-card text-sm outline-none" />
                        <input placeholder="Duration" value={med.duration} onChange={(e) => { const next = [...medications]; next[i].duration = e.target.value; setMedications(next); }} className="px-3 py-2 rounded-lg border border-border bg-card text-sm outline-none" />
                      </div>
                      <input placeholder="Side effects (comma-separated)" value={med.sideEffects} onChange={(e) => { const next = [...medications]; next[i].sideEffects = e.target.value; setMedications(next); }} className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm outline-none" />
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button onClick={() => { setDraftSaved(true); toast.success('Draft saved (encrypted, client-side)'); }} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm hover:bg-secondary transition-colors">
                    <Save className="w-4 h-4" /> Save Draft
                  </button>
                  <button onClick={() => setStep('review')} className="flex-1 bg-[var(--mc-blue)] text-white py-2.5 rounded-xl hover:bg-[var(--mc-blue-dark)] transition-colors text-sm flex items-center justify-center gap-2">
                    <Eye className="w-4 h-4" /> Review &amp; Publish
                  </button>
                </div>
              </div>
            )}

            {step === 'review' && (
              <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                <h3 className="text-foreground">Review &amp; Publish</h3>

                {/* What & Why */}
                <div className="bg-[var(--mc-blue-light)] border border-[var(--mc-blue)]/20 rounded-lg p-4 text-sm">
                  <p className="text-foreground mb-2 flex items-center gap-1"><Info className="w-4 h-4 text-[var(--mc-blue)]" /> What &amp; Why</p>
                  <p className="text-muted-foreground text-xs">This will encrypt the prescription, pin it to IPFS, and register the hash on Solana. The transaction is signed by the doctor and creates a tamper-proof reference.</p>
                  <div className="space-y-1 text-xs text-muted-foreground mt-2">
                    <p>1. Encrypt prescription content with patient&apos;s public key</p>
                    <p>2. Pin encrypted data to IPFS</p>
                    <p>3. Compute SHA-256 hash</p>
                    <p>4. Register hash + CID to MedicalRecordRegistry PDA</p>
                    <p>5. Sign transaction with your wallet</p>
                  </div>
                </div>

                <div className="bg-secondary/50 rounded-lg p-3 text-xs text-muted-foreground">
                  <p>Gas estimate: ~0.00035 SOL (~$0.06)</p>
                  <p>Relayer fallback: Available (gasless option)</p>
                </div>

                <div className="flex gap-2">
                  <button onClick={() => setStep('create')} className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm hover:bg-secondary transition-colors">
                    Back to Edit
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        await api.prescriptions.create({
                          patientId: mockPatient.id ?? 'patient-id',
                          diagnosis,
                          symptoms,
                          medications: medications.filter(m => m.name),
                          txSignature: MOCK_TX.sig1,
                          ipfsCid: `Qm${Date.now()}`,
                        });
                        await refetchRx();
                      } catch { /* ignore, still advance UI */ }
                      setStep('published');
                      setPdaState('active');
                      toast.success('Prescription published on-chain!');
                    }}
                    className="flex-1 bg-[var(--mc-blue)] text-white py-2.5 rounded-xl hover:bg-[var(--mc-blue-dark)] transition-colors text-sm flex items-center justify-center gap-2"
                  >
                    <Wallet className="w-4 h-4" /> Sign &amp; Publish
                  </button>
                </div>
              </div>
            )}

            {step === 'published' && (
              <div className="bg-card border border-[var(--mc-green)]/20 rounded-xl p-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-[var(--mc-green-light)] flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8 text-[var(--mc-green)]" />
                </div>
                <h3 className="text-foreground">Prescription Published!</h3>
                <p className="text-sm text-muted-foreground">Encrypted copy on IPFS. SHA-256 hash registered on Solana.</p>
                <VerificationBadge status="verified" txSignature={MOCK_TX.sig1} slot={298453221} />
                <button onClick={() => { setStep('request'); setActiveTab('active'); }} className="text-sm text-[var(--mc-blue)] hover:underline">
                  View in Active Prescriptions
                </button>
              </div>
            )}
          </div>

          {/* Right sidebar: PDA state visualization */}
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-xl p-4">
              <h4 className="text-foreground mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-[var(--mc-teal)]" /> PDA State
              </h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    pdaState === 'active' ? 'bg-[var(--mc-green)] animate-pulse' :
                    pdaState === 'revoked' ? 'bg-[var(--mc-red)]' :
                    'bg-[var(--mc-gray-300)]'
                  }`} />
                  <span className="text-sm text-foreground capitalize">{pdaState === 'none' ? 'No Permission' : pdaState}</span>
                </div>

                {/* State transition visualization */}
                <div className="space-y-1">
                  {[
                    { state: 'none', label: 'No Permission', active: pdaState === 'none' },
                    { state: 'active', label: 'Active (Granted)', active: pdaState === 'active' },
                    { state: 'revoked', label: 'Revoked', active: pdaState === 'revoked' },
                  ].map((s, i) => (
                    <div key={s.state}>
                      <div className={`flex items-center gap-2 p-2 rounded-lg text-xs ${s.active ? 'bg-[var(--mc-blue-light)] border border-[var(--mc-blue)]/20' : 'bg-secondary/30'}`}>
                        <div className={`w-2 h-2 rounded-full ${s.active ? 'bg-[var(--mc-blue)]' : 'bg-[var(--mc-gray-300)]'}`} />
                        <span className={s.active ? 'text-foreground' : 'text-muted-foreground'}>{s.label}</span>
                      </div>
                      {i < 2 && <div className="w-0.5 h-3 bg-secondary ml-3" />}
                    </div>
                  ))}
                </div>

                {previousTxHash && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-1">Previous TX Hash:</p>
                    <p className="text-xs text-foreground font-mono truncate">{previousTxHash}</p>
                  </div>
                )}

                {pdaState !== 'none' && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-1">PDA Address:</p>
                    <p className="text-xs text-foreground font-mono truncate">{MOCK_PDA.pda2}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Audit trail mini */}
            <div className="bg-card border border-border rounded-xl p-4">
              <h4 className="text-foreground mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-muted-foreground" /> Recent Events
              </h4>
              <div className="space-y-2">
                {cancelledBy && (
                  <div className="flex items-start gap-2 p-2 bg-[var(--mc-red-light)] rounded-lg">
                    <XCircle className="w-3 h-3 text-[var(--mc-red)] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[var(--mc-red)]">Access {cancelledBy === 'patient' ? 'revoked by patient' : 'cancelled by doctor'}</p>
                      <p className="text-[10px] text-muted-foreground">Just now</p>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-2 p-2 bg-secondary/30 rounded-lg">
                  <CheckCircle className="w-3 h-3 text-[var(--mc-teal)] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-foreground">Access request sent</p>
                    <p className="text-[10px] text-muted-foreground">2 min ago</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Patient Consent Modal */}
      {showConsentModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-[var(--mc-blue-light)] px-6 py-4 flex items-center gap-3 border-b border-border rounded-t-2xl">
              <div className="w-8 h-8 rounded-full bg-[var(--mc-blue)] flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm text-foreground">Access Request</p>
                <p className="text-xs text-muted-foreground">Requires your wallet signature</p>
              </div>
              <button onClick={() => setShowConsentModal(false)} className="ml-auto p-1 rounded hover:bg-secondary" aria-label="Close">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-foreground">
                <span className="font-semibold">Dr. Priya Mehta</span> (General Medicine) is requesting access to view selected records for prescription creation.
              </p>

              {/* Permission toggles */}
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Permission Template Toggles:</p>
                {Object.entries(permissionToggles).map(([key, value]) => (
                  <label key={key} className="flex items-center justify-between p-2.5 rounded-lg border border-border hover:bg-secondary/30 cursor-pointer transition-colors">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                    </div>
                    <button
                      onClick={(e) => { e.preventDefault(); setPermissionToggles(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] })); }}
                      className="text-muted-foreground"
                    >
                      {value ? <ToggleRight className="w-5 h-5 text-[var(--mc-blue)]" /> : <ToggleLeft className="w-5 h-5" />}
                    </button>
                  </label>
                ))}
              </div>

              {/* Duration selector */}
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Access Duration</label>
                <div className="flex gap-2">
                  {[
                    { value: '24', label: '24h' },
                    { value: '48', label: '48h' },
                    { value: '72', label: '72h' },
                    { value: '168', label: '7 days' },
                  ].map((d) => (
                    <button key={d.value} onClick={() => setConsentDuration(d.value)} className={`flex-1 py-2 rounded-lg text-xs transition-colors ${consentDuration === d.value ? 'bg-[var(--mc-blue)] text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'}`}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* On-chain details */}
              <div className="bg-secondary/30 rounded-lg p-3 text-xs space-y-1.5">
                <p className="text-muted-foreground">On-chain action: <span className="text-foreground">grant_access</span></p>
                <p className="text-muted-foreground">PDA: <span className="text-foreground font-mono">{MOCK_PDA.pda1.slice(0, 20)}...</span></p>
                <p className="text-muted-foreground">Gas: <span className="text-foreground">~0.00025 SOL (~$0.04)</span></p>
              </div>

              {/* Signing flow */}
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Signing Flow:</p>
                <div className="flex items-center gap-2 p-2 bg-secondary/30 rounded-lg text-xs">
                  <div className="w-5 h-5 rounded-full bg-[var(--mc-blue)] text-white flex items-center justify-center text-[10px]">1</div>
                  <span className="text-foreground">Nonce sign (prove wallet ownership)</span>
                </div>
                <div className="flex items-center gap-2 p-2 bg-secondary/30 rounded-lg text-xs">
                  <div className="w-5 h-5 rounded-full bg-[var(--mc-blue)] text-white flex items-center justify-center text-[10px]">2</div>
                  <span className="text-foreground">Sign grant_access transaction</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setConsentSigning(true);
                    setTimeout(() => {
                      setConsentSigning(false);
                      setShowConsentModal(false);
                      setStep('create');
                      setPdaState('active');
                      setPreviousTxHash(MOCK_TX.sig1);
                      toast.success('Access granted! PDA state: Active');
                    }, 2500);
                  }}
                  disabled={consentSigning}
                  className="flex-1 flex items-center justify-center gap-2 bg-[var(--mc-blue)] text-white rounded-lg px-4 py-2.5 hover:bg-[var(--mc-blue-dark)] transition-colors disabled:opacity-60"
                >
                  <Wallet className="w-4 h-4" />
                  {consentSigning ? 'Waiting for signature...' : 'Sign & Grant Access'}
                </button>
                <button
                  onClick={() => { setShowConsentModal(false); setStep('request'); toast.error('Patient denied access request.'); }}
                  className="px-4 py-2.5 rounded-lg border border-border text-muted-foreground hover:bg-secondary transition-colors"
                >
                  Deny
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
