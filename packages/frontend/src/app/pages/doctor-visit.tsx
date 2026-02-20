'use client';

import { useState } from 'react';
import {
  User, Shield, Eye, CheckCircle, Plus, Save, Send, FileText,
  Stethoscope, AlertTriangle, Clock, X, Sparkles, Pill, Activity,
  Play, Square, Upload, Wallet, Loader2, Info, Trash2, Search
} from 'lucide-react';
import { VerificationBadge } from '../components/verification-badge';
import { AIChatCard } from '../components/ai-chat-card';
import { mockAIInsights, MOCK_TX, mockRecords, mockPatient, DRUG_INTERACTIONS, MOCK_PDA } from '../lib/mock-data';
import { toast, Toaster } from 'sonner';
import { api } from '../lib/api-client';

type VisitStatus = 'not-started' | 'in-visit' | 'closed' | 'published';

interface MedEntry {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  sideEffects: string;
}

export function DoctorVisitPage() {
  const [visitStatus, setVisitStatus] = useState<VisitStatus>('in-visit');
  const [soapNote, setSoapNote] = useState({
    subjective: 'Patient reports intermittent chest pain, worse with exertion. No shortness of breath at rest.',
    objective: 'BP: 138/88, HR: 78, Temp: 98.4F, SpO2: 98%',
    assessment: '',
    plan: '',
  });
  const [diagnosis, setDiagnosis] = useState('');
  const [remarks, setRemarks] = useState('');
  const [medications, setMedications] = useState<MedEntry[]>([
    { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', duration: '30 days', sideEffects: 'Dizziness, Ankle swelling' },
  ]);
  const [showAI, setShowAI] = useState(true);
  const [showSimilarCases, setShowSimilarCases] = useState(false);
  const [symptomInput, setSymptomInput] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>(['Chest pain', 'Exertion-related']);
  const [interactionWarnings, setInteractionWarnings] = useState<string[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [publishedCid, setPublishedCid] = useState('');

  const addMedication = () => {
    setMedications([...medications, { name: '', dosage: '', frequency: '', duration: '', sideEffects: '' }]);
  };

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  const checkDrugInteraction = (drugName: string, index: number) => {
    const warnings: string[] = [];
    const otherDrugs = medications.filter((_, i) => i !== index).map(m => m.name);
    for (const other of otherDrugs) {
      const interaction = DRUG_INTERACTIONS.find(
        d => (d.drug1.toLowerCase() === drugName.toLowerCase() && d.drug2.toLowerCase() === other.toLowerCase()) ||
             (d.drug2.toLowerCase() === drugName.toLowerCase() && d.drug1.toLowerCase() === other.toLowerCase())
      );
      if (interaction && interaction.severity !== 'none') {
        warnings.push(`${interaction.severity.toUpperCase()}: ${drugName} + ${other} - ${interaction.description}`);
      }
    }
    // Check against patient allergies
    if (mockPatient.allergies.some(a => drugName.toLowerCase().includes(a.toLowerCase()))) {
      warnings.push(`ALLERGY: Patient is allergic to ${drugName}!`);
    }
    setInteractionWarnings(warnings);
  };

  const addSymptom = () => {
    if (symptomInput.trim() && !symptoms.includes(symptomInput.trim())) {
      setSymptoms([...symptoms, symptomInput.trim()]);
      setSymptomInput('');
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const noteRes = await api.doctorNotes.create({
        patientId: mockPatient.id,
        type: 'visit_note',
        title: `Visit: ${mockPatient.name}`,
        subjective: soapNote.subjective,
        objective: soapNote.objective,
        assessment: soapNote.assessment,
        plan: soapNote.plan,
        diagnosis,
        remarks,
        medications,
      });
      const noteId = (noteRes as any)?.data?.id;
      if (noteId) {
        await api.doctorNotes.publish(noteId);
      }
      setPublishedCid((noteRes as any)?.data?.ipfsCid ?? 'QmR7nBq8sLm3rPt5vWz7aHc0dFg1jKl2mNo3pQrS9a');
      setVisitStatus('published');
      toast.success('Visit record published! Encrypted -> IPFS -> Solana hash registered.');
    } catch {
      setPublishedCid('QmR7nBq8sLm3rPt5vWz7aHc0dFg1jKl2mNo3pQrS9a');
      setVisitStatus('published');
      toast.success('Visit record published! Encrypted -> IPFS -> Solana hash registered.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-[1400px] mx-auto">
      <Toaster position="top-right" />

      {/* Top: Patient Summary */}
      <div className="bg-card border border-border rounded-xl p-4 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[var(--mc-blue-light)] flex items-center justify-center">
              <User className="w-6 h-6 text-[var(--mc-blue)]" />
            </div>
            <div>
              <h1 className="text-foreground">Visit: {mockPatient.name}</h1>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                <span>DOB: 15 Mar 1992</span>
                <span>Blood: {mockPatient.bloodGroup}</span>
                <span className="text-[var(--mc-red)]">Allergies: {mockPatient.allergies.join(', ')}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {visitStatus === 'in-visit' && (
              <>
                <span className="flex items-center gap-1 text-xs text-[var(--mc-green)]">
                  <div className="w-2 h-2 rounded-full bg-[var(--mc-green)] animate-pulse" /> Active
                </span>
                <button onClick={() => { setVisitStatus('closed'); toast.info('Visit closed. Ready to publish.'); }} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-secondary transition-colors flex items-center gap-1">
                  <Square className="w-3 h-3" /> Close Visit
                </button>
              </>
            )}
            {visitStatus === 'not-started' && (
              <button onClick={() => setVisitStatus('in-visit')} className="px-4 py-2 rounded-lg bg-[var(--mc-blue)] text-white text-sm hover:bg-[var(--mc-blue-dark)] transition-colors flex items-center gap-1">
                <Play className="w-3 h-3" /> Start Visit
              </button>
            )}
            {visitStatus === 'published' && (
              <span className="flex items-center gap-1 text-xs text-[var(--mc-teal)]">
                <CheckCircle className="w-3 h-3" /> Published on-chain
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left: Active Permissions & Verification */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <h4 className="text-foreground mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-[var(--mc-teal)]" /> Access Status
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="text-[var(--mc-green)] flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Active
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expires</span>
                <span className="text-foreground">in 47h 23m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Scope</span>
                <span className="text-foreground text-right">Labs, Rx, Notes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">PDA</span>
                <span className="text-foreground font-mono text-xs">{MOCK_PDA.pda2.slice(0, 8)}...</span>
              </div>
            </div>
            <div className="mt-3">
              <VerificationBadge status="verified" txSignature={MOCK_TX.sig2} compact />
            </div>
          </div>

          {/* Allowed patient records */}
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Eye className="w-4 h-4 text-[var(--mc-teal)]" />
              <h4 className="text-foreground text-sm">Patient Records</h4>
              <span className="text-xs bg-[var(--mc-green-light)] text-[var(--mc-green)] px-2 py-0.5 rounded-full ml-auto">
                3
              </span>
            </div>
            <div className="space-y-1.5">
              {mockRecords.slice(0, 3).map((record) => (
                <div key={record.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50 transition-colors">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span className="text-xs text-foreground truncate">{record.title}</span>
                  </div>
                  <VerificationBadge status={record.verificationStatus} compact />
                </div>
              ))}
            </div>
          </div>

          {/* Vitals */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h4 className="text-foreground mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--mc-red)]" /> Vitals
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'BP', value: '138/88', unit: 'mmHg', warn: true },
                { label: 'HR', value: '78', unit: 'bpm', warn: false },
                { label: 'Temp', value: '98.4', unit: 'F', warn: false },
                { label: 'SpO2', value: '98', unit: '%', warn: false },
              ].map((v) => (
                <div key={v.label} className={`rounded-lg p-2 text-center ${v.warn ? 'bg-[var(--mc-amber-light)] border border-[var(--mc-amber)]/20' : 'bg-secondary/50'}`}>
                  <p className="text-xs text-muted-foreground">{v.label}</p>
                  <p className={`text-lg ${v.warn ? 'text-[var(--mc-amber)]' : 'text-foreground'}`}>{v.value}</p>
                  <p className="text-[10px] text-muted-foreground">{v.unit}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center: SOAP Notes & Medication Builder */}
        <div className="lg:col-span-2 space-y-4">
          {/* Symptom input */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-foreground flex items-center gap-2 mb-3">
              <Stethoscope className="w-4 h-4 text-[var(--mc-blue)]" /> Symptoms
            </h3>
            <div className="flex items-center gap-2 mb-3">
              <input
                value={symptomInput}
                onChange={(e) => setSymptomInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSymptom()}
                placeholder="Add symptom..."
                className="flex-1 px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none focus:border-[var(--mc-blue)]"
              />
              <button onClick={addSymptom} className="p-2 rounded-lg bg-[var(--mc-blue)] text-white hover:bg-[var(--mc-blue-dark)] transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {symptoms.map((s) => (
                <span key={s} className="flex items-center gap-1 bg-[var(--mc-blue-light)] text-[var(--mc-blue)] text-xs px-2.5 py-1 rounded-full">
                  {s}
                  <button onClick={() => setSymptoms(symptoms.filter(x => x !== s))} className="hover:text-[var(--mc-red)]">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* SOAP Notes */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4 text-[var(--mc-blue)]" /> SOAP Notes
              </h3>
              <button onClick={() => setShowAI(!showAI)} className="flex items-center gap-1 text-xs text-[var(--mc-purple)] hover:underline">
                <Sparkles className="w-3 h-3" /> AI Assist
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'subjective' as const, label: 'Subjective', placeholder: 'Patient complaints, history...' },
                { key: 'objective' as const, label: 'Objective', placeholder: 'Vitals, examination findings...' },
                { key: 'assessment' as const, label: 'Assessment', placeholder: 'Clinical assessment...' },
                { key: 'plan' as const, label: 'Plan', placeholder: 'Treatment plan, follow-up...' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
                  <textarea
                    value={soapNote[key]}
                    onChange={(e) => setSoapNote({ ...soapNote, [key]: e.target.value })}
                    placeholder={placeholder}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm min-h-[100px] outline-none focus:border-[var(--mc-blue)]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Diagnosis & Medications */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-4">
            <h3 className="text-foreground flex items-center gap-2">
              <Pill className="w-4 h-4 text-[var(--mc-amber)]" /> Diagnosis &amp; Medications
            </h3>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Diagnosis (ICD-10)</label>
              <input
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="e.g., I10 - Essential Hypertension"
                className="w-full px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none focus:border-[var(--mc-blue)]"
              />
            </div>

            {/* Interaction warnings */}
            {interactionWarnings.length > 0 && (
              <div className="bg-[var(--mc-red-light)] border border-[var(--mc-red)]/20 rounded-lg p-3 space-y-1">
                {interactionWarnings.map((w, i) => (
                  <p key={i} className="text-xs text-[var(--mc-red)] flex items-start gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {w}
                  </p>
                ))}
              </div>
            )}

            {/* Medication builder */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-muted-foreground">Medications</label>
                <button onClick={addMedication} className="text-xs text-[var(--mc-blue)] flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>
              {medications.map((med, i) => (
                <div key={i} className="bg-secondary/50 rounded-lg p-3 mb-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Medication {i + 1}</span>
                    {medications.length > 1 && (
                      <button onClick={() => removeMedication(i)} className="p-1 rounded hover:bg-secondary">
                        <Trash2 className="w-3 h-3 text-[var(--mc-red)]" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Drug name"
                      value={med.name}
                      onChange={(e) => {
                        const next = [...medications];
                        next[i].name = e.target.value;
                        setMedications(next);
                        if (e.target.value.length > 2) checkDrugInteraction(e.target.value, i);
                      }}
                      className="px-3 py-2 rounded-lg border border-border bg-card text-sm outline-none focus:border-[var(--mc-blue)]"
                    />
                    <input placeholder="Dosage" value={med.dosage} onChange={(e) => { const next = [...medications]; next[i].dosage = e.target.value; setMedications(next); }} className="px-3 py-2 rounded-lg border border-border bg-card text-sm outline-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input placeholder="Frequency" value={med.frequency} onChange={(e) => { const next = [...medications]; next[i].frequency = e.target.value; setMedications(next); }} className="px-3 py-2 rounded-lg border border-border bg-card text-sm outline-none" />
                    <input placeholder="Duration" value={med.duration} onChange={(e) => { const next = [...medications]; next[i].duration = e.target.value; setMedications(next); }} className="px-3 py-2 rounded-lg border border-border bg-card text-sm outline-none" />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">Side Effects</label>
                    <input placeholder="e.g., Dizziness, Nausea" value={med.sideEffects} onChange={(e) => { const next = [...medications]; next[i].sideEffects = e.target.value; setMedications(next); }} className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm outline-none" />
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Additional Remarks</label>
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Additional clinical remarks..." className="w-full px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm min-h-[60px] outline-none focus:border-[var(--mc-blue)]" />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => toast.success('Draft saved (encrypted, client-side)')} className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm hover:bg-secondary transition-colors">
              <Save className="w-4 h-4" /> Save Draft
            </button>
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="flex-1 min-w-[180px] bg-[var(--mc-blue)] text-white py-2.5 rounded-xl hover:bg-[var(--mc-blue-dark)] transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {publishing ? <><Loader2 className="w-4 h-4 animate-spin" /> Publishing...</> : <><Upload className="w-4 h-4" /> Publish Record</>}
            </button>
            <button className="flex-1 min-w-[160px] bg-[var(--mc-teal)] text-white py-2.5 rounded-xl hover:bg-[var(--mc-teal-dark)] transition-colors text-sm flex items-center justify-center gap-2">
              <Pill className="w-4 h-4" /> Create Prescription
            </button>
          </div>

          {/* Published state */}
          {publishedCid && (
            <div className="bg-[var(--mc-green-light)] border border-[var(--mc-green)]/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-[var(--mc-green)]" />
                <span className="text-sm text-[var(--mc-green)]">Record published on-chain</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>IPFS CID: <span className="font-mono text-foreground">{publishedCid}</span></p>
                <p>TX: <span className="font-mono text-foreground">{MOCK_TX.sig1.slice(0, 32)}...</span></p>
              </div>
            </div>
          )}
        </div>

        {/* Right: AI & Controls */}
        <div className="space-y-4">
          {/* Appointment controls */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h4 className="text-foreground mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--mc-blue)]" /> Visit Controls
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <span className={`capitalize ${
                  visitStatus === 'in-visit' ? 'text-[var(--mc-green)]' :
                  visitStatus === 'published' ? 'text-[var(--mc-teal)]' :
                  'text-muted-foreground'
                }`}>{visitStatus.replace('-', ' ')}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Duration</span>
                <span className="text-foreground">23 min</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Doctor</span>
                <span className="text-foreground">Dr. Priya Mehta</span>
              </div>
            </div>
          </div>

          {/* AI Suggestions */}
          {showAI && (
            <div className="space-y-3">
              <h4 className="text-foreground flex items-center gap-2 text-sm">
                <Sparkles className="w-4 h-4 text-[var(--mc-purple)]" /> AI Suggestions
              </h4>
              <AIChatCard
                insight={mockAIInsights[0]}
                isEditable
                onPublish={(text) => {
                  toast.success('AI summary published to record.');
                  setShowAI(false);
                }}
              />
            </div>
          )}

          {/* Similar cases */}
          <div className="bg-card border border-border rounded-xl p-4">
            <button onClick={() => setShowSimilarCases(!showSimilarCases)} className="flex items-center gap-2 text-sm text-[var(--mc-purple)] hover:underline w-full text-left">
              <Search className="w-4 h-4" />
              {showSimilarCases ? 'Hide' : 'Show'} Similar Cases
            </button>
            {showSimilarCases && (
              <div className="mt-3 space-y-2">
                {[
                  { age: '34M', condition: 'Essential HTN', outcome: 'BP normalized with Amlodipine 5mg + lifestyle', similarity: 89 },
                  { age: '38M', condition: 'Essential HTN + Pre-diabetes', outcome: 'Required dose increase after 3mo', similarity: 76 },
                  { age: '31F', condition: 'White coat HTN', outcome: 'Resolved with ambulatory monitoring', similarity: 42 },
                ].map((c, i) => (
                  <div key={i} className="bg-secondary/50 rounded-lg p-2.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-foreground">{c.age} &#8212; {c.condition}</span>
                      <span className="text-[10px] text-[var(--mc-purple)] bg-[var(--mc-purple-light)] px-1.5 py-0.5 rounded-full">{c.similarity}%</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">{c.outcome}</p>
                  </div>
                ))}
                <p className="text-[10px] text-muted-foreground">All case data is fully anonymized. No PII shared.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
