import { createFileRoute } from "@tanstack/react-router";
import { CalendarIcon, Download, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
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

const PAGE_SIZE = 100;

/** Page indices for pagination control: sorted unique pages with ellipses for gaps. */
function pageNumberSlots(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 1) return [1];
  if (total <= 9) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const set = new Set<number>([1, total, current]);
  for (let p = current - 2; p <= current + 2; p++) {
    if (p >= 1 && p <= total) set.add(p);
  }
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | "ellipsis")[] = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i]! - sorted[i - 1]! > 1) {
      out.push("ellipsis");
    }
    out.push(sorted[i]!);
  }
  return out;
}

function AttendancePage() {
  const {
    attendance,
    attendanceLoading,
    attendanceError,
    employees,
    employeesLoading,
    employeesError,
  } = useData();
  const [date, setDate] = useState<string>("");
  const [employeeId, setEmployeeId] = useState("all");
  const [branch, setBranch] = useState("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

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
        if (q && !emp.name.toLowerCase().includes(q) && !r.employeeId.toLowerCase().includes(q))
          return false;
        return true;
      })
      .sort((a, b) =>
        a.date < b.date ? 1 : a.date > b.date ? -1 : a.employeeId.localeCompare(b.employeeId),
      );
  }, [attendance, empMap, date, employeeId, branch, search]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(rows.length / PAGE_SIZE)), [rows.length]);

  useEffect(() => {
    setCurrentPage(1);
  }, [date, employeeId, branch, search]);

  useEffect(() => {
    setCurrentPage((p) => Math.min(p, totalPages));
  }, [totalPages]);

  const paginatedRows = useMemo(
    () => rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [rows, currentPage],
  );

  const pageSlots = useMemo(
    () => pageNumberSlots(currentPage, totalPages),
    [currentPage, totalPages],
  );

  const rangeStart = rows.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, rows.length);

  const exportCsv = () => {
    const header = ["Employee ID", "Name", "Branch", "Date", "Check In", "Check Out", "Status"];
    const lines = [header.join(",")];
    rows.forEach((r) => {
      const e = empMap[r.employeeId];
      lines.push(
        [
          r.employeeId,
          e?.name ?? "",
          e?.branch ?? "",
          r.date,
          r.checkIn ?? "",
          r.checkOut ?? "",
          r.status,
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(","),
      );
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
          <p className="text-muted-foreground mt-1">
            {employeesLoading || attendanceLoading
              ? "Loading employee names and attendance…"
              : "Daily check-in records across all branches."}
          </p>
          {employeesError && (
            <p className="text-sm text-destructive mt-2" role="alert">
              {employeesError}
            </p>
          )}
          {attendanceError && (
            <p className="text-sm text-destructive mt-2" role="alert">
              {attendanceError}
            </p>
          )}
        </div>
        <Button variant="outline" onClick={exportCsv}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name or ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            type="date"
            className="pl-9"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <Select value={employeeId} onValueChange={setEmployeeId}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All employees</SelectItem>
            {employees.map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={branch} onValueChange={setBranch}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All branches</SelectItem>
            {BRANCHES.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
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
              {attendanceLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                    Loading attendance…
                  </TableCell>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                    No attendance records match.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedRows.map((r) => {
                  const e = empMap[r.employeeId];
                  return (
                    <TableRow key={r.id}>
                      <TableCell>{r.date}</TableCell>
                      <TableCell className="font-mono text-xs">{r.employeeId}</TableCell>
                      <TableCell className="font-medium">{e?.name}</TableCell>
                      <TableCell className="text-muted-foreground">{e?.branch}</TableCell>
                      <TableCell>{r.checkIn ?? "—"}</TableCell>
                      <TableCell>{r.checkOut ?? "—"}</TableCell>
                      <TableCell>
                        <Badge variant={statusVariant(r.status)}>{r.status}</Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
        {!attendanceLoading && rows.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-border bg-muted/30">
            <p className="text-sm text-muted-foreground tabular-nums">
              Showing {rangeStart}–{rangeEnd} of {rows.length}
            </p>
            {rows.length > PAGE_SIZE && (
              <Pagination>
                <PaginationContent className="flex-wrap justify-center sm:justify-end">
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      className={cn(currentPage <= 1 && "pointer-events-none opacity-50")}
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage > 1) setCurrentPage((p) => p - 1);
                      }}
                    />
                  </PaginationItem>
                  {pageSlots.map((slot, idx) =>
                    slot === "ellipsis" ? (
                      <PaginationItem key={`e-${idx}`}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    ) : (
                      <PaginationItem key={slot}>
                        <PaginationLink
                          href="#"
                          isActive={slot === currentPage}
                          onClick={(e) => {
                            e.preventDefault();
                            setCurrentPage(slot);
                          }}
                        >
                          {slot}
                        </PaginationLink>
                      </PaginationItem>
                    ),
                  )}
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      className={cn(currentPage >= totalPages && "pointer-events-none opacity-50")}
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage < totalPages) setCurrentPage((p) => p + 1);
                      }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
