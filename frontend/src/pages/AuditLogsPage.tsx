import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';

interface AuditLog {
  id: string;
  action: string;
  entity?: string;
  entityId?: string;
  ipAddress?: string;
  createdAt: string;
  user?: { name: string; email: string; role: string };
}

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  useEffect(() => { api.get('/audit-logs').then(({ data }) => setLogs(data.data)); }, []);
  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Governance</p><h2 className="mt-2 text-2xl font-extrabold">System audit trail</h2><p className="mt-2 text-sm text-slate-500">Security and workflow events retained for operational review.</p></div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Event</th><th className="px-5 py-4">Actor</th><th className="px-5 py-4">Entity</th><th className="px-5 py-4">IP address</th><th className="px-5 py-4">Timestamp</th></tr></thead>
          <tbody className="divide-y divide-slate-100">{logs.map((log) => (
            <tr key={log.id}><td className="px-5 py-4"><span className="inline-flex items-center gap-2 font-bold text-ink"><ShieldCheck size={15} className="text-teal-600" /> {log.action}</span></td><td className="px-5 py-4 text-slate-600">{log.user?.name || 'System'}<small className="block text-slate-400">{log.user?.role}</small></td><td className="px-5 py-4 text-slate-600">{log.entity || '—'}<small className="block max-w-36 truncate text-slate-400">{log.entityId}</small></td><td className="px-5 py-4 text-slate-500">{log.ipAddress || '—'}</td><td className="px-5 py-4 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td></tr>
          ))}</tbody>
        </table>
        {!logs.length && <p className="p-8 text-sm text-slate-500">No audit events available.</p>}
      </div>
    </div>
  );
}

