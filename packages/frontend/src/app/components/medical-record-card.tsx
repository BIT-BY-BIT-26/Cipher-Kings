import { FileText, Pill, Stethoscope, Image, Syringe, Building2, Share2, EyeOff, Eye, Lock } from 'lucide-react';
import { VerificationBadge } from './verification-badge';
import type { MedicalRecord } from '../lib/mock-data';

const typeIcons: Record<string, React.ElementType> = {
  lab_report: FileText,
  prescription: Pill,
  visit_note: Stethoscope,
  imaging: Image,
  vaccination: Syringe,
  discharge: Building2,
};

const typeLabels: Record<string, string> = {
  lab_report: 'Lab Report',
  prescription: 'Prescription',
  visit_note: 'Visit Note',
  imaging: 'Imaging',
  vaccination: 'Vaccination',
  discharge: 'Discharge Summary',
};

interface MedicalRecordCardProps {
  record: MedicalRecord;
  onView?: () => void;
  onShare?: () => void;
}

export function MedicalRecordCard({ record, onView, onShare }: MedicalRecordCardProps) {
  const Icon = typeIcons[record.type] || FileText;

  return (
    <div
      className="bg-card border border-border rounded-xl p-4 hover:shadow-[var(--shadow-md)] transition-all duration-200 cursor-pointer group"
      onClick={onView}
      role="button"
      tabIndex={0}
      aria-label={`${typeLabels[record.type]}: ${record.title}`}
      onKeyDown={(e) => e.key === 'Enter' && onView?.()}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-[var(--mc-blue-light)] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-[var(--mc-blue)]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-muted-foreground">{typeLabels[record.type]}</span>
            <VerificationBadge status={record.verificationStatus} compact />
          </div>
          <h4 className="text-sm text-foreground truncate group-hover:text-[var(--mc-blue)] transition-colors">
            {record.title}
          </h4>
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
            <span>{new Date(record.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            <span aria-hidden="true">·</span>
            <span>{record.author}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            {record.encrypted && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
                <Lock className="w-3 h-3" /> Encrypted
              </span>
            )}
            {record.tags.map((tag) => (
              <span key={tag} className="text-xs bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onShare?.();
          }}
          className="opacity-0 group-hover:opacity-100 p-2 rounded-lg hover:bg-secondary transition-all"
          aria-label={`Share ${record.title}`}
        >
          <Share2 className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}
