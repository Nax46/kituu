import { cn } from "@/lib/utils";

const ProductCardSkeleton = ({ className }: { className?: string }) => (
  <div
    className={cn(
      "premium-card overflow-hidden animate-pulse border-[#8b1a1a]/8",
      className,
    )}
  >
    <div className="aspect-[4/5] bg-[#8b1a1a]/8" />
    <div className="p-4 space-y-3">
      <div className="h-3 w-1/3 bg-[#8b1a1a]/10 rounded" />
      <div className="h-4 w-full bg-[#8b1a1a]/10 rounded" />
      <div className="h-4 w-2/3 bg-[#8b1a1a]/10 rounded" />
      <div className="h-5 w-1/4 bg-[#8b1a1a]/10 rounded mt-4" />
    </div>
  </div>
);

export default ProductCardSkeleton;
