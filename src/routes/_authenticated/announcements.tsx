import { createFileRoute } from "@tanstack/react-router";
import { Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { useData } from "@/context/DataContext";
import type { Announcement } from "@/types";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/announcements")({
  component: AnnouncementsPage,
});

const schema = z.object({
  heading: z.string().trim().min(3, "Heading is required").max(120),
  date: z.string().min(1, "Date is required"),
  content: z.string().trim().min(5, "Content is required").max(2000),
});

function AnnouncementsPage() {
  const {
    announcements,
    announcementsLoading,
    announcementsError,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useData();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [confirmSave, setConfirmSave] = useState(false);
  const [pending, setPending] = useState<Omit<Announcement, "id"> | null>(null);
  const [form, setForm] = useState({ heading: "", date: new Date().toISOString().slice(0, 10), content: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setForm(editing ?? { heading: "", date: new Date().toISOString().slice(0, 10), content: "" });
      setErrors({});
    }
  }, [open, editing]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const map: Record<string, string> = {};
      parsed.error.issues.forEach((i) => { map[i.path[0] as string] = i.message; });
      setErrors(map);
      return;
    }
    setPending(parsed.data);
    setConfirmSave(true);
  };

  const confirmSubmit = async () => {
    if (!pending) return;
    try {
      if (editing) {
        await updateAnnouncement(editing.id, pending);
        toast.success("Announcement updated");
      } else {
        await addAnnouncement(pending);
        toast.success("Announcement published");
      }
      setConfirmSave(false);
      setPending(null);
      setOpen(false);
      setEditing(null);
    } catch {
      /* errors toasted in DataContext */
    }
  };

  const onDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteAnnouncement(deleteId);
      toast.success("Announcement deleted");
      setDeleteId(null);
    } catch {
      /* errors toasted in DataContext */
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl">Announcements</h2>
          <p className="text-muted-foreground mt-1">
            {announcementsLoading
              ? "Loading announcements…"
              : "Updates broadcast to all branches."}
          </p>
          {announcementsError && (
            <p className="text-sm text-destructive mt-1">{announcementsError}</p>
          )}
        </div>
        <Button onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus className="h-4 w-4" />New announcement
        </Button>
      </div>

      {announcements.length === 0 ? (
        <EmptyState icon={Megaphone} title="Nothing to announce yet" description="Publish your first update to keep the team informed." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {announcements.map((a) => (
            <article key={a.id} className="rounded-xl border border-border bg-card p-5 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground">{a.date}</div>
                  <h3 className="font-display text-xl mt-1">{a.heading}</h3>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button size="icon" variant="ghost" onClick={() => { setEditing(a); setOpen(true); }}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => setDeleteId(a.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground whitespace-pre-wrap flex-1">{a.content}</p>
            </article>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit announcement" : "New announcement"}</DialogTitle>
            <DialogDescription>{editing ? "Update the message below." : "Share an update with the team."}</DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="heading">Heading</Label>
              <Input id="heading" value={form.heading} onChange={(e) => setForm({ ...form, heading: e.target.value })} />
              {errors.heading && <p className="text-xs text-destructive">{errors.heading}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="content">Content</Label>
              <Textarea id="content" rows={5} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              {errors.content && <p className="text-xs text-destructive">{errors.content}</p>}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">{editing ? "Save changes" : "Publish"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={confirmSave}
        onOpenChange={setConfirmSave}
        title={editing ? "Save changes?" : "Publish announcement?"}
        description={editing ? "Updates will be visible immediately." : "All viewers will see this announcement."}
        confirmLabel={editing ? "Save" : "Publish"}
        onConfirm={confirmSubmit}
      />

      <ConfirmationModal
        open={!!deleteId}
        onOpenChange={(o) => { if (!o) setDeleteId(null); }}
        title="Delete announcement?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={onDelete}
      />
    </div>
  );
}
