import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { BRANCHES, TARGET_UNITS, type Branch, type Employee, type TargetUnit } from "@/types";

const branchEnum = z.enum(BRANCHES as unknown as [Branch, ...Branch[]]);
const targetUnitEnum = z.enum(TARGET_UNITS as unknown as [TargetUnit, ...TargetUnit[]]);

const schema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  jobTitle: z.string().trim().min(2, "Job title is required").max(60),
  branch: branchEnum,
  monthlyTarget: z.number().min(0, "Must be ≥ 0").max(10_000_000),
  targetUnit: targetUnitEnum,
  achieved: z.number().min(0, "Must be ≥ 0"),
  email: z.string().trim().email("Invalid email").max(120).optional().or(z.literal("")),
  contact: z.string().trim().min(5, "Contact is required").max(30).optional().or(z.literal("")),
  password: z.string().min(4, "At least 4 characters").max(60),
});

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  employee?: Employee | null;
  onSubmit: (data: Omit<Employee, "id">) => void;
}

const empty = {
  name: "",
  jobTitle: "Salesman",
  branch: "H1" as Branch,
  monthlyTarget: 180000,
  targetUnit: "SAR" as TargetUnit,
  achieved: 0,
  email: "",
  contact: "",
  password: "",
};

export function EmployeeFormModal({ open, onOpenChange, employee, onSubmit }: Props) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const isEdit = !!employee;

  useEffect(() => {
    if (open) {
      setForm(
        employee
          ? {
            name: employee.name,
            jobTitle: employee.jobTitle,
            branch: employee.branch,
            monthlyTarget: employee.monthlyTarget,
            targetUnit: employee.targetUnit,
            achieved: employee.achieved,
            email: employee.email,
            contact: employee.contact,
            password: employee.password,
          }
          : empty,
      );
      setErrors({});
    }
  }, [open, employee]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const map: Record<string, string> = {};
      parsed.error.issues.forEach((i) => { map[i.path[0] as string] = i.message; });
      setErrors(map);
      return;
    }
    setErrors({});
    setConfirmOpen(true);
  };

  const confirm = () => {
    onSubmit(form);
    setConfirmOpen(false);
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit employee" : "Add employee"}</DialogTitle>
            <DialogDescription>
              {isEdit ? "Update this team member's details." : "Add a new salesman to the roster."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="jobTitle">Job title</Label>
              <Input id="jobTitle" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
              {errors.jobTitle && <p className="text-xs text-destructive">{errors.jobTitle}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Branch</Label>
              <Select value={form.branch} onValueChange={(v) => setForm({ ...form, branch: v as Branch })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {BRANCHES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="target">Monthly target ({form.targetUnit})</Label>
              <Input
                id="target"
                type="number"
                value={form.monthlyTarget}
                onChange={(e) => setForm({ ...form, monthlyTarget: Number(e.target.value) })}
              />
              {errors.monthlyTarget && <p className="text-xs text-destructive">{errors.monthlyTarget}</p>}
              <div className="space-y-1.5 pt-1">
                <Label>Target unit</Label>
                <Select
                  value={form.targetUnit}
                  onValueChange={(v) => setForm({ ...form, targetUnit: v as TargetUnit })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TARGET_UNITS.map((u) => (
                      <SelectItem key={u} value={u}>{u}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.targetUnit && <p className="text-xs text-destructive">{errors.targetUnit}</p>}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="achieved">Achieved ({form.targetUnit})</Label>
              <Input
                id="achieved"
                type="number"
                value={form.achieved}
                onChange={(e) => setForm({ ...form, achieved: Number(e.target.value) })}
              />
              {errors.achieved && <p className="text-xs text-destructive">{errors.achieved}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact">Contact</Label>
              <Input id="contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
              {errors.contact && <p className="text-xs text-destructive">{errors.contact}</p>}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
            </div>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">{isEdit ? "Save changes" : "Add employee"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={isEdit ? "Save changes?" : "Add this employee?"}
        description={isEdit ? "These changes will be applied immediately." : "A new employee record will be created."}
        confirmLabel={isEdit ? "Save" : "Add"}
        onConfirm={confirm}
      />
    </>
  );
}
