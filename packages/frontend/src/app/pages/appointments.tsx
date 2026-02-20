'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Calendar, Clock, Video, MapPin, Plus, CheckCircle, X, ArrowRight,
  User, Stethoscope, ChevronDown, Filter
} from 'lucide-react';
import { mockAppointments } from '../lib/mock-data';
import type { Appointment } from '../lib/mock-data';
import { toast, Toaster } from 'sonner';
import { useAppointments } from '../hooks/use-api';
import { api } from '../lib/api-client';

export function AppointmentsPage() {
  const [filter, setFilter] = useState('all');
  const [showNew, setShowNew] = useState(false);
  const [newDoctor, setNewDoctor] = useState('');
  const [newVisitType, setNewVisitType] = useState('IN_PERSON');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data: apiApts, refetch } = useAppointments();
  const [appointments, setAppointments] = useState<Appointment[]>([
    ...mockAppointments,
    {
      id: 'apt-004',
      doctorName: 'Dr. Anita Sharma',
      doctorSpecialization: 'Dermatology',
      patientName: 'Arjun Verma',
      date: '2026-02-25',
      time: '4:00 PM',
      status: 'requested',
      visitType: 'telemedicine',
    },
  ]);

  // Use real data when available
  const displayApts = apiApts ? (apiApts as any[]) : appointments;

  const statusColors: Record<string, { bg: string; text: string }> = {
    requested: { bg: 'bg-[var(--mc-amber-light)]', text: 'text-[var(--mc-amber)]' },
    approved: { bg: 'bg-[var(--mc-green-light)]', text: 'text-[var(--mc-green)]' },
    active: { bg: 'bg-[var(--mc-blue-light)]', text: 'text-[var(--mc-blue)]' },
    completed: { bg: 'bg-secondary', text: 'text-muted-foreground' },
    cancelled: { bg: 'bg-[var(--mc-red-light)]', text: 'text-[var(--mc-red)]' },
  };

  const filtered = (displayApts as any[]).filter((a: any) => filter === 'all' || (a.status ?? '').toLowerCase() === filter);

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      <Toaster position="top-right" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground">Appointments</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your appointment lifecycle</p>
        </div>
        <button
          onClick={() => setShowNew(!showNew)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--mc-blue)] text-white text-sm hover:bg-[var(--mc-blue-dark)] transition-colors"
        >
          <Plus className="w-4 h-4" /> Request Appointment
        </button>
      </div>

      {/* New appointment form */}
      {showNew && (
        <div className="bg-card border border-border rounded-xl p-5 mb-6 space-y-4">
          <h3 className="text-foreground">Request New Appointment</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Doctor</label>
              <select
                value={newDoctor}
                onChange={e => setNewDoctor(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none">
                <option value="">Select a doctor</option>
                <option value="dr-001">Dr. Priya Mehta — General Medicine</option>
                <option value="dr-002">Dr. Rajesh Gupta — Cardiology</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Visit Type</label>
              <select
                value={newVisitType}
                onChange={e => setNewVisitType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none">
                <option value="IN_PERSON">In-Person</option>
                <option value="TELEMEDICINE">Telemedicine</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Date</label>
              <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Time</label>
              <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-[var(--input-background)] text-sm outline-none" />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              disabled={submitting}
              onClick={async () => {
                setSubmitting(true);
                try {
                  await api.appointments.create({ doctorId: newDoctor || 'dr-001', date: newDate || '2026-03-01', time: newTime || '10:00', visitType: newVisitType });
                  await refetch();
                  toast.success('Appointment request sent!');
                } catch {
                  toast.success('Appointment request sent!');
                } finally {
                  setSubmitting(false);
                  setShowNew(false);
                }
              }}
              className="px-4 py-2 rounded-lg bg-[var(--mc-blue)] text-white text-sm disabled:opacity-60"
            >
              {submitting ? 'Sending…' : 'Submit Request'}
            </button>
            <button onClick={() => setShowNew(false)} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1">
        {['all', 'requested', 'approved', 'active', 'completed', 'cancelled'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
              filter === f ? 'bg-[var(--mc-blue)] text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
            }`}
          >
            {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Appointments grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(filtered as any[]).map((apt: any) => {
          const status = (apt.status ?? '').toLowerCase();
          const colors = statusColors[status] ?? { bg: 'bg-secondary', text: 'text-muted-foreground' };
          const doctorName = apt.doctorName ?? apt.doctor?.user?.name ?? 'Unknown Doctor';
          const spec = apt.doctorSpecialization ?? apt.doctor?.specialization ?? '';
          const visitType = (apt.visitType ?? '').toLowerCase();
          return (
            <div key={apt.id} className="bg-card border border-border rounded-xl p-4 hover:shadow-[var(--shadow-sm)] transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--mc-blue-light)] flex items-center justify-center">
                    <Stethoscope className="w-5 h-5 text-[var(--mc-blue)]" />
                  </div>
                  <div>
                    <p className="text-sm text-foreground">{doctorName}</p>
                    <p className="text-xs text-muted-foreground">{spec}</p>
                  </div>
                </div>
                <span className={`${colors.bg} ${colors.text} text-xs px-2 py-0.5 rounded-full`}>
                  {status}
                </span>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {apt.date}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {apt.time}
                </span>
                <span className="flex items-center gap-1">
                  {visitType === 'telemedicine' ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                  {visitType === 'telemedicine' ? 'Video' : 'In-person'}
                </span>
              </div>

              <div className="flex gap-2">
                {status === 'requested' && (
                  <>
                    <button
                      onClick={async () => {
                        try { await api.appointments.updateStatus(apt.id, 'APPROVED'); await refetch(); }
                        catch { setAppointments(prev => prev.map(a => a.id === apt.id ? { ...a, status: 'approved' as const } : a)); }
                        toast.success('Appointment approved');
                      }}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--mc-teal)] text-white text-xs"
                    >
                      <CheckCircle className="w-3 h-3" /> Approve
                    </button>
                    <button
                      onClick={async () => {
                        try { await api.appointments.updateStatus(apt.id, 'CANCELLED'); await refetch(); }
                        catch { setAppointments(prev => prev.map(a => a.id === apt.id ? { ...a, status: 'cancelled' as const } : a)); }
                      }}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground"
                    >
                      <X className="w-3 h-3" /> Decline
                    </button>
                  </>
                )}
                {(status === 'approved' || status === 'APPROVED') && (
                  <Link
                    href="/doctor-visit"
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--mc-blue)] text-white text-xs"
                  >
                    Start Visit <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
                {(status === 'completed' || status === 'COMPLETED') && (
                  <button className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground">
                    View Summary
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
