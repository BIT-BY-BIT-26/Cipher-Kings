'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/appointments').then((m) => ({ default: m.AppointmentsPage })),
  { loading: () => <PageSkeleton />, ssr: false },
);
