"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Building2, Eye, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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

interface CompanyDirectoryItem {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  contactPerson: string | null;
  contactPersonPhone: string | null;
  contactPersonEmail: string | null;
  isVerified: boolean;
  internshipCount: number;
  totalStudents: number;
  activeInternships: number;
  completedInternships: number;
  pendingInternships: number;
}

export function CompaniesClient({
  initialCompanies,
}: {
  initialCompanies: CompanyDirectoryItem[];
}) {
  const [companies, setCompanies] =
    useState<CompanyDirectoryItem[]>(initialCompanies);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [verified, setVerified] = useState("");
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const p = new URLSearchParams();
      if (search.trim()) p.set("search", search.trim());
      if (verified) p.set("verified", verified);
      setLoading(true);
      fetch(`/api/admin/companies?${p.toString()}`, {
        signal: controller.signal,
      })
        .then((r) => r.json())
        .then((d) => setCompanies(d.companies ?? []))
        .catch(() => undefined)
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, search.trim() ? 180 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search, verified]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
          Company Directory
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Centralized host organizations with live student and internship counts.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 rounded-[16px] border-2 border-[#1E293B] bg-white p-3.5 sm:p-4 shadow-[2px_2px_0_#E2E8F0]">
        <div className="relative sm:col-span-2">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            className="pl-9"
            placeholder="Search company name, email, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={verified} onChange={(e) => setVerified(e.target.value)}>
          <option value="">All Verification States</option>
          <option value="true">Verified Only</option>
          <option value="false">Pending Verification</option>
        </Select>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No Companies Match"
          description="Try adjusting your search query or verification filter."
        />
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent className="p-0">
            <EnterpriseTable>
              <EnterpriseTableHead>
                <tr>
                  <th className="px-2.5 py-2 whitespace-nowrap">Company</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Contact</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Contact Person</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Internships</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Students</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Active / Done</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Status</th>
                  <th className="px-2.5 py-2 text-right whitespace-nowrap">Details</th>
                </tr>
              </EnterpriseTableHead>
              <tbody>
                {companies.map((c) => (
                  <EnterpriseTableRow key={c.id}>
                    <td className="px-2.5 py-2">
                      <p className="font-medium text-ink max-w-[160px] truncate" title={c.name}>
                        {c.name}
                      </p>
                      <p className="text-[11px] text-muted max-w-[160px] truncate" title={c.address}>
                        {c.address}
                      </p>
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-muted">
                      <p className="max-w-[160px] truncate" title={c.email}>{c.email}</p>
                      <p className="whitespace-nowrap tabular-nums">{c.phone}</p>
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-muted">
                      <p className="max-w-[150px] truncate font-medium text-ink" title={c.contactPerson ?? undefined}>
                        {c.contactPerson || "—"}
                      </p>
                      {c.contactPersonPhone ? (
                        <p className="whitespace-nowrap tabular-nums">{c.contactPersonPhone}</p>
                      ) : null}
                    </td>
                    <td className="px-2.5 py-2 font-medium tabular-nums text-ink">
                      {c.internshipCount}
                    </td>
                    <td className="px-2.5 py-2 font-medium tabular-nums text-ink">
                      {c.totalStudents}
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-muted whitespace-nowrap tabular-nums">
                      {c.activeInternships} active · {c.completedInternships}{" "}
                      done
                    </td>
                    <td className="px-2.5 py-2">
                      <Badge dot tone={c.isVerified ? "success" : "neutral"}>
                        {c.isVerified ? "Verified" : "Unverified"}
                      </Badge>
                    </td>
                    <td className="px-2.5 py-2 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/companies/${c.id}`}
                        className="inline-flex h-8 items-center gap-1 rounded-full border-2 border-[#1E293B] bg-white px-2.5 font-heading text-[11px] font-bold text-[#7C3AED] hover:bg-[#FBBF24] hover:text-[#1E293B] transition-colors whitespace-nowrap"
                      >
                        <Eye className="h-3 w-3" />
                        Inspect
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
            {companies.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        {c.name}
                      </p>
                      <p className="text-xs text-muted truncate">
                        {c.email}
                      </p>
                      {c.contactPerson ? (
                        <p className="text-xs text-muted truncate">
                          Contact: {c.contactPerson}
                          {c.contactPersonPhone ? ` · ${c.contactPersonPhone}` : ""}
                        </p>
                      ) : null}
                    </div>
                    <Badge dot tone={c.isVerified ? "success" : "neutral"}>
                      {c.isVerified ? "Verified" : "Unverified"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted tabular-nums">
                    {c.totalStudents} students · {c.activeInternships} active ·{" "}
                    {c.completedInternships} done
                  </p>
                  <div className="pt-1">
                    <Link
                      href={`/admin/companies/${c.id}`}
                      className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-white px-3 font-heading text-xs font-bold text-[#7C3AED] hover:bg-[#FBBF24] hover:text-[#1E293B] transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Inspect Company
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
