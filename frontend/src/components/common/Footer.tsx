import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="flex items-start gap-2 px-1 pb-4 text-xs leading-5 text-slate-500">
      <ShieldCheck className="mt-0.5 shrink-0" size={15} />
      AquaPulse is an advisory monitor. Follow the purifier manufacturer’s replacement instructions and water-quality guidance.
    </footer>
  );
}
