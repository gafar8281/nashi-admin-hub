import type { Announcement, AttendanceRecord, Employee } from "@/types";

export const seedEmployees: Employee[] = [
  { id: "NG-001", jobTitle: "Senior Salesman", name: "Aarav Mehta", branch: "H1", monthlyTarget: 250000, targetUnit: "SAR", achieved: 198000, email: "aarav@nashigold.com", contact: "+971 50 123 4567", password: "aarav@123" },
  { id: "NG-002", jobTitle: "Salesman", name: "Priya Nair", branch: "H2", monthlyTarget: 180000, targetUnit: "SAR", achieved: 165000, email: "priya@nashigold.com", contact: "+971 50 234 5678", password: "priya@123" },
  { id: "NG-003", jobTitle: "Branch Manager", name: "Rahul Verma", branch: "M1", monthlyTarget: 320000, targetUnit: "SAR", achieved: 305000, email: "rahul@nashigold.com", contact: "+971 50 345 6789", password: "rahul@123" },
  { id: "NG-004", jobTitle: "Salesman", name: "Sara Khan", branch: "M2", monthlyTarget: 180000, targetUnit: "SAR", achieved: 142000, email: "sara@nashigold.com", contact: "+971 50 456 7890", password: "sara@123" },
  { id: "NG-005", jobTitle: "Senior Salesman", name: "Karan Singh", branch: "D1", monthlyTarget: 250000, targetUnit: "SAR", achieved: 261000, email: "karan@nashigold.com", contact: "+971 50 567 8901", password: "karan@123" },
  { id: "NG-006", jobTitle: "Salesman", name: "Layla Ahmed", branch: "D2", monthlyTarget: 180000, targetUnit: "SAR", achieved: 120000, email: "layla@nashigold.com", contact: "+971 50 678 9012", password: "layla@123" },
  { id: "NG-007", jobTitle: "Salesman", name: "Vikram Patel", branch: "H3", monthlyTarget: 180000, targetUnit: "SAR", achieved: 175000, email: "vikram@nashigold.com", contact: "+971 50 789 0123", password: "vikram@123" },
  { id: "NG-008", jobTitle: "Salesman", name: "Noor Hassan", branch: "D5", monthlyTarget: 180000, targetUnit: "SAR", achieved: 158000, email: "noor@nashigold.com", contact: "+971 50 890 1234", password: "noor@123" },
];

function pad(n: number) { return n.toString().padStart(2, "0"); }

function generateAttendance(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const today = new Date();
  for (let d = 0; d < 14; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const day = date.getDay();
    if (day === 5) continue; // Friday off
    const dateStr = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    seedEmployees.forEach((e, idx) => {
      const seed = (d * 13 + idx * 7) % 10;
      let status: AttendanceRecord["status"] = "Present";
      let checkIn: string | null = "09:00";
      let checkOut: string | null = "18:00";
      if (seed === 0) { status = "Absent"; checkIn = null; checkOut = null; }
      else if (seed === 1 || seed === 2) { status = "Late"; checkIn = `09:${30 + seed * 5}`; }
      records.push({
        id: `ATT-${dateStr}-${e.id}`,
        employeeId: e.id,
        date: dateStr,
        checkIn,
        checkOut,
        status,
      });
    });
  }
  return records;
}

export const seedAttendance: AttendanceRecord[] = generateAttendance();

export const seedAnnouncements: Announcement[] = [
  { id: "ANN-001", heading: "Eid Bonus Announced", date: "2026-05-01", content: "All employees who meet 80% of their monthly target will receive an Eid bonus equivalent to 15% of their base salary. Bonuses will be credited with the May payroll." },
  { id: "ANN-002", heading: "New Collection Launch", date: "2026-05-05", content: "The Heritage 22K collection launches this Friday across all branches. Sales team to attend the briefing on Thursday at 5 PM at the Downtown showroom." },
  { id: "ANN-003", heading: "Updated Attendance Policy", date: "2026-04-28", content: "Effective immediately, late arrivals beyond 9:30 AM will be marked as Late. Three Late marks in a month equate to one absence." },
];
