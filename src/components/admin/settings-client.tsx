"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Shield,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  EnterpriseTable,
  EnterpriseTableHead,
  EnterpriseTableRow,
} from "@/components/ui/table";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  adminProfile: {
    employeeCode: string | null;
    department: string | null;
    designation: string | null;
  } | null;
}

export function AdminSettingsClient({
  currentUserRole,
}: {
  currentUserRole: string;
}) {
  const isSuperAdmin = currentUserRole === "SUPER_ADMIN";
  const [loading, setLoading] = useState(true);

  const [savedSettings, setSavedSettings] = useState({
    collegeName: "",
    weeklyReportDeadlineDay: "Sunday",
    allowStudentSelfRegistration: true,
  });

  const [collegeName, setCollegeName] = useState("");
  const [weeklyReportDeadlineDay, setWeeklyReportDeadlineDay] =
    useState("Sunday");
  const [allowSelfReg, setAllowSelfReg] = useState(true);
  const [adminUsers, setAdminUsers] = useState<AdminUserRow[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"ADMIN" | "SUPER_ADMIN">("ADMIN");
  const [newDept, setNewDept] = useState("");
  const [newEmpCode, setNewEmpCode] = useState("");
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.settings) {
          setSavedSettings(data.settings);
          setCollegeName(data.settings.collegeName);
          setWeeklyReportDeadlineDay(data.settings.weeklyReportDeadlineDay);
          setAllowSelfReg(data.settings.allowStudentSelfRegistration);
        }
        setAdminUsers(data.adminUsers ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const hasUnsavedConfig =
    collegeName !== savedSettings.collegeName ||
    weeklyReportDeadlineDay !== savedSettings.weeklyReportDeadlineDay ||
    allowSelfReg !== savedSettings.allowStudentSelfRegistration;

  const resetSettingsForm = () => {
    setCollegeName(savedSettings.collegeName);
    setWeeklyReportDeadlineDay(savedSettings.weeklyReportDeadlineDay);
    setAllowSelfReg(savedSettings.allowStudentSelfRegistration);
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collegeName,
          weeklyReportDeadlineDay,
          allowStudentSelfRegistration: allowSelfReg,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to save settings.");
        return;
      }
      setSavedSettings({
        collegeName,
        weeklyReportDeadlineDay,
        allowStudentSelfRegistration: allowSelfReg,
      });
      toast.success("College configuration updated.");
    } finally {
      setSavingSettings(false);
    }
  };

  const createAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingAdmin(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          password: newPassword,
          role: newRole,
          department: newDept,
          employeeCode: newEmpCode,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        user?: { id: string; name: string; email: string; role: string };
        error?: string;
      };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to create admin account.");
        return;
      }
      toast.success("Administrative account provisioned.");
      if (data.user) {
        setAdminUsers((prev) => [
          ...prev,
          {
            id: data.user!.id,
            name: data.user!.name,
            email: data.user!.email,
            role: data.user!.role,
            isActive: true,
            adminProfile: {
              employeeCode: newEmpCode || null,
              department: newDept || null,
              designation: null,
            },
          },
        ]);
      }
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setNewDept("");
      setNewEmpCode("");
    } finally {
      setCreatingAdmin(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-20 w-full" />
        <div className="grid gap-5 lg:grid-cols-2">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
            System Settings &amp; Staff Accounts
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Configure institutional policies, weekly reporting defaults, and
            administrative access.
          </p>
        </div>
        <Badge dot tone={isSuperAdmin ? "info" : "neutral"}>
          {isSuperAdmin ? "Super Admin Write Access" : "Read-Only View"}
        </Badge>
      </div>

      {/* Balanced 2-Column Configuration & Provisioning Grid */}
      <div
        className={
          isSuperAdmin
            ? "grid gap-5 lg:grid-cols-2 items-stretch"
            : "grid gap-5"
        }
      >
        {/* College Configuration Card */}
        <Card className="h-full flex flex-col">
          <CardHeader className="flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border-2 border-[#1E293B] bg-[#8B5CF6] text-white">
                <Building2 className="h-4 w-4" strokeWidth={2.5} />
              </span>
              <div>
                <CardTitle>College Configuration</CardTitle>
                <CardDescription>
                  Institutional preferences across all portals
                </CardDescription>
              </div>
            </div>
            {!isSuperAdmin ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-hairline bg-subtle px-2 py-1 text-[11px] text-muted">
                <Lock className="h-3 w-3 text-[#DC3545]" />
                Read-only
              </span>
            ) : null}
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <form
              onSubmit={saveSettings}
              className="flex-1 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="collegeName">
                    College / Internship Cell Name
                  </Label>
                  <Input
                    id="collegeName"
                    disabled={!isSuperAdmin}
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="deadlineDay">
                      Weekly Report Deadline Day
                    </Label>
                    <Select
                      id="deadlineDay"
                      disabled={!isSuperAdmin}
                      value={weeklyReportDeadlineDay}
                      onChange={(e) =>
                        setWeeklyReportDeadlineDay(e.target.value)
                      }
                    >
                      <option value="Friday">Friday</option>
                      <option value="Saturday">Saturday</option>
                      <option value="Sunday">Sunday</option>
                      <option value="Monday">Monday</option>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="selfReg">Student Self-Registration</Label>
                    <Select
                      id="selfReg"
                      disabled={!isSuperAdmin}
                      value={allowSelfReg ? "true" : "false"}
                      onChange={(e) =>
                        setAllowSelfReg(e.target.value === "true")
                      }
                    >
                      <option value="true">Enabled</option>
                      <option value="false">Disabled</option>
                    </Select>
                  </div>
                </div>
              </div>

              {isSuperAdmin ? (
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-hairline pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!hasUnsavedConfig || savingSettings}
                    onClick={resetSettingsForm}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Cancel Changes
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!hasUnsavedConfig || savingSettings}
                  >
                    {savingSettings ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    Save Configuration
                  </Button>
                </div>
              ) : null}
            </form>
          </CardContent>
        </Card>

        {/* Provision Staff Account Card (Super Admin) */}
        {isSuperAdmin ? (
          <Card className="h-full flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border-2 border-[#1E293B] bg-[#F472B6] text-[#1E293B]">
                  <Shield className="h-4 w-4" strokeWidth={2.5} />
                </span>
                <div>
                  <CardTitle>Provision Staff Account</CardTitle>
                  <CardDescription>
                    Add faculty coordinators or super administrators
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <form
                onSubmit={createAdmin}
                className="flex-1 flex flex-col justify-between space-y-4"
              >
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="staffName">Full Name</Label>
                    <Input
                      id="staffName"
                      placeholder="e.g. Prof. Riya Kulkarni"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="staffEmail">Institutional Email</Label>
                    <Input
                      id="staffEmail"
                      type="email"
                      placeholder="faculty@college.edu"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="staffPassword">Initial Password</Label>
                    <PasswordInput
                      id="staffPassword"
                      placeholder="8+ chars (letters & numbers)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="staffRole">Role Permission</Label>
                    <Select
                      id="staffRole"
                      value={newRole}
                      onChange={(e) =>
                        setNewRole(e.target.value as "ADMIN" | "SUPER_ADMIN")
                      }
                    >
                      <option value="ADMIN">Admin (Faculty Coordinator)</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="staffDept">Department (Optional)</Label>
                    <Input
                      id="staffDept"
                      placeholder="e.g. Computer Engineering"
                      value={newDept}
                      onChange={(e) => setNewDept(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="staffEmpCode">Employee Code (Optional)</Label>
                    <Input
                      id="staffEmpCode"
                      placeholder="e.g. FAC-042"
                      value={newEmpCode}
                      onChange={(e) => setNewEmpCode(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex justify-end border-t border-hairline pt-4">
                  <Button type="submit" size="sm" disabled={creatingAdmin}>
                    {creatingAdmin ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    Add Staff Account
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Administrative Staff Directory */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-subtle border border-hairline text-ink">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <CardTitle>Administrative Staff Directory</CardTitle>
              <CardDescription>
                {adminUsers.length} active faculty &amp; administrative accounts
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <EnterpriseTable>
            <EnterpriseTableHead>
              <tr>
                <th className="px-4 py-2.5">Staff Member</th>
                <th className="px-4 py-2.5">Department</th>
                <th className="px-4 py-2.5">Employee Code</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5 text-right">Status</th>
              </tr>
            </EnterpriseTableHead>
            <tbody>
              {adminUsers.map((u) => (
                <EnterpriseTableRow key={u.id}>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border-2 border-[#1E293B] bg-[#7C3AED] font-heading text-xs font-bold text-white">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-ink truncate">
                          {u.name}
                        </p>
                        <p className="text-xs text-muted truncate">
                          {u.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-muted">
                    {u.adminProfile?.department ?? "—"}
                  </td>
                  <td className="px-4 py-2.5 text-xs font-mono text-ink">
                    {u.adminProfile?.employeeCode ?? "—"}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge
                      dot
                      tone={u.role === "SUPER_ADMIN" ? "info" : "neutral"}
                    >
                      {u.role === "SUPER_ADMIN" ? "Super Admin" : "Admin"}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <Badge dot tone={u.isActive ? "success" : "danger"}>
                      {u.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                </EnterpriseTableRow>
              ))}
            </tbody>
          </EnterpriseTable>
        </CardContent>
      </Card>
    </div>
  );
}
