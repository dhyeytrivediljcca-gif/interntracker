import { AppShell, type NavItem } from "@/components/shared/app-shell";
import { prisma } from "@/lib/db/prisma";
import { requireStudentPage } from "@/lib/permissions";

const STUDENT_NAV: NavItem[] = [
  { label: "Overview", href: "/student/dashboard", icon: "dashboard", group: "Overview" },
  { label: "My Profile", href: "/student/profile", icon: "profile", group: "Overview" },
  { label: "My Internship", href: "/student/internship", icon: "internship", group: "Internship" },
  { label: "Company Details", href: "/student/company", icon: "company", group: "Internship" },
  { label: "My Team", href: "/student/team", icon: "team", group: "Internship" },
  { label: "Weekly Reports", href: "/student/weekly-reports", icon: "reports", group: "Reporting" },
  { label: "Report History", href: "/student/report-history", icon: "history", group: "Reporting" },
  { label: "Notifications", href: "/student/notifications", icon: "notifications", group: "Account" },
  { label: "Account Settings", href: "/student/settings", icon: "settings", group: "Account" },
];

const MOBILE_BOTTOM: NavItem[] = [
  { label: "Overview", href: "/student/dashboard", icon: "dashboard" },
  { label: "Internship", href: "/student/internship", icon: "internship" },
  { label: "Reports", href: "/student/weekly-reports", icon: "reports" },
  { label: "Team", href: "/student/team", icon: "team" },
];

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireStudentPage();
  const unreadCount = await prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });

  return (
    <AppShell
      portalTitle="Student Portal"
      userName={user.name}
      userEmail={user.email}
      userRoleLabel="Student"
      unreadNotifications={unreadCount}
      profileHref="/student/profile"
      settingsHref="/student/settings"
      navItems={STUDENT_NAV}
      mobileBottomItems={MOBILE_BOTTOM}
    >
      {children}
    </AppShell>
  );
}
