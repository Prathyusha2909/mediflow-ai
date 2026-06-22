import { ClipboardList } from 'lucide-react';

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="card grid min-h-52 place-items-center p-8 text-center">
      <div>
        <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-600">
          <ClipboardList />
        </span>
        <h3 className="font-bold text-ink">{title}</h3>
        <p className="mt-2 max-w-sm text-sm text-slate-500">{text}</p>
      </div>
    </div>
  );
}

