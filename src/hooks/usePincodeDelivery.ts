import { useCallback, useRef, useState } from "react";
import { lookupPincode, validateDelivery } from "@/lib/locationApi";

export type DeliveryStatus = "unknown" | "available" | "unavailable";

export function usePincodeDelivery() {
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryStatus>("unknown");
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const requestId = useRef(0);

  const resetDelivery = useCallback(() => {
    setDeliveryStatus("unknown");
    setDeliveryMessage("");
  }, []);

  const applyLookup = useCallback((deliveryAvailable: boolean) => {
    setDeliveryStatus(deliveryAvailable ? "available" : "unavailable");
    setDeliveryMessage(
      deliveryAvailable ? "✓ Delivery Available" : "✕ Delivery Not Available",
    );
    return deliveryAvailable;
  }, []);

  const handlePincodeChange = useCallback(
    async (
      raw: string,
      onResolved?: (lookup: { city: string; state: string; district: string }) => void,
    ) => {
      const pin = raw.replace(/\D/g, "").slice(0, 6);
      resetDelivery();

      if (pin.length !== 6) return pin;

      const id = ++requestId.current;
      setPincodeLoading(true);
      try {
        const lookup = await lookupPincode(pin);
        if (id !== requestId.current) return pin;

        if (!lookup) {
          setDeliveryStatus("unavailable");
          setDeliveryMessage("✕ Invalid pincode");
          return pin;
        }

        onResolved?.({
          city: lookup.city,
          state: lookup.state,
          district: lookup.district,
        });
        applyLookup(lookup.deliveryAvailable);
      } finally {
        if (id === requestId.current) setPincodeLoading(false);
      }
      return pin;
    },
    [applyLookup, resetDelivery],
  );

  const ensureDeliverable = useCallback(async (pincode: string): Promise<boolean> => {
    const pin = pincode.replace(/\D/g, "").slice(0, 6);
    console.log("[checkout/address] ensureDeliverable", { pincode: pin, deliveryStatus });
    if (pin.length !== 6) {
      setDeliveryStatus("unavailable");
      setDeliveryMessage("✕ Invalid pincode");
      return false;
    }

    if (deliveryStatus === "available") return true;
    if (deliveryStatus === "unavailable") return false;

    setPincodeLoading(true);
    try {
      const result = await validateDelivery(pin);
      console.log("[checkout/address] ensureDeliverable result", result);
      if (!result.valid) {
        setDeliveryStatus("unavailable");
        setDeliveryMessage(result.message || "✕ Delivery Not Available");
        return false;
      }
      applyLookup(true);
      return true;
    } finally {
      setPincodeLoading(false);
    }
  }, [applyLookup, deliveryStatus]);

  const validatePincodeForCheckout = useCallback(async (pincode: string): Promise<boolean> => {
    const pin = pincode.replace(/\D/g, "").slice(0, 6);
    console.log("[checkout/address] validatePincodeForCheckout", { pincode: pin });
    if (pin.length !== 6) return false;

    const result = await validateDelivery(pin);
    console.log("[checkout/address] validatePincodeForCheckout result", result);
    if (!result.valid) {
      setDeliveryStatus("unavailable");
      setDeliveryMessage(
        result.message || "Currently we do not deliver to this location.",
      );
      return false;
    }
    applyLookup(true);
    return true;
  }, [applyLookup]);

  return {
    pincodeLoading,
    deliveryStatus,
    deliveryMessage,
    resetDelivery,
    handlePincodeChange,
    ensureDeliverable,
    validatePincodeForCheckout,
    canSave: deliveryStatus !== "unavailable",
  };
}
