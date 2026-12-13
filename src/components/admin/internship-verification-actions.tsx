"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Loader2, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function InternshipVerificationActions({
  internshipId,
  currentRemarks,
}: {
  internshipId: string;
  currentRemarks: string | null;
}) {
  const [remarks, setRemarks] = useState(currentRemarks ?? "");
  const [busy, setBusy] = useState(false);

  const submitDecision = async (
    decision:
      | "UNDER_REVIEW"
      | "APPROVED"
      | "REJECTED"
      | "REVISION_REQUIRED"
      | "COMPLETED"
  ) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/internships/${internshipId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, remarks }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Unable to update internship status.");
        return;
      }
      toast.success(`Internship updated to ${decision.replaceAll("_", " ")}.`);
      window.location.reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="remarks">
          Verification Remarks / Correction Instructions
        </Label>
        <Textarea
          id="remarks"
          placeholder="Add approval notes, rejection reason, or required corrections..."
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Button
          type="button"
          variant="success"
          disabled={busy}
          onClick={() => submitDecision("APPROVED")}
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          Approve Internship
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => submitDecision("UNDER_REVIEW")}
        >
          <Clock className="h-4 w-4" />
          Mark Under Review
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => submitDecision("REVISION_REQUIRED")}
        >
          <RotateCcw className="h-4 w-4" />
          Request Corrections
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => submitDecision("COMPLETED")}
        >
          Mark Completed
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={busy}
          onClick={() => submitDecision("REJECTED")}
        >
          <XCircle className="h-4 w-4" />
          Reject
        </Button>
      </div>
    </div>
  );
}
