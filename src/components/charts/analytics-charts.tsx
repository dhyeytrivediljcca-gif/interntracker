"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface AnalyticsChartsData {
  paidVsUnpaid: Array<{ name: string; value: number; color: string }>;
  companyDistribution: Array<{
    name: string;
    students: number;
    internships: number;
  }>;
  semesterDistribution: Array<{ name: string; count: number }>;
  statusDistribution: Array<{ status: string; count: number }>;
  weeklySubmissionTrend: Array<{
    week: string;
    submitted: number;
    expected: number;
    rate: number;
  }>;
  stipendDistribution: Array<{ label: string; count: number }>;
}

const TOOLTIP_STYLE = {
  backgroundColor: "#FFFFFF",
  border: "1px solid #E5E7EB",
  borderRadius: "10px",
  boxShadow: "0 8px 24px -6px rgba(23, 32, 51, 0.12)",
  fontSize: "12px",
  color: "#172033",
};

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="h-[240px] flex items-center justify-center rounded-lg border border-dashed border-[#E5E7EB] bg-[#F8FAFC] text-xs text-[#64748B] px-4 text-center">
      {message}
    </div>
  );
}

export function AnalyticsChartsGrid({ data }: { data: AnalyticsChartsData }) {
  const hasPaidUnpaid = data.paidVsUnpaid.some((d) => d.value > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card interactive>
        <CardHeader>
          <CardTitle>Paid vs Unpaid Internships</CardTitle>
          <CardDescription>
            Compensation breakdown across filtered placements
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!hasPaidUnpaid ? (
            <EmptyChart message="No internship compensation records match the current filters." />
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.paidVsUnpaid}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={86}
                    paddingAngle={3}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {data.paidVsUnpaid.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card interactive>
        <CardHeader>
          <CardTitle>Internship Status Overview</CardTitle>
          <CardDescription>
            Applications grouped by verification stage
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.statusDistribution.length === 0 ? (
            <EmptyChart message="No internships recorded for the selected filters." />
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="status"
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    dataKey="count"
                    name="Internships"
                    fill="#2563EB"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card interactive>
        <CardHeader>
          <CardTitle>Company-Wise Student Distribution</CardTitle>
          <CardDescription>
            Top host organizations by confirmed student count
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.companyDistribution.length === 0 ? (
            <EmptyChart message="No company placements match the selected filters." />
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.companyDistribution}
                  layout="vertical"
                  margin={{ left: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={132}
                    tick={{ fontSize: 11, fill: "#172033" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    dataKey="students"
                    name="Students"
                    fill="#16A36A"
                    radius={[0, 6, 6, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card interactive>
        <CardHeader>
          <CardTitle>Semester-Wise Distribution</CardTitle>
          <CardDescription>
            Active internship counts across academic semesters
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.semesterDistribution.length === 0 ? (
            <EmptyChart message="No semester distribution data available." />
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.semesterDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    dataKey="count"
                    name="Internships"
                    fill="#2563EB"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card interactive>
        <CardHeader>
          <CardTitle>Weekly Report Compliance Rate (%)</CardTitle>
          <CardDescription>
            Percentage of expected weekly reports submitted per week
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.weeklySubmissionTrend.length === 0 ? (
            <EmptyChart message="No weekly reporting activity recorded yet." />
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.weeklySubmissionTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="week"
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    name="Compliance (%)"
                    stroke="#2563EB"
                    strokeWidth={2.25}
                    dot={{ r: 3.5, fill: "#2563EB", strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card interactive>
        <CardHeader>
          <CardTitle>Stipend Brackets</CardTitle>
          <CardDescription>
            Monthly stipend distribution across registered internships
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.stipendDistribution.every((d) => d.count === 0) ? (
            <EmptyChart message="No stipend records available." />
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.stipendDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: "#64748B" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    dataKey="count"
                    name="Internships"
                    fill="#172033"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
