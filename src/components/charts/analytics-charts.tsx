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
  border: "2px solid #1E293B",
  borderRadius: "12px",
  boxShadow: "4px 4px 0 #1E293B",
  fontSize: "12px",
  color: "#1E293B",
};

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="h-[240px] flex items-center justify-center rounded-lg border border-dashed border-hairline-strong bg-subtle text-xs text-muted px-4 text-center">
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
                    stroke="var(--bg-surface)"
                    strokeWidth={2}
                  >
                    {data.paidVsUnpaid.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={idx === 0 ? "#7C3AED" : "#F472B6"}
                      />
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
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="status"
                    tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                    axisLine={{ stroke: "var(--border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    dataKey="count"
                    name="Internships"
                    fill="#7C3AED"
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
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                    axisLine={{ stroke: "var(--border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={132}
                    tick={{ fontSize: 11, fill: "var(--text-primary)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    dataKey="students"
                    name="Students"
                    fill="#34D399"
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
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                    axisLine={{ stroke: "var(--border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    dataKey="count"
                    name="Internships"
                    fill="#F472B6"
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
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="week"
                    tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                    axisLine={{ stroke: "var(--border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    name="Compliance (%)"
                    stroke="#7C3AED"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#FBBF24", stroke: "#1E293B", strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: "#7C3AED" }}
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
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: "var(--text-secondary)" }}
                    axisLine={{ stroke: "var(--border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    dataKey="count"
                    name="Internships"
                    fill="var(--text-primary)"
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
