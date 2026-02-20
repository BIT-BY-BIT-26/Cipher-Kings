'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/doctor-dashboard').then((m) => ({ default: m.DoctorDashboard })),
  { loading: () => <PageSkeleton />, ssr: false }
);
