'use client';

import { Bot, User, ChevronDown, ChevronUp, Sparkles, Info, ThumbsUp, ThumbsDown, Edit3 } from 'lucide-react';
import { useState } from 'react';
import type { AIInsight } from '../lib/mock-data';

interface AIChatCardProps {
  insight: AIInsight;
  isEditable?: boolean;
  onAccept?: (text: string) => void;
  onPublish?: (text: string) => void;
}

export function AIChatCard({ insight, isEditable = false, onAccept, onPublish }: AIChatCardProps) {
  const [showDetailed, setShowDetailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(insight.summary);

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden" role="article" aria-label={`AI Insight: ${insight.title}`}>
      {/* Header */}
      <div className="px-4 py-3 bg-[var(--mc-purple-light)] border-b border-[var(--mc-purple)]/10 flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-[var(--mc-purple)] flex items-center justify-center">
          <Sparkles className="w-3 h-3 text-white" />
        </div>
        <span className="text-sm text-[var(--mc-purple)]">AI Analysis</span>
        <span className="ml-auto text-xs text-muted-foreground">{insight.modelVersion}</span>
      </div>

      <div className="p-4 space-y-3">
        <h4 className="text-foreground">{insight.title}</h4>

        {/* AI Bubble */}
        <div className="flex gap-3">
          <div className="w-7 h-7 rounded-full bg-[var(--mc-purple-light)] flex items-center justify-center shrink-0 mt-0.5">
            <Bot className="w-4 h-4 text-[var(--mc-purple)]" />
          </div>
          <div className="flex-1">
            {editing ? (
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-3 rounded-lg border border-[var(--mc-purple)]/30 bg-[var(--mc-purple-light)] text-sm min-h-[80px] outline-none focus:ring-2 focus:ring-[var(--mc-purple)]/20"
                aria-label="Edit AI summary"
              />
            ) : (
              <div className="bg-secondary/50 rounded-lg p-3 text-sm text-foreground">
                {editText}
              </div>
            )}
          </div>
        </div>

        {/* Confidence & Features */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1">
            <div className="h-1.5 w-16 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--mc-teal)] rounded-full transition-all"
                style={{ width: `${insight.confidence}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">{insight.confidence}% confidence</span>
          </div>
          <div className="flex gap-1 flex-wrap">
            {insight.topFeatures.map((f) => (
              <span key={f} className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* Explain */}
        <div className="text-xs text-muted-foreground">
          <p className="flex items-start gap-1">
            <Info className="w-3 h-3 mt-0.5 shrink-0" />
            {insight.shortExplain}
          </p>
          <button
            onClick={() => setShowDetailed(!showDetailed)}
            className="flex items-center gap-1 text-[var(--mc-blue)] hover:underline mt-1"
            aria-expanded={showDetailed}
          >
            {showDetailed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {showDetailed ? 'Hide' : 'Show'} detailed explanation
          </button>
          {showDetailed && (
            <p className="mt-2 p-2 bg-secondary/50 rounded text-muted-foreground">
              {insight.detailedExplain}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-border">
          {isEditable && (
            <>
              <button
                onClick={() => setEditing(!editing)}
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-secondary transition-colors"
              >
                <Edit3 className="w-3 h-3" />
                {editing ? 'Preview' : 'Edit'}
              </button>
              <button
                onClick={() => onPublish?.(editText)}
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-[var(--mc-blue)] text-white hover:bg-[var(--mc-blue-dark)] transition-colors"
              >
                Publish to Record
              </button>
            </>
          )}
          {!isEditable && (
            <>
              <button
                onClick={() => onAccept?.(editText)}
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-[var(--mc-teal)] text-white hover:bg-[var(--mc-teal-dark)] transition-colors"
              >
                <ThumbsUp className="w-3 h-3" /> Helpful
              </button>
              <button className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-secondary transition-colors text-muted-foreground">
                <ThumbsDown className="w-3 h-3" /> Not helpful
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
