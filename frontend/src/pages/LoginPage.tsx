import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, LockKeyhole } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { messageFromError } from '../lib/api';

export function LoginPage() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('doctor@mediflow.dev');
  const [password, setPassword] = useState('Demo123!');
  const [error, setError] = useState('');
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(messageFromError(err));
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl" />
        <Logo light />
        <div className="relative max-w-xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-teal-300">Healthcare, thoughtfully organized</p>
          <h1 className="text-5xl font-extrabold leading-[1.08]">More time for care.<br />Less time chasing paperwork.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
            One secure workflow for appointments, patient records, clinical notes, prescriptions, and AI-assisted documentation.
          </p>
          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            {['Role-based access', 'Audit-ready actions', 'Structured clinical notes', 'Patient-friendly explanations'].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-slate-200"><CheckCircle2 size={17} className="text-teal-300" /> {item}</div>
            ))}
          </div>
        </div>
        <p className="relative text-xs leading-5 text-slate-400">
          AI output is for documentation support only and does not replace doctor judgment.
        </p>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden"><Logo /></div>
          <span className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-600"><LockKeyhole /></span>
          <p className="eyebrow">Welcome back</p>
          <h2 className="mt-2 text-3xl font-extrabold text-ink">Sign in to MediFlow</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">Access your secure doctor, patient, or administrator workspace.</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block">
              <span className="label">Email address</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="block">
              <span className="label">Password</span>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
            <button disabled={loading} className="btn-primary w-full py-3.5">
              {loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} />
            </button>
          </form>
          <p className="mt-7 text-center text-sm text-slate-500">
            New to MediFlow? <Link className="font-bold text-teal-700 hover:underline" to="/register">Create an account</Link>
          </p>
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-500">
            Demo credentials are prefilled. Seed the database first with <code className="font-bold text-slate-700">npm run prisma:seed</code>.
          </div>
        </div>
      </section>
    </div>
  );
}

