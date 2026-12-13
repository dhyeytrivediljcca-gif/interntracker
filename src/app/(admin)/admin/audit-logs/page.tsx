import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  EnterpriseTable,
  EnterpriseTableHead,
  EnterpriseTableRow,
} from "@/components/ui/table";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";
import { formatDateTime } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  await requireAdminPage();

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      actor: { select: { name: true, email: true, role: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold text-[#172033]">
          Audit Logs
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Chronological audit trail of administrative reviews, approvals,
          reopenings, and configuration changes.
        </p>
      </div>

      {logs.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No Audit Entries Recorded"
          description="System and administrative actions will appear here."
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity (Latest 100)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <EnterpriseTable>
              <EnterpriseTableHead>
                <tr>
                  <th className="px-4 py-2.5">Timestamp</th>
                  <th className="px-4 py-2.5">Actor</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Entity</th>
                  <th className="px-4 py-2.5">Metadata</th>
                </tr>
              </EnterpriseTableHead>
              <tbody>
                {logs.map((log) => (
                  <EnterpriseTableRow key={log.id}>
                    <td className="px-4 py-2.5 text-xs text-[#64748B] whitespace-nowrap tabular-nums">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      <p className="font-medium text-[#172033]">
                        {log.actor?.name ?? "System"}
                      </p>
                      <p className="text-[#64748B]">
                        {log.actor?.email ?? "—"}
                      </p>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge dot tone="info">
                        {log.action.replaceAll("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-xs font-mono text-[#172033]">
                      {log.entityType}:{log.entityId.slice(0, 10)}
                    </td>
                    <td className="px-4 py-2.5 text-xs font-mono text-[#64748B] max-w-xs truncate">
                      {log.metadata ? JSON.stringify(log.metadata) : "—"}
                    </td>
                  </EnterpriseTableRow>
                ))}
              </tbody>
            </EnterpriseTable>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
