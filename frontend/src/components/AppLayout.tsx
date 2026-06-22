import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardPlus,
  FileHeart,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookPen,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';

const navByRole = {
  DOCTOR: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/patients', label: 'Patient records', icon: Users },
    { to: '/clinical-notes', label: 'Clinical notes', icon: NotebookPen },
    { to: '/prescriptions', label: 'Prescriptions', icon: ClipboardPlus },
    { to: '/ai-summaries', label: 'AI summaries', icon: Sparkles }
  ],
  PATIENT: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/clinical-notes', label: 'Visit notes', icon: FileHeart },
    { to: '/prescriptions', label: 'Prescriptions', icon: ClipboardPlus }
  ],
  ADMIN: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/patients', label: 'Patients', icon: Users },
    { to: '/audit-logs', label: 'Audit logs', icon: ScrollText }
  ]
};

const pageTitles: Record<string, string> = {
  '/dashboard': 'Overview',
  '/appointments': 'Appointments',
  '/patients': 'Patient records',
  '/clinical-notes': 'Clinical notes',
  '/prescriptions': 'Prescriptions',
  '/ai-summaries': 'AI summary review',
  '/audit-logs': 'Audit logs'
};

export function AppLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  const links = navByRole[user.role];
  return (
    <div className="min-h-screen bg-[#f5f9f8]">
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-ink px-5 py-6 text-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between">
          <Logo light />
          <button className="rounded-lg p-2 text-white/70 lg:hidden" onClick={() => setOpen(false)}><X size={20} /></button>
        </div>
        <div className="mt-9 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-teal-500 font-bold">
              {user.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user.name}</p>
              <p className="mt-0.5 text-xs capitalize text-slate-300">{user.role.toLowerCase()} workspace</p>
            </div>
          </div>
        </div>
        <nav className="mt-7 space-y-1.5">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-5 left-5 right-5">
          <div className="mb-4 rounded-2xl border border-teal-400/20 bg-teal-500/10 p-4 text-xs leading-5 text-teal-100">
            <div className="mb-2 flex items-center gap-2 font-bold text-white"><ShieldCheck size={16} /> Safety first</div>
            AI supports documentation and communication—not diagnosis or treatment decisions.
          </div>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white">
            <LogOut size={19} /> Sign out
          </button>
        </div>
      </aside>

      {open && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} />}

      <main className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-4">
            <button className="rounded-xl border border-slate-200 p-2.5 lg:hidden" onClick={() => setOpen(true)}><Menu size={20} /></button>
            <div>
              <p className="eyebrow">MediFlow workspace</p>
              <h1 className="mt-1 text-xl font-extrabold text-ink">{pageTitles[pathname] || 'MediFlow AI'}</h1>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full bg-teal-50 px-3 py-2 text-xs font-bold text-teal-700 sm:flex">
            <ShieldCheck size={15} /> Secure clinical workflow
          </div>
        </header>
        <div className="p-5 md:p-8"><Outlet /></div>
      </main>
    </div>
  );
}

