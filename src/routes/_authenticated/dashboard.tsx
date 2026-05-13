import { createFileRoute } from "@tanstack/react-router";
import { Award, Building2, CheckCircle2, Megaphone, TrendingUp, Users } from "lucide-react";
import { useMemo } from "react";
import { useData } from "@/context/DataContext";
import { StatCard } from "@/components/shared/StatCard";
import { BRANCHES } from "@/types";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const {
    employees,
    employeesLoading,
    employeesError,
    attendance,
    attendanceLoading,
    announcements,
  } = useData();

  const today = new Date().toISOString().slice(0, 10);
  const presentToday = attendance.filter((a) => a.date === today && a.status !== "Absent").length;

  const branchData = useMemo(
    () =>
      BRANCHES.map((b) => {
        const inBranch = employees.filter((e) => e.branch === b);
        const target = inBranch.reduce((s, e) => s + e.monthlyTarget, 0);
        const achieved = inBranch.reduce((s, e) => s + e.achieved, 0);
        return { branch: b, target, achieved };
      }),
    [employees],
  );

  const totalTarget = employees.reduce((s, e) => s + e.monthlyTarget, 0);
  const totalAchieved = employees.reduce((s, e) => s + e.achieved, 0);
  const achievementPct = totalTarget ? Math.round((totalAchieved / totalTarget) * 100) : 0;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl">Good day at Nashi Gold</h2>
        <p className="text-muted-foreground mt-1">
          A snapshot of your team, their performance, and the latest news.
        </p>
        {employeesLoading && (
          <p className="text-sm text-muted-foreground mt-2">Loading employee data…</p>
        )}
        {employeesError && (
          <p className="text-sm text-destructive mt-2" role="alert">
            {employeesError}
          </p>
        )}
        {attendanceLoading && (
          <p className="text-sm text-muted-foreground mt-2">Loading attendance…</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Employees" value={employees.length} icon={Users} />
        <StatCard
          label="Present Today"
          value={attendanceLoading ? "—" : presentToday}
          icon={CheckCircle2}
          accent="success"
          hint={
            attendanceLoading ? "Loading attendance…" : `out of ${employees.length}`
          }
        />
        <StatCard label="Branches" value={BRANCHES.length} icon={Building2} accent="warning" />
        <StatCard
          label="Target Achievement"
          value={`${achievementPct}%`}
          icon={TrendingUp}
          accent="primary"
          hint={`SAR ${totalAchieved.toLocaleString()} / ${totalTarget.toLocaleString()}`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display text-xl">Branch performance</h3>
              <p className="text-sm text-muted-foreground">Monthly target vs achieved (SAR)</p>
            </div>
            <Award className="h-5 w-5 text-primary" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchData} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="branch" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickFormatter={(v) => `${v / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                  }}
                  formatter={(v: number) => `SAR ${v.toLocaleString()}`}
                />
                <Legend />
                <Bar dataKey="target" fill="var(--chart-3)" name="Target" radius={[6, 6, 0, 0]} />
                <Bar
                  dataKey="achieved"
                  fill="var(--chart-1)"
                  name="Achieved"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-xl">Announcements</h3>
            <Megaphone className="h-5 w-5 text-primary" />
          </div>
          <ul className="space-y-4">
            {announcements.slice(0, 4).map((a) => (
              <li key={a.id} className="border-l-2 border-primary pl-3">
                <div className="text-xs text-muted-foreground">{a.date}</div>
                <div className="font-medium">{a.heading}</div>
                <p className="text-sm text-muted-foreground line-clamp-2">{a.content}</p>
              </li>
            ))}
            {announcements.length === 0 && (
              <li className="text-sm text-muted-foreground">No announcements yet.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
