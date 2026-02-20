'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/admin').then((m) => ({ default: m.AdminPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
