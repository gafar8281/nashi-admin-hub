// import {
//   addDoc,
//   collection,
//   deleteDoc,
//   doc,
//   onSnapshot,
//   setDoc,
//   updateDoc,
//   type DocumentReference,
// } from "firebase/firestore";
// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useRef,
//   useState,
//   type ReactNode,
// } from "react";
// import { toast } from "sonner";
// import type { Announcement, AttendanceRecord, Employee } from "@/types";
// import { seedAnnouncements, seedAttendance } from "@/data/seed";
// import { getDb, isFirebaseConfigured } from "@/lib/firebase";
// import {
//   ATTENDANCE_COLLECTION,
//   docToAttendance,
// } from "@/lib/attendanceFirestore";
// import {
//   ANNOUNCEMENTS_COLLECTION,
//   announcementDocumentPayload,
//   docToAnnouncement,
//   partialAnnouncementToFirestore,
// } from "@/lib/announcementsFirestore";
// import {
//   EMPLOYEES_COLLECTION,
//   docToEmployee,
//   employeeDocumentPayload,
//   partialEmployeeToFirestore,
// } from "@/lib/employeesFirestore";

// interface DataState {
//   employees: Employee[];
//   employeesLoading: boolean;
//   employeesError: string | null;
//   attendance: AttendanceRecord[];
//   attendanceLoading: boolean;
//   attendanceError: string | null;
//   announcements: Announcement[];
//   announcementsLoading: boolean;
//   announcementsError: string | null;
//   addEmployee: (e: Omit<Employee, "id" | "achieved">) => Promise<void>;
//   updateEmployee: (id: string, e: Partial<Employee>) => Promise<void>;
//   deleteEmployee: (id: string) => Promise<void>;
//   addAnnouncement: (a: Omit<Announcement, "id">) => Promise<void>;
//   updateAnnouncement: (id: string, a: Partial<Announcement>) => Promise<void>;
//   deleteAnnouncement: (id: string) => Promise<void>;
// }

// const DataContext = createContext<DataState | null>(null);
// const STORAGE_KEY = "nashi.data.v1";

// interface Persisted {
//   attendance?: AttendanceRecord[];
//   announcements?: Announcement[];
// }

// export function DataProvider({ children }: { children: ReactNode }) {
//   const [employees, setEmployees] = useState<Employee[]>([]);
//   const [employeesLoading, setEmployeesLoading] = useState(true);
//   const [employeesError, setEmployeesError] = useState<string | null>(null);
//   const [attendance, setAttendance] = useState<AttendanceRecord[]>(() =>
//     isFirebaseConfigured() ? [] : seedAttendance,
//   );
//   const [attendanceLoading, setAttendanceLoading] = useState(isFirebaseConfigured);
//   const [attendanceError, setAttendanceError] = useState<string | null>(null);
//   const [announcements, setAnnouncements] = useState<Announcement[]>(() =>
//     isFirebaseConfigured() ? [] : seedAnnouncements,
//   );
//   const [announcementsLoading, setAnnouncementsLoading] = useState(isFirebaseConfigured);
//   const [announcementsError, setAnnouncementsError] = useState<string | null>(null);
//   const [hydrated, setHydrated] = useState(false);
//   const employeeDocRefs = useRef<Map<string, DocumentReference>>(new Map());

//   useEffect(() => {
//     if (typeof window === "undefined") return;
//     const raw = window.localStorage.getItem(STORAGE_KEY);
//     if (raw) {
//       try {
//         const p = JSON.parse(raw) as Persisted;
//         if (!isFirebaseConfigured() && p.attendance) setAttendance(p.attendance);
//         if (!isFirebaseConfigured() && p.announcements) setAnnouncements(p.announcements);
//       } catch {
//         /* ignore corrupt storage */
//       }
//     }
//     setHydrated(true);
//   }, []);

//   useEffect(() => {
//     if (typeof window === "undefined") return;
//     if (!isFirebaseConfigured()) {
//       setEmployeesError("Firebase is not configured. Set VITE_FIREBASE_* environment variables.");
//       setEmployeesLoading(false);
//       return;
//     }

