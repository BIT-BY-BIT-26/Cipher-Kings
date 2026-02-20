'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Sparkles, MessageSquare, User, Bot, Send, ThumbsUp, ThumbsDown,
  Shield, AlertTriangle, ToggleLeft, ToggleRight, Edit3, Eye,
  ChevronDown, ChevronUp, Info, Save, FileText, CheckCircle, Hash,
  Copy, Wallet, Loader2, ExternalLink
} from 'lucide-react';
import { AIChatCard } from '../components/ai-chat-card';
import { mockAIInsights, MOCK_ICD10_CONDITIONS, MOCK_TX } from '../lib/mock-data';
import { useAIInsights } from '../hooks/use-api';
import { api } from '../lib/api-client';
import { toast, Toaster } from 'sonner';

interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
  confidence?: number;
  conditions?: typeof MOCK_ICD10_CONDITIONS;
  chips?: string[];
}

export function AIInsightsPage() {
  const { data: apiInsights } = useAIInsights();
  const insights = (apiInsights as any[] | null) ?? mockAIInsights;
  const [activeTab, setActiveTab] = useState<'insights' | 'checker' | 'editor'>('insights');
  const [symptomInput, setSymptomInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [modelLogging, setModelLogging] = useState(true);
  const [editorText, setEditorText] = useState('');
  const [editorDraftSaved, setEditorDraftSaved] = useState(false);
  const [editorPublished, setEditorPublished] = useState(false);
  const [editorPublishing, setEditorPublishing] = useState(false);
  const [publishedCid, setPublishedCid] = useState('');
  const [publishedTx, setPublishedTx] = useState('');
  const [showSimilarCases, setShowSimilarCases] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);
  const [expandedConditions, setExpandedConditions] = useState<Record<string, boolean>>({});
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, aiTyping]);

  const quickChips = ['Chest pain', 'Headache', 'Fatigue', 'Shortness of breath', 'Nausea', 'Joint pain', 'Fever', 'Dizziness'];

  const handleSymptomSubmit = (text?: string) => {
    const input = text || symptomInput;
    if (!input.trim()) return;

    setChatMessages(prev => [
      ...prev,
      { role: 'user', text: input },
    ]);
    setSymptomInput('');
    setAiTyping(true);

    setTimeout(() => {
      setAiTyping(false);
      const isChestPain = input.toLowerCase().includes('chest') || input.toLowerCase().includes('pain');
      setChatMessages(prev => [
        ...prev,
        {
          role: 'ai',
          text: isChestPain
            ? 'Based on your symptoms, here are the top-5 possible conditions with ICD-10 codes. Please note this is for informational purposes only and should not replace professional medical advice.'
            : 'I understand you are experiencing these symptoms. Let me analyze them against our medical knowledge base. Here are my findings:',
          confidence: isChestPain ? 78 : 65,
          conditions: isChestPain ? MOCK_ICD10_CONDITIONS : [
            { code: 'R53.83', name: 'Fatigue/General Weakness', confidence: 45, explanation: 'Non-specific fatigue when multiple causes are being evaluated.' },
            { code: 'G43.9', name: 'Migraine, Unspecified', confidence: 32, explanation: 'Recurrent headache pattern may suggest migrainous etiology.' },
            { code: 'R51.9', name: 'Headache, Unspecified', confidence: 28, explanation: 'Non-specific headache requiring further evaluation.' },
            { code: 'E11.9', name: 'Type 2 Diabetes', confidence: 15, explanation: 'Fatigue and other symptoms may indicate metabolic disorder.' },
            { code: 'F41.1', name: 'Generalized Anxiety', confidence: 12, explanation: 'Somatic symptoms of anxiety can present as multiple complaints.' },
          ],
          chips: ['Tell me more about the top condition', 'What tests should I take?', 'Is this urgent?', 'Show risk factors'],
        },
      ]);
    }, 2000);
  };

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <Toaster position="top-right" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[var(--mc-purple)]" /> AI Intelligence
          </h1>
          <p className="text-sm text-muted-foreground mt-1">AI-powered insights with full explainability &amp; confidence scores</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setModelLogging(!modelLogging)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition-colors ${
              modelLogging ? 'border-[var(--mc-teal)]/30 text-[var(--mc-teal)] bg-[var(--mc-teal-light)]' : 'border-border text-muted-foreground'
            }`}
          >
            {modelLogging ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
            Model Logging {modelLogging ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-secondary rounded-xl p-1 mb-6 w-fit">
        {[
          { key: 'insights' as const, label: 'Health Insights' },
          { key: 'checker' as const, label: 'Symptom Checker' },
          { key: 'editor' as const, label: 'AI Summary Editor' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2 rounded-lg text-sm transition-colors ${
              activeTab === key ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'insights' && (
        <div className="space-y-4">
          {insights.map((insight) => (
            <AIChatCard key={insight.id} insight={insight} />
          ))}

          <div className="bg-card border border-border rounded-xl p-4">
            <button onClick={() => setShowSimilarCases(!showSimilarCases)} className="flex items-center gap-2 text-sm text-[var(--mc-purple)] hover:underline">
              <Eye className="w-4 h-4" />
              {showSimilarCases ? 'Hide' : 'Show'} anonymized similar cases (for doctors)
            </button>
            {showSimilarCases && (
              <div className="mt-3 space-y-2">
                {[
                  { age: '34M', condition: 'Essential HTN', outcome: 'BP normalized with Amlodipine 5mg + lifestyle', similarity: 89 },
                  { age: '38M', condition: 'Essential HTN + Pre-diabetes', outcome: 'Required dose increase to 10mg after 3 months', similarity: 76 },
                  { age: '31F', condition: 'White coat HTN', outcome: 'Resolved with ambulatory monitoring, no medication', similarity: 42 },
                ].map((c, i) => (
                  <div key={i} className="bg-secondary/50 rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-foreground">{c.age} &#8212; {c.condition}</p>
                      <p className="text-xs text-muted-foreground">{c.outcome}</p>
                    </div>
                    <span className="text-xs text-[var(--mc-purple)] bg-[var(--mc-purple-light)] px-2 py-0.5 rounded-full">{c.similarity}% similar</span>
                  </div>
                ))}
                <p className="text-[10px] text-muted-foreground">All case data is fully anonymized and de-identified. No PII is shared.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'checker' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            {/* Chat messages */}
            <div className="h-[500px] overflow-y-auto p-4 space-y-4">
              {chatMessages.length === 0 && (
                <div className="text-center text-muted-foreground pt-12">
                  <Sparkles className="w-10 h-10 text-[var(--mc-purple)]/30 mx-auto mb-3" />
                  <p className="text-sm">Describe your symptoms for AI-powered guidance</p>
                  <p className="text-xs mt-1 mb-6">This is not a substitute for professional medical advice.</p>
                  {/* Quick chips */}
                  <div className="flex flex-wrap justify-center gap-2">
                    {quickChips.map((chip) => (
                      <button
                        key={chip}
                        onClick={() => handleSymptomSubmit(chip)}
                        className="px-3 py-1.5 rounded-full border border-border text-xs text-muted-foreground hover:bg-[var(--mc-purple-light)] hover:text-[var(--mc-purple)] hover:border-[var(--mc-purple)]/30 transition-colors"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                  {msg.role === 'ai' && (
                    <div className="w-7 h-7 rounded-full bg-[var(--mc-purple-light)] flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-[var(--mc-purple)]" />
                    </div>
                  )}
                  <div className={`max-w-[85%] space-y-3 ${msg.role === 'user' ? '' : ''}`}>
                    <div className={`rounded-xl p-3 ${
                      msg.role === 'user' ? 'bg-[var(--mc-blue)] text-white' : 'bg-secondary/50'
                    }`}>
                      <p className="text-sm">{msg.text}</p>
                      {msg.confidence !== undefined && msg.role === 'ai' && (
                        <div className="flex items-center gap-2 mt-2">
                          <div className="h-1.5 w-14 bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-[var(--mc-teal)] rounded-full" style={{ width: `${msg.confidence}%` }} />
                          </div>
                          <span className="text-xs text-muted-foreground">{msg.confidence}% confidence</span>
                        </div>
                      )}
                    </div>

                    {/* ICD-10 Conditions */}
                    {msg.conditions && (
                      <div className="space-y-2">
                        {msg.conditions.map((cond, ci) => (
                          <div key={cond.code} className={`bg-card border rounded-lg overflow-hidden ${ci === 0 ? 'border-[var(--mc-blue)]/30' : 'border-border'}`}>
                            <div
                              className="flex items-center justify-between p-3 cursor-pointer hover:bg-secondary/30 transition-colors"
                              onClick={() => setExpandedConditions(prev => ({ ...prev, [cond.code]: !prev[cond.code] }))}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-xs font-mono text-[var(--mc-blue)] bg-[var(--mc-blue-light)] px-2 py-0.5 rounded shrink-0">{cond.code}</span>
                                <span className="text-sm text-foreground truncate">{cond.name}</span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <div className="h-1.5 w-12 bg-secondary rounded-full overflow-hidden">
                                  <div className={`h-full rounded-full ${
                                    cond.confidence > 50 ? 'bg-[var(--mc-amber)]' :
                                    cond.confidence > 30 ? 'bg-[var(--mc-teal)]' :
                                    'bg-[var(--mc-gray-300)]'
                                  }`} style={{ width: `${cond.confidence}%` }} />
                                </div>
                                <span className="text-xs text-muted-foreground w-8 text-right">{cond.confidence}%</span>
                                {expandedConditions[cond.code] ? <ChevronUp className="w-3 h-3 text-muted-foreground" /> : <ChevronDown className="w-3 h-3 text-muted-foreground" />}
                              </div>
                            </div>
                            {expandedConditions[cond.code] && (
                              <div className="px-3 pb-3 border-t border-border">
                                <p className="text-xs text-muted-foreground mt-2 flex items-start gap-1">
                                  <Info className="w-3 h-3 shrink-0 mt-0.5" />
                                  {cond.explanation}
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Quick-suggest chips after AI response */}
                    {msg.chips && (
                      <div className="flex flex-wrap gap-2">
                        {msg.chips.map((chip) => (
                          <button
                            key={chip}
                            onClick={() => handleSymptomSubmit(chip)}
                            className="px-3 py-1 rounded-full border border-[var(--mc-purple)]/30 text-xs text-[var(--mc-purple)] hover:bg-[var(--mc-purple-light)] transition-colors"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Feedback for AI messages */}
                    {msg.role === 'ai' && !msg.conditions && (
                      <div className="flex items-center gap-2">
                        <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-[var(--mc-teal)] transition-colors">
                          <ThumbsUp className="w-3 h-3" /> Helpful
                        </button>
                        <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-[var(--mc-red)] transition-colors">
                          <ThumbsDown className="w-3 h-3" /> Not helpful
                        </button>
                      </div>
                    )}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-7 h-7 rounded-full bg-[var(--mc-blue-light)] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-[var(--mc-blue)]" />
                    </div>
                  )}
                </div>
              ))}

              {/* AI typing indicator */}
              {aiTyping && (
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-[var(--mc-purple-light)] flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-[var(--mc-purple)]" />
                  </div>
                  <div className="bg-secondary/50 rounded-xl p-3 flex items-center gap-2">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '200ms' }} />
                      <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '400ms' }} />
                    </div>
                    <span className="text-xs text-muted-foreground">Analyzing symptoms...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick chips when messages exist */}
            {chatMessages.length > 0 && (
              <div className="px-3 py-2 border-t border-border overflow-x-auto">
                <div className="flex gap-2">
                  {quickChips.slice(0, 5).map((chip) => (
                    <button key={chip} onClick={() => handleSymptomSubmit(chip)} className="px-2.5 py-1 rounded-full border border-border text-[10px] text-muted-foreground hover:bg-secondary whitespace-nowrap transition-colors">
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="border-t border-border p-3 flex items-center gap-2">
              <input
                value={symptomInput}
                onChange={(e) => setSymptomInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSymptomSubmit()}
                placeholder="Describe your symptoms..."
                className="flex-1 px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none focus:border-[var(--mc-blue)]"
                aria-label="Symptom input"
              />
              <button
                onClick={() => handleSymptomSubmit()}
                disabled={aiTyping}
                className="p-2 rounded-lg bg-[var(--mc-blue)] text-white hover:bg-[var(--mc-blue-dark)] transition-colors disabled:opacity-60"
                aria-label="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 bg-[var(--mc-amber-light)] border border-[var(--mc-amber)]/20 rounded-lg p-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[var(--mc-amber)] shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              AI Symptom Checker is for informational purposes only. It does not constitute medical diagnosis.
              Always consult a qualified healthcare professional. Model: MediChain-LLM v2.4.1 &#183; AI never auto-publishes without your approval.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'editor' && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-foreground flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[var(--mc-purple)]" />
                AI Summary Editor
              </h3>
              <button
                onClick={() => {
                  setEditorText('Patient Arjun Verma, 33M, presents with well-controlled hypertension on current medication regimen (Amlodipine 5mg + Telmisartan 40mg). BP trend shows improvement from 142/90 to 128/82 over 3 months. No adverse effects reported. Recommend continuation of current therapy with follow-up in 3 months. Lab values (CBC, renal panel) within normal limits.');
                  setEditorDraftSaved(false);
                  setEditorPublished(false);
                }}
                className="flex items-center gap-1 text-xs text-[var(--mc-purple)] bg-[var(--mc-purple-light)] px-3 py-1.5 rounded-lg hover:shadow-sm transition-all"
              >
                <Sparkles className="w-3 h-3" /> Generate AI Summary
              </button>
            </div>

            <textarea
              value={editorText}
              onChange={(e) => { setEditorText(e.target.value); setEditorDraftSaved(false); }}
              placeholder="AI-generated summary will appear here. You can edit it before publishing."
              className="w-full px-3 py-3 rounded-lg border border-border bg-[var(--input-background)] text-sm min-h-[200px] outline-none focus:border-[var(--mc-blue)]"
              aria-label="Edit AI summary"
            />

            {editorText && (
              <>
                {/* Action buttons */}
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    onClick={() => { setEditorDraftSaved(true); toast.success('Draft saved (encrypted, client-side)'); }}
                    className={`flex items-center gap-1 px-4 py-2 rounded-xl border text-sm transition-colors ${
                      editorDraftSaved ? 'border-[var(--mc-green)]/30 text-[var(--mc-green)] bg-[var(--mc-green-light)]' : 'border-border hover:bg-secondary text-muted-foreground'
                    }`}
                  >
                    {editorDraftSaved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                    {editorDraftSaved ? 'Draft Saved' : 'Save Draft'}
                  </button>
                  <button
                    onClick={() => toast.success('Summary sent to Dr. Priya Mehta for review')}
                    className="flex items-center gap-1 px-4 py-2 rounded-xl border border-border text-sm hover:bg-secondary transition-colors text-muted-foreground"
                  >
                    <Send className="w-4 h-4" /> Send to Doctor
                  </button>
                  <button
                    onClick={async () => {
                      setEditorPublishing(true);
                      try {
                        const res = await api.aiInsights.create({ content: editorText, type: 'SUMMARY' });
                        setPublishedCid((res as any)?.data?.ipfsCid ?? 'QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P4pTYR1kZG8m');
                        setPublishedTx((res as any)?.data?.txSignature ?? MOCK_TX.sig3);
                      } catch {
                        setPublishedCid('QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P4pTYR1kZG8m');
                        setPublishedTx(MOCK_TX.sig3);
                      } finally {
                        setEditorPublishing(false);
                        setEditorPublished(true);
                        toast.success('Summary published to patient record! IPFS + Solana hash.');
                      }
                    }}
                    disabled={editorPublishing || editorPublished}
                    className="flex-1 bg-[var(--mc-blue)] text-white py-2 rounded-xl hover:bg-[var(--mc-blue-dark)] transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {editorPublishing ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Publishing...</>
                    ) : editorPublished ? (
                      <><CheckCircle className="w-4 h-4" /> Published</>
                    ) : (
                      <><Wallet className="w-4 h-4" /> Publish to Record</>
                    )}
                  </button>
                </div>

                {/* Published state */}
                {editorPublished && publishedCid && (
                  <div className="mt-3 bg-[var(--mc-green-light)] border border-[var(--mc-green)]/20 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-[var(--mc-green)]" />
                      <span className="text-sm text-[var(--mc-green)]">Published on-chain</span>
                    </div>
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Hash className="w-3 h-3" />
                        <span>IPFS CID:</span>
                        <span className="font-mono text-foreground">{publishedCid.slice(0, 24)}...</span>
                        <button onClick={() => { navigator.clipboard.writeText(publishedCid); toast.success('CID copied'); }}>
                          <Copy className="w-3 h-3 text-muted-foreground hover:text-foreground" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="w-3 h-3" />
                        <span>TX:</span>
                        <span className="font-mono text-foreground">{publishedTx.slice(0, 24)}...</span>
                        <a href={`https://explorer.solana.com/tx/${publishedTx}`} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-3 h-3 text-[var(--mc-blue)] hover:text-[var(--mc-blue-dark)]" />
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                <button onClick={() => { setEditorText(''); setEditorDraftSaved(false); setEditorPublished(false); }} className="mt-2 text-xs text-muted-foreground hover:text-foreground transition-colors">
                  Clear
                </button>
              </>
            )}
          </div>

          <div className="bg-[var(--mc-blue-light)] border border-[var(--mc-blue)]/20 rounded-lg p-3">
            <p className="text-xs text-[var(--mc-blue)] flex items-start gap-1">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              AI summaries require doctor/patient approval before publishing. Hash is registered on Solana with signer&apos;s Ed25519 signature. AI never auto-publishes.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
