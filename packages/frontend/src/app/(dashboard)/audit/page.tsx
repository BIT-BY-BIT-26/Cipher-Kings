'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/audit-log').then((m) => ({ default: m.AuditLogPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
