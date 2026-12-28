import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

/**
 * Page guards send users here when their session cookie is valid but the account
 * is deactivated or deleted. Without clearing the cookie, /login would bounce them
 * back to the portal in an endless redirect loop.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isActive: true },
  });
  if (user?.isActive) {
    redirect("/portal");
  }

  await signOut({ redirect: false });
  redirect("/login?inactive=1");
}
