// import { useEffect, useMemo, useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { cn } from "@/lib/utils";
// import { onProductImageError } from "@/lib/productImage";
// import { getProductPageGalleryImages } from "@/lib/productImages";

// interface ProductGalleryProps {
//   images?: unknown;
//   image?: string;
//   galleryImages?: string[];
//   name: string;
// }

// const ProductGallery = ({ images, image, galleryImages, name }: ProductGalleryProps) => {
//   const galleryImagesList = useMemo(
//     () => getProductPageGalleryImages({ images, image, galleryImages }),
//     [images, image, galleryImages],
//   );

//   const [selectedIndex, setSelectedIndex] = useState(0);

//   useEffect(() => {
//     if (selectedIndex >= galleryImagesList.length) {
//       setSelectedIndex(0);
//     }
//   }, [selectedIndex, galleryImagesList.length]);

//   const active = galleryImagesList[selectedIndex] ?? galleryImagesList[0];
//   const activeSrc = active?.url ?? image ?? "/placeholder.jpg";

//   return (
//     <div className="flex w-full flex-col gap-3">
//       <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#8b1a1a]/10 bg-[#F3EDE8]">
//         <AnimatePresence mode="wait">
//           <motion.img
//             key={`${selectedIndex}-${activeSrc}`}
//             src={activeSrc}
//             alt={`${name} — ${active?.label ?? "Front"}`}
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             transition={{ duration: 0.35, ease: "easeInOut" }}
//             className="absolute inset-0 h-full w-full object-cover"
//             draggable={false}
//             onError={(e) => onProductImageError(e, activeSrc)}
//           />
//         </AnimatePresence>
//       </div>

//       <div
//         className="mt-2 flex w-full justify-start gap-2.5 overflow-x-auto pb-1 pl-0.5 snap-x snap-mandatory scrollbar-none touch-pan-x sm:gap-3 md:pl-1"
//         data-testid="product-gallery-thumbnails"
//       >
//         {galleryImagesList.map((img, index) => (
//           <button
//             key={`thumb-${index}-${img.label}`}
//             type="button"
//             onClick={() => setSelectedIndex(index)}
//             aria-label={`${img.label} view`}
//             aria-current={selectedIndex === index ? "true" : undefined}
//             className={cn(
//               "flex shrink-0 snap-start flex-col items-center gap-1.5 transition-opacity",
//               selectedIndex === index ? "opacity-100" : "opacity-75 hover:opacity-100",
//             )}
//           >
//             <span
//               className={cn(
//                 "block h-14 w-14 overflow-hidden rounded-lg border-2 sm:h-16 sm:w-16",
//                 selectedIndex === index ? "border-red-600" : "border-[#8b1a1a]/15",
//               )}
//             >
//               <img
//                 src={img.url}
//                 alt={img.label}
//                 className="h-full w-full object-cover"
//                 draggable={false}
//                 onError={(e) => onProductImageError(e, img.url)}
//               />
//             </span>
//             <span
//               className={cn(
//                 "max-w-[4.5rem] truncate text-center font-body text-[9px] uppercase tracking-[0.18em] sm:max-w-none sm:text-[10px] sm:tracking-[0.2em]",
//                 selectedIndex === index ? "text-[#b22222]" : "text-[#8b1a1a]/50",
//               )}
//             >
//               {img.label}
//             </span>
//           </button>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default ProductGallery;
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    if (selectedIndex >= galleryImagesList.length) setSelectedIndex(0);
  }, [selectedIndex, galleryImagesList.length]);

  const active = galleryImagesList[selectedIndex] ?? galleryImagesList[0];
  const activeSrc = active?.url ?? image ?? "/placeholder.jpg";
  const total = galleryImagesList.length;

  const prev = () => {
    setDirection(-1);
    setSelectedIndex((i) => (i - 1 + total) % total);
  };

  const next = () => {
    setDirection(1);
    setSelectedIndex((i) => (i + 1) % total);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Main image with arrows */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#8b1a1a]/10 bg-[#F3EDE8]">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.img
            key={`${selectedIndex}-${activeSrc}`}
            src={activeSrc}
            alt={`${name} — ${active?.label ?? "Front"}`}
            custom={direction}
            initial={{ opacity: 0, x: direction * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -60 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
            onError={(e) => onProductImageError(e, activeSrc)}
          />
        </AnimatePresence>

        {/* Left arrow */}
        {total > 1 && (
          <button
            type="button"
            onClick={prev}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/80 shadow flex items-center justify-center hover:bg-white transition-colors"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5 text-[#8b1a1a]" />
          </button>
        )}

        {/* Right arrow */}
        {total > 1 && (
          <button
            type="button"
            onClick={next}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/80 shadow flex items-center justify-center hover:bg-white transition-colors"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5 text-[#8b1a1a]" />
          </button>
        )}

        {/* Dot indicators */}
        {total > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {galleryImagesList.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => { setDirection(i > selectedIndex ? 1 : -1); setSelectedIndex(i); }}
                className={cn(
                  "w-1.5 h-1.5 rounded-full transition-all",
                  i === selectedIndex ? "bg-white w-4" : "bg-white/50"
                )}
                aria-label={`Go to image ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductGallery;