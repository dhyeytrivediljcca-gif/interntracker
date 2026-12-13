import { AppShell, type NavItem } from "@/components/shared/app-shell";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";

const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "dashboard", group: "Overview" },
  { label: "Analytics", href: "/admin/analytics", icon: "analytics", group: "Overview" },
  { label: "Students", href: "/admin/students", icon: "students", group: "Monitoring" },
  { label: "Internships", href: "/admin/internships", icon: "internship", group: "Monitoring" },
  { label: "Companies", href: "/admin/companies", icon: "company", group: "Monitoring" },
  { label: "Teams", href: "/admin/teams", icon: "team", group: "Monitoring" },
  { label: "Weekly Reports", href: "/admin/reports", icon: "reports", group: "Monitoring" },
  {
    label: "Academic Years",
    href: "/admin/academic-years",
    icon: "academicYears",
    group: "System",
  },
  { label: "Notifications", href: "/admin/notifications", icon: "notifications", group: "System" },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: "auditLogs", group: "System" },
  { label: "Settings", href: "/admin/settings", icon: "settings", group: "System" },
];

const MOBILE_BOTTOM: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "dashboard" },
  { label: "Internships", href: "/admin/internships", icon: "internship" },
  { label: "Reports", href: "/admin/reports", icon: "reports" },
  { label: "Students", href: "/admin/students", icon: "students" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdminPage();
  const unreadCount = await prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });

  return (
    <AppShell
      portalTitle="Admin & Faculty Portal"
      userName={user.name}
      userEmail={user.email}
      userRoleLabel={user.role === "SUPER_ADMIN" ? "Super Admin" : "Admin / Faculty"}
      unreadNotifications={unreadCount}
      settingsHref="/admin/settings"
      navItems={ADMIN_NAV}
      mobileBottomItems={MOBILE_BOTTOM}
    >
      {children}
    </AppShell>
  );
}
