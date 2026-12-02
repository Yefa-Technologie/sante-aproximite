"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut, Bell, ChevronDown } from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import { getNavItems, getRoleChipLabel } from "@/lib/roles";
import { AssistantQuotaNotice } from "./AssistantQuotaNotice";

export function Topbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const navItems = getNavItems(user);
  const initials = (user?.fullName || "?").trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("");

  function onLogout() {
    logout();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-20 flex flex-col border-b-[3px] border-[#c8102e] bg-white">
      <div className="flex h-16 items-stretch justify-between">
        <div className="flex min-w-0 items-center gap-3 px-4 sm:px-6">
          <button
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Image src="/logo-emblem.png" alt="" width={44} height={44} className="h-10 w-10 shrink-0 object-contain" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-lg font-black tracking-tight text-[#0e7a3c]">SANTÉ APROXIMITÉ</p>
            <p className="hidden truncate text-xs font-medium text-slate-700 sm:block">Plateforme de santé et de sécurité de proximité</p>
          </div>
        </div>
        <div className="flex items-stretch">
          <div className="hidden items-center px-5 md:flex" aria-label="Côte d’Ivoire">
            <span className="flex h-8 w-14 overflow-hidden rounded-sm shadow-sm ring-1 ring-slate-200">
              <span className="flex-1 bg-[#f77f00]" /><span className="flex-1 bg-white" /><span className="flex-1 bg-[#009e60]" />
            </span>
          </div>
          <Link href="/dashboard/emergency-alerts" className="hidden items-center border-l border-slate-200 px-5 text-[#c8102e] transition hover:bg-slate-50 sm:flex" title="Alertes">
            <Bell className="h-5 w-5" />
          </Link>
          <Link
            href="/dashboard/profile"
            className="flex items-center gap-3 border-l border-slate-200 px-4 transition hover:bg-slate-50 sm:px-5"
            title="Gérer mon profil"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-black text-[#0e7a3c] ring-2 ring-emerald-100">{initials}</span>
            <span className="hidden min-w-0 leading-tight sm:block">
              <span className="block max-w-[14rem] truncate text-sm font-bold text-slate-900">{user?.fullName || "Mon profil"}</span>
              <span className="block max-w-[14rem] truncate text-xs font-medium text-[#0e7a3c]">{getRoleChipLabel(user)}</span>
            </span>
            <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
          </Link>
        </div>
      </div>

      <AssistantQuotaNotice />
      {open ? (
        <div className="flex flex-col gap-1 border-t border-slate-100 px-4 py-3 lg:hidden">
          {navItems.map((item) => {
            const href = `/dashboard/${item.key}`;
            return (
              <Link
                key={item.key}
                href={href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  pathname === href ? "bg-[#c8102e] text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={onLogout}
            className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" /> Deconnexion
          </button>
        </div>
      ) : null}
    </header>
  );
}
