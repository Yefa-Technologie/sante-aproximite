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
import { getNavItems } from "@/lib/roles";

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
    <aside className="hidden w-64 shrink-0 flex-col bg-gradient-to-b from-[#0e7a3c] to-[#0a5f2e] text-white lg:sticky lg:top-0 lg:flex lg:h-screen">
      <div className="flex h-16 items-center gap-2.5 px-4">
        <Image src="/logo-emblem.png" alt="Logo Santé et Sécurité à Proximité" width={32} height={32} priority className="h-8 w-8 rounded-full bg-white object-contain p-0.5" />
        <span className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">République de Côte d’Ivoire</span>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
        {Object.entries(sections).map(([section, items]) => (
          <div key={section}>
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/60">{section}</p>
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
                      "group flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white",
                      active && "bg-gradient-to-r from-[#f97316] to-[#ea580c] text-white shadow-md shadow-orange-900/30 hover:from-[#f97316] hover:to-[#ea580c]"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 shrink-0 text-white/80 transition-colors group-hover:text-white", active && "text-white")} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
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
