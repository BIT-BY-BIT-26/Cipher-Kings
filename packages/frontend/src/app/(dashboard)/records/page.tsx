'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/records').then((m) => ({ default: m.RecordsPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
