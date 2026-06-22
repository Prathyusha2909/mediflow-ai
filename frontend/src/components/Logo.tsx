import { Activity } from 'lucide-react';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${light ? 'bg-white/15 text-white' : 'bg-teal-600 text-white'}`}>
        <Activity size={22} strokeWidth={2.5} />
      </span>
      <div>
        <div className={`font-['Manrope'] text-lg font-extrabold leading-none ${light ? 'text-white' : 'text-ink'}`}>
          MediFlow <span className={light ? 'text-teal-100' : 'text-teal-600'}>AI</span>
        </div>
        <div className={`mt-1 text-[10px] font-bold uppercase tracking-[0.14em] ${light ? 'text-teal-100' : 'text-slate-400'}`}>
          Clinical workflow
        </div>
      </div>
    </div>
  );
}

