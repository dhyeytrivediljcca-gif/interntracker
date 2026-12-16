"use client";

import { useState } from "react";
import { CalendarDays, CheckCircle2, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { formatDate } from "@/lib/utils/format";

interface AcademicYearView {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  isDefault: boolean;
  semesters: Array<{
    id: string;
    name: string;
    number: number;
    isActive: boolean;
  }>;
}

export function AcademicYearsClient({
  initialYears,
}: {
  initialYears: AcademicYearView[];
}) {
  const [years] = useState(initialYears);
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [creating, setCreating] = useState(false);

  const [semYearId, setSemYearId] = useState(initialYears[0]?.id ?? "");
  const [semName, setSemName] = useState("");
  const [semNumber, setSemNumber] = useState("6");

  const createYear = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/academic-years", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          startDate,
          endDate,
          isActive: false,
          isDefault: false,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to create academic year.");
        return;
      }
      toast.success(`Academic year ${name} created.`);
      window.location.reload();
    } finally {
      setCreating(false);
    }
  };

  const setDefaultYear = async (id: string) => {
    const res = await fetch(`/api/admin/academic-years/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: true, isDefault: true }),
    });
    if (res.ok) {
      toast.success("Default academic year updated.");
      window.location.reload();
    } else {
      toast.error("Failed to update academic year.");
    }
  };

  const addSemester = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/semesters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        academicYearId: semYearId,
        name: semName,
        number: Number(semNumber),
        isActive: true,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to add semester.");
      return;
    }
    toast.success("Semester added.");
    window.location.reload();
  };

  const toggleSemester = async (id: string, isActive: boolean) => {
    const res = await fetch("/api/admin/semesters", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }),
    });
    if (res.ok) {
      window.location.reload();
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
          Academic Year &amp; Semester Management
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Configure current and future academic years and semesters without code
          changes.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 items-stretch">
        <Card className="h-full flex flex-col">
          <CardHeader>
            <CardTitle>Add Future Academic Year</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <form onSubmit={createYear} className="flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="yearName">Academic Year Name</Label>
                <Input
                  id="yearName"
                  placeholder="e.g. 2027-2028"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="yearStart">Start Date</Label>
                  <Input
                    id="yearStart"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="yearEnd">End Date</Label>
                  <Input
                    id="yearEnd"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button type="submit" disabled={creating}>
                {creating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Create Academic Year
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="h-full flex flex-col">
          <CardHeader>
            <CardTitle>Add Semester</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <form onSubmit={addSemester} className="flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="semYear">Academic Year</Label>
                <Select
                  id="semYear"
                  value={semYearId}
                  onChange={(e) => setSemYearId(e.target.value)}
                >
                  {years.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="semName">Semester Label</Label>
                  <Input
                    id="semName"
                    placeholder="e.g. Semester 5"
                    value={semName}
                    onChange={(e) => setSemName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="semNumber">Semester Number</Label>
                  <Input
                    id="semNumber"
                    type="number"
                    min="1"
                    max="12"
                    value={semNumber}
                    onChange={(e) => setSemNumber(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button type="submit" variant="outline">
                <Plus className="h-4 w-4" />
                Add Semester
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {years.map((y) => (
          <Card key={y.id}>
            <CardHeader className="flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <CalendarDays className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
                <div>
                  <CardTitle className="text-base">{y.name}</CardTitle>
                  <p className="text-xs text-muted tabular-nums">
                    {formatDate(y.startDate)} – {formatDate(y.endDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {y.isDefault ? (
                  <Badge tone="success">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Default &amp; Active
                  </Badge>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setDefaultYear(y.id)}
                  >
                    Set Active Default
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {y.semesters.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleSemester(s.id, s.isActive)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    s.isActive
                      ? "border-[#BBF7D0] bg-[#ECFDF5] text-[#16A36A] dark:border-[#22C55E]/30 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]"
                      : "border-hairline bg-subtle text-muted hover:text-ink"
                  }`}
                >
                  {s.name} ({s.isActive ? "Active" : "Inactive"})
                </button>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
