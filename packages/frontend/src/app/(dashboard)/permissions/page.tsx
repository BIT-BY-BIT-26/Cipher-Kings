'use client';
import dynamic from 'next/dynamic';
import { PageSkeleton } from '@/app/components/page-skeleton';

export default dynamic(
  () => import('@/app/pages/permissions').then((m) => ({ default: m.PermissionsPage })),
  { loading: () => <PageSkeleton />, ssr: false }
);
