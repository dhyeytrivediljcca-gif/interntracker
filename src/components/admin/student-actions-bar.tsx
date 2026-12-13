"use client";

import { useState } from "react";
import { Lock, Unlock, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function StudentActionsBar({
  studentId,
  initialLocked,
  initialActive,
}: {
  studentId: string;
  initialLocked: boolean;
  initialActive: boolean;
}) {
  const [locked, setLocked] = useState(initialLocked);
  const [active, setActive] = useState(initialActive);
  const [busy, setBusy] = useState(false);

  const updateFlag = async (payload: {
    isAcademicLocked?: boolean;
    isActive?: boolean;
  }) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/students/${studentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        toast.error("Failed to update student settings.");
        return;
      }
      if (payload.isAcademicLocked !== undefined) {
        setLocked(payload.isAcademicLocked);
      }
      if (payload.isActive !== undefined) {
        setActive(payload.isActive);
      }
      toast.success("Student account updated.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => updateFlag({ isAcademicLocked: !locked })}
      >
        {locked ? (
          <>
            <Unlock className="h-3.5 w-3.5" />
            Unlock Academic Fields
          </>
        ) : (
          <>
            <Lock className="h-3.5 w-3.5" />
            Lock Academic Fields
          </>
        )}
      </Button>
      <Button
        type="button"
        variant={active ? "destructive" : "success"}
        size="sm"
        disabled={busy}
        onClick={() => updateFlag({ isActive: !active })}
      >
        {active ? (
          <>
            <UserX className="h-3.5 w-3.5" />
            Deactivate Account
          </>
        ) : (
          <>
            <UserCheck className="h-3.5 w-3.5" />
            Reactivate Account
          </>
        )}
      </Button>
    </div>
  );
}
