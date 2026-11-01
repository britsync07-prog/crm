"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  UserPlus,
  Users2,
  Send,
  Settings,
  Zap,
  Landmark,
  CreditCard,
  Mail,
  Video,
  FileText,
  Calendar as CalendarIcon,
  Menu,
  X,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { isStandalonePublicRoute } from "@/lib/route-utils";

const menuItems = [
  { name: "Unified Inbox", href: "/inbox", icon: Mail },
  { name: "Leads", href: "/leads", icon: UserPlus },
  { name: "Onboarding", href: "/onboarding", icon: UserCheck, matchPrefix: true },
  { name: "Billing & Finance", href: "/billing", icon: CreditCard },
  { name: "Team Hub", href: "/team", icon: Users2, matchPrefix: true },
  { name: "Calls & Meetings", href: "/calls", icon: Video },
  { name: "Outreach", href: "/campaigns", icon: Send },
  { name: "Forms", href: "/forms", icon: FileText },
  { name: "Calendar", href: "/calendar", icon: CalendarIcon },
  { name: "Automations", href: "/automations", icon: Zap },
];

const NavContent = ({ pathname, setIsOpen }: { pathname: string; setIsOpen: (val: boolean) => void }) => (
  <>
    <div className="p-5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-zinc-950 rounded-md flex items-center justify-center">
          <Landmark className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-semibold tracking-tight text-zinc-950 leading-none">BritCRM</h1>
          <p className="text-xs text-zinc-500 mt-1">BritSync workspace</p>
        </div>
      </div>
      <button onClick={() => setIsOpen(false)} className="lg:hidden p-3 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-xl transition-colors">
        <X className="w-5 h-5 text-slate-500" />
      </button>
    </div>

    <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto custom-scrollbar">
      {menuItems.map((item) => {
        const isActive = item.matchPrefix ? pathname.startsWith(item.href) : pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={() => setIsOpen(false)}
            className={cn(
              "group flex items-center justify-between px-3 py-2 rounded-md transition-colors duration-150",
              isActive
                ? "bg-zinc-200 text-zinc-950 font-medium"
                : "hover:bg-zinc-100 text-zinc-600 hover:text-zinc-950"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon className="w-4 h-4" />
              <span className="text-sm">{item.name}</span>
            </div>
          </Link>
        );
      })}
    </nav>

    <div className="p-3 border-t border-zinc-200">
      <Link
        href="/settings/profile"
        onClick={() => setIsOpen(false)}
        className={cn(
          "flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
          pathname.startsWith("/settings") 
            ? "bg-zinc-200 text-zinc-950 font-medium"
            : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
        )}
      >
        <Settings className="w-4.5 h-4.5" />
        <span className="text-sm">Settings</span>
      </Link>
    </div>
  </>
);

export default function Sidebar({ subscription }: { subscription?: any }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Define marketing/public route check using central route utility
  const isMarketingRoute = isStandalonePublicRoute(pathname);

  // Hide Sidebar on marketing or when subscription has expired for non-admins
  if (isMarketingRoute || (subscription?.isExpired && !subscription?.isAdmin)) {
    return null;
  }

  return (
    <>
      {/* Mobile Top Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-[#f2f4f7] border-b border-zinc-200 px-4 flex items-center justify-between z-40">
         <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-zinc-950 rounded-md flex items-center justify-center">
              <Landmark className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-semibold tracking-tight">BritCRM</span>
         </div>
         <button 
           onClick={() => setIsOpen(true)}
           className="w-9 h-9 bg-zinc-950 rounded-md flex items-center justify-center active:scale-95 transition-transform"
         >
           <Menu className="w-5 h-5 text-white" />
         </button>
      </header>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-[70] lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Sidebar Content (Drawer) */}
      <aside className={cn(
        "fixed left-0 top-0 h-screen w-[320px] bg-[#f2f4f7] border-r border-zinc-200 z-[80] flex flex-col transition-transform duration-300 lg:hidden",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <NavContent pathname={pathname} setIsOpen={setIsOpen} />
      </aside>

      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-60 bg-[#f2f4f7] border-r border-zinc-200 flex-col z-40">
        <NavContent pathname={pathname} setIsOpen={setIsOpen} />
      </aside>

      {/* Page Content Spacing - Responsive */}
      <div className="h-20 lg:hidden" /> {/* Top header spacer */}
      <div className="hidden lg:block w-60 flex-shrink-0" /> {/* Sidebar spacer */}
    </>
  );
}
