import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminCustomDesigns, updateAdminCustomDesign } from "@/lib/adminApi";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LOADER,
  ADMIN_LABEL,
  CUSTOM_DESIGN_STATUSES,
  formatAdminError,
  resolveMediaUrl,
} from "@/lib/adminUi";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import CustomDesignImageGallery from "@/components/admin/CustomDesignImageGallery";

interface StatusHistoryEntry {
  status: string;
  note?: string;
  at: string;
  by?: string;
}

interface DesignRow {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  category?: string;
  budget?: string;
  description: string;
  deliveryCity?: string;
  expectedDeliveryDate?: string;
  referenceImageUrl: string;
  referenceImageUrls?: string[];
  status: string;
  adminNotes: string;
  statusHistory?: StatusHistoryEntry[];
  quotationData?: { amount?: number; summary?: string; validUntil?: string };
  userId?: string;
  createdAt: string;
}

export default function AdminCustomDesignsPage() {
  const [rows, setRows] = useState<DesignRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selected, setSelected] = useState<DesignRow | null>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("");
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteSummary, setQuoteSummary] = useState("");
  const [saving, setSaving] = useState(false);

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
    setQuoteAmount(row.quotationData?.amount ? String(row.quotationData.amount) : "");
    setQuoteSummary(row.quotationData?.summary || "");
  };

  const save = async (sendQuotation = false) => {
    if (!selected) return;
    setSaving(true);
    try {
      const payload: Parameters<typeof updateAdminCustomDesign>[1] = {
        status,
        adminNotes: notes,
      };
      if (sendQuotation && quoteAmount) {
        payload.quotation = {
          amount: Number(quoteAmount),
          summary: quoteSummary || "Your custom order quotation from OnCanvas.",
        };
      }
      await updateAdminCustomDesign(selected._id, payload);
      toast.success(sendQuotation ? "Quotation sent" : "Request updated");
      setSelected(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const images = (row: DesignRow) =>
    row.referenceImageUrls?.length
      ? row.referenceImageUrls
      : row.referenceImageUrl
        ? [row.referenceImageUrl]
        : [];

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => {
      const haystack = [
        row.name,
        row.email,
        row.phone,
        row.category,
        row.budget,
        row.description,
        row.deliveryCity,
        row.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [rows, searchQuery]);

  return (
    <div className="space-y-4">
      <h1 className={ADMIN_HEADING}>Custom design requests</h1>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, phone, category..."
            className={`${ADMIN_INPUT} pl-9`}
          />
        </div>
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
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredRows.length === 0 ? (
            <p className="text-sm text-muted-foreground md:col-span-2">
              {searchQuery ? "No requests match your search." : "No custom design requests yet."}
            </p>
          ) : null}
          {filteredRows.map((row) => (
            <button
              key={row._id}
              type="button"
              onClick={() => open(row)}
              className={`${ADMIN_CARD} text-left hover:border-primary/30 overflow-hidden`}
            >
              <div className="flex gap-3">
                {images(row)[0] ? (
                  <img
                    src={resolveMediaUrl(images(row)[0])}
                    alt=""
                    className="h-16 w-16 shrink-0 rounded-lg border border-border object-cover bg-muted"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-[10px] text-muted-foreground">
                    No image
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground truncate">{row.name}</p>
                  <p className="text-xs text-muted-foreground mt-1 truncate">
                    {row.email || "—"} · {row.phone}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {row.category || "Custom"} · {row.budget || "Budget TBD"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Submitted {new Date(row.createdAt).toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs capitalize text-primary mt-2">{row.status.replace(/_/g, " ")}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="bg-card border-border text-foreground max-w-2xl max-h-[90vh] overflow-y-auto">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
                <p className="text-xs text-muted-foreground">
                  Submitted {new Date(selected.createdAt).toLocaleString("en-IN")}
                  {selected.userId ? ` · User ID: ${selected.userId}` : ""}
                </p>
              </DialogHeader>

              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <p>
                  <span className="text-muted-foreground">Phone:</span>{" "}
                  <a href={`tel:${selected.phone}`} className="text-primary">
                    {selected.phone}
                  </a>
                </p>
                <p>
                  <span className="text-muted-foreground">Email:</span> {selected.email || "—"}
                </p>
                <p>
                  <span className="text-muted-foreground">Category:</span> {selected.category || "—"}
                </p>
                <p>
                  <span className="text-muted-foreground">Budget:</span> {selected.budget || "—"}
                </p>
                <p>
                  <span className="text-muted-foreground">Delivery city:</span>{" "}
                  {selected.deliveryCity || "—"}
                </p>
                <p>
                  <span className="text-muted-foreground">Expected delivery:</span>{" "}
                  {selected.expectedDeliveryDate
                    ? new Date(selected.expectedDeliveryDate).toLocaleDateString("en-IN")
                    : "—"}
                </p>
              </div>

              <div className="mt-3">
                <p className={ADMIN_LABEL}>Message / product details</p>
                <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{selected.description}</p>
              </div>

              <CustomDesignImageGallery urls={images(selected)} className="mt-4" />

              {selected.statusHistory?.length ? (
                <div className="mt-4 border-t border-border pt-4">
                  <p className={ADMIN_LABEL}>Timeline</p>
                  <ul className="mt-2 space-y-2 max-h-36 overflow-y-auto">
                    {[...selected.statusHistory].reverse().map((entry, i) => (
                      <li key={`${entry.at}-${i}`} className="text-xs border-l-2 border-primary/30 pl-3">
                        <span className="font-semibold capitalize">{entry.status.replace(/_/g, " ")}</span>
                        <span className="text-muted-foreground ml-2">
                          {new Date(entry.at).toLocaleString("en-IN")}
                        </span>
                        {entry.note ? <p className="text-muted-foreground mt-0.5">{entry.note}</p> : null}
                      </li>
                    ))}
                  </ul>
                </div>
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
                <span className={ADMIN_LABEL}>Admin notes / customer message</span>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={`${ADMIN_INPUT} mt-1`} />
              </label>

              <div className="mt-4 p-3 rounded-xl bg-muted/40 border border-border">
                <p className={ADMIN_LABEL}>Send quotation</p>
                <div className="grid sm:grid-cols-2 gap-2 mt-2">
                  <input
                    type="number"
                    placeholder="Amount (₹)"
                    value={quoteAmount}
                    onChange={(e) => setQuoteAmount(e.target.value)}
                    className={ADMIN_INPUT}
                  />
                  <input
                    type="text"
                    placeholder="Summary"
                    value={quoteSummary}
                    onChange={(e) => setQuoteSummary(e.target.value)}
                    className={ADMIN_INPUT}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <button type="button" onClick={() => save(false)} disabled={saving} className={ADMIN_BTN_PRIMARY}>
                  {saving ? "Saving..." : "Save update"}
                </button>
                <button
                  type="button"
                  onClick={() => save(true)}
                  disabled={saving || !quoteAmount}
                  className={ADMIN_BTN_PRIMARY}
                >
                  Send quotation
                </button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
