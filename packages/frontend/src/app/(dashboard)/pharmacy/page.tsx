'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/pharmacy').then((m) => ({ default: m.PharmacyPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
