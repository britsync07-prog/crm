"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Mail, Users, CreditCard, WalletCards, UserCog } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsTabBar() {
  const pathname = usePathname();

  const tabs = [
    {
      name: "Profile & Security",
      href: "/settings/profile",
      icon: UserCog,
    },
    {
      name: "Email Setup",
      href: "/settings/email",
      icon: Mail,
    },
    {
      name: "Team Settings",
      href: "/settings/team",
      icon: Users,
    },
    {
      name: "MCP Agents",
      href: "/settings/mcp",
      icon: Bot,
    },
    {
      name: "Subscription",
      href: "/settings/billing",
      icon: CreditCard,
    },
    {
      name: "Payments",
      href: "/settings/payments",
      icon: WalletCards,
    },
  ];

  return (
    <div className="settings-tabbar border-b border-zinc-200 w-full sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex space-x-5 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex items-center gap-2 py-4 px-1 border-b-2 text-sm transition-colors whitespace-nowrap outline-none",
                  isActive
                    ? "border-zinc-950 text-zinc-950 font-medium"
                    : "border-transparent text-zinc-500 hover:text-zinc-950 hover:border-zinc-300"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.name}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
