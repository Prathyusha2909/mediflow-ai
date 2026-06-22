import { useEffect, useState, type FormEvent } from 'react';
import { ClipboardPlus, Info, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, messageFromError } from '../lib/api';
import type { Patient, Prescription } from '../types';
import { EmptyState } from '../components/EmptyState';

export function PrescriptionsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState(user?.patientId || '');
  const [items, setItems] = useState<Prescription[]>([]);
  const [form, setForm] = useState({ medicine: '', dosage: '', instructions: '' });
  const [message, setMessage] = useState('');
  const [workingId, setWorkingId] = useState('');

  const load = async (id: string) => {
    if (!id) return setItems([]);
    const { data } = await api.get(`/prescriptions/patient/${id}`);
    setItems(data.data);
  };

  useEffect(() => {
    if (user?.role === 'DOCTOR') {
      api.get('/patients').then(({ data }) => {
        setPatients(data.data);
        const first = data.data[0]?.id || '';
        setPatientId(first);
        load(first);
      });
    } else if (user?.patientId) load(user.patientId);
  }, [user]);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    try {
      await api.post('/prescriptions', { patientId, ...form });
      setForm({ medicine: '', dosage: '', instructions: '' });
      setMessage('Prescription saved.');
      load(patientId);
    } catch (error) {
      setMessage(messageFromError(error));
    }
  };

  const explain = async (id: string) => {
    setWorkingId(id);
    try {
      await api.post(`/prescriptions/${id}/explain`);
      load(patientId);
    } catch (error) {
      setMessage(messageFromError(error));
    } finally {
      setWorkingId('');
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[.75fr_1.25fr]">
      <section>
        <div className="mb-5"><p className="eyebrow">Medication workflow</p><h2 className="mt-2 text-2xl font-extrabold">{user?.role === 'DOCTOR' ? 'Create prescription' : 'Your prescriptions'}</h2></div>
        {user?.role === 'DOCTOR' ? (
          <form onSubmit={create} className="card space-y-4 p-6">
            <label className="block"><span className="label">Patient</span><select className="input" value={patientId} onChange={(e) => { setPatientId(e.target.value); load(e.target.value); }} required>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}</select></label>
            <label className="block"><span className="label">Medicine</span><input className="input" value={form.medicine} onChange={(e) => setForm({ ...form, medicine: e.target.value })} placeholder="Paracetamol" required /></label>
            <label className="block"><span className="label">Dosage</span><input className="input" value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} placeholder="500mg" required /></label>
            <label className="block"><span className="label">Instructions</span><textarea className="input min-h-28" value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} placeholder="After food, twice daily for 3 days" required /></label>
            {message && <p className="text-sm text-slate-600">{message}</p>}
            <button disabled={!patientId} className="btn-primary w-full"><ClipboardPlus size={17} /> Save prescription</button>
          </form>
        ) : (
          <div className="card flex gap-3 p-5 text-sm leading-6 text-slate-600"><Info className="mt-1 shrink-0 text-teal-600" size={18} /> Explanations restate your doctor's instructions in simpler language. They do not alter dosage or provide independent advice.</div>
        )}
      </section>

      <section>
        <div className="mb-5"><p className="eyebrow">Medication list</p><h2 className="mt-2 text-2xl font-extrabold">Prescription history</h2></div>
        {items.length ? <div className="space-y-4">{items.map((item) => (
          <article key={item.id} className="card overflow-hidden">
            <div className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-lg font-extrabold">{item.medicine}</h3><p className="mt-1 text-sm font-bold text-teal-700">{item.dosage}</p></div><span className="text-xs text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</span></div>
              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">{item.instructions}</p>
              <button disabled={workingId === item.id} className="btn-secondary mt-4" onClick={() => explain(item.id)}><Sparkles size={17} /> {workingId === item.id ? 'Explaining…' : item.patientExplanation ? 'Refresh simple explanation' : 'Explain simply'}</button>
            </div>
            {item.explanationDetails && (
              <div className="border-t border-teal-100 bg-teal-50/60 p-6">
                <h4 className="font-extrabold text-teal-950">In simple language</h4>
                <p className="mt-2 text-sm leading-6 text-slate-700">{item.explanationDetails.simple_explanation}</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div><b className="text-xs uppercase tracking-wide text-slate-500">How to take it</b><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{item.explanationDetails.how_to_take.map((line) => <li key={line}>{line}</li>)}</ul></div>
                  <div><b className="text-xs uppercase tracking-wide text-slate-500">Precautions</b><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{item.explanationDetails.precautions.map((line) => <li key={line}>{line}</li>)}</ul></div>
                </div>
                <p className="mt-5 rounded-xl bg-white p-3 text-xs font-semibold leading-5 text-teal-900">{item.explanationDetails.disclaimer}</p>
              </div>
            )}
          </article>
        ))}</div> : <EmptyState title="No prescriptions" text="Doctor-entered prescriptions and their plain-language explanations will appear here." />}
      </section>
    </div>
  );
}

