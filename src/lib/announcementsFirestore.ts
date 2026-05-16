import { Timestamp, type QueryDocumentSnapshot } from "firebase/firestore";
import type { Announcement } from "@/types";

export const ANNOUNCEMENTS_COLLECTION = "nashigold-announcements";

export interface FirestoreAnnouncementDoc {
  content?: unknown;
  date?: unknown;
  heading?: unknown;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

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

function dateYmd(data: FirestoreAnnouncementDoc): string {
  const fromDate = str(data.date, "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(fromDate)) return fromDate.slice(0, 10);
  if (isTimestamp(data.date)) return utcDateYmdFromTimestamp(data.date);
  return "";
}

export function docToAnnouncement(doc: QueryDocumentSnapshot): Announcement {
  const data = doc.data() as FirestoreAnnouncementDoc;
  return {
    id: doc.id,
    heading: str(data.heading, "").trim(),
    date: dateYmd(data),
    content: str(data.content, ""),
  };
}

export function announcementDocumentPayload(a: {
  heading: string;
  date: string;
  content: string;
}): Record<string, unknown> {
  return {
    heading: a.heading,
    date: a.date,
    content: a.content,
  };
}

export function partialAnnouncementToFirestore(
  patch: Partial<Announcement>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (patch.heading !== undefined) out.heading = patch.heading;
  if (patch.date !== undefined) out.date = patch.date;
  if (patch.content !== undefined) out.content = patch.content;
  return out;
}
