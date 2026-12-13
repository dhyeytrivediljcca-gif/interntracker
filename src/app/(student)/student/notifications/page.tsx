import { NotificationsClient } from "@/components/shared/notifications-client";
import { prisma } from "@/lib/db/prisma";
import { requireStudentPage } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function StudentNotificationsPage() {
  const { user } = await requireStudentPage();
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return <NotificationsClient initialNotifications={notifications} />;
}
