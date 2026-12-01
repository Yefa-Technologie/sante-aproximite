"use client";

import {useEffect} from "react";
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
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth-store";
import { getNavItems, getRoleChipLabel } from "@/lib/roles";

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
  const roleChip = getRoleChipLabel(user);

  const sections = navItems.reduce<Record<string, typeof navItems>>((acc, item) => {
    acc[item.section] = acc[item.section] || [];
    acc[item.section].push(item);
    return acc;
  }, {});

  function onLogout() {
    logout();
    router.push("/login");
  }

  return (
    <aside className="hidden w-60 shrink-0 flex-col bg-gradient-to-b from-[#0b1b3f] via-[#0f2557] to-[#0b1b3f] text-slate-300 lg:sticky lg:top-0 lg:flex lg:h-screen">
      <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-lg shadow-blue-950/50 ring-2 ring-white/20">
          <Image src="/logo-emblem.png" alt="Logo Santé et Sécurité à Proximité" width={44} height={44} priority className="h-full w-full rounded-full object-contain" />
        </div>
        <div>
          <p className="text-xs font-black leading-tight tracking-wide text-white">SANTE APROXMITE</p>
          <p className="text-[11px] text-slate-400">Gestion sanitaire</p>
        </div>
      </div>

      <Link
        href="/dashboard/profile"
        className={cn(
          "mx-3 my-3 flex items-center gap-2.5 rounded-xl bg-white/5 px-2 py-2 ring-1 ring-white/10 transition-colors hover:bg-white/10",
          pathname === "/dashboard/profile" && "bg-white/15"
        )}
        title="Gerer mon profil"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-xs font-black text-white">
          {(user?.fullName || "?").trim().charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-white">{user?.fullName || "Utilisateur"}</p>
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300">{roleChip}</span>
        </div>
      </Link>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-4">
        {Object.entries(sections).map(([section, items]) => (
          <div key={section}>
            <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">{section}</p>
            <div className="flex flex-col gap-0.5">
              {items.map((item) => {
                const Icon = ICONS[item.icon] || LayoutDashboard;
                const href = `/dashboard/${item.key}`;
                const active = pathname === href;
                return (
                  <Link
                    key={`${section}-${item.key}`}
                    href={href}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white",
                      active && "bg-gradient-to-r from-blue-500/90 to-blue-600/70 font-semibold text-white shadow-md shadow-blue-950/40"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-white", active && "text-white")} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-400 transition-colors hover:bg-red-500/15 hover:text-red-300"
        >
          <LogOut className="h-4 w-4" /> Deconnexion
        </button>
      </div>
    </aside>
  );
}
