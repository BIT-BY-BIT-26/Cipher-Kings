'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/ai-insights').then((m) => ({ default: m.AIInsightsPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
