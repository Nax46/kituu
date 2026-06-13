import { getApiUrl } from "@/lib/api";

export interface CustomDesignSubmitPayload {
  name: string;
  phone: string;
  email: string;
  category: string;
  description: string;
  budget?: string;
  deliveryCity?: string;
  expectedDeliveryDate?: string;
  referenceImages?: string[];
  location?: string;
  size?: string;
  material?: string;
}

export async function filesToBase64(files: File[]): Promise<string[]> {
  const results: string[] = [];
  for (const file of files) {
    if (file.size > 5 * 1024 * 1024) {
      throw new Error(`"${file.name}" exceeds the 5MB size limit`);
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error(`Failed to read "${file.name}"`));
      reader.readAsDataURL(file);
    });
    results.push(dataUrl);
  }
  return results;
}

export async function submitCustomDesign(
  token: string,
  payload: CustomDesignSubmitPayload,
): Promise<void> {
  const response = await fetch(`${getApiUrl()}/custom-orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (json.code === "EMAIL_NOT_VERIFIED") {
      window.location.assign(`/verify-otp?email=${encodeURIComponent(json.email || payload.email)}`);
      return;
    }
    throw new Error(json.message || "Could not submit your design request");
  }
}
