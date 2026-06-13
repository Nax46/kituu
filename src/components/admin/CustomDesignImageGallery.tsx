import { useState } from "react";
import { Download, X, ZoomIn } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { resolveMediaUrl } from "@/lib/adminUi";
import { cn } from "@/lib/utils";

interface CustomDesignImageGalleryProps {
  urls: string[];
  className?: string;
}

function fileNameFromUrl(url: string, index: number): string {
  const segment = url.split("/").pop() || `reference-${index + 1}`;
  return segment.includes(".") ? segment : `${segment}.jpg`;
}

export default function CustomDesignImageGallery({ urls, className }: CustomDesignImageGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (urls.length === 0) {
    return <p className="text-sm text-muted-foreground">No reference images uploaded.</p>;
  }

  const resolved = urls.map((url) => resolveMediaUrl(url));
  const activeUrl = lightboxIndex !== null ? resolved[lightboxIndex] : null;

  const downloadImage = async (url: string, index: number) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = fileNameFromUrl(url, index);
      anchor.click();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className={className}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Reference images ({urls.length})
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {resolved.map((url, index) => (
          <div
            key={`${url}-${index}`}
            className="group relative overflow-hidden rounded-xl border border-border bg-muted/30"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(index)}
              className="block w-full"
              aria-label={`View reference image ${index + 1}`}
            >
              <img
                src={url}
                alt={`Reference ${index + 1}`}
                className="aspect-square w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                loading="lazy"
              />
            </button>
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="inline-flex items-center gap-1 rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-foreground"
              >
                <ZoomIn className="h-3 w-3" />
                View
              </button>
              <button
                type="button"
                onClick={() => void downloadImage(url, index)}
                className="inline-flex items-center gap-1 rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-foreground"
              >
                <Download className="h-3 w-3" />
                Download
              </button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={lightboxIndex !== null} onOpenChange={() => setLightboxIndex(null)}>
        <DialogContent className="max-h-[95vh] max-w-4xl border-border bg-card p-2 sm:p-4">
          {activeUrl && lightboxIndex !== null ? (
            <div className="relative">
              <img
                src={activeUrl}
                alt={`Reference ${lightboxIndex + 1}`}
                className={cn("mx-auto max-h-[80vh] w-auto rounded-lg object-contain")}
              />
              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">
                  Image {lightboxIndex + 1} of {resolved.length}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void downloadImage(activeUrl, lightboxIndex)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted/50"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted/50"
                  >
                    <X className="h-4 w-4" />
                    Close
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
