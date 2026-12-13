import type { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { sendEmail } from "@/lib/email";

export async function createNotification(params: {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  linkUrl?: string;
  sendEmailCopy?: boolean;
}) {
  const notification = await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      title: params.title,
      message: params.message,
      linkUrl: params.linkUrl ?? null,
    },
  });

  if (params.sendEmailCopy) {
    const user = await prisma.user.findUnique({
      where: { id: params.userId },
      select: { email: true, name: true },
    });
    if (user?.email) {
      await sendEmail({
        to: user.email,
        subject: `[InternTrack] ${params.title}`,
        text: `${params.title}\n\n${params.message}`,
        html: `<p>Hello ${user.name},</p><p><strong>${params.title}</strong></p><p>${params.message}</p>`,
      }).catch(() => undefined);
    }
  }

  return notification;
}

export async function notifyAllAdmins(params: {
  type: NotificationType;
  title: string;
  message: string;
  linkUrl?: string;
}) {
  const admins = await prisma.user.findMany({
    where: { role: { in: ["ADMIN", "SUPER_ADMIN"] }, isActive: true },
    select: { id: true },
  });

  if (admins.length === 0) return;

  await prisma.notification.createMany({
    data: admins.map((admin) => ({
      userId: admin.id,
      type: params.type,
      title: params.title,
      message: params.message,
      linkUrl: params.linkUrl ?? null,
    })),
  });
}
