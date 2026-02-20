'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  User, Shield, Key, Upload, ArrowRight, ArrowLeft, CheckCircle,
  Stethoscope, FileText, AlertTriangle, Eye, EyeOff, Cloud, HardDrive,
  Scan, Database, Loader2, X, Copy, Wallet, Hash, Info, Globe
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { HOSPITAL_APIS, MOCK_TX, MOCK_PDA } from '../lib/mock-data';

const steps = ['Identity', 'Key Backup', 'Import Records', 'OCR Preview', 'AI Mapping', 'Save & Register'];

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  type: string;
  progress: number;
  status: 'uploading' | 'processing' | 'ready' | 'duplicate' | 'error';
  ocrFields?: Record<string, string>;
  aiMapping?: { field: string; value: string; confidence: number; mapped: boolean }[];
}

export function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    fullName: '', dob: '', bloodGroup: '', allergies: '', emergencyContact: '', kycOptIn: false,
  });
  const [showPhrase, setShowPhrase] = useState(false);
  const [phraseConfirmed, setPhraseConfirmed] = useState(false);
  const [cloudBackup, setCloudBackup] = useState(false);
  const [cloudBackupDone, setCloudBackupDone] = useState(false);
  const [backupDownloaded, setBackupDownloaded] = useState(false);
  const [importMethod, setImportMethod] = useState<'upload' | 'hospital' | 'scan' | null>(null);
  const [selectedHospital, setSelectedHospital] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [duplicateFile, setDuplicateFile] = useState<UploadedFile | null>(null);
  const [keepLocalDraft, setKeepLocalDraft] = useState(true);
  const [signing, setSigning] = useState(false);
  const [signed, setSigned] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mockPhrase = 'abandon ability able about above absent absorb abstract absurd abuse access accident';

  const simulateUpload = useCallback((fileName: string, fileSize: string) => {
    const fileId = `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newFile: UploadedFile = {
      id: fileId, name: fileName, size: fileSize, type: fileName.endsWith('.pdf') ? 'PDF' : 'Image',
      progress: 0, status: 'uploading',
    };
    setUploadedFiles(prev => [...prev, newFile]);

    // Simulate upload progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 25 + 10;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, progress: 100, status: 'processing' } : f));
        // Simulate processing
        setTimeout(() => {
          const isDuplicate = fileName.includes('duplicate');
          setUploadedFiles(prev => prev.map(f => f.id === fileId ? {
            ...f,
            status: isDuplicate ? 'duplicate' : 'ready',
            ocrFields: {
              'Patient Name': 'Arjun Verma',
              'Date': '2026-01-15',
              'Test': fileName.includes('blood') ? 'Complete Blood Count' : 'General Examination',
              'Provider': 'PathLab Central',
              'Result': 'Normal range values detected',
            },
            aiMapping: [
              { field: 'record_type', value: fileName.includes('blood') ? 'lab_report' : 'visit_note', confidence: 94, mapped: true },
              { field: 'patient_name', value: 'Arjun Verma', confidence: 99, mapped: true },
              { field: 'date', value: '2026-01-15', confidence: 97, mapped: true },
              { field: 'provider', value: 'PathLab Central', confidence: 88, mapped: true },
              { field: 'diagnosis_code', value: 'Z00.0', confidence: 72, mapped: false },
            ],
          } : f));
          if (isDuplicate) {
            setDuplicateFile(prev => prev);
            setShowDuplicateModal(true);
          }
        }, 1500);
      } else {
        setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, progress } : f));
      }
    }, 300);
  }, []);

  const handleFileSelect = () => {
    simulateUpload('blood_report_jan2026.pdf', '2.4 MB');
    setTimeout(() => simulateUpload('prescription_dr_gupta.jpg', '1.1 MB'), 800);
  };

  const readyFiles = uploadedFiles.filter(f => f.status === 'ready');

  // Mock unsigned TX
  const mockUnsignedTx = {
    program: 'MediChain Registry v1.2',
    instruction: 'initialize_patient_vault',
    accounts: [
      { name: 'patient_vault', pubkey: MOCK_PDA.pda1, isSigner: false, isWritable: true },
      { name: 'patient', pubkey: '7vK8...mN3p', isSigner: true, isWritable: true },
      { name: 'system_program', pubkey: '1111...1111', isSigner: false, isWritable: false },
    ],
    data: {
      name_hash: 'sha256(encrypted_name)',
      dob_hash: 'sha256(encrypted_dob)',
      record_count: readyFiles.length,
      ipfs_cids: readyFiles.map((_, i) => `Qm${String.fromCharCode(88 + i)}oy...${i}uco`),
    },
    estimatedFee: '~0.00045 SOL (~$0.08)',
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Toaster position="top-right" />

      {/* Left panel */}
      <div className="hidden lg:flex w-96 bg-gradient-to-b from-[var(--mc-blue)] to-[var(--mc-teal)] p-8 flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="text-white text-lg">MediChain AI</span>
          </div>
          <h2 className="text-white text-2xl mb-4">Set up your health vault</h2>
          <p className="text-white/70 text-sm">
            Complete these steps to create your encrypted, patient-sovereign medical records vault on Solana.
          </p>
        </div>
        <div className="space-y-2">
          {steps.map((step, i) => (
            <div key={step} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                i < currentStep ? 'bg-white text-[var(--mc-blue)]' :
                i === currentStep ? 'bg-white/20 text-white border-2 border-white' :
                'bg-white/10 text-white/50'
              }`}>
                {i < currentStep ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-sm ${i <= currentStep ? 'text-white' : 'text-white/50'}`}>{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main form */}
      <div className="flex-1 flex items-start justify-center p-6 overflow-y-auto">
        <div className="w-full max-w-lg py-8">
          {/* Mobile step indicator */}
          <div className="flex items-center gap-1.5 mb-8 lg:hidden">
            {steps.map((_, i) => (
              <div key={i} className={`flex-1 h-1.5 rounded-full ${i <= currentStep ? 'bg-[var(--mc-blue)]' : 'bg-secondary'}`} />
            ))}
          </div>

          {/* Step 0: Identity */}
          {currentStep === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-foreground mb-1">Personal Information</h2>
                <p className="text-sm text-muted-foreground">This info is encrypted client-side with AES-256-GCM. Only you can decrypt it.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label htmlFor="fullName" className="text-sm text-foreground mb-1 block">Full Name</label>
                  <input id="fullName" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} placeholder="Arjun Verma" className="w-full px-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] focus:ring-2 focus:ring-[var(--mc-blue)]/20 outline-none transition-all" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="dob" className="text-sm text-foreground mb-1 block">Date of Birth</label>
                    <input id="dob" type="date" value={formData.dob} onChange={(e) => setFormData({ ...formData, dob: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] focus:ring-2 focus:ring-[var(--mc-blue)]/20 outline-none transition-all" />
                  </div>
                  <div>
                    <label htmlFor="bloodGroup" className="text-sm text-foreground mb-1 block">Blood Group</label>
                    <select id="bloodGroup" value={formData.bloodGroup} onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] focus:ring-2 focus:ring-[var(--mc-blue)]/20 outline-none transition-all">
                      <option value="">Select</option>
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => (<option key={g} value={g}>{g}</option>))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="allergies" className="text-sm text-foreground mb-1 block">Known Allergies</label>
                  <input id="allergies" value={formData.allergies} onChange={(e) => setFormData({ ...formData, allergies: e.target.value })} placeholder="e.g., Penicillin, Sulfa drugs" className="w-full px-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] focus:ring-2 focus:ring-[var(--mc-blue)]/20 outline-none transition-all" />
                </div>
                <div>
                  <label htmlFor="emergencyContact" className="text-sm text-foreground mb-1 block">Emergency Contact</label>
                  <input id="emergencyContact" value={formData.emergencyContact} onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })} placeholder="Name: +91-XXXXX-XXXXX" className="w-full px-4 py-2.5 rounded-xl border border-border bg-[var(--input-background)] focus:border-[var(--mc-blue)] focus:ring-2 focus:ring-[var(--mc-blue)]/20 outline-none transition-all" />
                </div>
                <div className="flex items-start gap-3 p-3 bg-[var(--mc-amber-light)] rounded-xl border border-[var(--mc-amber)]/20">
                  <AlertTriangle className="w-4 h-4 text-[var(--mc-amber)] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-foreground">KYC Verification (Optional)</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Enable Aadhaar/PAN verification for enhanced trust scores.</p>
                    <label className="flex items-center gap-2 mt-2 cursor-pointer">
                      <input type="checkbox" checked={formData.kycOptIn} onChange={(e) => setFormData({ ...formData, kycOptIn: e.target.checked })} className="w-4 h-4 rounded border-border text-[var(--mc-blue)]" />
                      <span className="text-xs text-foreground">I want to verify my identity now</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Key Backup */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-foreground mb-1">Key Backup</h2>
                <p className="text-sm text-muted-foreground">Your encryption key is derived from your wallet. Save this backup phrase to recover access if you lose your device.</p>
              </div>

              {/* What & Why */}
              <div className="bg-[var(--mc-blue-light)] border border-[var(--mc-blue)]/20 rounded-xl p-4">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-[var(--mc-blue)] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-foreground">What &amp; Why</p>
                    <p className="text-xs text-muted-foreground mt-1">This 12-word seed phrase is the only way to recover your encryption keys. Without it, your encrypted medical records become permanently inaccessible. No one else, including MediChain, can recover them.</p>
                  </div>
                </div>
              </div>

              <div className="bg-[var(--mc-amber-light)] border border-[var(--mc-amber)]/20 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Key className="w-4 h-4 text-[var(--mc-amber)]" />
                  <span className="text-sm text-foreground">Recovery Seed Phrase</span>
                  <button onClick={() => setShowPhrase(!showPhrase)} className="ml-auto p-1 rounded hover:bg-white/30" aria-label={showPhrase ? 'Hide phrase' : 'Show phrase'}>
                    {showPhrase ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-muted-foreground" />}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {mockPhrase.split(' ').map((word, i) => (
                    <div key={i} className="bg-card rounded-lg px-3 py-2 text-sm">
                      <span className="text-muted-foreground mr-1">{i + 1}.</span>
                      <span className={showPhrase ? 'text-foreground' : 'blur-sm text-foreground select-none'}>{word}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={phraseConfirmed} onChange={(e) => setPhraseConfirmed(e.target.checked)} className="w-4 h-4 rounded border-border" />
                  <span className="text-sm text-foreground">I have written down my recovery phrase securely</span>
                </label>

                <button onClick={() => setBackupDownloaded(true)} className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm transition-colors ${backupDownloaded ? 'bg-[var(--mc-green-light)] border-[var(--mc-green)]/20 text-[var(--mc-green)]' : 'hover:bg-secondary text-muted-foreground'}`}>
                  {backupDownloaded ? <CheckCircle className="w-4 h-4" /> : <HardDrive className="w-4 h-4" />}
                  {backupDownloaded ? 'Backup File Downloaded' : 'Download Encrypted Backup File'}
                </button>

                {/* Cloud backup option */}
                <div className="border border-border rounded-xl p-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={cloudBackup} onChange={(e) => setCloudBackup(e.target.checked)} className="w-4 h-4 rounded border-border" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Cloud className="w-4 h-4 text-[var(--mc-blue)]" />
                        <span className="text-sm text-foreground">Cloud-Encrypted Backup (Optional)</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">Store an AES-256-GCM encrypted copy of your key backup in the cloud. Only decryptable with your wallet signature.</p>
                    </div>
                  </label>
                  {cloudBackup && (
                    <button onClick={() => { setCloudBackupDone(true); toast.success('Cloud backup encrypted and stored'); }} className={`mt-3 w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${cloudBackupDone ? 'bg-[var(--mc-green-light)] text-[var(--mc-green)]' : 'bg-[var(--mc-blue)] text-white hover:bg-[var(--mc-blue-dark)]'}`}>
                      {cloudBackupDone ? <><CheckCircle className="w-4 h-4" /> Cloud Backup Saved</> : <><Cloud className="w-4 h-4" /> Encrypt &amp; Upload to Cloud</>}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Import Records */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-foreground mb-1">Import Existing Records</h2>
                <p className="text-sm text-muted-foreground">Choose how to import your medical records. They will be encrypted client-side before upload.</p>
              </div>

              {/* Import method selector */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: 'upload' as const, icon: Upload, label: 'Upload PDF', desc: 'Drop files or browse' },
                  { key: 'hospital' as const, icon: Globe, label: 'Hospital API', desc: 'Fetch via ABDM/NDHM' },
                  { key: 'scan' as const, icon: Scan, label: 'Scan Document', desc: 'Camera capture' },
                ].map(({ key, icon: Icon, label, desc }) => (
                  <button key={key} onClick={() => setImportMethod(key)} className={`p-4 rounded-xl border text-left transition-all ${importMethod === key ? 'border-[var(--mc-blue)] bg-[var(--mc-blue-light)] shadow-[var(--shadow-sm)]' : 'border-border hover:border-[var(--mc-blue)]/30'}`}>
                    <Icon className={`w-5 h-5 mb-2 ${importMethod === key ? 'text-[var(--mc-blue)]' : 'text-muted-foreground'}`} />
                    <p className="text-sm text-foreground">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </button>
                ))}
              </div>

              {importMethod === 'hospital' && (
                <div className="space-y-3">
                  <label className="text-sm text-foreground block">Select Hospital / Network</label>
                  <div className="space-y-2">
                    {HOSPITAL_APIS.map((h) => (
                      <button key={h.id} onClick={() => setSelectedHospital(h.id)} className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${selectedHospital === h.id ? 'border-[var(--mc-blue)] bg-[var(--mc-blue-light)]' : 'border-border hover:bg-secondary/50'}`}>
                        <div className="flex items-center gap-3">
                          <Database className="w-4 h-4 text-muted-foreground" />
                          <div className="text-left">
                            <p className="text-sm text-foreground">{h.name}</p>
                            <p className="text-xs text-muted-foreground font-mono">{h.endpoint}</p>
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${h.status === 'available' ? 'bg-[var(--mc-green-light)] text-[var(--mc-green)]' : 'bg-[var(--mc-amber-light)] text-[var(--mc-amber)]'}`}>
                          {h.status}
                        </span>
                      </button>
                    ))}
                  </div>
                  {selectedHospital && (
                    <button onClick={() => { simulateUpload('aiims_health_record_2025.pdf', '3.2 MB'); toast.success('Fetching records from hospital API...'); }} className="w-full bg-[var(--mc-blue)] text-white py-2.5 rounded-xl hover:bg-[var(--mc-blue-dark)] transition-colors text-sm">
                      Fetch Records via ABDM
                    </button>
                  )}
                </div>
              )}

              {importMethod === 'upload' && (
                <>
                  <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.png,.dicom" multiple className="hidden" onChange={handleFileSelect} />
                  <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-[var(--mc-blue)]/40 transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm text-foreground mb-1">Drop files here or click to upload</p>
                    <p className="text-xs text-muted-foreground">PDF, JPG, PNG, DICOM up to 50MB each</p>
                  </div>
                  {/* Simulated files button */}
                  <button onClick={handleFileSelect} className="text-sm text-[var(--mc-blue)] hover:underline">
                    + Simulate file upload
                  </button>
                </>
              )}

              {importMethod === 'scan' && (
                <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                  <Scan className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-foreground mb-1">Camera capture ready</p>
                  <p className="text-xs text-muted-foreground mb-4">Point your camera at a medical document</p>
                  <button onClick={() => simulateUpload('scanned_document_001.jpg', '0.8 MB')} className="bg-[var(--mc-blue)] text-white px-6 py-2 rounded-xl text-sm hover:bg-[var(--mc-blue-dark)] transition-colors">
                    Simulate Camera Capture
                  </button>
                </div>
              )}

              {/* Upload progress list */}
              {uploadedFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">{uploadedFiles.length} file(s)</p>
                  {uploadedFiles.map((file) => (
                    <div key={file.id} className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                      <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground truncate">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{file.size}</p>
                        {file.status === 'uploading' && (
                          <div className="mt-1">
                            <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                              <div className="h-full bg-[var(--mc-blue)] rounded-full transition-all duration-300" style={{ width: `${file.progress}%` }} />
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-0.5">{Math.round(file.progress)}% uploaded</p>
                          </div>
                        )}
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                        file.status === 'uploading' ? 'bg-[var(--mc-blue-light)] text-[var(--mc-blue)]' :
                        file.status === 'processing' ? 'bg-[var(--mc-amber-light)] text-[var(--mc-amber)]' :
                        file.status === 'ready' ? 'bg-[var(--mc-green-light)] text-[var(--mc-green)]' :
                        file.status === 'duplicate' ? 'bg-[var(--mc-red-light)] text-[var(--mc-red)]' :
                        'bg-secondary text-muted-foreground'
                      }`}>
                        {file.status === 'uploading' ? 'Uploading...' :
                         file.status === 'processing' ? 'OCR Processing...' :
                         file.status === 'ready' ? 'Ready' :
                         file.status === 'duplicate' ? 'Duplicate' : 'Error'}
                      </span>
                      <button onClick={() => setUploadedFiles(prev => prev.filter(f => f.id !== file.id))} className="p-1 rounded hover:bg-secondary shrink-0" aria-label="Remove file">
                        <X className="w-3 h-3 text-muted-foreground" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button onClick={() => setCurrentStep(3)} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Skip for now &#8212; I will add records later
              </button>
            </div>
          )}

          {/* Step 3: OCR Preview */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-foreground mb-1">OCR Preview</h2>
                <p className="text-sm text-muted-foreground">Review the text extracted from your uploaded documents. Edit any mistakes before AI mapping.</p>
              </div>

              {readyFiles.length === 0 ? (
                <div className="bg-secondary/50 rounded-xl p-8 text-center">
                  <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No files processed yet. You can go back to upload files or skip this step.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {readyFiles.map((file) => (
                    <div key={file.id} className="bg-card border border-border rounded-xl overflow-hidden">
                      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-secondary/30">
                        <FileText className="w-4 h-4 text-[var(--mc-blue)]" />
                        <span className="text-sm text-foreground">{file.name}</span>
                        <span className="text-xs text-[var(--mc-green)] ml-auto">OCR Complete</span>
                      </div>
                      <div className="p-4">
                        {/* Simulated PDF preview area */}
                        <div className="bg-secondary/30 rounded-lg p-4 mb-3 border border-border">
                          <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Extracted Text</p>
                          <div className="space-y-1.5">
                            {file.ocrFields && Object.entries(file.ocrFields).map(([key, value]) => (
                              <div key={key} className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground w-28 shrink-0">{key}:</span>
                                <input defaultValue={value} className="flex-1 text-sm text-foreground bg-card px-2 py-1 rounded border border-border outline-none focus:border-[var(--mc-blue)]" />
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-3.5 h-3.5 text-[var(--mc-teal)]" />
                          <span className="text-xs text-muted-foreground">Confidence: 94% &#183; Edit fields above if OCR made mistakes</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 4: AI-Extraction Mapping */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-foreground mb-1">AI-Extraction Mapping</h2>
                <p className="text-sm text-muted-foreground">Our AI has mapped OCR text to structured medical record fields. Review and confirm each mapping.</p>
              </div>

              {readyFiles.length === 0 ? (
                <div className="bg-secondary/50 rounded-xl p-8 text-center">
                  <p className="text-sm text-muted-foreground">No files to map. You can skip or go back.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {readyFiles.map((file) => (
                    <div key={file.id} className="bg-card border border-border rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-4 h-4 text-[var(--mc-purple)]" />
                        <span className="text-sm text-foreground">{file.name}</span>
                      </div>
                      <div className="space-y-2">
                        {file.aiMapping?.map((m, i) => (
                          <div key={i} className={`flex items-center gap-3 p-2.5 rounded-lg border ${m.mapped ? 'border-[var(--mc-green)]/20 bg-[var(--mc-green-light)]' : 'border-[var(--mc-amber)]/20 bg-[var(--mc-amber-light)]'}`}>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground font-mono">{m.field}</span>
                                <ArrowRight className="w-3 h-3 text-muted-foreground" />
                                <span className="text-sm text-foreground">{m.value}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <div className="h-1.5 w-10 bg-secondary rounded-full overflow-hidden">
                                <div className="h-full bg-[var(--mc-teal)] rounded-full" style={{ width: `${m.confidence}%` }} />
                              </div>
                              <span className="text-xs text-muted-foreground">{m.confidence}%</span>
                              <label className="flex items-center cursor-pointer">
                                <input type="checkbox" defaultChecked={m.mapped} className="w-3.5 h-3.5 rounded border-border" />
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  <div className="bg-[var(--mc-blue-light)] border border-[var(--mc-blue)]/20 rounded-lg p-3">
                    <p className="text-xs text-[var(--mc-blue)] flex items-start gap-1">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      AI mapping never auto-publishes. You must review and approve every field before it is stored.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 5: Save & Register */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-foreground mb-1">Save &amp; Register on Solana</h2>
                <p className="text-sm text-muted-foreground">Review the unsigned transaction below. Sign with Phantom to create your patient vault on-chain.</p>
              </div>

              {/* What & Why */}
              <div className="bg-[var(--mc-blue-light)] border border-[var(--mc-blue)]/20 rounded-xl p-4">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-[var(--mc-blue)] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-foreground">What &amp; Why</p>
                    <p className="text-xs text-muted-foreground mt-1">This transaction creates a Program Derived Address (PDA) for your patient vault on Solana. It stores hashed references to your encrypted records, not the records themselves. Your data remains encrypted on IPFS; only the hash goes on-chain.</p>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-secondary/50 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-[var(--mc-teal)]" />
                  <span className="text-foreground">Identity encrypted &amp; hashed</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-[var(--mc-teal)]" />
                  <span className="text-foreground">Key backup {phraseConfirmed ? 'confirmed' : 'pending'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-[var(--mc-teal)]" />
                  <span className="text-foreground">{readyFiles.length} record(s) processed &amp; mapped</span>
                </div>
              </div>

              {/* Unsigned TX Preview */}
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 border-b border-border bg-secondary/30 flex items-center gap-2">
                  <Hash className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">Unsigned Transaction Preview</span>
                </div>
                <div className="p-4 space-y-3 font-mono text-xs">
                  <div>
                    <span className="text-muted-foreground">Program:</span>{' '}
                    <span className="text-foreground">{mockUnsignedTx.program}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Instruction:</span>{' '}
                    <span className="text-[var(--mc-blue)]">{mockUnsignedTx.instruction}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Accounts:</span>
                    <div className="ml-3 mt-1 space-y-1">
                      {mockUnsignedTx.accounts.map((acc) => (
                        <div key={acc.name} className="flex items-center gap-2">
                          <span className="text-muted-foreground">{acc.name}:</span>
                          <span className="text-foreground">{acc.pubkey}</span>
                          {acc.isSigner && <span className="text-[var(--mc-amber)] text-[10px]">[signer]</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Data:</span>
                    <pre className="ml-3 mt-1 text-foreground bg-secondary/50 p-2 rounded overflow-x-auto">
{JSON.stringify(mockUnsignedTx.data, null, 2)}
                    </pre>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <span className="text-muted-foreground">Estimated fee:</span>
                    <span className="text-foreground">{mockUnsignedTx.estimatedFee}</span>
                  </div>
                </div>
              </div>

              {/* Keep local draft option */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={keepLocalDraft} onChange={(e) => setKeepLocalDraft(e.target.checked)} className="w-4 h-4 rounded border-border" />
                <span className="text-sm text-foreground">Keep local draft (saves encrypted copy in browser storage)</span>
              </label>

              {/* Sign CTA */}
              {!signed ? (
                <button
                  onClick={() => {
                    setSigning(true);
                    setTimeout(() => {
                      setSigning(false);
                      setSigned(true);
                      toast.success('Transaction signed! Patient vault created on Solana.');
                    }, 2500);
                  }}
                  disabled={signing}
                  className="w-full bg-gradient-to-r from-[#AB9FF2] to-[#9945FF] text-white py-3 rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-60"
                >
                  {signing ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Waiting for Phantom signature...</>
                  ) : (
                    <><Wallet className="w-5 h-5" /> Sign with Phantom</>
                  )}
                </button>
              ) : (
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-[var(--mc-green-light)] flex items-center justify-center mx-auto">
                    <CheckCircle className="w-8 h-8 text-[var(--mc-green)]" />
                  </div>
                  <h3 className="text-foreground">Patient Vault Created!</h3>
                  <div className="bg-secondary/50 rounded-lg p-3 text-xs text-muted-foreground font-mono">
                    <p>TX: {MOCK_TX.sig1.slice(0, 32)}...</p>
                    <p>PDA: {MOCK_PDA.pda1}</p>
                    <p>Slot: 298,621,003</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <button
              onClick={() => currentStep > 0 ? setCurrentStep(currentStep - 1) : router.push('/')}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={() => {
                if (currentStep < 5) setCurrentStep(currentStep + 1);
                else router.push('/dashboard');
              }}
              className="flex items-center gap-2 bg-[var(--mc-blue)] text-white px-6 py-2.5 rounded-xl hover:bg-[var(--mc-blue-dark)] transition-colors text-sm"
            >
              {currentStep === 5 ? (signed ? 'Go to Dashboard' : 'Skip Registration') : 'Continue'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Duplicate Detection Modal */}
      {showDuplicateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--mc-amber-light)] flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-[var(--mc-amber)]" />
              </div>
              <div>
                <h3 className="text-foreground">Duplicate Record Detected</h3>
                <p className="text-xs text-muted-foreground">This file appears to match an existing record</p>
              </div>
            </div>
            <div className="bg-secondary/50 rounded-lg p-3 text-sm">
              <p className="text-foreground">File: {duplicateFile?.name || 'blood_report_jan2026.pdf'}</p>
              <p className="text-xs text-muted-foreground mt-1">SHA-256 hash matches record r-001 (CBC report uploaded Feb 15)</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowDuplicateModal(false)} className="flex-1 px-4 py-2 rounded-xl bg-[var(--mc-blue)] text-white text-sm hover:bg-[var(--mc-blue-dark)] transition-colors">
                Keep Both
              </button>
              <button onClick={() => { setShowDuplicateModal(false); setUploadedFiles(prev => prev.filter(f => f.status !== 'duplicate')); }} className="flex-1 px-4 py-2 rounded-xl border border-border text-sm text-muted-foreground hover:bg-secondary transition-colors">
                Skip Duplicate
              </button>
              <button onClick={() => setShowDuplicateModal(false)} className="px-4 py-2 rounded-xl border border-border text-sm text-muted-foreground hover:bg-secondary transition-colors">
                Replace
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
