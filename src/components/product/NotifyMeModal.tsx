import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { subscribeStockNotification } from "@/lib/stockNotificationsApi";
import { useAuth } from "@/context/AuthContext";

interface NotifyMeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: number;
  productName: string;
}

export default function NotifyMeModal({ open, onOpenChange, productId, productName }: NotifyMeModalProps) {
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email || "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await subscribeStockNotification(productId, email.trim());
      toast.success("We'll email you when this item is back in stock.");
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not subscribe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-[#8b1a1a] italic">Notify Me</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground font-body">
          Get an email when <strong>{productName}</strong> is back in stock.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="rounded-xl"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#8b1a1a] text-white text-sm font-semibold uppercase tracking-wider hover:bg-[#6c1212] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Notify Me
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
