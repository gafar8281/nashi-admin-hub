import { Timestamp, type QueryDocumentSnapshot } from "firebase/firestore";
import type { AttendanceRecord, AttendanceStatus } from "@/types";

export const ATTENDANCE_COLLECTION = "attendance";

/** Raw Firestore document; times may be strings or {@link Timestamp}. */
export interface FirestoreAttendanceDoc {
  checkIn?: unknown;
  checkOut?: unknown;
  date?: unknown;
  dateISO?: unknown;
  employeeId?: unknown;
  status?: unknown;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** Format clock time in UTC (stable for exports across time zones). */
function utcTimeFromTimestamp(ts: Timestamp): string {
  const d = ts.toDate();
  return `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
}

/** Calendar day YYYY-MM-DD in UTC from a Firestore {@link Timestamp}. */
function utcDateYmdFromTimestamp(ts: Timestamp): string {
  const d = ts.toDate();
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

function isTimestamp(v: unknown): v is Timestamp {
  return v instanceof Timestamp;
}

/** Parse check-in/out: string (e.g. HH:mm), {@link Timestamp}, or empty → null. */
function timeField(v: unknown): string | null {
  if (v === undefined || v === null) return null;
  if (isTimestamp(v)) return utcTimeFromTimestamp(v);
  const s = typeof v === "string" ? v.trim() : "";
  if (s === "") return null;
  return s;
}

function normalizeStatus(raw: unknown): AttendanceStatus {
  const s = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (s === "absent") return "Absent";
  if (s === "late") return "Late";
  if (s === "present") return "Present";
  const t = typeof raw === "string" ? raw.trim() : "";
  if (t === "Absent" || t === "Late" || t === "Present") return t;
  return "Present";
}

function dateYmd(data: FirestoreAttendanceDoc): string {
  const fromDate = str(data.date, "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(fromDate)) return fromDate.slice(0, 10);
  if (isTimestamp(data.date)) return utcDateYmdFromTimestamp(data.date);
  const iso = str(data.dateISO, "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso.slice(0, 10);
  if (isTimestamp(data.dateISO)) return utcDateYmdFromTimestamp(data.dateISO);
  return "";
}

export function docToAttendance(doc: QueryDocumentSnapshot): AttendanceRecord {
  const data = doc.data() as FirestoreAttendanceDoc;
  const date = dateYmd(data);
  const dateISO = str(data.dateISO, "").trim() || undefined;
  return {
    id: doc.id,
    employeeId: str(data.employeeId, "").trim(),
    date: date || "",
    dateISO,
    checkIn: timeField(data.checkIn),
    checkOut: timeField(data.checkOut),
    status: normalizeStatus(data.status),
  };
}
