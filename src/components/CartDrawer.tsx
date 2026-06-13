import { X, Minus, Plus, ShoppingBag, Truck, CreditCard, Tag, Sparkles, LogIn } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useDrawerLayer } from "@/hooks/useDrawerLayer";
import { getApiUrl } from "@/lib/api";
import { createOrder } from "@/lib/ordersApi";
import { prefetchMyOrders } from "@/hooks/useOrdersQuery";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import CheckoutAddressStep from "@/components/checkout/CheckoutAddressStep";
import { savedAddressToShipping } from "@/lib/addressHelpers";
import type { SavedAddress } from "@/lib/addressesApi";
import { validateDelivery } from "@/lib/locationApi";
import { resolveProductApiId } from "@/lib/catalog";

const loadScript = (src: string) =>
  new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

type CheckoutStep = "cart" | "address" | "payment";

const CartDrawer = () => {
  const { items, isOpen, setIsOpen, removeItem, updateQty, total, count, clearCart } = useCart();
  const { user, isAuthenticated, setIsAuthModalOpen } = useAuth();
  const navigate = useNavigate();
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>("cart");
  const [selectedAddress, setSelectedAddress] = useState<SavedAddress | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const deliveryCharge = total >= 999 ? 0 : 99;
  const orderTotal = total + deliveryCharge;

  const ensureAddressDeliverable = async (address: SavedAddress) => {
    console.log("[checkout/payment] validating delivery before order", {
      addressId: address._id,
      pincode: address.pincode,
    });
    const result = await validateDelivery(address.pincode);
    console.log("[checkout/payment] delivery validation result", result);
    if (!result.valid) {
      throw new Error(result.message || "Currently we do not deliver to this location.");
    }
  };

  const placeOrder = async (
    paymentMethod: "cod" | "online",
    razorpayOrderId?: string,
    razorpayPaymentId?: string,
  ) => {
    if (!selectedAddress) {
      throw new Error("Please select a delivery address");
    }

    await ensureAddressDeliverable(selectedAddress);

    const orderItems = items.map((item) => ({
      productId: Number.parseInt(resolveProductApiId(item.id), 10) || 0,
      name: item.name,
      price: item.price,
      quantity: item.qty,
      image: item.image,
    }));

    const order = await createOrder({
      items: orderItems,
      paymentMethod,
      razorpayOrderId,
      razorpayPaymentId,
      shippingAddress: savedAddressToShipping(selectedAddress),
    });

    clearCart();
    await prefetchMyOrders();
    return order;
  };

  const handleCheckoutClick = () => {
    if (!user) {
      toast.error("Please login to proceed with checkout");
      setIsOpen(false);
      setIsAuthModalOpen(true);
      return;
    }
    setCheckoutStep("address");
  };

  const handleAddressConfirmed = (address: SavedAddress) => {
    console.log("[checkout] address confirmed, moving to payment", {
      addressId: address._id,
      pincode: address.pincode,
    });
    setSelectedAddress(address);
    setCheckoutStep("payment");
  };

  const handleCOD = async () => {
    setIsProcessing(true);
    try {
      const order = await placeOrder("cod");
      toast.success("Order placed! Cash on Delivery selected.");
      setCheckoutStep("cart");
      setSelectedAddress(null);
      setIsOpen(false);
      navigate(`/order-success?orderId=${encodeURIComponent(order.orderId || order.orderNumber)}`);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to place order");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOnlinePayment = async () => {
    if (!isAuthenticated || !user) {
      setIsAuthModalOpen(true);
      setCheckoutStep("address");
      return;
    }
    setIsProcessing(true);
    const loaded = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
    if (!loaded) {
      toast.error("Razorpay SDK failed to load. Check your internet connection.");
      setIsProcessing(false);
      return;
    }

    try {
      const API_URL = getApiUrl();
      const token = localStorage.getItem("canvas_token");

      const orderResponse = await fetch(`${API_URL}/payment/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          amount: orderTotal,
          currency: "INR",
          items,
          userId: user.id,
        }),
      });

      const orderData = await orderResponse.json();
      if (!orderResponse.ok || !orderData?.success) {
        throw new Error(orderData.message || orderData.error || "Failed to create order");
      }

      const razorpayOrderId = orderData.order?.id || orderData.order_id;
      if (!razorpayOrderId) {
        throw new Error("Payment order was not created. Check Razorpay keys on server.");
      }

      const options = {
        key: orderData.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.order?.amount ?? orderData.amount,
        currency: orderData.order?.currency || orderData.currency || "INR",
        name: "OnCanvas",
        description: "Purchase from OnCanvas by Aryans Art",
        image: "/ON_CANVAS_FULL_Logo-removebg-preview.png",
        order_id: razorpayOrderId,
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const verifyRes = await fetch(`${API_URL}/payment/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                amount: orderTotal,
                items,
                userId: user.id,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              try {
                const order = await placeOrder("online", response.razorpay_order_id, response.razorpay_payment_id);
                toast.success("Payment successful! Order confirmed.");
                setCheckoutStep("cart");
                setSelectedAddress(null);
                setIsOpen(false);
                navigate(`/order-success?orderId=${encodeURIComponent(order.orderId || order.orderNumber)}`);
              } catch {
                toast.success("Payment received. Contact support if order is missing.");
              }
            } else {
              toast.error(verifyData.error || "Payment verification failed");
            }
          } catch {
            toast.error("Payment verification error");
          }
        },
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.mobileNumber || user?.email || "",
        },
        theme: { color: "#8b1a1a" },
        modal: { ondismiss: () => setIsProcessing(false) },
      };

      const rzp = new (window as { Razorpay: new (opts: typeof options) => { open: () => void; on: (e: string, cb: (r: { error: { description: string } }) => void) => void } }).Razorpay(options);
      rzp.on("payment.failed", (response) => {
        toast.error(response.error.description);
        setIsProcessing(false);
      });
      rzp.open();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Payment failed");
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setCheckoutStep("cart");
      setSelectedAddress(null);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isOpen) {
      setCheckoutStep("cart");
      setSelectedAddress(null);
    }
  }, [isOpen]);

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
    setCheckoutStep("cart");
    setSelectedAddress(null);
  }, [setIsOpen]);

  useDrawerLayer(isOpen, closeDrawer);

  if (!isOpen) return null;

  const deliveryEstimate = total >= 999 ? "Free delivery" : "₹99 delivery";
  const savings = Math.round(total * 0.1);
  const showLoginGate = !isAuthenticated;

  return createPortal(
    <div className="fixed inset-0 z-[10000]" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm cursor-pointer animate-in fade-in duration-200"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <div className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-background shadow-2xl animate-slide-in-right flex flex-col border-l border-border/40 pointer-events-auto">
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4 border-b border-border/50 bg-gradient-to-b from-primary/[0.03] to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-full bg-primary/10">
                <ShoppingBag className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h3 className="font-display text-xl font-medium text-foreground">
                  {checkoutStep === "address" ? "Checkout" : checkoutStep === "payment" ? "Payment" : "Shopping Bag"}
                </h3>
                <p className="font-body text-[11px] text-muted-foreground mt-0.5">
                  {checkoutStep === "cart"
                    ? `${count} item${count !== 1 ? "s" : ""} in your cart`
                    : checkoutStep === "address"
                      ? "Step 1 of 2 — Delivery address"
                      : "Step 2 of 2 — Payment method"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              className="relative z-10 p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {items.length > 0 && checkoutStep === "cart" && (
            <div className="mt-3 flex items-center gap-2 px-3 py-2 bg-accent/10 rounded-lg border border-accent/20">
              <Sparkles className="w-3.5 h-3.5 text-accent flex-shrink-0" />
              <p className="font-body text-[11px] text-foreground/80">
                {total >= 999 ? (
                  <span>
                    You qualify for <strong>free delivery</strong>!
                  </span>
                ) : (
                  <span className="font-numeric">Add ₹{(999 - total).toLocaleString("en-IN")} more for free delivery</span>
                )}
              </p>
            </div>
          )}
        </div>

        {/* Items — hidden during address/payment steps */}
        {checkoutStep === "cart" && (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            {showLoginGate ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-6">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <LogIn className="w-8 h-8 text-primary" />
                </div>
                <p className="font-display text-lg text-foreground/80 mb-1">Login required</p>
                <p className="font-body text-sm text-muted-foreground mb-6">
                  Please log in to add items to your cart and checkout
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setIsAuthModalOpen(true);
                  }}
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-body text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  Log In to Continue
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-6">
                <div className="w-20 h-20 rounded-full bg-primary/5 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-8 h-8 text-primary/30" />
                </div>
                <p className="font-display text-lg text-foreground/80 mb-1">Your bag is empty</p>
                <p className="font-body text-sm text-muted-foreground mb-6">
                  Discover handcrafted art pieces curated just for you
                </p>
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-body text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="group flex items-start gap-3 p-3 rounded-xl border border-border/50 bg-card/40 hover:bg-card/80 hover:border-primary/20 transition-all duration-200"
                  >
                    <div className="w-[72px] h-[72px] rounded-lg overflow-hidden bg-[#F9F7F5] flex-shrink-0 border border-border/30">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag className="w-5 h-5 text-muted-foreground/20" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-body text-sm font-medium text-foreground line-clamp-2">{item.name}</p>
                      <p className="font-numeric text-base font-semibold text-primary mt-1">
                        ₹{item.price.toLocaleString("en-IN")}
                      </p>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center gap-0 border border-border rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateQty(item.id, item.qty - 1)}
                            className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-numeric text-sm w-8 text-center border-x border-border">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.id, item.qty + 1)}
                            className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="font-numeric text-sm font-semibold text-foreground">
                          ₹{(item.price * item.qty).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1.5 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Address step */}
        {checkoutStep === "address" && (
          <CheckoutAddressStep
            onAddressConfirmed={handleAddressConfirmed}
            onBack={() => setCheckoutStep("cart")}
          />
        )}

        {/* Footer — cart summary */}
        {isAuthenticated && items.length > 0 && checkoutStep === "cart" && (
          <div className="border-t border-border/50 px-6 py-5 bg-gradient-to-t from-primary/[0.02] to-transparent space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-body text-sm text-muted-foreground flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Subtotal
                </span>
                <span className="font-numeric text-sm text-foreground">₹{total.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-sm text-muted-foreground flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" /> Delivery
                </span>
                <span
                  className={cn(
                    "font-body text-sm",
                    total >= 999 ? "text-green-600 font-medium" : "text-foreground",
                  )}
                >
                  {deliveryEstimate}
                </span>
              </div>
              {savings > 0 && (
                <div className="flex items-center justify-between text-green-600">
                  <span className="font-body text-xs">You save</span>
                  <span className="font-numeric text-xs font-medium">₹{savings.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="h-px bg-border/50" />
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-medium text-foreground">Total</span>
                <span className="font-numeric text-xl font-semibold text-primary">
                  ₹{orderTotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckoutClick}
              className="w-full bg-primary text-primary-foreground py-3.5 font-body text-sm font-semibold tracking-wider uppercase rounded-xl hover:bg-primary/90 transition-all shadow-md hover:shadow-lg"
            >
              Proceed to Checkout
            </button>
          </div>
        )}

        {/* Payment step */}
        {isAuthenticated && checkoutStep === "payment" && (
          <div className="border-t border-border/50 px-6 py-6 bg-background animate-in slide-in-from-bottom duration-200 flex-1 overflow-y-auto">
            {selectedAddress ? (
              <div className="mb-5 p-3 rounded-xl border border-primary/15 bg-primary/5">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-body mb-1">Deliver to</p>
                <p className="font-body text-sm font-semibold">{selectedAddress.label} — {selectedAddress.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                  {selectedAddress.addressLine1}, {selectedAddress.city} {selectedAddress.pincode}
                </p>
              </div>
            ) : null}

            <p className="font-display text-lg font-medium text-foreground mb-1">Choose Payment Method</p>
            <p className="font-body text-xs text-muted-foreground mb-5">
              Order Total:{" "}
              <span className="font-numeric font-semibold text-primary text-sm">₹{orderTotal.toLocaleString("en-IN")}</span>
            </p>

            <div className="space-y-3">
              <button
                onClick={handleCOD}
                disabled={isProcessing}
                className="w-full flex items-center gap-4 p-4 border-2 border-primary/15 rounded-xl hover:border-primary hover:bg-primary/5 transition-all text-left group"
              >
                <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-amber-100 transition-colors border border-amber-200/50">
                  <Truck className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <p className="font-body text-sm font-semibold text-foreground">Cash on Delivery</p>
                  <p className="font-body text-xs text-muted-foreground mt-0.5">Pay when your order arrives</p>
                </div>
              </button>

              <button
                onClick={handleOnlinePayment}
                disabled={isProcessing}
                className="w-full flex items-center gap-4 p-4 border-2 border-primary/15 rounded-xl hover:border-primary hover:bg-primary/5 transition-all text-left group"
              >
                <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors border border-blue-200/50">
                  <CreditCard className="w-5 h-5 text-blue-700" />
                </div>
                <div>
                  <p className="font-body text-sm font-semibold text-foreground">
                    Pay Online {isProcessing && <span className="text-muted-foreground text-xs">(Processing...)</span>}
                  </p>
                  <p className="font-body text-xs text-muted-foreground mt-0.5">UPI, Card, Net Banking via Razorpay</p>
                </div>
              </button>

              <button
                onClick={() => setCheckoutStep("address")}
                className="w-full py-2.5 font-body text-xs text-muted-foreground hover:text-foreground transition-colors text-center"
              >
                ← Change address
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};

export default CartDrawer;
