'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/prescriptions').then((m) => ({ default: m.PrescriptionsPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
