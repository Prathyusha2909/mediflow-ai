import type { AppointmentStatus } from '../types';

const styles: Record<AppointmentStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  CONFIRMED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  RESCHEDULED: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  COMPLETED: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-600/20'
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${styles[status]}`}>{status}</span>;
}

