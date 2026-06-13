import { CheckCircle2, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface CustomDesignSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CustomDesignSuccessDialog({
  open,
  onOpenChange,
}: CustomDesignSuccessDialogProps) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border bg-background text-foreground">
        <DialogHeader className="items-center text-center sm:text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="h-7 w-7 text-primary" />
          </div>
          <DialogTitle className="font-display text-2xl font-semibold italic">
            Custom Design Request Submitted
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            Thank you for contacting OnCanvas.
            <br />
            Your custom design request has been submitted successfully.
            <br />
            <br />
            Our team will review your requirements and contact you within 48 hours.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            className="w-full"
            onClick={() => {
              onOpenChange(false);
              navigate("/shop");
            }}
          >
            <ShoppingBag className="mr-2 h-4 w-4" />
            Continue Shopping
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
