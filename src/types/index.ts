export type Branch = "Downtown" | "Marina" | "Old City";

export const BRANCHES: Branch[] = ["Downtown", "Marina", "Old City"];

export interface Employee {
  id: string;
  jobTitle: string;
  name: string;
  branch: Branch;
  monthlyTarget: number;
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
