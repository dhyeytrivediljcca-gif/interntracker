"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { PageTransition } from "@/components/shared/motion";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";

export type NavIconKey =
  | "dashboard"
  | "profile"
  | "internship"
  | "company"
  | "team"
  | "reports"
  | "history"
  | "notifications"
  | "settings"
  | "students"
  | "analytics"
  | "academicYears"
  | "auditLogs";

const ICONS: Record<NavIconKey, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  profile: UserCheck,
  internship: ClipboardList,
  company: Building2,
  team: Users,
  reports: FileText,
  history: History,
  notifications: Bell,
  settings: Settings,
  students: Users,
  analytics: BarChart3,
  academicYears: CalendarDays,
  auditLogs: ShieldCheck,
};

export interface NavItem {
  label: string;
  href: string;
  icon: NavIconKey;
  group?: string;
}

export function AppShell({
  portalTitle,
  userName,
  userEmail,
  userRoleLabel,
  unreadNotifications = 0,
  settingsHref,
  profileHref,
  navItems,
  mobileBottomItems,
  children,
}: {
  portalTitle: string;
  userName: string;
  userEmail: string;
  userRoleLabel: string;
  unreadNotifications?: number;
  settingsHref: string;
  profileHref?: string;
  navItems: NavItem[];
  mobileBottomItems: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("interntracker:sidebar-collapsed");
        if (saved === "true") setCollapsed(true);
      } catch {
        // ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickJumpOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setQuickJumpOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("interntracker:sidebar-collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const activeNav = navItems.find((n) => isActive(n.href));
  const notificationsHref = navItems.find(
    (item) => item.icon === "notifications"
  )?.href;

  // Group nav items cleanly while preserving order
  const groups = navItems.reduce<Array<{ group: string; items: NavItem[] }>>(
    (acc, item) => {
      const g = item.group ?? "Workspace";
      const existing = acc.find((entry) => entry.group === g);
      if (existing) {
        existing.items.push(item);
      } else {
        acc.push({ group: g, items: [item] });
      }
      return acc;
    },
    []
  );

  const filteredJumpItems = navItems.filter((n) =>
    n.label.toLowerCase().includes(quickQuery.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 border-r border-hairline bg-surface z-30 transition-[width,background-color] duration-200 ease-out",
          collapsed ? "lg:w-[68px]" : "lg:w-[216px]"
        )}
      >
        {/* Top Brand + Collapse */}
        <div
          className={cn(
            "flex h-[60px] items-center border-b border-hairline px-3.5",
            collapsed ? "justify-center" : "justify-between gap-2"
          )}
        >
          {!collapsed ? (
            <Link href="/" className="flex items-center min-w-0">
              <BrandLogo
                width={156}
                height={32}
                priority
                className="h-[30px] w-auto object-contain"
              />
            </Link>
          ) : (
            <Link
              href="/"
              title="InternTracker"
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-subtle transition-colors"
            >
              <Image
                src="/icons/icon-192.png"
                alt="InternTracker icon"
                width={26}
                height={26}
                className="h-6.5 w-6.5 object-contain dark:brightness-125"
              />
            </Link>
          )}
          {!collapsed ? (
            <button
              type="button"
              aria-label="Collapse sidebar"
              onClick={toggleCollapsed}
              className="shrink-0 rounded-lg p-1.5 text-muted hover:bg-subtle hover:text-ink transition-colors cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {collapsed ? (
          <div className="flex justify-center border-b border-hairline py-2">
            <button
              type="button"
              aria-label="Expand sidebar"
              title="Expand sidebar"
              onClick={toggleCollapsed}
              className="rounded-lg p-1.5 text-muted hover:bg-subtle hover:text-ink transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {/* Grouped Navigation */}
        <nav
          data-lenis-prevent
          className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
        >
          {groups.map((grp) => (
            <div key={grp.group} className="space-y-1">
              {!collapsed ? (
                <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-dim">
                  {grp.group}
                </p>
              ) : null}
              {grp.items.map((item) => {
                const Icon = ICONS[item.icon];
                const active = isActive(item.href);
                const navLink = (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group relative flex items-center rounded-lg text-[13px] font-medium transition-colors",
                      collapsed
                        ? "justify-center h-10 w-10 mx-auto"
                        : "justify-between gap-2.5 px-3 py-2",
                      active
                        ? "bg-[#EFF6FF] text-[#2563EB] dark:bg-[#2563EB]/15 dark:text-[#60A5FA]"
                        : "text-muted hover:bg-subtle hover:text-ink"
                    )}
                  >
                    {active && !collapsed ? (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#2563EB] dark:bg-[#3B82F6]"
                      />
                    ) : null}
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0 transition-colors",
                          active
                            ? "text-[#2563EB] dark:text-[#60A5FA]"
                            : "text-muted group-hover:text-ink"
                        )}
                      />
                      {!collapsed ? (
                        <span className="truncate">{item.label}</span>
                      ) : null}
                    </span>
                    {!collapsed &&
                    item.icon === "notifications" &&
                    unreadNotifications > 0 ? (
                      <span className="rounded-full bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-semibold text-white leading-none tabular-nums">
                        {unreadNotifications}
                      </span>
                    ) : null}
                    {collapsed &&
                    item.icon === "notifications" &&
                    unreadNotifications > 0 ? (
                      <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#DC3545]" />
                    ) : null}
                  </Link>
                );

                if (collapsed) {
                  return (
                    <Tooltip key={item.href}>
                      <TooltipTrigger asChild>{navLink}</TooltipTrigger>
                      <TooltipContent side="right">
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  );
                }
                return navLink;
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Profile Block */}
        <div className="border-t border-hairline p-3">
          {!collapsed ? (
            <div className="rounded-xl border border-hairline bg-subtle p-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-xs font-semibold text-white">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-ink truncate">
                    {userName}
                  </p>
                  <p className="text-[11px] text-muted truncate">
                    {userEmail}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-hairline">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE]/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2563EB] dark:bg-[#2563EB]/15 dark:border-[#3B82F6]/30 dark:text-[#60A5FA]">
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  {userRoleLabel}
                </span>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-[#DC3545] transition-colors cursor-pointer"
                >
                  <LogOut className="h-3 w-3" />
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              title="Sign Out"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-[#FEF2F2] hover:text-[#DC3545] dark:hover:bg-[#DC3545]/15 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Slide-over Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="lg:hidden p-0 flex flex-col w-72 max-w-[85vw]"
        >
          <SheetHeader className="flex-row h-[60px] items-center justify-between border-b border-hairline px-4 space-y-0">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <BrandLogo
              width={156}
              height={32}
              className="h-7 w-auto object-contain"
            />
          </SheetHeader>
          <nav
            data-lenis-prevent
            className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
          >
            {groups.map((grp) => (
              <div key={grp.group} className="space-y-1">
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-dim">
                  {grp.group}
                </p>
                {grp.items.map((item) => {
                  const Icon = ICONS[item.icon];
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex min-h-[44px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-[#EFF6FF] text-[#2563EB] dark:bg-[#2563EB]/15 dark:text-[#60A5FA]"
                          : "text-muted hover:bg-subtle hover:text-ink"
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.icon === "notifications" &&
                      unreadNotifications > 0 ? (
                        <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                          {unreadNotifications}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
          <div className="border-t border-hairline p-3">
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-xs font-medium text-[#DC3545] hover:bg-[#FEE2E2] dark:border-[#EF4444]/30 dark:bg-[#DC3545]/15 dark:text-[#F87171] dark:hover:bg-[#DC3545]/25 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Content Column */}
      <div
        className={cn(
          "flex-1 flex flex-col min-w-0 transition-[padding] duration-200 ease-out",
          collapsed ? "lg:pl-[68px]" : "lg:pl-[216px]"
        )}
      >
        {/* Top Header */}
        <header className="glass-header sticky top-0 z-20 flex h-[56px] items-center justify-between gap-3 border-b px-3.5 sm:px-5 lg:px-5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline bg-surface/90 text-ink hover:bg-subtle transition-colors cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0 flex flex-col justify-center">
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] leading-none text-muted mb-1">
                <span>{portalTitle}</span>
                {activeNav?.group ? (
                  <>
                    <ChevronRight className="h-3 w-3 text-dim" />
                    <span>{activeNav.group}</span>
                  </>
                ) : null}
              </div>
              <h2 className="text-sm font-semibold leading-none tracking-[-0.02em] text-ink truncate">
                {activeNav?.label ?? "Workspace"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Quick Jump Search Trigger */}
            <button
              type="button"
              onClick={() => setQuickJumpOpen(true)}
              className="hidden sm:inline-flex h-9 items-center gap-2.5 rounded-lg border border-hairline bg-subtle/80 px-3 text-xs text-muted hover:border-hairline-strong hover:text-ink transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Quick jump...</span>
              <kbd className="rounded border border-hairline bg-surface px-1.5 py-0.5 text-[10px] font-mono text-muted">
                Ctrl K
              </kbd>
            </button>

            {/* Luxury Dual Theme Toggle */}
            <ThemeToggle />

            {notificationsHref ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={notificationsHref}
                    aria-label="Notifications"
                    className="relative inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-hairline bg-surface/90 text-muted hover:bg-subtle hover:text-ink hover:border-hairline-strong transition-colors"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadNotifications > 0 ? (
                      <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC3545] px-1 text-[10px] font-bold text-white tabular-nums">
                        {unreadNotifications > 9 ? "9+" : unreadNotifications}
                      </span>
                    ) : null}
                  </Link>
                </TooltipTrigger>
                <TooltipContent>Notifications</TooltipContent>
              </Tooltip>
            ) : null}

            {/* User Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-11 sm:h-9 items-center gap-2 rounded-lg border border-hairline bg-surface/90 pl-1.5 pr-2.5 text-xs font-medium text-ink hover:bg-subtle hover:border-hairline-strong transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#2563EB] text-[11px] font-semibold text-white">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:inline max-w-[130px] truncate">
                    {userName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="px-3 py-2 font-normal">
                  <p className="text-xs font-semibold text-ink truncate">
                    {userName}
                  </p>
                  <p className="text-[11px] text-muted truncate">
                    {userEmail}
                  </p>
                  <span className="mt-1.5 inline-flex items-center rounded-full bg-[#EFF6FF] border border-[#BFDBFE]/80 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB] dark:bg-[#2563EB]/15 dark:border-[#3B82F6]/30 dark:text-[#60A5FA]">
                    {userRoleLabel}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {profileHref ? (
                  <DropdownMenuItem asChild>
                    <Link href={profileHref} className="w-full">
                      <UserCheck className="h-3.5 w-3.5 text-muted" />
                      <span>My Profile</span>
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem asChild>
                  <Link href={settingsHref} className="w-full">
                    <Settings className="h-3.5 w-3.5 text-muted" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => signOut({ callbackUrl: "/login" })}
                  className="text-[#DC3545] focus:bg-[#FEF2F2] focus:text-[#DC3545] dark:text-[#F87171] dark:focus:bg-[#DC3545]/15 dark:focus:text-[#F87171]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="aura-canvas flex-1 px-3.5 py-4 sm:px-5 lg:px-5 pb-20 lg:pb-8 max-w-[1440px] w-full mx-auto">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      {/* Quick Jump Command Dialog */}
      <AnimatePresence>
        {quickJumpOpen ? (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickJumpOpen(false)}
              className="fixed inset-0 bg-[#0F172A]/40 dark:bg-[#020617]/75 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="glass-overlay relative z-10 w-full max-w-md rounded-2xl overflow-hidden"
            >
              <div className="flex items-center gap-2.5 border-b border-hairline px-4 py-3">
                <Search className="h-4 w-4 text-muted" />
                <input
                  autoFocus
                  placeholder="Jump to a section..."
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  className="w-full bg-transparent text-sm text-ink placeholder:text-dim focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuickJumpOpen(false)}
                  className="text-[11px] text-muted hover:text-ink cursor-pointer"
                >
                  ESC
                </button>
              </div>
              <div
                data-lenis-prevent
                className="max-h-72 overflow-y-auto p-2 space-y-0.5"
              >
                {filteredJumpItems.map((item) => {
                  const Icon = ICONS[item.icon];
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        setQuickJumpOpen(false);
                        setQuickQuery("");
                        router.push(item.href);
                      }}
                      className="w-full flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-subtle hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </span>
                      <span className="text-[11px] text-dim">
                        {item.group}
                      </span>
                    </button>
                  );
                })}
                {filteredJumpItems.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted">
                    No matching sections.
                  </p>
                ) : null}
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      <nav className="glass-header fixed bottom-0 inset-x-0 z-20 flex lg:hidden border-t border-hairline">
        {mobileBottomItems.map((item) => {
          const Icon = ICONS[item.icon];
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex-1 flex flex-col min-h-[48px] items-center justify-center py-2 text-[11px] font-medium transition-colors",
                active ? "text-[#2563EB] dark:text-[#60A5FA]" : "text-muted"
              )}
            >
              <Icon className="h-4 w-4 mb-0.5" />
              <span className="truncate max-w-[76px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
