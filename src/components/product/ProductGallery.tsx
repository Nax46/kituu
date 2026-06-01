import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { onProductImageError } from "@/lib/productImage";
import { getProductPageGalleryImages } from "@/lib/productImages";

interface ProductGalleryProps {
  images?: unknown;
  image?: string;
  galleryImages?: string[];
  name: string;
}

const ProductGallery = ({ images, image, galleryImages, name }: ProductGalleryProps) => {
  const galleryImagesList = useMemo(
    () => getProductPageGalleryImages({ images, image, galleryImages }),
    [images, image, galleryImages],
  );

  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (selectedIndex >= galleryImagesList.length) {
      setSelectedIndex(0);
    }
  }, [selectedIndex, galleryImagesList.length]);

  const active = galleryImagesList[selectedIndex] ?? galleryImagesList[0];
  const activeSrc = active?.url ?? image ?? "/placeholder.jpg";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#8b1a1a]/10 bg-[#F3EDE8]">
        <AnimatePresence mode="wait">
          <motion.img
            key={`${selectedIndex}-${activeSrc}`}
            src={activeSrc}
            alt={`${name} — ${active?.label ?? "Front"}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
            onError={(e) => onProductImageError(e, activeSrc)}
          />
        </AnimatePresence>
      </div>

      <div
        className="mt-2 flex w-full justify-start gap-2.5 overflow-x-auto pb-1 pl-0.5 snap-x snap-mandatory scrollbar-none touch-pan-x sm:gap-3 md:pl-1"
        data-testid="product-gallery-thumbnails"
      >
        {galleryImagesList.map((img, index) => (
          <button
            key={`thumb-${index}-${img.label}`}
            type="button"
            onClick={() => setSelectedIndex(index)}
            aria-label={`${img.label} view`}
            aria-current={selectedIndex === index ? "true" : undefined}
            className={cn(
              "flex shrink-0 snap-start flex-col items-center gap-1.5 transition-opacity",
              selectedIndex === index ? "opacity-100" : "opacity-75 hover:opacity-100",
            )}
          >
            <span
              className={cn(
                "block h-14 w-14 overflow-hidden rounded-lg border-2 sm:h-16 sm:w-16",
                selectedIndex === index ? "border-red-600" : "border-[#8b1a1a]/15",
              )}
            >
              <img
                src={img.url}
                alt={img.label}
                className="h-full w-full object-cover"
                draggable={false}
                onError={(e) => onProductImageError(e, img.url)}
              />
            </span>
            <span
              className={cn(
                "max-w-[4.5rem] truncate text-center font-body text-[9px] uppercase tracking-[0.18em] sm:max-w-none sm:text-[10px] sm:tracking-[0.2em]",
                selectedIndex === index ? "text-[#b22222]" : "text-[#8b1a1a]/50",
              )}
            >
              {img.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProductGallery;
