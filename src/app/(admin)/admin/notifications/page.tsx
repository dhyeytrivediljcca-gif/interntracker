import { NotificationsClient } from "@/components/shared/notifications-client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const { user } = await requireAdminPage();
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return <NotificationsClient initialNotifications={notifications} />;
}
