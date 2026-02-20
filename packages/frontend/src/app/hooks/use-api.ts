'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api-client';

// ─── Generic Fetcher Hook ────────────────────────────────────────────────────

function useFetch<T>(fetcher: () => Promise<{ data: T }>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetcher();
      setData(res.data);
    } catch (err: any) {
      setError(err.message ?? 'Failed to fetch');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

// ─── Patient Hooks ───────────────────────────────────────────────────────────

export function usePatientProfile() {
  return useFetch(() => api.patients.getProfile());
}

export function usePatientStats() {
  return useFetch(() => api.patients.getStats());
}

// ─── Doctor Hooks ────────────────────────────────────────────────────────────

export function useDoctorProfile() {
  return useFetch(() => api.doctors.getProfile());
}

export function useDoctorPatients() {
  return useFetch(() => api.doctors.getPatients());
}

export function useDoctorStats() {
  return useFetch(() => api.doctors.getStats());
}

// ─── Records ─────────────────────────────────────────────────────────────────

export function useRecords(type?: string) {
  return useFetch(() => api.records.getAll(type), [type]);
}

export function useRecord(id: string) {
  return useFetch(() => api.records.getById(id), [id]);
}

// ─── Permissions ─────────────────────────────────────────────────────────────

export function usePermissions() {
  return useFetch(() => api.permissions.getAll());
}

// ─── Prescriptions ───────────────────────────────────────────────────────────

export function usePrescriptions() {
  return useFetch(() => api.prescriptions.getAll());
}

export function usePrescription(id: string) {
  return useFetch(() => api.prescriptions.getById(id), [id]);
}

// ─── Appointments ────────────────────────────────────────────────────────────

export function useAppointments() {
  return useFetch(() => api.appointments.getAll());
}

// ─── Audit ───────────────────────────────────────────────────────────────────

export function useAuditLogs() {
  return useFetch(() => api.audit.getMyLogs());
}

// ─── Emergency ───────────────────────────────────────────────────────────────

export function useEmergencyTokens() {
  return useFetch(() => api.emergency.getMyTokens());
}

// ─── AI Insights ─────────────────────────────────────────────────────────────

export function useAIInsights() {
  return useFetch(() => api.aiInsights.getAll());
}

// ─── Doctor Notes ────────────────────────────────────────────────────────────

export function useDoctorNotes() {
  return useFetch(() => api.doctorNotes.getAll());
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export function useAdminStats() {
  return useFetch(() => api.admin.getStats());
}
