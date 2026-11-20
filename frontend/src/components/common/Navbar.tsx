import { NavLink } from "react-router-dom";
import { Activity, BarChart3, Droplets, Gauge, LayoutDashboard, Settings } from "lucide-react";
import { useSensorData } from "../../hooks/useSensorData";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/water-quality", label: "Water quality", icon: Droplets },
  { to: "/filter-monitoring", label: "Filter monitoring", icon: Gauge },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Navbar() {
  const { latest, updatedAt, refresh } = useSensorData();
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <NavLink to="/" className="flex items-center gap-3" aria-label="AquaPulse home">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-700 text-white"><Droplets size={23} /></div>
            <div><h1 className="text-xl font-bold tracking-tight">AquaPulse</h1><p className="text-xs text-slate-500">Purifier health monitor</p></div>
          </NavLink>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="hidden sm:inline">{updatedAt ? `Updated ${updatedAt.toLocaleTimeString()}` : "Waiting for readings"}</span>
            <button className="icon-button" onClick={() => void refresh()} aria-label="Refresh dashboard"><Activity size={17} /></button>
          </div>
        </div>
      </header>
      <nav className="border-b border-slate-200 bg-white" aria-label="Main navigation">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 lg:px-8">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm transition ${isActive ? "border-emerald-700 font-medium text-emerald-800" : "border-transparent text-slate-500 hover:text-slate-900"}`}
            >
              <Icon size={16} />{label}
            </NavLink>
          ))}
          <span className="ml-auto hidden items-center gap-2 text-xs text-slate-500 md:flex">
            <i className={`h-2 w-2 rounded-full ${latest?.data_source === "device" ? "bg-emerald-500" : "bg-amber-400"}`} />
            {latest?.data_source === "device" ? "Device data" : latest ? "Demo data" : "No readings"}
          </span>
        </div>
      </nav>
    </>
  );
}
