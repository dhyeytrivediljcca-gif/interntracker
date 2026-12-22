import Link from "next/link";
import { Users } from "lucide-react";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminTeamsPage() {
  await requireAdminPage();

  const internships = await prisma.internship.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      status: true,
      company: { select: { name: true } },
      semester: { select: { name: true } },
      members: {
        orderBy: [{ isLeader: "desc" }, { createdAt: "asc" }],
        select: {
          id: true,
          fullName: true,
          enrollmentNo: true,
          assignedRole: true,
          isLeader: true,
          invitationStatus: true,
        },
      },
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
          Internship Teams
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Overview of student teams (max 6 members per team) and invitation
          confirmations.
        </p>
      </div>

      {internships.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Teams Created Yet"
          description="Internship teams will appear here as students register."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {internships.map((item) => (
            <Card key={item.id} className="h-full flex flex-col">
              <CardHeader className="flex-row items-start justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle className="truncate">{item.title}</CardTitle>
                  <p className="text-xs text-muted mt-0.5 truncate">
                    {item.company.name} · {item.semester.name}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge tone="info">{item.members.length}/6</Badge>
                  <Badge dot tone={getStatusBadgeTone(item.status)}>
                    {formatStatusLabel(item.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between gap-4">
                <div className="divide-y divide-hairline">
                  {item.members.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border-2 border-[#1E293B] bg-[#8B5CF6] font-heading text-[11px] font-bold text-white">
                          {m.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-ink truncate">
                            {m.fullName}{" "}
                            {m.isLeader ? (
                              <span className="font-bold text-[#7C3AED]">(Leader)</span>
                            ) : null}
                          </p>
                          <p className="text-[11px] text-muted truncate">
                            {m.enrollmentNo} · {m.assignedRole}
                          </p>
                        </div>
                      </div>
                      <Badge dot tone={getStatusBadgeTone(m.invitationStatus)}>
                        {formatStatusLabel(m.invitationStatus)}
                      </Badge>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-hairline">
                  <Link
                    href={`/admin/internships/${item.id}`}
                    className="font-heading text-xs font-bold text-[#7C3AED] hover:underline"
                  >
                    Open Internship Record →
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
