import { useEffect, useState, type FormEvent } from 'react';
import { CalendarPlus, Check, Clock, RefreshCw, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, messageFromError } from '../lib/api';
import type { Appointment, AppointmentStatus, Doctor, Patient } from '../types';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';

export function AppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ doctorId: '', patientId: '', dateTime: '', reason: '' });

  const load = async () => {
    const { data } = await api.get('/appointments');
    setAppointments(data.data);
  };

  useEffect(() => {
    load();
    if (user?.role === 'DOCTOR' && user.doctorId) {
      setForm((current) => ({ ...current, doctorId: user.doctorId || '' }));
    }
    api.get('/doctors').then(({ data }) => {
      setDoctors(data.data);
      setForm((current) => ({ ...current, doctorId: current.doctorId || user?.doctorId || data.data[0]?.id || '' }));
    }).catch(() => undefined);
    if (user?.role === 'DOCTOR') {
      api.get('/patients').then(({ data }) => {
        setPatients(data.data);
        setForm((current) => ({ ...current, patientId: current.patientId || data.data[0]?.id || '' }));
      });
    }
  }, [user]);

  const book = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    try {
      await api.post('/appointments', {
        ...form,
        patientId: user?.role === 'PATIENT' ? undefined : form.patientId,
        dateTime: new Date(form.dateTime).toISOString()
      });
      setMessage('Appointment request created.');
      setForm((current) => ({ ...current, dateTime: '', reason: '' }));
      load();
    } catch (error) {
      setMessage(messageFromError(error));
    }
  };

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    await api.patch(`/appointments/${id}/status`, { status });
    load();
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.45fr_.75fr]">
      <section>
        <div className="mb-5">
          <p className="eyebrow">Care coordination</p>
          <h2 className="mt-2 text-2xl font-extrabold">Schedule and appointment status</h2>
        </div>
        {appointments.length ? (
          <div className="space-y-3">
            {appointments.map((item) => (
              <article key={item.id} className="card p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-4">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-teal-50 text-teal-700">
                      <span className="text-center"><b className="block text-lg">{new Date(item.dateTime).getDate()}</b><small className="uppercase">{new Date(item.dateTime).toLocaleDateString(undefined, { month: 'short' })}</small></span>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold">{user?.role === 'PATIENT' ? item.doctor?.user.name : item.patient?.name || 'Patient'}</h3>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{new Date(item.dateTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p>
                      <p className="mt-1 text-sm text-slate-500">{item.reason || 'General consultation'}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {user?.role === 'DOCTOR' && item.status === 'PENDING' && <button className="btn-primary px-3 py-2" onClick={() => updateStatus(item.id, 'CONFIRMED')}><Check size={16} /> Confirm</button>}
                    {user?.role === 'DOCTOR' && ['CONFIRMED', 'RESCHEDULED'].includes(item.status) && <button className="btn-secondary px-3 py-2" onClick={() => updateStatus(item.id, 'COMPLETED')}><Check size={16} /> Complete</button>}
                    {item.status !== 'CANCELLED' && item.status !== 'COMPLETED' && <button className="btn-secondary px-3 py-2 text-rose-700" onClick={() => updateStatus(item.id, 'CANCELLED')}><X size={16} /> Cancel</button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : <EmptyState title="No appointments yet" text="New appointment requests and scheduled visits will appear here." />}
      </section>

      {user?.role !== 'ADMIN' && (
        <aside className="card h-fit p-6">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-50 text-teal-700"><CalendarPlus /></span>
          <h3 className="mt-5 text-xl font-extrabold">Book an appointment</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">Submit a preferred date and the reason for the visit.</p>
          <form onSubmit={book} className="mt-6 space-y-4">
            {user?.role === 'PATIENT' && <label className="block"><span className="label">Doctor</span><select className="input" value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} required>{doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.user.name} — {doctor.specialty}</option>)}</select></label>}
            {user?.role === 'DOCTOR' && <label className="block"><span className="label">Patient</span><select className="input" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}</select></label>}
            {user?.role === 'DOCTOR' && <input type="hidden" value={user.doctorId || ''} />}
            <label className="block"><span className="label">Date and time</span><input className="input" type="datetime-local" value={form.dateTime} onChange={(e) => setForm({ ...form, dateTime: e.target.value })} required /></label>
            <label className="block"><span className="label">Reason</span><textarea className="input min-h-24 resize-none" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Brief reason for consultation" /></label>
            {message && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{message}</p>}
            <button className="btn-primary w-full"><Clock size={17} /> Request appointment</button>
          </form>
          <button className="mt-3 flex w-full items-center justify-center gap-2 text-xs font-bold text-slate-400" onClick={load}><RefreshCw size={13} /> Refresh schedule</button>
        </aside>
      )}
    </div>
  );
}
