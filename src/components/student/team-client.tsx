"use client";

import { useState } from "react";
import { Check, Loader2, Users, X } from "lucide-react";
import { toast } from "sonner";
import { SITE_CONFIG } from "@/config/site";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

interface PendingInvite {
  id: string;
  assignedRole: string;
  internship: {
    id: string;
    title: string;
    companyName: string;
    leaderName: string;
  };
}

interface TeamMemberItem {
  id: string;
  fullName: string;
  enrollmentNo: string;
  email: string;
  semesterLabel: string;
  assignedRole: string;
  isLeader: boolean;
  invitationStatus: string;
}

export function TeamClient({
  pendingInvites: initialInvites,
  teamInfo,
}: {
  pendingInvites: PendingInvite[];
  teamInfo: {
    internshipTitle: string;
    companyName: string;
    members: TeamMemberItem[];
  } | null;
}) {
  const [invites, setInvites] = useState(initialInvites);
  const [busyId, setBusyId] = useState<string | null>(null);

  const respond = async (
    memberId: string,
    decision: "CONFIRMED" | "DECLINED"
  ) => {
    setBusyId(memberId);
    try {
      const res = await fetch(`/api/student/team/invitations/${memberId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to update invitation.");
        return;
      }
      toast.success(
        decision === "CONFIRMED"
          ? "You have joined the internship team."
          : "Invitation declined."
      );
      setInvites((prev) => prev.filter((i) => i.id !== memberId));
      if (decision === "CONFIRMED") {
        window.location.reload();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
          My Team
        </h1>
        <p className="text-xs text-muted mt-0.5">
          View your internship team (maximum {SITE_CONFIG.maxTeamSize} students
          including team leader) and respond to team invitations.
        </p>
      </div>

      {invites.length > 0 ? (
        <Card className="border-[#BFDBFE] dark:border-[#3B82F6]/30">
          <CardHeader>
            <CardTitle className="text-[#1D4ED8] dark:text-[#60A5FA]">
              Pending Team Invitations
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-hairline">
            {invites.map((invite) => (
              <div
                key={invite.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {invite.internship.title} — {invite.internship.companyName}
                  </p>
                  <p className="text-xs text-muted">
                    Invited by {invite.internship.leaderName} as{" "}
                    <strong>{invite.assignedRole}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="success"
                    disabled={busyId === invite.id}
                    onClick={() => respond(invite.id, "CONFIRMED")}
                  >
                    {busyId === invite.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    Accept
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busyId === invite.id}
                    onClick={() => respond(invite.id, "DECLINED")}
                  >
                    <X className="h-3.5 w-3.5" />
                    Decline
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {teamInfo ? (
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>{teamInfo.internshipTitle}</CardTitle>
              <p className="text-xs text-muted mt-0.5">
                {teamInfo.companyName}
              </p>
            </div>
            <Badge tone="info">
              {teamInfo.members.length} / {SITE_CONFIG.maxTeamSize} Members
            </Badge>
          </CardHeader>
          <CardContent className="divide-y divide-hairline">
            {teamInfo.members.map((m) => (
              <div
                key={m.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-xs font-semibold text-[#2563EB] dark:bg-[#2563EB]/15 dark:text-[#60A5FA]">
                    {m.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-ink truncate">
                      {m.fullName}{" "}
                      {m.isLeader ? (
                        <span className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                          (Team Leader)
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted truncate">
                      {m.enrollmentNo} · {m.email} · {m.semesterLabel} · Role:{" "}
                      {m.assignedRole}
                    </p>
                  </div>
                </div>
                <Badge dot tone={getStatusBadgeTone(m.invitationStatus)}>
                  {formatStatusLabel(m.invitationStatus)}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          icon={Users}
          title="No Active Team Yet"
          description="Register an internship as a team leader or accept a pending team invitation above."
        />
      )}
    </div>
  );
}
