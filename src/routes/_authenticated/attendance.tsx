import { createFileRoute } from "@tanstack/react-router";
import { CalendarIcon, Download, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useData } from "@/context/DataContext";
import { BRANCHES } from "@/types";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/attendance")({
  component: AttendancePage,
});

function statusVariant(s: string): "default" | "secondary" | "destructive" | "outline" {
  if (s === "Present") return "default";
  if (s === "Late") return "outline";
  return "destructive";
}

function AttendancePage() {
  const { attendance, employees } = useData();
  const [date, setDate] = useState<string>("");
  const [employeeId, setEmployeeId] = useState("all");
  const [branch, setBranch] = useState("all");
  const [search, setSearch] = useState("");

  const empMap = useMemo(() => Object.fromEntries(employees.map((e) => [e.id, e])), [employees]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attendance
      .filter((r) => {
        const emp = empMap[r.employeeId];
        if (!emp) return false;
        if (date && r.date !== date) return false;
        if (employeeId !== "all" && r.employeeId !== employeeId) return false;
        if (branch !== "all" && emp.branch !== branch) return false;
        if (q && !emp.name.toLowerCase().includes(q) && !r.employeeId.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.employeeId.localeCompare(b.employeeId)));
  }, [attendance, empMap, date, employeeId, branch, search]);

  const exportCsv = () => {
    const header = ["Employee ID", "Name", "Branch", "Date", "Check In", "Check Out", "Status"];
    const lines = [header.join(",")];
    rows.forEach((r) => {
      const e = empMap[r.employeeId];
      lines.push([r.employeeId, e?.name ?? "", e?.branch ?? "", r.date, r.checkIn ?? "", r.checkOut ?? "", r.status].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Attendance exported");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl">Attendance</h2>
          <p className="text-muted-foreground mt-1">Daily check-in records across all branches.</p>
        </div>
        <Button variant="outline" onClick={exportCsv}>
          <Download className="h-4 w-4" />Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by name or ID" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="relative">
          <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input type="date" className="pl-9" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <Select value={employeeId} onValueChange={setEmployeeId}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All employees</SelectItem>
            {employees.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={branch} onValueChange={setBranch}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All branches</SelectItem>
            {BRANCHES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="border border-border rounded-xl bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Employee ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Check-in</TableHead>
                <TableHead>Check-out</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-12">No attendance records match.</TableCell></TableRow>
              ) : rows.map((r) => {
                const e = empMap[r.employeeId];
                return (
                  <TableRow key={r.id}>
                    <TableCell>{r.date}</TableCell>
                    <TableCell className="font-mono text-xs">{r.employeeId}</TableCell>
                    <TableCell className="font-medium">{e?.name}</TableCell>
                    <TableCell className="text-muted-foreground">{e?.branch}</TableCell>
                    <TableCell>{r.checkIn ?? "—"}</TableCell>
                    <TableCell>{r.checkOut ?? "—"}</TableCell>
                    <TableCell><Badge variant={statusVariant(r.status)}>{r.status}</Badge></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
