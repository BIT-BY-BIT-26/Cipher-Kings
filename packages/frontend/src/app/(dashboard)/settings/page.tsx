'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/settings').then((m) => ({ default: m.SettingsPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
