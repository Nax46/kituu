import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminCustomDesigns, updateAdminCustomDesign } from "@/lib/adminApi";
import { ADMIN_CARD, ADMIN_HEADING, ADMIN_INPUT, CUSTOM_DESIGN_STATUSES, formatAdminError, resolveMediaUrl } from "@/lib/adminUi";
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
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="h-10 rounded-xl border border-[#E8D5C4]/15 bg-[#1B110F] px-3 text-sm text-[#F5EDE4]"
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
          <Loader2 className="w-8 h-8 animate-spin text-[#E8D5C4]" />
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((row) => (
            <button
              key={row._id}
              type="button"
              onClick={() => open(row)}
              className={`${ADMIN_CARD} text-left hover:border-[#7E1E1E]/40`}
            >
              <p className="font-semibold text-white">{row.name}</p>
              <p className="text-xs text-[#E8D5C4]/65 mt-1">{row.phone}</p>
              <p className="text-xs capitalize text-[#D9B8A0] mt-2">{row.status.replace(/_/g, " ")}</p>
            </button>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="bg-[#1B110F] border-[#E8D5C4]/15 text-[#F5EDE4] max-w-lg">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
              </DialogHeader>
              <p className="text-sm">
                <a href={`tel:${selected.phone}`} className="text-[#D9B8A0]">
                  {selected.phone}
                </a>
                {selected.email ? ` · ${selected.email}` : ""}
              </p>
              <p className="text-sm text-[#E8D5C4]/80 mt-2">{selected.description}</p>
              {selected.referenceImageUrl ? (
                <img
                  src={resolveMediaUrl(selected.referenceImageUrl)}
                  alt="Reference"
                  className="mt-3 rounded-lg max-h-48 object-contain bg-[#140c0a]"
                />
              ) : null}
              <label className="block mt-4">
                <span className="text-xs text-[#E8D5C4]/70">Status</span>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${ADMIN_INPUT} mt-1`}>
                  {CUSTOM_DESIGN_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block mt-3">
                <span className="text-xs text-[#E8D5C4]/70">Admin notes</span>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={`${ADMIN_INPUT} mt-1`} />
              </label>
              <button type="button" onClick={save} className="mt-4 rounded-lg bg-[#7E1E1E] px-4 py-2 text-sm font-semibold text-white">
                Save
              </button>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
