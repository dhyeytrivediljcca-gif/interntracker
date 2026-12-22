"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  Download,
  Eye,
  FileSpreadsheet,
  Search,
  Users,
} from "lucide-react";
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

interface StudentRow {
  id: string;
  name: string;
  email: string;
  enrollmentNo: string | null;
  contactNumber: string | null;
  academicYear: { id: string; name: string } | null;
  semester: { id: string; name: string } | null;
  internship: {
    id: string;
    title: string;
    role: string;
    status: string;
    company: { id: string; name: string };
  } | null;
}

export function StudentsClient({
  initialData,
  academicYears,
  companies,
}: {
  initialData: {
    items: StudentRow[];
    pagination: { page: number; pageSize: number; total: number; totalPages: number };
  };
  academicYears: Array<{
    id: string;
    name: string;
    semesters: Array<{ id: string; name: string }>;
  }>;
  companies: Array<{ id: string; name: string }>;
}) {
  const [items, setItems] = useState<StudentRow[]>(initialData.items);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(initialData.pagination.page);
  const [totalPages, setTotalPages] = useState(initialData.pagination.totalPages);
  const [total, setTotal] = useState(initialData.pagination.total);
  const hasMountedRef = useRef(false);

  const [search, setSearch] = useState("");
  const [academicYearId, setAcademicYearId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const semesters = academicYearId
    ? academicYears.find((y) => y.id === academicYearId)?.semesters ?? []
    : academicYears.flatMap((y) => y.semesters);

  const buildQueryString = useCallback(
    (includePaging = true) => {
      const p = new URLSearchParams();
      if (includePaging) p.set("page", String(page));
      if (search.trim()) p.set("search", search.trim());
      if (academicYearId) p.set("academicYearId", academicYearId);
      if (semesterId) p.set("semesterId", semesterId);
      if (companyId) p.set("companyId", companyId);
      if (status) p.set("status", status);
      p.set("sortBy", sortBy);
      p.set("sortDir", sortDir);
      return p.toString();
    },
    [
      page,
      search,
      academicYearId,
      semesterId,
      companyId,
      status,
      sortBy,
      sortDir,
    ]
  );

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      fetch(`/api/admin/students?${buildQueryString(true)}`, {
        signal: controller.signal,
      })
        .then((r) => r.json())
        .then((data) => {
          setItems(data.items ?? []);
          setTotal(data.pagination?.total ?? 0);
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
  }, [buildQueryString, search]);

  const toggleSort = (col: string) => {
    if (sortBy === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("asc");
    }
    setPage(1);
  };

  const exportUrl = (format: "csv" | "xlsx") =>
    `/api/admin/exports?type=student-internship&format=${format}&${buildQueryString(false)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
            Student Management
          </h1>
          <p className="text-xs text-muted mt-0.5">
            {total} registered student records across the college.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={exportUrl("csv")}
            className="inline-flex h-11 sm:h-9 items-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-white px-4 font-heading text-xs font-bold text-[#1E293B] shadow-[2px_2px_0_#1E293B] hover:bg-[#FBBF24] transition-colors"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={2.5} />
            Export CSV
          </a>
          <a
            href={exportUrl("xlsx")}
            className="inline-flex h-11 sm:h-9 items-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-[#7C3AED] px-4 font-heading text-xs font-bold text-white shadow-[2px_2px_0_#1E293B] hover:bg-[#6D28D9] transition-colors"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" strokeWidth={2.5} />
            Export Excel
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5 rounded-[16px] border-2 border-[#1E293B] bg-white p-3.5 shadow-[2px_2px_0_#E2E8F0]">
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            className="pl-8.5"
            placeholder="Search name or ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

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

        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPROVED">Approved</option>
          <option value="REVISION_REQUIRED">Revision Required</option>
          <option value="REJECTED">Rejected</option>
          <option value="COMPLETED">Completed</option>
        </Select>
      </div>

      {loading ? (
        <Skeleton className="h-80 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Students Found"
          description="Try clearing or adjusting your search and filter criteria."
        />
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <EnterpriseTable>
                <EnterpriseTableHead>
                  <tr>
                    <th className="px-2.5 py-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort("name")}
                        className="inline-flex items-center gap-1 hover:text-ink cursor-pointer"
                      >
                        Student <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-2.5 py-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort("enrollmentNo")}
                        className="inline-flex items-center gap-1 hover:text-ink cursor-pointer"
                      >
                        Enrollment <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-2.5 py-2 whitespace-nowrap">Email &amp; Contact</th>
                    <th className="px-2.5 py-2 whitespace-nowrap">Semester</th>
                    <th className="px-2.5 py-2 whitespace-nowrap">Company &amp; Role</th>
                    <th className="px-2.5 py-2 whitespace-nowrap">Status</th>
                    <th className="px-2.5 py-2 text-right whitespace-nowrap">Action</th>
                  </tr>
                </EnterpriseTableHead>
                <tbody>
                  {items.map((s) => (
                    <EnterpriseTableRow key={s.id}>
                      <td className="px-2.5 py-2 font-medium text-ink">
                        <span
                          className="block max-w-[130px] truncate"
                          title={s.name}
                        >
                          {s.name}
                        </span>
                      </td>
                      <td className="px-2.5 py-2 text-[11px] font-mono text-ink whitespace-nowrap tabular-nums">
                        {s.enrollmentNo ?? "—"}
                      </td>
                      <td className="px-2.5 py-2 text-[11px] text-muted">
                        <p className="truncate max-w-[160px]" title={s.email}>
                          {s.email}
                        </p>
                        <p className="whitespace-nowrap tabular-nums">{s.contactNumber ?? "—"}</p>
                      </td>
                      <td className="px-2.5 py-2 text-[11px] text-muted whitespace-nowrap">
                        <p className="text-ink">
                          {(s.semester?.name ?? "—").replace("Semester ", "Sem ")}
                        </p>
                        <p>{s.academicYear?.name ?? "—"}</p>
                      </td>
                      <td className="px-2.5 py-2">
                        {s.internship ? (
                          <div className="max-w-[135px]">
                            <p
                              className="font-medium text-ink truncate"
                              title={s.internship.company.name}
                            >
                              {s.internship.company.name}
                            </p>
                            <p
                              className="text-[11px] text-muted truncate"
                              title={s.internship.role}
                            >
                              {s.internship.role}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[11px] text-dim whitespace-nowrap">
                            Not registered
                          </span>
                        )}
                      </td>
                      <td className="px-2.5 py-2">
                        {s.internship ? (
                          <Badge
                            dot
                            tone={getStatusBadgeTone(s.internship.status)}
                          >
                            {formatStatusLabel(s.internship.status)}
                          </Badge>
                        ) : (
                          <Badge tone="neutral">No App</Badge>
                        )}
                      </td>
                      <td className="px-2.5 py-2 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/students/${s.id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-full border-2 border-[#1E293B] bg-white px-2.5 font-heading text-[11px] font-bold text-[#7C3AED] hover:bg-[#FBBF24] hover:text-[#1E293B] transition-colors whitespace-nowrap"
                        >
                          <Eye className="h-3 w-3" />
                          View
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
            {items.map((s) => (
              <Card key={s.id}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {s.name}
                      </p>
                      <p className="text-xs font-mono text-muted tabular-nums">
                        {s.enrollmentNo ?? "No enrollment"} ·{" "}
                        {s.semester?.name ?? "—"}
                      </p>
                    </div>
                    {s.internship ? (
                      <Badge dot tone={getStatusBadgeTone(s.internship.status)}>
                        {formatStatusLabel(s.internship.status)}
                      </Badge>
                    ) : (
                      <Badge tone="neutral">No App</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted">{s.email}</p>
                  {s.internship ? (
                    <p className="text-xs text-ink">
                      {s.internship.company.name} — {s.internship.role}
                    </p>
                  ) : null}
                  <div className="pt-1">
                    <Link
                      href={`/admin/students/${s.id}`}
                      className="font-heading text-xs font-bold text-[#7C3AED] hover:underline"
                    >
                      View complete details →
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              Page {page} of {totalPages} ({total} total)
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
