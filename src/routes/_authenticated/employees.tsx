import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Progress } from "@/components/ui/progress";
import { useData } from "@/context/DataContext";
import { BRANCHES, type Employee } from "@/types";
import { EmployeeFormModal } from "@/components/employees/EmployeeFormModal";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/employees")({
  component: EmployeesPage,
});

function EmployeesPage() {
  const {
    employees,
    employeesLoading,
    employeesError,
    addEmployee,
    updateEmployee,
    deleteEmployee,
  } = useData();
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState<string>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      if (branch !== "all" && e.branch !== branch) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.jobTitle.toLowerCase().includes(q)
      );
    });
  }, [employees, search, branch]);

  const onSubmit = async (data: Omit<Employee, "id">) => {
    try {
      if (editing) {
        await updateEmployee(editing.id, data);
        toast.success("Employee updated");
      } else {
        const { achieved: _achieved, ...rest } = data;
        await addEmployee(rest);
        toast.success("Employee added");
      }
      setEditing(null);
    } catch {
      /* errors toasted in DataContext */
    }
  };

  const onDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteEmployee(deleteId);
      toast.success("Employee removed");
      setDeleteId(null);
    } catch {
      /* errors toasted in DataContext */
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl">Employees</h2>
          <p className="text-muted-foreground mt-1">
            {employeesLoading
              ? "Loading team roster…"
              : `${employees.length} team members across ${BRANCHES.length} branches.`}
          </p>
          {employeesError && (
            <p className="text-sm text-destructive mt-2" role="alert">
              {employeesError}
            </p>
          )}
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add employee
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name, email, ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={branch} onValueChange={setBranch}>
          <SelectTrigger className="sm:w-48">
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

      {employeesLoading ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Loading employees…
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No employees match"
          description="Try clearing filters or add a new employee."
        />
      ) : (
        <div className="border border-border rounded-xl bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Job title</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Target progress</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((e) => {
                  const pct = e.monthlyTarget
                    ? Math.min(100, Math.round((e.achieved / e.monthlyTarget) * 100))
                    : 0;
                  return (
                    <TableRow key={e.id}>
                      <TableCell className="font-mono text-xs">{e.id}</TableCell>
                      <TableCell className="font-medium">{e.name}</TableCell>
                      <TableCell className="text-muted-foreground">{e.jobTitle}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{e.branch}</Badge>
                      </TableCell>
                      <TableCell className="min-w-[180px]">
                        <div className="flex items-center gap-2">
                          <Progress value={pct} className="h-2 flex-1" />
                          <span className="text-xs text-muted-foreground w-9">{pct}%</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-1">
                          {e.targetUnit} {e.achieved.toLocaleString()} / {e.monthlyTarget.toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{e.email}</TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {e.contact}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              setEditing(e);
                              setFormOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => setDeleteId(e.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <EmployeeFormModal
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditing(null);
        }}
        employee={editing}
        onSubmit={onSubmit}
      />

      <ConfirmationModal
        open={!!deleteId}
        onOpenChange={(o) => {
          if (!o) setDeleteId(null);
        }}
        title="Remove employee?"
        description="This will permanently delete the employee record. This action cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={onDelete}
      />
    </div>
  );
}
