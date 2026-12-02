"use client";

import {useEffect, useState} from "react";
import {apiFetch} from "@/lib/api-client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MapPin,
  Siren,
  FileText,
  Lightbulb,
  BarChart3,
  Hospital,
  Ambulance,
  Settings,
  Upload,
  Shield,
  LineChart,
  HelpCircle,
  Info,
  Star,
  Users,
  ShieldAlert,
  LogOut,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth-store";
import { getNavItems, type NavItem } from "@/lib/roles";

const ICONS: Record<string, LucideIcon> = {
  "layout-dashboard": LayoutDashboard,
  "map-pin": MapPin,
  siren: Siren,
  "file-text": FileText,
  lightbulb: Lightbulb,
  "bar-chart-3": BarChart3,
  hospital: Hospital,
  ambulance: Ambulance,
  settings: Settings,
  upload: Upload,
  shield: Shield,
  "line-chart": LineChart,
  "help-circle": HelpCircle,
  info: Info,
  star: Star,
  users: Users,
  "shield-alert": ShieldAlert,
  user: UserRound,
};

// Chaque ancienne section devient un module du menu, comme sur la maquette.
const MODULES: { id: string; label: string; icon: LucideIcon; sections: string[] }[] = [
  { id: "urgences", label: "Urgences et sécurité", icon: Siren, sections: ["URGENCES", "SECURITE"] },
  { id: "soins", label: "Réseau de soins", icon: Hospital, sections: ["RESEAU DE SOINS", "SUIVI SANITAIRE"] },
  { id: "qualite", label: "Qualité et satisfaction", icon: Star, sections: ["QUALITE"] },
  { id: "stats", label: "Statistiques", icon: LineChart, sections: ["ANALYTIQUE"] },
];
const ADMIN_SECTIONS = ["GOUVERNANCE"];
const HELP_SECTIONS = ["SUPPORT & PROJET", "MON COMPTE"];
// Dans le réseau de soins, les plaintes/évaluations d'un établissement relèvent de la qualité.
const QUALITY_KEYS = ["complaints", "suggestions", "evaluations"];

function moduleOf(item: NavItem) {
  if (QUALITY_KEYS.includes(item.key)) return "qualite";
  return MODULES.find((m) => m.sections.includes(item.section))?.id;
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, token, updateUser, logout } = useAuthStore();
  useEffect(()=>{
    let active=true;
    const load=()=>{if(token)apiFetch<{coordinateAll:boolean;coordinateBaseIds:string[]}>("/incidents/access/mine",{token}).then(a=>{if(active)updateUser({incidentCoordination:a.coordinateAll||a.coordinateBaseIds.length>0});}).catch(()=>{if(active)updateUser({incidentCoordination:false});});};
    load();const timer=setInterval(load,30000);return()=>{active=false;clearInterval(timer);};
  },[token,updateUser]);
  const navItems = getNavItems(user);

  const home = navItems.filter((i) => i.section === "VUE D'ENSEMBLE");
  const modules = MODULES.map((m) => ({ ...m, items: navItems.filter((i) => moduleOf(i) === m.id) })).filter((m) => m.items.length);
  const admin = navItems.filter((i) => ADMIN_SECTIONS.includes(i.section));
  const help = navItems.filter((i) => HELP_SECTIONS.includes(i.section));
  const activeModule = modules.find((m) => m.items.some((i) => pathname === `/dashboard/${i.key}`))?.id;
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const isOpen = (id: string) => open[id] ?? id === activeModule;
  const setAll = (value: boolean) => setOpen(Object.fromEntries(modules.map((m) => [m.id, value])));

  const link = (item: NavItem, nested = false) => {
    const Icon = ICONS[item.icon] || LayoutDashboard;
    const href = `/dashboard/${item.key}`;
    const active = pathname === href;
    return (
      <Link
        key={item.key}
        href={href}
        className={cn(
          "group flex items-center gap-3 rounded-xl text-[13px] font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white",
          nested ? "px-3 py-1.5 font-medium" : "px-3 py-2.5",
          active && "bg-gradient-to-r from-[#e11d48] to-[#c8102e] text-white shadow-md shadow-red-950/40 hover:from-[#e11d48] hover:to-[#c8102e]"
        )}
      >
        {nested ? null : <Icon className={cn("h-4 w-4 shrink-0 text-white/80 group-hover:text-white", active && "text-white")} />}
        {item.label}
      </Link>
    );
  };
  const title = (label: string, extra?: React.ReactNode) => (
    <div className="flex items-center justify-between px-3 pb-2">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/60">{label}</p>
      {extra}
    </div>
  );

  function onLogout() {
    logout();
    router.push("/login");
  }

  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-gradient-to-b from-[#0e7a3c] to-[#0a5f2e] text-white lg:sticky lg:top-0 lg:flex lg:h-screen">
      <div className="flex h-16 items-center gap-2.5 px-4">
        <Image src="/logo-emblem.png" alt="Logo Santé et Sécurité à Proximité" width={32} height={32} priority className="h-8 w-8 rounded-full bg-white object-contain p-0.5" />
        <span className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">République de Côte d’Ivoire</span>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
        {home.length ? <div>
          {title("Accueil", modules.length > 1 ? <span className="flex gap-1">
            <button onClick={() => setAll(true)} title="Tout déplier" className="rounded-md p-1 text-white/70 ring-1 ring-white/20 hover:bg-white/10 hover:text-white"><ChevronsUpDown className="h-3 w-3" /></button>
            <button onClick={() => setAll(false)} title="Tout replier" className="rounded-md p-1 text-white/70 ring-1 ring-white/20 hover:bg-white/10 hover:text-white"><ChevronsDownUp className="h-3 w-3" /></button>
          </span> : null)}
          <div className="flex flex-col gap-0.5">{home.map((i) => link(i))}</div>
        </div> : null}

        {modules.length ? <div>
          {title("Modules")}
          <div className="flex flex-col gap-0.5">
            {modules.map((m) => {
              if (m.items.length === 1) return link(m.items[0]);
              const expanded = isOpen(m.id);
              return (
                <div key={m.id}>
                  <button
                    onClick={() => setOpen((o) => ({ ...o, [m.id]: !expanded }))}
                    aria-expanded={expanded}
                    className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white", m.id === activeModule && !expanded && "bg-white/10")}
                  >
                    <m.icon className="h-4 w-4 shrink-0 text-white/80" />
                    <span className="flex-1">{m.label}</span>
                    <ChevronDown className={cn("h-4 w-4 text-white/70 transition-transform", expanded && "rotate-180")} />
                  </button>
                  {expanded ? <div className="mb-1 ml-5 mt-0.5 flex flex-col gap-0.5 border-l border-white/20 pl-2">{m.items.map((i) => link(i, true))}</div> : null}
                </div>
              );
            })}
          </div>
        </div> : null}

        {admin.length ? <div>{title("Administration")}<div className="flex flex-col gap-0.5">{admin.map((i) => link(i))}</div></div> : null}
        {help.length ? <div>{title("Aide et compte")}<div className="flex flex-col gap-0.5">{help.map((i) => link(i))}</div></div> : null}
      </nav>

      <div className="border-t border-white/15 p-3">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" /> Deconnexion
        </button>
      </div>
    </aside>
  );
}
