"use client";

import { useState } from "react";
import { logoutAction } from "@/app/auth-actions";
import { Bell, Search, User, Clock } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import UpgradeModal from "@/components/billing/UpgradeModal";
import { isStandalonePublicRoute } from "@/lib/route-utils";

export default function TopNavbar({
  session,
  subscription,
}: {
  session: any;
  subscription?: any;
}) {
  const pathname = usePathname();
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  // Define marketing/public route check using central route utility
  const isMarketingRoute = isStandalonePublicRoute(pathname);

  // Hide TopNavbar on marketing or when subscription has expired for non-admins
  if (isMarketingRoute || (subscription?.isExpired && !subscription?.isAdmin)) {
    return null;
  }

  return (
    <>
      <header className="h-14 bg-[#f2f4f7] px-6 sm:px-9 flex items-center justify-between z-30">
        <div className="flex items-center gap-4 flex-1 text-zinc-900 dark:text-zinc-50">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              placeholder="Search leads, customers, meetings..."
              className="w-full pl-10 pr-4 py-2 rounded-md bg-white border border-zinc-200 text-xs focus:ring-2 focus:ring-zinc-950 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-5">
          {/* Trial Countdown Pill: Click to open interactive Upgrade Modal */}
          {subscription?.isTrial && !subscription?.isExpired && (
            <button
              onClick={() => setIsUpgradeModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-zinc-800 text-xs font-medium hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-[#012169] dark:text-blue-400" />
              <span>Trial: {subscription.daysRemaining}d left</span>
              <span className="text-xs text-[#1d5fbf] font-medium ml-1">
                Upgrade
              </span>
            </button>
          )}

        <Link
          href="/inbox"
          className="relative p-2 rounded-md hover:bg-zinc-200 transition-colors"
          title="Open inbox"
        >
          <Bell className="w-5 h-5 text-slate-500" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-[#1d5fbf] rounded-full border-2 border-[#f2f4f7]" />
        </Link>

        <div className="flex items-center gap-3 border-l border-zinc-200 pl-5">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-50">{session?.name || session?.email || "User"}</p>
            <p className="text-xs text-zinc-500">{session?.role || "Member"}</p>
          </div>
          <div className="group relative">
            <div className="w-9 h-9 rounded-full bg-zinc-950 text-white flex items-center justify-center font-medium cursor-pointer overflow-hidden transition-colors">
              <User className="w-5 h-5" />
            </div>
            {/* Dropdown */}
            <div className="absolute right-0 top-12 w-56 bg-white border border-zinc-200 rounded-md py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity">
              <div className="px-4 py-2 border-b border-blue-50 dark:border-blue-900/20 mb-2">
                <p className="text-xs font-bold truncate text-zinc-900 dark:text-zinc-50">{session?.email}</p>
                <p className="text-[10px] mt-1 font-black uppercase tracking-widest text-[#012169] dark:text-blue-300">BritSync Workspace</p>
              </div>
              {session?.role === "ADMIN" && (
                <Link href="/admin" className="block w-full text-left px-4 py-2 text-xs text-amber-600 font-bold hover:bg-amber-50 dark:hover:bg-amber-950/20 transition-colors">Admin Panel</Link>
              )}
              <Link href="/settings/profile" className="block w-full text-left px-4 py-2 text-xs hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors">Profile & Security</Link>
              <button onClick={() => window.open('mailto:support@britsyncai.com')} className="w-full text-left px-4 py-2 text-xs hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors">Help & Support</button>
              <form action={logoutAction}>
                <button type="submit" className="w-full text-left px-4 py-2 text-xs text-[#c8102e] hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors mt-2">Log out</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </header>

      {/* Interactive Upgrade Modal */}
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        daysRemaining={subscription?.daysRemaining ?? 3}
        currentPlan={subscription?.plan ?? "personal"}
      />
    </>
  );
}
