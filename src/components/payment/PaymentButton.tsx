import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { authFetch, getAuthToken } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { CartItem } from "@/context/CartContext";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, callback: (response: any) => void) => void;
    };
  }
}

const loadRazorpayScript = () =>
  new Promise<boolean>((resolve) => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

interface PaymentButtonProps {
  amount: number;
  items: CartItem[];
  disabled?: boolean;
  className?: string;
  onSuccess?: () => void;
}

const PaymentButton = ({ amount, items, disabled = false, className = "", onSuccess }: PaymentButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const handlePay = async () => {
    if (!isAuthenticated || !user) {
      toast.error("Please login to continue payment");
      openAuthModal("login");
      navigate("/account");
      return;
    }

    const token = getAuthToken();
    if (!token || token === "local_token" || !user.id) {
      toast.error("Session expired. Please log out and log in again.");
      openAuthModal("login");
      return;
    }

    if (!items.length || amount <= 0) {
      toast.error("Your cart is empty");
      return;
    }

    setIsLoading(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error("Unable to load Razorpay checkout");
      }

      const orderResult = (await authFetch("/payment/create-order", {
        method: "POST",
        body: JSON.stringify({ amount, currency: "INR", items, userId: user.id }),
      })) as {
        success?: boolean;
        keyId?: string;
        order?: { id: string; amount: number; currency: string };
      };

      const order = orderResult?.order;
      if (!order?.id) {
        throw new Error("Failed to create payment order");
      }

      const options = {
        key: orderResult.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_live_SoOzIT7DxQgRlb",
        amount: order.amount,
        currency: order.currency || "INR",
        name: "OnCanvas",
        description: "Canvas painting purchase",
        order_id: order.id,
        prefill: {
          name: user.name || "",
          email: user.email || "",
          contact: user.mobileNumber || "",
        },
        theme: { color: "#8b1a1a" },
        handler: async (response: any) => {
          try {
            const verifyResult = (await authFetch("/payment/verify", {
              method: "POST",
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                amount,
                items,
                userId: user.id,
              }),
            })) as { success?: boolean; message?: string };

            if (!verifyResult?.success) {
              throw new Error(verifyResult?.message || "Payment verification failed");
            }

            toast.success("Payment successful! Order saved.");
            onSuccess?.();
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Payment verification failed");
          }
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", (response: any) => {
        const message = response?.error?.description || "Payment failed";
        toast.error(message);
      });
      razorpay.open();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Payment could not be started");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handlePay}
      disabled={disabled || isLoading}
      className={className}
    >
      {isLoading ? "Processing..." : "Pay Now"}
    </button>
  );
};

export default PaymentButton;
