'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/developer-handoff').then((m) => ({ default: m.DeveloperHandoffPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
