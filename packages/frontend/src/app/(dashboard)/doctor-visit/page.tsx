'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/doctor-visit').then((m) => ({ default: m.DoctorVisitPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
