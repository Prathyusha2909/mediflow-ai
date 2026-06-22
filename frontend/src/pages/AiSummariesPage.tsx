import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { ClinicalNote, Patient } from '../types';
import { EmptyState } from '../components/EmptyState';

export function AiSummariesPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState('');
  const [notes, setNotes] = useState<ClinicalNote[]>([]);

  const load = (id: string) => api.get(`/clinical-notes/patient/${id}`).then(({ data }) => setNotes(data.data.filter((note: ClinicalNote) => note.aiSummary)));
  useEffect(() => {
    api.get('/patients').then(({ data }) => {
      setPatients(data.data);
      const first = data.data[0]?.id || '';
      setPatientId(first);
      if (first) load(first);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="eyebrow">AI-assisted documentation</p><h2 className="mt-2 text-2xl font-extrabold">Structured summary review</h2><p className="mt-2 text-sm text-slate-500">Review generated content before relying on it in the clinical workflow.</p></div>
        <select className="input max-w-xs" value={patientId} onChange={(e) => { setPatientId(e.target.value); load(e.target.value); }}>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}</select>
      </div>
      {notes.length ? <div className="grid gap-5 lg:grid-cols-2">{notes.map((note) => (
        <article key={note.id} className="card p-6">
          <div className="flex items-center gap-2 text-violet-700"><Sparkles size={18} /><span className="text-xs font-bold uppercase tracking-wide">AI structured note</span></div>
          <h3 className="mt-4 text-lg font-extrabold">{note.aiSummary?.summary}</h3>
          <div className="mt-5 rounded-2xl bg-slate-50 p-4"><b className="text-xs uppercase tracking-wide text-slate-400">Patient-friendly explanation</b><p className="mt-2 text-sm leading-6 text-slate-700">{note.aiSummary?.patientFriendlyExplanation}</p></div>
          <div className="mt-5"><b className="text-xs uppercase tracking-wide text-slate-400">Suggested follow-up questions</b><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">{note.aiSummary?.followUpQuestions.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs font-semibold leading-5 text-violet-800">{note.aiSummary?.disclaimer}</p>
        </article>
      ))}</div> : <EmptyState title="No generated summaries" text="Generate a structured summary from the Clinical Notes page, then review it here." />}
    </div>
  );
}

