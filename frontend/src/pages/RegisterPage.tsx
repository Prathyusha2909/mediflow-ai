import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { messageFromError } from '../lib/api';

export function RegisterPage() {
  const { user, register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'PATIENT', specialty: '', phone: '' });
  const [error, setError] = useState('');
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(messageFromError(err));
    }
  };

  const field = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  return (
    <div className="min-h-screen bg-mist p-5 sm:p-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <Logo />
          <Link to="/login" className="btn-secondary"><ArrowLeft size={17} /> Sign in</Link>
        </div>
        <div className="mt-10 grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card lg:grid-cols-[.8fr_1.2fr]">
          <section className="bg-ink p-8 text-white sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-300">Create your workspace</p>
            <h1 className="mt-4 text-3xl font-extrabold">Built around the people delivering and receiving care.</h1>
            <p className="mt-5 leading-7 text-slate-300">Doctors coordinate care. Patients stay informed. Every role gets only the access it needs.</p>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm leading-6 text-slate-300">
              Admin accounts are provisioned separately to protect system-level access.
            </div>
          </section>
          <form onSubmit={submit} className="grid gap-5 p-7 sm:grid-cols-2 sm:p-10">
            <div className="sm:col-span-2">
              <p className="eyebrow">Get started</p>
              <h2 className="mt-2 text-2xl font-extrabold">Create an account</h2>
            </div>
            <label className="block sm:col-span-2"><span className="label">Full name</span><input className="input" value={form.name} onChange={(e) => field('name', e.target.value)} required /></label>
            <label className="block"><span className="label">Email</span><input className="input" type="email" value={form.email} onChange={(e) => field('email', e.target.value)} required /></label>
            <label className="block"><span className="label">Password</span><input className="input" type="password" minLength={8} value={form.password} onChange={(e) => field('password', e.target.value)} required /></label>
            <label className="block"><span className="label">Role</span><select className="input" value={form.role} onChange={(e) => field('role', e.target.value)}><option value="PATIENT">Patient</option><option value="DOCTOR">Doctor</option></select></label>
            {form.role === 'DOCTOR' ? (
              <label className="block"><span className="label">Specialty</span><input className="input" value={form.specialty} onChange={(e) => field('specialty', e.target.value)} required /></label>
            ) : (
              <label className="block"><span className="label">Phone</span><input className="input" value={form.phone} onChange={(e) => field('phone', e.target.value)} /></label>
            )}
            {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 sm:col-span-2">{error}</p>}
            <button disabled={loading} className="btn-primary py-3.5 sm:col-span-2">{loading ? 'Creating account…' : 'Create secure account'} <ArrowRight size={18} /></button>
          </form>
        </div>
      </div>
    </div>
  );
}

