"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount } from "wagmi";
import {
  Home,
  PlusSquare,
  MessageSquare,
  Trophy,
  Shield,
  User,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useCurrentUser } from "@/lib/store";

interface NavItem {
  name: string;
  mobileLabel: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export function Sidebar() {
  const pathname = usePathname();
  const { address } = useAccount();
  const currentUser = useCurrentUser();
  const [collapsed, setCollapsed] = useState(false);

  const adminAddress = process.env.NEXT_PUBLIC_ADMIN_ADDRESS?.toLowerCase();
  const isAdmin = !!adminAddress && address?.toLowerCase() === adminAddress;

  const groups: NavGroup[] = [
    {
      label: "Forum",
      items: [
        { name: "Feed Diskusi", mobileLabel: "Feed", href: "/", icon: Home },
        { name: "Tanya Diskusi", mobileLabel: "Tanya", href: "/ask", icon: PlusSquare },
        { name: "Chat Realtime", mobileLabel: "Chat", href: "/chat", icon: MessageSquare },
      ],
    },
    {
      label: "Komunitas",
      items: [
        { name: "Leaderboard", mobileLabel: "Ranking", href: "/leaderboard", icon: Trophy },
        ...(address
          ? [{ name: "Profil Saya", mobileLabel: "Profil", href: `/profile/${address}`, icon: User }]
          : []),
        ...(isAdmin
          ? [{ name: "Admin Panel", mobileLabel: "Admin", href: "/admin", icon: Shield }]
          : []),
      ],
    },
  ];

  const mobileItems = groups.flatMap((g) => g.items).slice(0, 5);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Navigasi utama"
        className={`hidden shrink-0 border-r border-border bg-card/60 md:flex md:flex-col h-[calc(100vh-4rem)] sticky top-16 transition-[width] duration-200 ${
          collapsed ? "w-18 p-3" : "w-60 p-4"
        }`}
      >
        <div className={`flex items-center ${collapsed ? "justify-center" : "justify-between"} mb-4`}>
          {!collapsed && (
            <span className="text-xs font-semibold text-muted-foreground">Menu</span>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            title={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* User info when logged in */}
        {currentUser && !collapsed && (
          <div className="mb-5 rounded-lg border border-border bg-card px-3 py-2.5">
            <p className="text-xs font-bold text-foreground truncate">{currentUser.name}</p>
            <p className="text-[11px] font-mono text-muted-foreground mt-0.5">{currentUser.nim}</p>
            {currentUser.isVerified && (
              <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-accent-ink">
                Terverifikasi TI
              </span>
            )}
          </div>
        )}

        <nav className="space-y-5 flex-1 overflow-y-auto">
          {groups.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && (
                <p className="px-3 pb-1 text-xs font-semibold text-muted-foreground">
                  {group.label}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    aria-label={item.name}
                    aria-current={isActive ? "page" : undefined}
                    title={collapsed ? item.name : undefined}
                    className={`relative flex items-center gap-3 rounded-lg min-h-11 transition-colors ${
                      collapsed ? "justify-center px-2" : "px-3 py-2.5"
                    } text-sm ${
                      isActive
                        ? "bg-secondary font-bold text-accent-ink"
                        : "font-medium text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                    }`}
                  >
                    {isActive && (
                      <span
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-primary"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                    {!collapsed && <span className="truncate">{item.name}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      {/* Mobile Bottom Navigation (solid surface, no double glass, >= 44px targets) */}
      <nav
        aria-label="Navigasi mobile"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card pb-safe-bottom md:hidden"
      >
        <div className="flex h-16 items-center justify-around px-1">
          {mobileItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center min-w-12 min-h-11 px-2 py-1 rounded-lg transition-colors ${
                  isActive
                    ? "text-accent-ink font-bold"
                    : "text-muted-foreground hover:text-foreground font-medium"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] mt-0.5 leading-none">
                  {item.mobileLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

export default Sidebar;
