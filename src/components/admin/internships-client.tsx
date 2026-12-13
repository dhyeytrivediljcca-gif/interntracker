"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, Eye, Search } from "lucide-react";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  EnterpriseTable,
  EnterpriseTableHead,
  EnterpriseTableRow,
} from "@/components/ui/table";
import { formatShortDate } from "@/lib/utils/format";

interface InternshipRow {
  id: string;
  title: string;
  role: string;
  type: string;
  mode: string;
  status: string;
  startDate: string;
  endDate: string;
  company: { id: string; name: string };
  semester: { id: string; name: string };
  academicYear: { id: string; name: string };
  leader: {
    enrollmentNo: string | null;
    user: { name: string; email: string };
  };
  members: Array<{ id: string; invitationStatus: string }>;
}

export function InternshipsClient({
  academicYears,
  companies,
}: {
  academicYears: Array<{
    id: string;
    name: string;
    semesters: Array<{ id: string; name: string }>;
  }>;
  companies: Array<{ id: string; name: string }>;
}) {
  const [items, setItems] = useState<InternshipRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [academicYearId, setAcademicYearId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [companyId, setCompanyId] = useState("");

  const semesters = academicYearId
    ? academicYears.find((y) => y.id === academicYearId)?.semesters ?? []
    : academicYears.flatMap((y) => y.semesters);

  useEffect(() => {
    const timer = setTimeout(() => {
      const p = new URLSearchParams();
      p.set("page", String(page));
      if (search.trim()) p.set("search", search.trim());
      if (status) p.set("status", status);
      if (academicYearId) p.set("academicYearId", academicYearId);
      if (semesterId) p.set("semesterId", semesterId);
      if (companyId) p.set("companyId", companyId);

      setLoading(true);
      fetch(`/api/admin/internships?${p.toString()}`)
        .then((r) => r.json())
        .then((data) => {
          setItems(data.items ?? []);
          setTotalPages(data.pagination?.totalPages ?? 1);
        })
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(timer);
  }, [page, search, status, academicYearId, semesterId, companyId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold text-[#172033]">
          Internship Verification
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Review submitted applications, verify offer letters, and approve or
          request corrections.
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-[0_1px_2px_rgba(23,32,51,0.03)]">
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-[#64748B] absolute left-2.5 top-2.5" />
          <Input
            className="pl-8"
            placeholder="Search student or company..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPROVED">Approved</option>
          <option value="REVISION_REQUIRED">Revision Required</option>
          <option value="REJECTED">Rejected</option>
          <option value="COMPLETED">Completed</option>
          <option value="DRAFT">Draft</option>
        </Select>
        <Select
          value={academicYearId}
          onChange={(e) => {
            setAcademicYearId(e.target.value);
            setSemesterId("");
            setPage(1);
          }}
        >
          <option value="">All Years</option>
          {academicYears.map((y) => (
            <option key={y.id} value={y.id}>
              {y.name}
            </option>
          ))}
        </Select>
        <Select
          value={semesterId}
          onChange={(e) => {
            setSemesterId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Semesters</option>
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        <Select
          value={companyId}
          onChange={(e) => {
            setCompanyId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No Internships Found"
          description="No internship applications match the current filters."
        />
      ) : (
        <>
          <Card>
            <CardContent className="p-0">
              <EnterpriseTable>
                <EnterpriseTableHead>
                  <tr>
                    <th className="px-2.5 py-2 whitespace-nowrap">Student Leader</th>
                    <th className="px-2.5 py-2 whitespace-nowrap">Company</th>
                    <th className="px-2.5 py-2 whitespace-nowrap">Role &amp; Type</th>
                    <th className="px-2.5 py-2 whitespace-nowrap">Duration</th>
                    <th className="px-2.5 py-2 whitespace-nowrap">Team</th>
                    <th className="px-2.5 py-2 whitespace-nowrap">Status</th>
                    <th className="px-2.5 py-2 text-right whitespace-nowrap">Review</th>
                  </tr>
                </EnterpriseTableHead>
                <tbody>
                  {items.map((item) => (
                    <EnterpriseTableRow key={item.id}>
                      <td className="px-2.5 py-2">
                        <p
                          className="font-medium text-[#172033] whitespace-nowrap max-w-[135px] truncate"
                          title={item.leader.user.name}
                        >
                          {item.leader.user.name}
                        </p>
                        <p className="text-[11px] font-mono text-[#64748B] whitespace-nowrap">
                          {item.leader.enrollmentNo ?? "—"} ·{" "}
                          {item.semester.name.replace("Semester ", "Sem ")}
                        </p>
                      </td>
                      <td className="px-2.5 py-2">
                        <span
                          className="block font-medium text-[#172033] max-w-[135px] truncate"
                          title={item.company.name}
                        >
                          {item.company.name}
                        </span>
                      </td>
                      <td className="px-2.5 py-2">
                        <p
                          className="font-medium text-[#172033] max-w-[120px] truncate"
                          title={item.role}
                        >
                          {item.role}
                        </p>
                        <p className="text-[11px] text-[#64748B] whitespace-nowrap">
                          {formatStatusLabel(item.type)} · {formatStatusLabel(item.mode)}
                        </p>
                      </td>
                      <td className="px-2.5 py-2 text-[11px] text-[#64748B] tabular-nums whitespace-nowrap">
                        {formatShortDate(item.startDate)} – {formatShortDate(item.endDate)}
                      </td>
                      <td className="px-2.5 py-2 text-[11px] text-[#64748B] tabular-nums whitespace-nowrap">
                        {item.members.length}/6
                      </td>
                      <td className="px-2.5 py-2">
                        <Badge dot tone={getStatusBadgeTone(item.status)}>
                          {formatStatusLabel(item.status)}
                        </Badge>
                      </td>
                      <td className="px-2.5 py-2 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/internships/${item.id}`}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 text-[11px] font-medium text-[#2563EB] hover:bg-[#EFF6FF] transition-colors whitespace-nowrap"
                        >
                          <Eye className="h-3 w-3" />
                          Review
                        </Link>
                      </td>
                    </EnterpriseTableRow>
                  ))}
                </tbody>
              </EnterpriseTable>
            </CardContent>
          </Card>

          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
