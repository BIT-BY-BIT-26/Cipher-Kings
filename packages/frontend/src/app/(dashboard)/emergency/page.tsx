'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/emergency').then((m) => ({ default: m.EmergencyPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
