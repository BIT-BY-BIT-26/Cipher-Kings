'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/patient-dashboard').then((m) => ({ default: m.PatientDashboard })),
  { loading: () => <PageSkeleton />, ssr: false }
);
