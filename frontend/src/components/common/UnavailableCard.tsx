import { CircleHelp } from "lucide-react";

export function UnavailableCard({ title, description }: { title: string; description: string }) {
  return (
    <article className="panel border-dashed">
      <div className="flex items-start justify-between gap-4">
        <div><h3 className="section-title">{title}</h3><p className="mt-2 text-sm leading-5 text-slate-500">{description}</p></div>
        <span className="rounded-xl bg-slate-100 p-2 text-slate-500"><CircleHelp size={19} /></span>
      </div>
      <p className="mt-5 text-sm font-medium text-slate-400">Pending sensor integration</p>
    </article>
  );
}