//     const db = getDb();
//     const col = collection(db, EMPLOYEES_COLLECTION);
//     const unsub = onSnapshot(
//       col,
//       (snapshot) => {
//         const refs = new Map<string, DocumentReference>();
//         const list: Employee[] = [];
//         snapshot.forEach((d) => {
//           const emp = docToEmployee(d);
//           refs.set(emp.id, d.ref);
//           list.push(emp);
//         });
//         employeeDocRefs.current = refs;
//         setEmployees(list);
//         setEmployeesLoading(false);
//         setEmployeesError(null);
//       },
//       (err) => {
//         console.error(err);
//         setEmployeesError(err.message || "Failed to load employees");
//         setEmployeesLoading(false);
//         toast.error("Could not sync employees from Firestore");
//       },
//     );
//     return () => unsub();
//   }, []);

//   useEffect(() => {
//     if (typeof window === "undefined") return;
//     if (!isFirebaseConfigured()) {
//       setAttendanceLoading(false);
//       return;
//     }

//     const db = getDb();
//     const col = collection(db, ATTENDANCE_COLLECTION);
//     const unsub = onSnapshot(
//       col,
//       (snapshot) => {
//         const list = snapshot.docs.map(docToAttendance);
//         list.sort((a, b) => {
//           if (a.date !== b.date) return a.date < b.date ? 1 : -1;
//           return a.employeeId.localeCompare(b.employeeId);
//         });
//         setAttendance(list);
//         setAttendanceLoading(false);
//         setAttendanceError(null);
//       },
//       (err) => {
//         console.error(err);
//         setAttendanceError(err.message || "Failed to load attendance");
//         setAttendanceLoading(false);
//         toast.error("Could not sync attendance from Firestore");
//       },
//     );
//     return () => unsub();
//   }, []);

//   useEffect(() => {
//     if (typeof window === "undefined") return;
//     if (!isFirebaseConfigured()) {
//       setAnnouncementsLoading(false);
//       return;
//     }

//     const db = getDb();
//     const col = collection(db, ANNOUNCEMENTS_COLLECTION);
//     const unsub = onSnapshot(
//       col,
//       (snapshot) => {
//         const list = snapshot.docs.map(docToAnnouncement);
//         list.sort((a, b) => {
//           if (a.date !== b.date) return a.date < b.date ? 1 : -1;
//           return a.id.localeCompare(b.id);
//         });
//         setAnnouncements(list);
//         setAnnouncementsLoading(false);
//         setAnnouncementsError(null);
//       },
//       (err) => {
//         console.error(err);
//         setAnnouncementsError(err.message || "Failed to load announcements");
//         setAnnouncementsLoading(false);
//         toast.error("Could not sync announcements from Firestore");
//       },
//     );
//     return () => unsub();
//   }, []);

//   useEffect(() => {
//     if (!hydrated) return;
//     try {
//       const payload = isFirebaseConfigured()
//         ? { announcements }
//         : { attendance, announcements };
//       window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
//     } catch {
//       /* quota or private mode */
//     }
//   }, [attendance, announcements, hydrated]);

//   const nextEmployeeId = useCallback(() => {
//     const n = employees.reduce((m, e) => {
//       const num = parseInt(e.id.replace(/\D/g, ""), 10);
//       return Number.isFinite(num) && num > m ? num : m;
//     }, 0);
//     return `NG-${String(n + 1).padStart(3, "0")}`;
//   }, [employees]);

//   const addEmployee: DataState["addEmployee"] = async (e) => {
//     if (!isFirebaseConfigured()) {
//       const msg = "Firebase is not configured";
//       toast.error(msg);
//       throw new Error(msg);
//     }
//     try {
//       const id = nextEmployeeId();
//       const full: Employee = { ...e, id, achieved: 0 };
//       await setDoc(doc(getDb(), EMPLOYEES_COLLECTION, id), employeeDocumentPayload(full));
//     } catch (err) {
//       const msg = err instanceof Error ? err.message : "Failed to add employee";
//       toast.error(msg);
//       throw err;
//     }
//   };

