export const BRANCHES = [
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "M1",
  "M2",
  "M3",
  "M4",
  "D1",
  "D2",
  "D3",
  "D5",
] as const;

export type Branch = (typeof BRANCHES)[number];

export const TARGET_UNITS = ["SAR", "Grams"] as const;
export type TargetUnit = (typeof TARGET_UNITS)[number];

export interface Employee {
  id: string;
  jobTitle: string;
  name: string;
  branch: Branch;
  monthlyTarget: number;
  targetUnit: TargetUnit;
  achieved: number;
  email: string;
  contact: string;
  password: string;
}

export type AttendanceStatus = "Present" | "Absent" | "Late";

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  /** From Firestore when present; aids sorting / display. */
  dateISO?: string;
  checkIn: string | null; // HH:MM
  checkOut: string | null; // HH:MM
  status: AttendanceStatus;
}

export interface Announcement {
  id: string;
  heading: string;
  date: string; // YYYY-MM-DD
  content: string;
}
