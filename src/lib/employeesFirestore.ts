import type { QueryDocumentSnapshot } from "firebase/firestore";
import type { Branch, Employee, TargetUnit } from "@/types";
import { BRANCHES } from "@/types";

export const EMPLOYEES_COLLECTION = "nashigold-employee-data";

/** Raw Firestore document shape (snake_case fields). */
export interface FirestoreEmployeeDoc {
  auth?: { password?: unknown; Password?: unknown };
  branch?: string;
  contact?: string;
  email?: string;
  id?: string;
  job_title?: string;
  monthly_target?: unknown;
  name?: string;
  target_unit?: unknown;
  /** Plain string; also see {@link passwordFromDoc} for alternate shapes. */
  password?: unknown;
  Password?: unknown;
  target_achieved?: unknown;
}

function num(v: unknown, fallback = 0): number {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

/** Coerce Firestore password values to a string for the admin UI. */
function coercePasswordString(v: unknown): string {
  if (v === undefined || v === null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  if (typeof v === "boolean") return String(v);
  return "";
}

/**
 * Resolve password from common Firestore layouts: `password`, `Password`,
 * or nested `auth.password` / `auth.Password`.
 */
function passwordFromDoc(data: FirestoreEmployeeDoc): string {
  const raw = data as Record<string, unknown>;
  for (const key of ["password", "Password"] as const) {
    const s = coercePasswordString(raw[key]);
    if (s !== "") return s;
  }
  const auth = raw.auth;
  if (auth && typeof auth === "object") {
    const a = auth as Record<string, unknown>;
    for (const key of ["password", "Password"] as const) {
      const s = coercePasswordString(a[key]);
      if (s !== "") return s;
    }
  }
  return "";
}

export function normalizeBranch(raw: unknown): Branch {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s) return "H1";
  const exact = BRANCHES.find((b) => b === s);
  if (exact) return exact;
  const upper = s.toUpperCase();
  const ci = BRANCHES.find((b) => b.toUpperCase() === upper);
  if (ci) return ci;
  return "H1";
}

export function normalizeTargetUnit(raw: unknown): TargetUnit {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s) return "SAR";
  const lower = s.toLowerCase();
  if (lower === "sar") return "SAR";
  if (lower === "grams" || lower === "gram") return "Grams";
  return "SAR";
}

export function docToEmployee(doc: QueryDocumentSnapshot): Employee {
  const data = doc.data() as FirestoreEmployeeDoc;
  const id = str(data.id, doc.id);
  return {
    id,
    name: str(data.name, "Unknown"),
    jobTitle: str(data.job_title, ""),
    branch: normalizeBranch(data.branch),
    monthlyTarget: num(data.monthly_target, 0),
    targetUnit: normalizeTargetUnit(data.target_unit),
    achieved: num(data.target_achieved, 0),
    email: str(data.email, ""),
    contact: str(data.contact, ""),
    password: passwordFromDoc(data),
  };
}

export function employeeDocumentPayload(e: Employee): Record<string, unknown> {
  return {
    id: e.id,
    branch: e.branch,
    contact: e.contact,
    email: e.email,
    job_title: e.jobTitle,
    monthly_target: e.monthlyTarget,
    target_unit: e.targetUnit,
    name: e.name,
    password: e.password,
    target_achieved: e.achieved,
  };
}

export function partialEmployeeToFirestore(patch: Partial<Employee>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (patch.name !== undefined) out.name = patch.name;
  if (patch.jobTitle !== undefined) out.job_title = patch.jobTitle;
  if (patch.branch !== undefined) out.branch = patch.branch;
  if (patch.monthlyTarget !== undefined) out.monthly_target = patch.monthlyTarget;
  if (patch.targetUnit !== undefined) out.target_unit = patch.targetUnit;
  if (patch.achieved !== undefined) out.target_achieved = patch.achieved;
  if (patch.email !== undefined) out.email = patch.email;
  if (patch.contact !== undefined) out.contact = patch.contact;
  if (patch.password !== undefined) out.password = patch.password;
  if (patch.id !== undefined) out.id = patch.id;
  return out;
}