//   const updateEmployee: DataState["updateEmployee"] = async (id, patch) => {
//     if (!isFirebaseConfigured()) {
//       const msg = "Firebase is not configured";
//       toast.error(msg);
//       throw new Error(msg);
//     }
//     const ref = employeeDocRefs.current.get(id);
//     if (!ref) {
//       toast.error("Employee not found");
//       throw new Error("Employee not found");
//     }
//     try {
//       const payload = partialEmployeeToFirestore(patch);
//       if (Object.keys(payload).length > 0) {
//         await updateDoc(ref, payload);
//       }
//     } catch (err) {
//       const msg = err instanceof Error ? err.message : "Failed to update employee";
//       toast.error(msg);
//       throw err;
//     }
//   };

//   const deleteEmployee: DataState["deleteEmployee"] = async (id) => {
//     if (!isFirebaseConfigured()) {
//       const msg = "Firebase is not configured";
//       toast.error(msg);
//       throw new Error(msg);
//     }
//     const ref = employeeDocRefs.current.get(id);
//     if (!ref) {
//       toast.error("Employee not found");
//       throw new Error("Employee not found");
//     }
//     try {
//       await deleteDoc(ref);
//     } catch (err) {
//       const msg = err instanceof Error ? err.message : "Failed to delete employee";
//       toast.error(msg);
//       throw err;
//     }
//   };

//   const addAnnouncement: DataState["addAnnouncement"] = async (a) => {
//     if (!isFirebaseConfigured()) {
//       setAnnouncements((prev) => [{ ...a, id: `ANN-${Date.now()}` }, ...prev]);
//       return;
//     }
//     try {
//       await addDoc(collection(getDb(), ANNOUNCEMENTS_COLLECTION), announcementDocumentPayload(a));
//     } catch (err) {
//       const msg = err instanceof Error ? err.message : "Failed to add announcement";
//       toast.error(msg);
//       throw err;
//     }
//   };

//   const updateAnnouncement: DataState["updateAnnouncement"] = async (id, patch) => {
//     if (!isFirebaseConfigured()) {
//       setAnnouncements((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));
//       return;
//     }
//     try {
//       const payload = partialAnnouncementToFirestore(patch);
//       if (Object.keys(payload).length > 0) {
//         await updateDoc(doc(getDb(), ANNOUNCEMENTS_COLLECTION, id), payload);
//       }
//     } catch (err) {
//       const msg = err instanceof Error ? err.message : "Failed to update announcement";
//       toast.error(msg);
//       throw err;
//     }
//   };

//   const deleteAnnouncement: DataState["deleteAnnouncement"] = async (id) => {
//     if (!isFirebaseConfigured()) {
//       setAnnouncements((prev) => prev.filter((x) => x.id !== id));
//       return;
//     }
//     try {
//       await deleteDoc(doc(getDb(), ANNOUNCEMENTS_COLLECTION, id));
//     } catch (err) {
//       const msg = err instanceof Error ? err.message : "Failed to delete announcement";
//       toast.error(msg);
//       throw err;
//     }
//   };

//   return (
//     <DataContext.Provider
//       value={{
//         employees,
//         employeesLoading,
//         employeesError,
//         attendance,
//         attendanceLoading,
//         attendanceError,
//         announcements,
//         announcementsLoading,
//         announcementsError,
//         addEmployee,
//         updateEmployee,
//         deleteEmployee,
//         addAnnouncement,
//         updateAnnouncement,
//         deleteAnnouncement,
//       }}
//     >
//       {children}
//     </DataContext.Provider>
//   );
// }

// export function useData() {
//   const ctx = useContext(DataContext);
//   if (!ctx) throw new Error("useData must be used within DataProvider");
//   return ctx;
// }


import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  type DocumentReference,
} from "firebase/firestore";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import type { Announcement, AttendanceRecord, Employee } from "@/types";
import { seedAnnouncements, seedAttendance } from "@/data/seed";
import { getDb, isFirebaseConfigured } from "@/lib/firebase";
import {
  ATTENDANCE_COLLECTION,
  docToAttendance,
} from "@/lib/attendanceFirestore";
import {
  ANNOUNCEMENTS_COLLECTION,
  announcementDocumentPayload,
  docToAnnouncement,
  partialAnnouncementToFirestore,
} from "@/lib/announcementsFirestore";
import {
  EMPLOYEES_COLLECTION,
  docToEmployee,
  employeeDocumentPayload,
  partialEmployeeToFirestore,
} from "@/lib/employeesFirestore";

