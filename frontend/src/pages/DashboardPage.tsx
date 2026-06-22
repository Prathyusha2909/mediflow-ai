import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarCheck, Clock3, FileHeart, Sparkles, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import type { Appointment, ClinicalNote, Patient, Prescription } from '../types';
import { StatusBadge } from '../components/StatusBadge';

function StatCard({ label, value, hint, icon: Icon, accent }: { label: string; value: number; hint: string; icon: typeof Activity; accent: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <span className={`grid h-11 w-11 place-items-center rounded-2xl ${accent}`}><Icon size={21} /></span>
        <span className="text-3xl font-extrabold text-ink">{value}</span>
      </div>
      <p className="mt-5 font-bold text-ink">{label}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);

  useEffect(() => {
    const load = async () => {
      const calls: Promise<unknown>[] = [
        api.get('/appointments').then(({ data }) => setAppointments(data.data))
      ];
      if (user?.role !== 'PATIENT') {
        calls.push(api.get('/patients').then(async ({ data }) => {
          setPatients(data.data);
          if (user?.role === 'DOCTOR') {
            const noteResponses = await Promise.allSettled(
              data.data.map((patient: Patient) => api.get(`/clinical-notes/patient/${patient.id}`))
            );
            setNotes(noteResponses.flatMap((result) =>
              result.status === 'fulfilled' ? result.value.data.data : []
            ));
          }
        }));
      }
      if (user?.patientId) {
        calls.push(api.get(`/clinical-notes/patient/${user.patientId}`).then(({ data }) => setNotes(data.data)));
        calls.push(api.get(`/prescriptions/patient/${user.patientId}`).then(({ data }) => setPrescriptions(data.data)));
      }
      await Promise.allSettled(calls);
    };
    load();
  }, [user]);

  const today = new Date().toDateString();
  const todayAppointments = appointments.filter((item) => new Date(item.dateTime).toDateString() === today);
  const upcoming = appointments.filter((item) => new Date(item.dateTime) > new Date() && item.status !== 'CANCELLED');
  const pending = appointments.filter((item) => item.status === 'PENDING');
  const title = user?.role === 'DOCTOR' ? `Good day, ${user.name.replace(/^Dr\.?\s*/i, 'Dr. ')}` : `Welcome back, ${user?.name}`;

  const recent = useMemo(() => [...appointments].sort((a, b) => +new Date(a.dateTime) - +new Date(b.dateTime)).slice(0, 5), [appointments]);

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-3xl bg-ink px-7 py-8 text-white md:px-9">
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-300">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <h2 className="mt-3 text-3xl font-extrabold">{title}</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
              {user?.role === 'DOCTOR'
                ? `You have ${todayAppointments.length} appointments today and ${pending.length} requests waiting for review.`
                : user?.role === 'PATIENT'
                  ? 'Your upcoming care, visit information, and prescription explanations are all in one place.'
                  : 'Monitor healthcare workflows and system activity across MediFlow.'}
            </p>
          </div>
          <Link to="/appointments" className="btn-primary self-start bg-white text-ink hover:bg-teal-50 md:self-center">
            <CalendarCheck size={18} /> View schedule
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {user?.role === 'DOCTOR' ? (
          <>
            <StatCard label="Today's appointments" value={todayAppointments.length} hint="Scheduled for today" icon={CalendarCheck} accent="bg-teal-50 text-teal-700" />
            <StatCard label="Pending requests" value={pending.length} hint="Waiting for confirmation" icon={Clock3} accent="bg-amber-50 text-amber-700" />
            <StatCard label="Recent patients" value={patients.length} hint="Accessible patient records" icon={Users} accent="bg-blue-50 text-blue-700" />
            <StatCard label="AI summaries" value={notes.filter((note) => note.aiSummary).length} hint="Documentation assists generated" icon={Sparkles} accent="bg-violet-50 text-violet-700" />
          </>
        ) : (
          <>
            <StatCard label="Upcoming visits" value={upcoming.length} hint="Confirmed and pending" icon={CalendarCheck} accent="bg-teal-50 text-teal-700" />
            <StatCard label="Past visits" value={appointments.filter((item) => item.status === 'COMPLETED').length} hint="Completed appointments" icon={FileHeart} accent="bg-blue-50 text-blue-700" />
            <StatCard label="Prescriptions" value={prescriptions.length} hint="Doctor-entered medicines" icon={Activity} accent="bg-violet-50 text-violet-700" />
            <StatCard label="Visit notes" value={notes.length} hint="Shared documentation" icon={Sparkles} accent="bg-amber-50 text-amber-700" />
          </>
        )}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div><p className="eyebrow">Schedule</p><h3 className="mt-1 text-lg font-extrabold">Appointments</h3></div>
            <Link className="text-sm font-bold text-teal-700" to="/appointments">See all</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recent.length ? recent.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center gap-4 px-6 py-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-100 text-center">
                  <span className="text-[10px] font-bold uppercase text-slate-500">{new Date(item.dateTime).toLocaleDateString(undefined, { month: 'short' })}</span>
                  <span className="-mt-1 text-lg font-extrabold">{new Date(item.dateTime).getDate()}</span>
                </div>
                <div className="min-w-44 flex-1">
                  <p className="font-bold text-ink">{user?.role === 'PATIENT' ? item.doctor?.user.name : item.patient?.name || 'Patient'}</p>
                  <p className="mt-1 text-xs text-slate-500">{new Date(item.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {item.reason || 'Consultation'}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>
            )) : <p className="p-8 text-sm text-slate-500">No appointments to show yet.</p>}
          </div>
        </div>

        <div className="card p-6">
          <p className="eyebrow">Responsible AI</p>
          <h3 className="mt-2 text-xl font-extrabold">Clinical judgment stays human.</h3>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            MediFlow structures doctor-entered notes and explains doctor-entered prescriptions in plain language. It does not diagnose, select treatment, or alter dosage.
          </p>
          <div className="mt-6 rounded-2xl bg-teal-50 p-5 text-sm font-medium leading-6 text-teal-900">
            AI output is for documentation support only and does not replace doctor judgment.
          </div>
        </div>
      </section>
    </div>
  );
}
