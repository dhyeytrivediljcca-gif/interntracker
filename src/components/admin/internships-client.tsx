"use client";

import { useEffect, useRef, useState } from "react";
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
  initialData,
  academicYears,
  companies,
}: {
  initialData: {
    items: InternshipRow[];
    pagination: { page: number; pageSize: number; total: number; totalPages: number };
  };
  academicYears: Array<{
    id: string;
    name: string;
    semesters: Array<{ id: string; name: string }>;
  }>;
  companies: Array<{ id: string; name: string }>;
}) {
  const [items, setItems] = useState<InternshipRow[]>(initialData.items);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(initialData.pagination.page);
  const [totalPages, setTotalPages] = useState(initialData.pagination.totalPages);
  const hasMountedRef = useRef(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [academicYearId, setAcademicYearId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [companyId, setCompanyId] = useState("");

  const semesters = academicYearId
    ? academicYears.find((y) => y.id === academicYearId)?.semesters ?? []
    : academicYears.flatMap((y) => y.semesters);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const p = new URLSearchParams();
      p.set("page", String(page));
      if (search.trim()) p.set("search", search.trim());
      if (status) p.set("status", status);
      if (academicYearId) p.set("academicYearId", academicYearId);
      if (semesterId) p.set("semesterId", semesterId);
      if (companyId) p.set("companyId", companyId);

      setLoading(true);
      fetch(`/api/admin/internships?${p.toString()}`, {
        signal: controller.signal,
      })
        .then((r) => r.json())
        .then((data) => {
          setItems(data.items ?? []);
          setTotalPages(data.pagination?.totalPages ?? 1);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, search.trim() ? 180 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [page, search, status, academicYearId, semesterId, companyId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
          Internship Verification
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Review submitted applications, verify offer letters, and approve or
          request corrections.
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5 rounded-[16px] border-2 border-[#1E293B] bg-white p-3 sm:p-3.5 shadow-[2px_2px_0_#E2E8F0]">
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            className="pl-8.5"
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
          <Card className="hidden md:block">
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
                          className="font-medium text-ink whitespace-nowrap max-w-[135px] truncate"
                          title={item.leader.user.name}
                        >
                          {item.leader.user.name}
                        </p>
                        <p className="text-[11px] font-mono text-muted whitespace-nowrap tabular-nums">
                          {item.leader.enrollmentNo ?? "—"} ·{" "}
                          {item.semester.name.replace("Semester ", "Sem ")}
                        </p>
                      </td>
                      <td className="px-2.5 py-2">
                        <span
                          className="block font-medium text-ink max-w-[135px] truncate"
                          title={item.company.name}
                        >
                          {item.company.name}
                        </span>
                      </td>
                      <td className="px-2.5 py-2">
                        <p
                          className="font-medium text-ink max-w-[120px] truncate"
                          title={item.role}
                        >
                          {item.role}
                        </p>
                        <p className="text-[11px] text-muted whitespace-nowrap">
                          {formatStatusLabel(item.type)} · {formatStatusLabel(item.mode)}
                        </p>
                      </td>
                      <td className="px-2.5 py-2 text-[11px] text-muted tabular-nums whitespace-nowrap">
                        {formatShortDate(item.startDate)} – {formatShortDate(item.endDate)}
                      </td>
                      <td className="px-2.5 py-2 text-[11px] text-muted tabular-nums whitespace-nowrap">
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
                          className="inline-flex h-8 items-center gap-1 rounded-full border-2 border-[#1E293B] bg-white px-2.5 font-heading text-[11px] font-bold text-[#7C3AED] hover:bg-[#FBBF24] hover:text-[#1E293B] transition-colors whitespace-nowrap"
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

          {/* Mobile Cards */}
          <div className="grid gap-3 md:hidden">
            {items.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        {item.leader.user.name}
                      </p>
                      <p className="text-xs font-mono text-muted tabular-nums">
                        {item.leader.enrollmentNo ?? "—"} · {item.semester.name}
                      </p>
                    </div>
                    <Badge dot tone={getStatusBadgeTone(item.status)}>
                      {formatStatusLabel(item.status)}
                    </Badge>
                  </div>
                  <div className="text-xs space-y-0.5">
                    <p className="font-medium text-ink">
                      {item.company.name} · {item.role}
                    </p>
                    <p className="text-muted tabular-nums">
                      {formatShortDate(item.startDate)} –{" "}
                      {formatShortDate(item.endDate)} · Team {item.members.length}/6
                    </p>
                  </div>
                  <div className="pt-1">
                    <Link
                      href={`/admin/internships/${item.id}`}
                      className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-white px-3 font-heading text-xs font-bold text-[#7C3AED] hover:bg-[#FBBF24] hover:text-[#1E293B] transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Review Application
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-muted">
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
