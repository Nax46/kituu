import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminCustomDesigns, updateAdminCustomDesign } from "@/lib/adminApi";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_DIALOG,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LOADER,
  ADMIN_TEXT_LABEL,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LABEL,
  CUSTOM_DESIGN_STATUSES,
  formatAdminError,
  resolveMediaUrl,
} from "@/lib/adminUi";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface DesignRow {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  description: string;
  referenceImageUrl: string;
  status: string;
  adminNotes: string;
  createdAt: string;
}

export default function AdminCustomDesignsPage() {
  const [rows, setRows] = useState<DesignRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<DesignRow | null>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAdminCustomDesigns(statusFilter);
      setRows(data as DesignRow[]);
    } catch (e) {
      setRows([]);
      setError(formatAdminError(e));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const open = (row: DesignRow) => {
    setSelected(row);
    setNotes(row.adminNotes || "");
    setStatus(row.status);
  };

  const save = async () => {
    if (!selected) return;
    try {
      await updateAdminCustomDesign(selected._id, { status, adminNotes: notes });
      toast.success("Request updated");
      setSelected(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className={ADMIN_HEADING}>Custom design requests</h1>
      {error ? <p className="text-sm text-red-600 font-body">{error}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className={ADMIN_INPUT}
      >
        <option value="all">All statuses</option>
        {CUSTOM_DESIGN_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((row) => (
            <button
              key={row._id}
              type="button"
              onClick={() => open(row)}
              className={`${ADMIN_CARD} text-left hover:border-[#8b1a1a]/30`}
            >
              <p className="font-semibold text-[#4A2511]">{row.name}</p>
              <p className="text-xs text-muted-foreground mt-1">{row.phone}</p>
              <p className="text-xs capitalize text-[#8b1a1a] mt-2 font-medium">{row.status.replace(/_/g, " ")}</p>
              className={`${ADMIN_CARD} text-left hover:border-primary/30`}
            >
              <p className="font-semibold text-foreground">{row.name}</p>
              <p className="text-xs text-muted-foreground mt-1">{row.phone}</p>
              <p className="text-xs capitalize text-primary mt-2">{row.status.replace(/_/g, " ")}</p>
            </button>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className={`${ADMIN_DIALOG} max-w-lg`}>
        <DialogContent className="bg-card border-border text-foreground max-w-lg">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
              </DialogHeader>
              <p className="text-sm">
                <a href={`tel:${selected.phone}`} className="text-[#8b1a1a] hover:underline">
                <a href={`tel:${selected.phone}`} className="text-primary">
                  {selected.phone}
                </a>
                {selected.email ? ` · ${selected.email}` : ""}
              </p>
              <p className="text-sm text-muted-foreground mt-2 font-body">{selected.description}</p>
              <p className="text-sm text-muted-foreground mt-2">{selected.description}</p>
              {selected.referenceImageUrl ? (
                <img
                  src={resolveMediaUrl(selected.referenceImageUrl)}
                  alt="Reference"
                  className="mt-3 rounded-lg max-h-48 object-contain bg-[#F9F7F5]"
                />
              ) : null}
              <label className="block mt-4">
                <span className={ADMIN_TEXT_LABEL}>Status</span>
                  className="mt-3 rounded-lg max-h-48 object-contain bg-muted"
                />
              ) : null}
              <label className="block mt-4">
                <span className={ADMIN_LABEL}>Status</span>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${ADMIN_INPUT} mt-1`}>
                  {CUSTOM_DESIGN_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block mt-3">
                <span className={ADMIN_TEXT_LABEL}>Admin notes</span>
                <span className={ADMIN_LABEL}>Admin notes</span>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={`${ADMIN_INPUT} mt-1`} />
              </label>
              <button type="button" onClick={save} className={`mt-4 ${ADMIN_BTN_PRIMARY}`}>
                Save
              </button>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
