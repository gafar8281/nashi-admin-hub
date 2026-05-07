import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Announcement, AttendanceRecord, Employee } from "@/types";
import { seedAnnouncements, seedAttendance, seedEmployees } from "@/data/seed";

interface DataState {
  employees: Employee[];
  attendance: AttendanceRecord[];
  announcements: Announcement[];
  addEmployee: (e: Omit<Employee, "id" | "achieved">) => void;
  updateEmployee: (id: string, e: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  addAnnouncement: (a: Omit<Announcement, "id">) => void;
  updateAnnouncement: (id: string, a: Partial<Announcement>) => void;
  deleteAnnouncement: (id: string) => void;
}

const DataContext = createContext<DataState | null>(null);
const STORAGE_KEY = "nashi.data.v1";

interface Persisted {
  employees: Employee[];
  attendance: AttendanceRecord[];
  announcements: Announcement[];
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(seedEmployees);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(seedAttendance);
  const [announcements, setAnnouncements] = useState<Announcement[]>(seedAnnouncements);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const p = JSON.parse(raw) as Persisted;
        if (p.employees) setEmployees(p.employees);
        if (p.attendance) setAttendance(p.attendance);
        if (p.announcements) setAnnouncements(p.announcements);
      } catch {}
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ employees, attendance, announcements }),
    );
  }, [employees, attendance, announcements, hydrated]);

  const nextEmployeeId = () => {
    const n = employees.reduce((m, e) => {
      const num = parseInt(e.id.replace(/\D/g, ""), 10);
      return Number.isFinite(num) && num > m ? num : m;
    }, 0);
    return `NG-${String(n + 1).padStart(3, "0")}`;
  };

  const addEmployee: DataState["addEmployee"] = (e) => {
    setEmployees((prev) => [...prev, { ...e, id: nextEmployeeId(), achieved: 0 }]);
  };
  const updateEmployee: DataState["updateEmployee"] = (id, e) => {
    setEmployees((prev) => prev.map((x) => (x.id === id ? { ...x, ...e } : x)));
  };
  const deleteEmployee: DataState["deleteEmployee"] = (id) => {
    setEmployees((prev) => prev.filter((x) => x.id !== id));
  };

  const addAnnouncement: DataState["addAnnouncement"] = (a) => {
    setAnnouncements((prev) => [{ ...a, id: `ANN-${Date.now()}` }, ...prev]);
  };
  const updateAnnouncement: DataState["updateAnnouncement"] = (id, a) => {
    setAnnouncements((prev) => prev.map((x) => (x.id === id ? { ...x, ...a } : x)));
  };
  const deleteAnnouncement: DataState["deleteAnnouncement"] = (id) => {
    setAnnouncements((prev) => prev.filter((x) => x.id !== id));
  };

  return (
    <DataContext.Provider
      value={{
        employees,
        attendance,
        announcements,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
