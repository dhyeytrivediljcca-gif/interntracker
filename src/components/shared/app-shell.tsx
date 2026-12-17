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

const ICONS: Record<
  NavIconKey,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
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
        // ignore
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
    return () => window.removeEventListener("keydown", onKeyDown);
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
    <div className="min-h-screen bg-[#FFFDF5] text-[#1E293B] flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 border-r-2 border-[#1E293B] bg-white z-30 transition-[width] duration-200 ease-out",
          collapsed ? "lg:w-[74px]" : "lg:w-[232px]"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b-2 border-[#1E293B] px-3.5 bg-[#FFFDF5]",
            collapsed ? "justify-center" : "justify-between gap-2"
          )}
        >
          {!collapsed ? (
            <Link href="/" className="flex items-center min-w-0">
              <BrandLogo
                width={156}
                height={32}
                priority
                className="h-[28px] w-auto object-contain"
              />
            </Link>
          ) : (
            <Link
              href="/"
              title="InternTracker"
              className="flex h-9 w-9 items-center justify-center rounded-[10px] hover:bg-[#FBBF24]/40 transition-colors"
            >
              <Image
                src="/images/interntracker-icon.png"
                alt="InternTracker icon"
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
            </Link>
          )}
          {!collapsed ? (
            <button
              type="button"
              aria-label="Collapse sidebar"
              onClick={toggleCollapsed}
              className="shrink-0 rounded-[8px] border-2 border-transparent p-1.5 text-[#64748B] hover:border-[#1E293B] hover:bg-[#FBBF24] hover:text-[#1E293B] transition-colors cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" strokeWidth={2.5} />
            </button>
          ) : null}
        </div>

        {collapsed ? (
          <div className="flex justify-center border-b-2 border-[#E2E8F0] py-2">
            <button
              type="button"
              aria-label="Expand sidebar"
              title="Expand sidebar"
              onClick={toggleCollapsed}
              className="rounded-[8px] border-2 border-transparent p-1.5 text-[#64748B] hover:border-[#1E293B] hover:bg-[#FBBF24] hover:text-[#1E293B] transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>
        ) : null}

        <nav
          data-lenis-prevent
          className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
        >
          {groups.map((grp) => (
            <div key={grp.group} className="space-y-1.5">
              {!collapsed ? (
                <p className="px-2.5 pb-0.5 font-heading text-[10px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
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
                      "group relative flex items-center rounded-[12px] border-2 text-[13px] font-semibold transition-all",
                      collapsed
                        ? "justify-center h-10 w-10 mx-auto"
                        : "justify-between gap-2.5 px-3 py-2",
                      active
                        ? "border-[#1E293B] bg-[#7C3AED] text-white shadow-[2px_2px_0_#1E293B]"
                        : "border-transparent text-[#64748B] hover:border-[#1E293B] hover:bg-[#FFFDF5] hover:text-[#1E293B]"
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        strokeWidth={2.5}
                        className={cn(
                          "h-4 w-4 shrink-0 transition-colors",
                          active
                            ? "text-white"
                            : "text-[#64748B] group-hover:text-[#1E293B]"
                        )}
                      />
                      {!collapsed ? (
                        <span className="truncate">{item.label}</span>
                      ) : null}
                    </span>
                    {!collapsed &&
                    item.icon === "notifications" &&
                    unreadNotifications > 0 ? (
                      <span className="rounded-full border border-[#1E293B] bg-[#FBBF24] px-1.5 py-0.5 font-heading text-[10px] font-bold text-[#1E293B] leading-none tabular-nums">
                        {unreadNotifications}
                      </span>
                    ) : null}
                    {collapsed &&
                    item.icon === "notifications" &&
                    unreadNotifications > 0 ? (
                      <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full border border-[#1E293B] bg-[#F472B6]" />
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
        <div className="border-t-2 border-[#E2E8F0] p-3">
          {!collapsed ? (
            <div className="rounded-[14px] border-2 border-[#1E293B] bg-[#FFFDF5] p-3 shadow-[2px_2px_0_#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border-2 border-[#1E293B] bg-[#7C3AED] font-heading text-xs font-bold text-white">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-xs font-bold text-[#1E293B] truncate">
                    {userName}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {userEmail}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between pt-2 border-t-2 border-[#E2E8F0]">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#1E293B] bg-[#34D399] px-2 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider text-[#1E293B]">
                  <CheckCircle2 className="h-2.5 w-2.5" strokeWidth={2.5} />
                  {userRoleLabel}
                </span>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748B] hover:text-[#E11D48] transition-colors cursor-pointer"
                >
                  <LogOut className="h-3 w-3" strokeWidth={2.5} />
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              title="Sign Out"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-[10px] border-2 border-transparent text-[#64748B] hover:border-[#1E293B] hover:bg-[#F472B6] hover:text-[#1E293B] transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" strokeWidth={2.5} />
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
          <SheetHeader className="flex-row h-16 items-center justify-between border-b-2 border-[#1E293B] px-4 space-y-0">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <BrandLogo
              width={152}
              height={31}
              className="h-7 w-auto object-contain"
            />
          </SheetHeader>
          <nav
            data-lenis-prevent
            className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
          >
            {groups.map((grp) => (
              <div key={grp.group} className="space-y-1.5">
                <p className="px-3 pb-0.5 font-heading text-[10px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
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
                        "flex min-h-12 items-center justify-between gap-3 rounded-[12px] border-2 px-3 py-2 text-sm font-semibold transition-colors",
                        active
                          ? "border-[#1E293B] bg-[#7C3AED] text-white shadow-[2px_2px_0_#1E293B]"
                          : "border-transparent text-[#64748B] hover:border-[#1E293B] hover:bg-white hover:text-[#1E293B]"
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4" strokeWidth={2.5} />
                        <span>{item.label}</span>
                      </span>
                      {item.icon === "notifications" &&
                      unreadNotifications > 0 ? (
                        <span className="rounded-full border border-[#1E293B] bg-[#FBBF24] px-2 py-0.5 font-heading text-[11px] font-bold text-[#1E293B] tabular-nums">
                          {unreadNotifications}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
          <div className="border-t-2 border-[#1E293B] p-3">
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[#1E293B] bg-[#F472B6] font-heading text-xs font-bold text-[#1E293B] shadow-[2px_2px_0_#1E293B] hover:bg-[#FBBF24] transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" strokeWidth={2.5} />
              Sign Out
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Content Column */}
      <div
        className={cn(
          "flex-1 flex flex-col min-w-0 transition-[padding] duration-200 ease-out",
          collapsed ? "lg:pl-[74px]" : "lg:pl-[232px]"
        )}
      >
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b-2 border-[#1E293B] bg-[#FFFDF5]/95 backdrop-blur-sm px-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#1E293B] bg-white text-[#1E293B] shadow-[2px_2px_0_#1E293B] hover:bg-[#FBBF24] transition-colors cursor-pointer"
            >
              <Menu className="h-4 w-4" strokeWidth={2.5} />
            </button>

            <div className="min-w-0 flex flex-col justify-center">
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium leading-none text-[#64748B] mb-1">
                <span>{portalTitle}</span>
                {activeNav?.group ? (
                  <>
                    <ChevronRight className="h-3 w-3" />
                    <span>{activeNav.group}</span>
                  </>
                ) : null}
              </div>
              <h2 className="font-heading text-[16px] font-bold leading-none tracking-[-0.02em] text-[#1E293B] truncate">
                {activeNav?.label ?? "Workspace"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Quick Jump Search Trigger */}
            <button
              type="button"
              onClick={() => setQuickJumpOpen(true)}
              className="hidden sm:inline-flex h-9 items-center gap-2.5 rounded-full border-2 border-[#1E293B] bg-white px-3.5 text-xs font-medium text-[#64748B] shadow-[2px_2px_0_#E2E8F0] hover:bg-[#FBBF24] hover:text-[#1E293B] transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>Quick jump...</span>
              <kbd className="rounded border border-[#CBD5E1] bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-mono text-[#1E293B]">
                Ctrl K
              </kbd>
            </button>

            {notificationsHref ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={notificationsHref}
                    aria-label="Notifications"
                    className="relative inline-flex h-12 w-12 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 border-[#1E293B] bg-white text-[#1E293B] shadow-[2px_2px_0_#1E293B] hover:bg-[#FBBF24] transition-colors"
                  >
                    <Bell className="h-4 w-4" strokeWidth={2.5} />
                    {unreadNotifications > 0 ? (
                      <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-[#1E293B] bg-[#F472B6] px-1 font-heading text-[10px] font-bold text-[#1E293B] tabular-nums">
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
                  className="inline-flex h-12 sm:h-9 items-center gap-2 rounded-full border-2 border-[#1E293B] bg-white pl-1.5 pr-3 text-xs font-bold text-[#1E293B] shadow-[2px_2px_0_#1E293B] hover:bg-[#FBBF24] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full border border-[#1E293B] bg-[#7C3AED] font-heading text-[11px] font-bold text-white">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:inline max-w-[130px] truncate font-heading">
                    {userName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#1E293B]" strokeWidth={2.5} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="px-3 py-2 font-normal">
                  <p className="font-heading text-xs font-bold text-[#1E293B] truncate">
                    {userName}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {userEmail}
                  </p>
                  <span className="mt-1.5 inline-flex items-center rounded-full border border-[#1E293B] bg-[#34D399] px-2 py-0.5 font-heading text-[10px] font-bold text-[#1E293B]">
                    {userRoleLabel}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {profileHref ? (
                  <DropdownMenuItem asChild>
                    <Link href={profileHref} className="w-full">
                      <UserCheck className="h-3.5 w-3.5" strokeWidth={2.5} />
                      <span>My Profile</span>
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem asChild>
                  <Link href={settingsHref} className="w-full">
                    <Settings className="h-3.5 w-3.5" strokeWidth={2.5} />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => signOut({ callbackUrl: "/login" })}
                  className="text-[#E11D48] focus:bg-[#FFE4E6] focus:text-[#E11D48]"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={2.5} />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 bg-[#FFFDF5] px-3.5 py-5 sm:px-6 lg:px-6 pb-24 lg:pb-10 max-w-[1440px] w-full mx-auto">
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
              className="fixed inset-0 bg-[#1E293B]/40"
            />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="relative z-10 w-full max-w-md rounded-[20px] border-2 border-[#1E293B] bg-white shadow-[6px_6px_0_#1E293B] overflow-hidden"
            >
              <div className="flex items-center gap-2.5 border-b-2 border-[#E2E8F0] px-4 py-3 bg-[#FFFDF5]">
                <Search className="h-4 w-4 text-[#7C3AED]" strokeWidth={2.5} />
                <input
                  autoFocus
                  placeholder="Jump to a section..."
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-[#1E293B] placeholder:text-[#64748B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuickJumpOpen(false)}
                  className="rounded border border-[#CBD5E1] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#64748B] hover:text-[#1E293B] cursor-pointer"
                >
                  ESC
                </button>
              </div>
              <div
                data-lenis-prevent
                className="max-h-72 overflow-y-auto p-2 space-y-1"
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
                      className="w-full flex items-center justify-between rounded-[10px] px-3 py-2 text-left text-sm font-medium text-[#1E293B] hover:bg-[#FBBF24] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" strokeWidth={2.5} />
                        <span>{item.label}</span>
                      </span>
                      <span className="text-[11px] font-bold text-[#64748B]">
                        {item.group}
                      </span>
                    </button>
                  );
                })}
                {filteredJumpItems.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#64748B]">
                    No matching sections.
                  </p>
                ) : null}
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-20 flex lg:hidden border-t-2 border-[#1E293B] bg-white">
        {mobileBottomItems.map((item) => {
          const Icon = ICONS[item.icon];
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex-1 flex flex-col min-h-12 items-center justify-center py-2 text-[11px] font-bold transition-colors",
                active
                  ? "bg-[#7C3AED] text-white"
                  : "text-[#64748B] hover:text-[#1E293B]"
              )}
            >
              <Icon className="h-4 w-4 mb-0.5" strokeWidth={2.5} />
              <span className="truncate max-w-[76px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
