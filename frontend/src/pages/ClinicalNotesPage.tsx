import { useEffect, useState, type FormEvent } from 'react';
import { FileText, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, messageFromError } from '../lib/api';
import type { ClinicalNote, Patient } from '../types';
import { EmptyState } from '../components/EmptyState';

export function ClinicalNotesPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState(user?.patientId || '');
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [rawNote, setRawNote] = useState('');
  const [message, setMessage] = useState('');
  const [workingId, setWorkingId] = useState('');

  const loadNotes = async (id: string) => {
    if (!id) return setNotes([]);
    const { data } = await api.get(`/clinical-notes/patient/${id}`);
    setNotes(data.data);
  };

  useEffect(() => {
    if (user?.role === 'DOCTOR') {
      api.get('/patients').then(({ data }) => {
        setPatients(data.data);
        const first = data.data[0]?.id || '';
        setPatientId(first);
        loadNotes(first);
      });
    } else if (user?.patientId) {
      loadNotes(user.patientId);
    }
  }, [user]);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    try {
      await api.post('/clinical-notes', { patientId, rawNote });
      setRawNote('');
      setMessage('Clinical note saved.');
      loadNotes(patientId);
    } catch (error) {
      setMessage(messageFromError(error));
    }
  };

  const generate = async (id: string) => {
    setWorkingId(id);
    setMessage('');
    try {
      await api.post(`/clinical-notes/${id}/generate-summary`);
      setMessage('Structured summary generated and stored.');
      loadNotes(patientId);
    } catch (error) {
      setMessage(messageFromError(error));
    } finally {
      setWorkingId('');
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[.85fr_1.35fr]">
      <section>
        <div className="mb-5"><p className="eyebrow">Clinical documentation</p><h2 className="mt-2 text-2xl font-extrabold">{user?.role === 'PATIENT' ? 'Visit notes' : 'Write consultation notes'}</h2></div>
        {user?.role === 'DOCTOR' ? (
          <form onSubmit={create} className="card p-6">
            <label className="block"><span className="label">Patient</span><select className="input" value={patientId} onChange={(e) => { setPatientId(e.target.value); loadNotes(e.target.value); }} required>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}</select></label>
            <label className="mt-5 block"><span className="label">Doctor's rough note</span><textarea className="input min-h-52 resize-y leading-6" value={rawNote} onChange={(e) => setRawNote(e.target.value)} placeholder="Patient reports fever for 3 days, dry cough, body pain…" required minLength={10} /></label>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-teal-50 p-4 text-xs leading-5 text-teal-900"><ShieldCheck className="mt-0.5 shrink-0" size={16} /> Record observed or patient-reported facts. The AI documentation tool does not diagnose or recommend medication.</div>
            {message && <p className="mt-4 text-sm text-slate-600">{message}</p>}
            <button disabled={!patientId} className="btn-primary mt-5 w-full"><FileText size={17} /> Save clinical note</button>
          </form>
        ) : (
          <div className="card p-6 text-sm leading-6 text-slate-600">These notes reflect documentation shared from your clinical visits. Contact your care team if anything looks incorrect.</div>
        )}
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between"><div><p className="eyebrow">History</p><h2 className="mt-2 text-2xl font-extrabold">Recorded notes</h2></div><span className="text-sm font-bold text-slate-400">{notes.length} total</span></div>
        {notes.length ? (
          <div className="space-y-4">
            {notes.map((note) => (
              <article key={note.id} className="card overflow-hidden">
                <div className="p-6">
                  <div className="flex items-center justify-between gap-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">{new Date(note.createdAt).toLocaleString()}</p>{note.aiSummary && <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">AI structured</span>}</div>
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{note.rawNote}</p>
                  {user?.role === 'DOCTOR' && <button disabled={workingId === note.id} className="btn-secondary mt-5" onClick={() => generate(note.id)}><Sparkles size={17} /> {workingId === note.id ? 'Structuring…' : note.aiSummary ? 'Regenerate summary' : 'Generate AI summary'}</button>}
                </div>
                {note.aiSummary && (
                  <div className="border-t border-violet-100 bg-violet-50/60 p-6">
                    <h3 className="flex items-center gap-2 font-extrabold text-violet-950"><Sparkles size={18} /> Structured summary</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-700">{note.aiSummary.summary}</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div><b className="text-xs uppercase tracking-wide text-slate-500">Symptoms</b><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">{note.aiSummary.symptoms.map((item) => <li key={item}>{item}</li>)}</ul></div>
                      <div><b className="text-xs uppercase tracking-wide text-slate-500">Follow-up questions</b><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">{note.aiSummary.followUpQuestions.map((item) => <li key={item}>{item}</li>)}</ul></div>
                    </div>
                    <p className="mt-5 rounded-xl bg-white p-3 text-xs font-semibold leading-5 text-violet-900">{note.aiSummary.disclaimer}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : <EmptyState title="No clinical notes" text="Clinical documentation for the selected patient will appear here." />}
      </section>
    </div>
  );
}

