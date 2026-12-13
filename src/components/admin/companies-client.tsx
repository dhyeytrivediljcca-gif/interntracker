"use client";

import { useEffect, useState } from "react";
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
  isVerified: boolean;
  internshipCount: number;
  totalStudents: number;
  activeInternships: number;
  completedInternships: number;
  pendingInternships: number;
}

export function CompaniesClient() {
  const [companies, setCompanies] = useState<CompanyDirectoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [verified, setVerified] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const p = new URLSearchParams();
      if (search.trim()) p.set("search", search.trim());
      if (verified) p.set("verified", verified);
      setLoading(true);
      fetch(`/api/admin/companies?${p.toString()}`)
        .then((r) => r.json())
        .then((d) => setCompanies(d.companies ?? []))
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(timer);
  }, [search, verified]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold text-[#172033]">
          Company Directory
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Centralized host organizations with live student and internship counts.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_2px_rgba(23,32,51,0.03)]">
        <div className="relative sm:col-span-2">
          <Search className="h-4 w-4 text-[#64748B] absolute left-3 top-2.5" />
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
        <Card>
          <CardContent className="p-0">
            <EnterpriseTable>
              <EnterpriseTableHead>
                <tr>
                  <th className="px-2.5 py-2 whitespace-nowrap">Company</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Contact</th>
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
                      <p className="font-medium text-[#172033] max-w-[160px] truncate" title={c.name}>
                        {c.name}
                      </p>
                      <p className="text-[11px] text-[#64748B] max-w-[160px] truncate" title={c.address}>
                        {c.address}
                      </p>
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-[#64748B]">
                      <p className="max-w-[160px] truncate" title={c.email}>{c.email}</p>
                      <p className="whitespace-nowrap">{c.phone}</p>
                    </td>
                    <td className="px-2.5 py-2 font-medium tabular-nums">
                      {c.internshipCount}
                    </td>
                    <td className="px-2.5 py-2 font-medium tabular-nums">
                      {c.totalStudents}
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-[#64748B] whitespace-nowrap">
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
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 text-[11px] font-medium text-[#2563EB] hover:bg-[#EFF6FF] transition-colors whitespace-nowrap"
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
      )}
    </div>
  );
}
