'use client';

import { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  QrCode, Shield, AlertTriangle, Clock, RefreshCw, Eye, Copy,
  CheckCircle, Scan, User, Activity, Phone, ChevronDown, Key,
  Lock, ExternalLink, Loader2, Info, FileText
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { MOCK_TX, mockPatient } from '../lib/mock-data';
import { useEmergencyTokens } from '../hooks/use-api';
import { api } from '../lib/api-client';

export function EmergencyPage() {
  const [activeTab, setActiveTab] = useState<'generate' | 'scanner' | 'log'>('generate');
  const [qrData, setQrData] = useState({
    jwt: 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJwYXRpZW50IjoiN3ZLOG1OX3AiLCJleHAiOjE3NDA0NTIwMDAsImZpZWxkcyI6WyJhbGxlcmdpZXMiLCJibG9vZF9ncm91cCIsImVtZXJnZW5jeV9jb250YWN0IiwiY3VycmVudF9tZWRzIl19.zB7kL3mN9oP0qR1sT2uV3wX4yZ5aB6cD7eF8gH9iJ0',
  });
  const [expiryHours, setExpiryHours] = useState(24);
  const [rotateInterval, setRotateInterval] = useState(60);
  const [timeLeft, setTimeLeft] = useState(rotateInterval);
  const [expanded, setExpanded] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(false);
  const [breakGlassLoading, setBreakGlassLoading] = useState(false);
  const [breakGlassRecords, setBreakGlassRecords] = useState(false);
  const [lastRotated, setLastRotated] = useState(new Date());
  const [generating, setGenerating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: myTokens, refetch: refetchTokens } = useEmergencyTokens();

  // Auto-countdown for QR rotation
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setLastRotated(new Date());
          return rotateInterval;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [rotateInterval]);

  const emergencyFields = [
    { field: 'Blood Group', value: mockPatient.bloodGroup, visible: true, critical: true },
    { field: 'Allergies', value: mockPatient.allergies.join(', '), visible: true, critical: true },
    { field: 'Emergency Contact', value: 'Sunita Verma: +91-98xxx-xxxxx', visible: true, critical: false },
    { field: 'Current Medications', value: 'Amlodipine 5mg, Telmisartan 40mg', visible: true, critical: false },
    { field: 'Medical Conditions', value: 'Essential Hypertension (I10)', visible: true, critical: false },
    { field: 'Full Medical History', value: 'Requires full access request', visible: false, critical: false },
  ];

  const emergencyLogs = [
    {
      id: 'el-001',
      scanner: 'ER - City Hospital',
      scannerId: '5Tz9...Mv9a',
      timestamp: '2026-01-25T03:15:00Z',
      fieldsAccessed: ['Blood Group', 'Allergies', 'Current Medications'],
      txSignature: MOCK_TX.sig1,
      slot: 297102558,
      fullAccessRequested: true,
    },
    {
      id: 'el-002',
      scanner: 'Ambulance Unit #47',
      scannerId: '3xYz...edcb',
      timestamp: '2025-12-03T22:41:00Z',
      fieldsAccessed: ['Blood Group', 'Allergies'],
      txSignature: MOCK_TX.sig2,
      slot: 295201337,
      fullAccessRequested: false,
    },
  ];

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <Toaster position="top-right" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground flex items-center gap-2">
            <QrCode className="w-6 h-6 text-[var(--mc-red)]" />
            Emergency Access
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Generate QR codes for emergency responders. All access is logged on-chain.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-secondary rounded-xl p-1 mb-6 w-fit">
        {[
          { key: 'generate' as const, label: 'QR Generation', icon: QrCode },
          { key: 'scanner' as const, label: 'Break-glass Scanner', icon: Scan },
          { key: 'log' as const, label: 'Emergency Log', icon: AlertTriangle },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm transition-colors ${
              activeTab === key ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {activeTab === 'generate' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* QR Card */}
          <div className="bg-card border border-border rounded-xl p-6 text-center">
            <div className="inline-block p-4 bg-white rounded-2xl shadow-[var(--shadow-md)] mb-4">
              <QRCodeSVG
                value={qrData.jwt}
                size={220}
                level="H"
                fgColor="#0F172A"
                bgColor="#FFFFFF"
                includeMargin
              />
            </div>

            <div className="flex items-center justify-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-[var(--mc-amber)]" />
              <span className="text-sm text-muted-foreground">
                Auto-rotates in <span className="text-foreground tabular-nums">{timeLeft}s</span>
              </span>
            </div>

            <p className="text-xs text-muted-foreground mb-4">
              Expires in {expiryHours}h &#183; Ed25519-signed JWT &#183; Last rotated {lastRotated.toLocaleTimeString()}
            </p>

            <div className="flex items-center justify-center gap-3 mb-4">
              <button
                onClick={async () => {
                  setGenerating(true);
                  try {
                    const res = await api.emergency.generateQR();
                    if (res.data?.qrToken) setQrData({ jwt: res.data.qrToken });
                    await refetchTokens();
                  } catch {}
                  setTimeLeft(rotateInterval);
                  setLastRotated(new Date());
                  setGenerating(false);
                  toast.success('QR code rotated with new nonce');
                }}
                disabled={generating}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-secondary transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} /> {generating ? 'Generating…' : 'Rotate Now'}
              </button>
              <button
                onClick={() => { navigator.clipboard.writeText(qrData.jwt); toast.success('JWT copied to clipboard'); }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-secondary transition-colors"
              >
                <Copy className="w-3.5 h-3.5" /> Copy JWT
              </button>
              <button
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-secondary transition-colors"
              >
                <Key className="w-3.5 h-3.5" /> Rotate Key
              </button>
            </div>

            <div className="bg-[var(--mc-red-light)] border border-[var(--mc-red)]/20 rounded-lg p-3 text-left">
              <p className="text-xs text-[var(--mc-red)] flex items-start gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                This QR grants limited emergency access to critical medical information. Scanning creates an immutable on-chain AuditEvent. Patient receives post-event notification.
              </p>
            </div>
          </div>

          {/* Configuration & Preview */}
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-xl p-4">
              <h3 className="text-foreground mb-3">QR Configuration</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Expiry Duration</label>
                  <select
                    value={expiryHours}
                    onChange={(e) => setExpiryHours(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none"
                  >
                    <option value={1}>1 hour</option>
                    <option value={6}>6 hours</option>
                    <option value={12}>12 hours</option>
                    <option value={24}>24 hours (default)</option>
                    <option value={48}>48 hours</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Auto-Rotate Interval</label>
                  <select
                    value={rotateInterval}
                    onChange={(e) => { setRotateInterval(Number(e.target.value)); setTimeLeft(Number(e.target.value)); }}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none"
                  >
                    <option value={30}>30 seconds</option>
                    <option value={60}>60 seconds (default)</option>
                    <option value={120}>120 seconds</option>
                    <option value={300}>5 minutes</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-4">
              <h3 className="text-foreground mb-3">Fields Exposed in Emergency</h3>
              <div className="space-y-2">
                {emergencyFields.map((item) => (
                  <div key={item.field} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm text-foreground flex items-center gap-1.5">
                        {item.critical && <AlertTriangle className="w-3 h-3 text-[var(--mc-red)]" />}
                        {item.field}
                      </p>
                      <p className="text-xs text-muted-foreground">{item.value}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      item.visible ? 'bg-[var(--mc-green-light)] text-[var(--mc-green)]' : 'bg-secondary text-muted-foreground'
                    }`}>
                      {item.visible ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Scan Results Preview */}
            <div className="bg-card border border-border rounded-xl p-4">
              <h3 className="text-foreground mb-3 flex items-center gap-2">
                <Eye className="w-4 h-4 text-[var(--mc-blue)]" /> Scan Results Preview
              </h3>
              <p className="text-xs text-muted-foreground mb-3">This is what first responders see when they scan your QR code:</p>
              <div className="bg-[var(--mc-red-light)] border border-[var(--mc-red)]/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-5 h-5 text-[var(--mc-red)]" />
                  <span className="text-sm text-foreground">EMERGENCY PATIENT INFO</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase">Blood Type</p>
                    <p className="text-2xl text-foreground">{mockPatient.bloodGroup}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase">Allergies</p>
                    <p className="text-sm text-[var(--mc-red)]">{mockPatient.allergies.join(', ')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase">Current Meds</p>
                    <p className="text-sm text-foreground">Amlodipine 5mg, Telmisartan 40mg</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase">Emergency Contact</p>
                    <p className="text-sm text-foreground flex items-center gap-1"><Phone className="w-3 h-3" /> Sunita V.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* JWT Preview */}
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs text-[var(--mc-blue)] hover:underline"
            >
              <ChevronDown className={`w-3 h-3 transition-transform ${expanded ? 'rotate-180' : ''}`} />
              Ed25519-signed JWT Payload
            </button>
            {expanded && (
              <div className="bg-secondary rounded-lg p-3 font-mono text-[10px] text-muted-foreground break-all">
                <pre className="whitespace-pre-wrap">{JSON.stringify({
                  alg: 'EdDSA',
                  typ: 'JWT',
                  patient: mockPatient.walletAddress.slice(0, 8) + '...',
                  exp: Math.floor(Date.now() / 1000) + expiryHours * 3600,
                  fields: ['allergies', 'blood_group', 'emergency_contact', 'current_meds'],
                  nonce: 'a7b3c9d2',
                }, null, 2)}</pre>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'scanner' && (
        <div className="max-w-lg mx-auto space-y-6">
          <div className="bg-card border border-border rounded-xl p-8">
            {!scanResult ? (
              <div className="text-center">
                <div className="w-52 h-52 mx-auto border-2 border-dashed border-[var(--mc-blue)] rounded-2xl flex items-center justify-center mb-6 relative overflow-hidden">
                  {scanning ? (
                    <div className="text-center">
                      <Scan className="w-14 h-14 text-[var(--mc-blue)] animate-pulse mx-auto" />
                      <p className="text-xs text-muted-foreground mt-2">Scanning QR...</p>
                      {/* Scan line animation */}
                      <div className="absolute inset-x-0 h-0.5 bg-[var(--mc-blue)] animate-bounce" style={{ top: '50%' }} />
                    </div>
                  ) : (
                    <div className="text-center">
                      <Scan className="w-14 h-14 text-muted-foreground mx-auto" />
                      <p className="text-xs text-muted-foreground mt-2">Point camera at QR code</p>
                    </div>
                  )}
                </div>

                <p className="text-sm text-foreground mb-2">Break-glass Emergency Scanner</p>
                <p className="text-xs text-muted-foreground mb-6">Scan a patient&apos;s emergency QR to access critical medical info. This action is logged on-chain.</p>

                <button
                  onClick={() => {
                    setScanning(true);
                    setTimeout(() => { setScanning(false); setScanResult(true); }, 2000);
                  }}
                  disabled={scanning}
                  className="bg-[var(--mc-red)] text-white px-6 py-2.5 rounded-xl text-sm hover:bg-[var(--mc-red-dark)] transition-colors disabled:opacity-60"
                >
                  {scanning ? 'Scanning...' : 'Simulate QR Scan'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[var(--mc-green)]">
                  <CheckCircle className="w-5 h-5" />
                  <span className="text-sm">Emergency QR Verified (Ed25519 signature valid)</span>
                </div>

                {/* Critical Info Display */}
                <div className="bg-[var(--mc-red-light)] border border-[var(--mc-red)]/20 rounded-lg p-4 space-y-4">
                  <h4 className="text-foreground flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-[var(--mc-red)]" /> Critical Patient Information
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Blood Group</p>
                      <p className="text-3xl text-foreground">{mockPatient.bloodGroup}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Allergies</p>
                      <div className="space-y-1 mt-1">
                        {mockPatient.allergies.map(a => (
                          <span key={a} className="inline-block bg-[var(--mc-red)] text-white text-xs px-2 py-0.5 rounded mr-1">{a}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Current Medications</p>
                      <p className="text-sm text-foreground">Amlodipine 5mg</p>
                      <p className="text-sm text-foreground">Telmisartan 40mg</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Emergency Contact</p>
                      <p className="text-sm text-foreground flex items-center gap-1">
                        <Phone className="w-3 h-3" /> Sunita Verma
                      </p>
                      <p className="text-xs text-muted-foreground">+91-98xxx-xxxxx</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-muted-foreground">Medical Conditions</p>
                      <p className="text-sm text-foreground">Essential Hypertension (I10)</p>
                    </div>
                  </div>
                </div>

                {/* On-chain audit notice */}
                <div className="bg-[var(--mc-amber-light)] border border-[var(--mc-amber)]/20 rounded-lg p-3">
                  <p className="text-xs text-[var(--mc-amber)] flex items-start gap-1">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    This scan has been recorded. An on-chain AuditEvent will be created at /access/emergency. Patient will be notified.
                  </p>
                </div>

                {/* Request full access */}
                <button
                  onClick={() => {
                    setBreakGlassLoading(true);
                    setTimeout(() => {
                      setBreakGlassLoading(false);
                      setBreakGlassRecords(true);
                      toast.success('Emergency access granted. AuditEvent written on-chain.', {
                        description: `TX: ${MOCK_TX.sig4.slice(0, 24)}...`,
                      });
                    }, 2000);
                  }}
                  disabled={breakGlassLoading || breakGlassRecords}
                  className="w-full bg-[var(--mc-red)] text-white py-2.5 rounded-xl text-sm hover:bg-[var(--mc-red-dark)] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {breakGlassLoading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Logging on-chain...</>
                  ) : breakGlassRecords ? (
                    <><CheckCircle className="w-4 h-4" /> Emergency Access Logged</>
                  ) : (
                    <><Shield className="w-4 h-4" /> Request Full Emergency Access</>
                  )}
                </button>

                {/* Limited records returned */}
                {breakGlassRecords && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">Limited records returned by /access/emergency:</p>
                    {[
                      { title: 'CBC Report', date: '2026-02-15', type: 'Lab Report' },
                      { title: 'Hypertension Rx', date: '2026-02-10', type: 'Prescription' },
                    ].map((r, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-secondary/50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-foreground">{r.title}</p>
                            <p className="text-[10px] text-muted-foreground">{r.type} &#183; {r.date}</p>
                          </div>
                        </div>
                        <span className="text-[10px] bg-[var(--mc-amber-light)] text-[var(--mc-amber)] px-1.5 py-0.5 rounded">Emergency access</span>
                      </div>
                    ))}
                    <div className="bg-secondary/30 rounded-lg p-2 text-xs text-muted-foreground font-mono">
                      <p>AuditEvent TX: {MOCK_TX.sig4.slice(0, 28)}...</p>
                      <p>Slot: 298,621,447</p>
                    </div>
                  </div>
                )}

                <button onClick={() => { setScanResult(false); setBreakGlassRecords(false); }} className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Scan Another QR
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'log' && (
        <div className="space-y-3">
          {emergencyLogs.map((log) => (
            <div key={log.id} className="bg-card border border-[var(--mc-red)]/20 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[var(--mc-red-light)] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4 text-[var(--mc-red)]" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-sm text-foreground">{log.scanner}</span>
                    <span className="text-xs bg-[var(--mc-red-light)] text-[var(--mc-red)] px-2 py-0.5 rounded-full">Emergency</span>
                    {log.fullAccessRequested && (
                      <span className="text-xs bg-[var(--mc-amber-light)] text-[var(--mc-amber)] px-2 py-0.5 rounded-full">Full Access</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    Accessed: {log.fieldsAccessed.join(', ')}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(log.timestamp).toLocaleString()}
                    </span>
                    <span className="font-mono">{log.scannerId}</span>
                    <span>Slot: {log.slot.toLocaleString()}</span>
                    <a href={`https://explorer.solana.com/tx/${log.txSignature}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[var(--mc-blue)] hover:underline">
                      <ExternalLink className="w-3 h-3" /> Explorer
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground text-center pt-2">
            All emergency access events are immutably recorded on Solana. Patient is notified of every scan.
          </p>
        </div>
      )}
    </div>
  );
}