interface DataState {
  employees: Employee[];
  employeesLoading: boolean;
  employeesError: string | null;
  attendance: AttendanceRecord[];
  attendanceLoading: boolean;
  attendanceError: string | null;
  announcements: Announcement[];
  announcementsLoading: boolean;
  announcementsError: string | null;
  addEmployee: (e: Omit<Employee, "id" | "achieved">) => Promise<void>;
  updateEmployee: (id: string, e: Partial<Employee>) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
  addAnnouncement: (a: Omit<Announcement, "id">) => Promise<void>;
  updateAnnouncement: (id: string, a: Partial<Announcement>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
}

const DataContext = createContext<DataState | null>(null);
const STORAGE_KEY = "nashi.data.v1";

const MIN_ID = 1000;

interface Persisted {
  attendance?: AttendanceRecord[];
  announcements?: Announcement[];
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeesLoading, setEmployeesLoading] = useState(true);
  const [employeesError, setEmployeesError] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() =>
    isFirebaseConfigured() ? [] : seedAttendance,
  );
  const [attendanceLoading, setAttendanceLoading] = useState(isFirebaseConfigured);
  const [attendanceError, setAttendanceError] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>(() =>
    isFirebaseConfigured() ? [] : seedAnnouncements,
  );
  const [announcementsLoading, setAnnouncementsLoading] = useState(isFirebaseConfigured);
  const [announcementsError, setAnnouncementsError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const employeeDocRefs = useRef<Map<string, DocumentReference>>(new Map());

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const p = JSON.parse(raw) as Persisted;
        if (!isFirebaseConfigured() && p.attendance) setAttendance(p.attendance);
        if (!isFirebaseConfigured() && p.announcements) setAnnouncements(p.announcements);
      } catch {
        /* ignore corrupt storage */
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isFirebaseConfigured()) {
      setEmployeesError("Firebase is not configured. Set VITE_FIREBASE_* environment variables.");
      setEmployeesLoading(false);
      return;
    }

    const db = getDb();
    const col = collection(db, EMPLOYEES_COLLECTION);
    const unsub = onSnapshot(
      col,
      (snapshot) => {
        const refs = new Map<string, DocumentReference>();
        const list: Employee[] = [];
        snapshot.forEach((d) => {
          const emp = docToEmployee(d);
          refs.set(emp.id, d.ref);
          list.push(emp);
        });
        employeeDocRefs.current = refs;
        setEmployees(list);
        setEmployeesLoading(false);
        setEmployeesError(null);
      },
      (err) => {
        console.error(err);
        setEmployeesError(err.message || "Failed to load employees");
        setEmployeesLoading(false);
        toast.error("Could not sync employees from Firestore");
      },
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isFirebaseConfigured()) {
      setAttendanceLoading(false);
      return;
    }

    const db = getDb();
    const col = collection(db, ATTENDANCE_COLLECTION);
    const unsub = onSnapshot(
      col,
      (snapshot) => {
        const list = snapshot.docs.map(docToAttendance);
        list.sort((a, b) => {
          if (a.date !== b.date) return a.date < b.date ? 1 : -1;
          return a.employeeId.localeCompare(b.employeeId);
        });
        setAttendance(list);
        setAttendanceLoading(false);
        setAttendanceError(null);
      },
      (err) => {
        console.error(err);
        setAttendanceError(err.message || "Failed to load attendance");
        setAttendanceLoading(false);
        toast.error("Could not sync attendance from Firestore");
      },
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isFirebaseConfigured()) {
      setAnnouncementsLoading(false);
      return;
    }

    const db = getDb();
    const col = collection(db, ANNOUNCEMENTS_COLLECTION);
    const unsub = onSnapshot(
      col,
      (snapshot) => {
        const list = snapshot.docs.map(docToAnnouncement);
        list.sort((a, b) => {
          if (a.date !== b.date) return a.date < b.date ? 1 : -1;
          return a.id.localeCompare(b.id);
        });
        setAnnouncements(list);
        setAnnouncementsLoading(false);
        setAnnouncementsError(null);
      },
      (err) => {
        console.error(err);
        setAnnouncementsError(err.message || "Failed to load announcements");
        setAnnouncementsLoading(false);
        toast.error("Could not sync announcements from Firestore");
      },
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload = isFirebaseConfigured()
        ? { announcements }
        : { attendance, announcements };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* quota or private mode */
    }
  }, [attendance, announcements, hydrated]);

  const nextEmployeeId = useCallback(() => {
    const n = employees.reduce((m, e) => {
      const num = parseInt(e.id.replace(/\D/g, ""), 10);
      return Number.isFinite(num) && num > m ? num : m;
    }, 0);
    return String(Math.max(n + 1, MIN_ID));
  }, [employees]);

  const addEmployee: DataState["addEmployee"] = async (e) => {
    if (!isFirebaseConfigured()) {
      const msg = "Firebase is not configured";
      toast.error(msg);
      throw new Error(msg);
    }
    try {
      const id = nextEmployeeId();
      const full: Employee = { ...e, id, achieved: 0 };
      await setDoc(doc(getDb(), EMPLOYEES_COLLECTION, id), employeeDocumentPayload(full));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to add employee";
      toast.error(msg);
      throw err;
    }
  };

  const updateEmployee: DataState["updateEmployee"] = async (id, patch) => {
    if (!isFirebaseConfigured()) {
      const msg = "Firebase is not configured";
      toast.error(msg);
      throw new Error(msg);
    }
    const ref = employeeDocRefs.current.get(id);
    if (!ref) {
      toast.error("Employee not found");
      throw new Error("Employee not found");
    }
    try {
      const payload = partialEmployeeToFirestore(patch);
      if (Object.keys(payload).length > 0) {
        await updateDoc(ref, payload);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update employee";
      toast.error(msg);
      throw err;
    }
  };

  const deleteEmployee: DataState["deleteEmployee"] = async (id) => {
    if (!isFirebaseConfigured()) {
      const msg = "Firebase is not configured";
      toast.error(msg);
      throw new Error(msg);
    }
    const ref = employeeDocRefs.current.get(id);
    if (!ref) {
      toast.error("Employee not found");
      throw new Error("Employee not found");
    }
    try {
      await deleteDoc(ref);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to delete employee";
      toast.error(msg);
      throw err;
    }
  };

  const addAnnouncement: DataState["addAnnouncement"] = async (a) => {
    if (!isFirebaseConfigured()) {
      setAnnouncements((prev) => [{ ...a, id: `ANN-${Date.now()}` }, ...prev]);
      return;
    }
    try {
      await addDoc(collection(getDb(), ANNOUNCEMENTS_COLLECTION), announcementDocumentPayload(a));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to add announcement";
      toast.error(msg);
      throw err;
    }
  };

  const updateAnnouncement: DataState["updateAnnouncement"] = async (id, patch) => {
    if (!isFirebaseConfigured()) {
      setAnnouncements((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));
      return;
    }
    try {
      const payload = partialAnnouncementToFirestore(patch);
      if (Object.keys(payload).length > 0) {
        await updateDoc(doc(getDb(), ANNOUNCEMENTS_COLLECTION, id), payload);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update announcement";
      toast.error(msg);
      throw err;
    }
  };

  const deleteAnnouncement: DataState["deleteAnnouncement"] = async (id) => {
    if (!isFirebaseConfigured()) {
      setAnnouncements((prev) => prev.filter((x) => x.id !== id));
      return;
    }
    try {
      await deleteDoc(doc(getDb(), ANNOUNCEMENTS_COLLECTION, id));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to delete announcement";
      toast.error(msg);
      throw err;
    }
  };

  return (
    <DataContext.Provider
      value={{
        employees,
        employeesLoading,
        employeesError,
        attendance,
        attendanceLoading,
        attendanceError,
        announcements,
        announcementsLoading,
        announcementsError,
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