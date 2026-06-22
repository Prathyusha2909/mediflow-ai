import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Phone, Plus, Search, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, messageFromError } from '../lib/api';
import type { Patient } from '../types';
import { EmptyState } from '../components/EmptyState';

const emptyForm = { name: '', age: '', gender: '', phone: '', medicalHistory: '', allergies: '', currentMedications: '', emergencyContact: '' };

export function PatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');

  const load = () => api.get('/patients').then(({ data }) => setPatients(data.data));
  useEffect(() => { load(); }, []);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    try {
      await api.post('/patients', { ...form, age: form.age ? Number(form.age) : undefined });
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (error) {
      setMessage(messageFromError(error));
    }
  };
  const visible = patients.filter((patient) => patient.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="eyebrow">Patient management</p><h2 className="mt-2 text-2xl font-extrabold">Clinical records</h2><p className="mt-2 text-sm text-slate-500">Role-scoped patient demographics and medical context.</p></div>
        {user?.role === 'DOCTOR' && <button className="btn-primary" onClick={() => setShowForm(!showForm)}><Plus size={18} /> New patient</button>}
      </div>

      {showForm && (
        <form onSubmit={create} className="card grid gap-4 p-6 md:grid-cols-2 xl:grid-cols-4">
          <label><span className="label">Name</span><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label><span className="label">Age</span><input className="input" type="number" min="0" max="130" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} /></label>
          <label><span className="label">Gender</span><input className="input" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} /></label>
          <label><span className="label">Phone</span><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label><span className="label">Medical history</span><textarea className="input min-h-24" value={form.medicalHistory} onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })} /></label>
          <label><span className="label">Allergies</span><textarea className="input min-h-24" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} /></label>
          <label><span className="label">Current medications</span><textarea className="input min-h-24" value={form.currentMedications} onChange={(e) => setForm({ ...form, currentMedications: e.target.value })} /></label>
          <label><span className="label">Emergency contact</span><textarea className="input min-h-24" value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} /></label>
          {message && <p className="text-sm text-rose-700 md:col-span-2 xl:col-span-4">{message}</p>}
          <div className="flex gap-3 md:col-span-2 xl:col-span-4"><button className="btn-primary">Create patient</button><button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button></div>
        </form>
      )}

      <div className="relative max-w-md"><Search className="absolute left-4 top-3.5 text-slate-400" size={18} /><input className="input pl-11" placeholder="Search patient records" value={search} onChange={(e) => setSearch(e.target.value)} /></div>

      {visible.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((patient) => (
            <article key={patient.id} className="card p-5">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-50 text-teal-700"><UserRound /></span><div><h3 className="font-extrabold">{patient.name}</h3><p className="text-xs text-slate-500">{[patient.age && `${patient.age} years`, patient.gender].filter(Boolean).join(' · ') || 'Profile details pending'}</p></div></div>
              <div className="mt-5 space-y-3 text-sm">
                <p className="flex items-center gap-2 text-slate-600"><Phone size={15} /> {patient.phone || 'No phone recorded'}</p>
                <div className="rounded-xl bg-slate-50 p-3"><b className="block text-xs uppercase tracking-wide text-slate-400">Medical history</b><span className="mt-1 block text-slate-700">{patient.medicalHistory || 'None recorded'}</span></div>
                <div className="rounded-xl bg-amber-50 p-3"><b className="flex items-center gap-1 text-xs uppercase tracking-wide text-amber-700"><AlertCircle size={13} /> Allergies</b><span className="mt-1 block text-slate-700">{patient.allergies || 'None recorded'}</span></div>
              </div>
            </article>
          ))}
        </div>
      ) : <EmptyState title="No patient records found" text="Create a patient or adjust your search." />}
    </div>
  );
}

