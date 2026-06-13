import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { filesToBase64, submitCustomDesign, type CustomDesignSubmitPayload } from "@/lib/customDesignApi";
import type { UploadedImage } from "@/components/custom-design/ImageUploadZone";

export interface CustomDesignFormData {
  category: string;
  description: string;
  budget?: string;
  deliveryCity?: string;
  size?: string;
  material?: string;
  location?: string;
  images?: UploadedImage[];
}

export function useCustomDesignSubmit() {
  const { user, token, isAuthenticated, openAuthModal } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  const submit = useCallback(
    async (data: CustomDesignFormData) => {
      if (!isAuthenticated || !token) {
        openAuthModal("login");
        toast.error("Please sign in to submit a custom design request");
        return false;
      }

      const name = user?.name?.trim();
      const phone = user?.mobileNumber?.trim();
      const email = user?.email?.trim();

      if (!name || !phone) {
        toast.error("Please complete your profile with name and phone number before submitting");
        return false;
      }

      if (!data.description?.trim()) {
        toast.error("Please add a description for your design request");
        return false;
      }

      setSubmitting(true);
      try {
        let referenceImages: string[] | undefined;
        if (data.images?.length) {
          referenceImages = await filesToBase64(data.images.map((img) => img.file));
        }

        const payload: CustomDesignSubmitPayload = {
          name,
          phone,
          email: email || "",
          category: data.category,
          description: data.description.trim(),
          budget: data.budget,
          deliveryCity: data.deliveryCity,
          size: data.size,
          material: data.material,
          location: data.location,
          referenceImages,
        };

        await submitCustomDesign(token, payload);
        setSuccessOpen(true);
        return true;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Submission failed");
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [isAuthenticated, token, user, openAuthModal],
  );

  return { submit, submitting, successOpen, setSuccessOpen };
}
