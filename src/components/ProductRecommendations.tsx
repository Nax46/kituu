import { useCallback, useEffect, useMemo, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { products, type Product } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

const VISIBLE_AT_ONCE = 5;
const SLIDE_SIZE = `${100 / VISIBLE_AT_ONCE}%`;

function getRecommendations(currentId: number): Product[] {
  const current = products.find((p) => p.id === currentId);
  const others = products.filter((p) => p.id !== currentId);
  if (!current) return others;

  const sameCategory = others.filter((p) => p.category === current.category);
  const otherCategories = others.filter((p) => p.category !== current.category);
  return [...sameCategory, ...otherCategories];
}

interface ProductRecommendationsProps {
  currentProductId: number;
}

const ProductRecommendations = ({ currentProductId }: ProductRecommendationsProps) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const tweenRaf = useRef<number | null>(null);
  const recommendations = useMemo(
    () => getRecommendations(currentProductId),
    [currentProductId],
  );

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    containScroll: false,
    dragFree: false,
    skipSnaps: false,
    watchDrag: (_, event) => {
      if (event.pointerType === "touch") return true;
      return typeof window !== "undefined" && "ontouchstart" in window;
    },
  });

  const applyCenterHighlight = useCallback(() => {
    if (!emblaApi) return;

    const root = emblaApi.rootNode();
    const rootRect = root.getBoundingClientRect();
    const rootCenter = rootRect.left + rootRect.width / 2;

    emblaApi.slideNodes().forEach((slide) => {
      const inner = slide.querySelector<HTMLElement>("[data-reco-inner]");
      if (!inner) return;

      const rect = slide.getBoundingClientRect();
      const slideCenter = rect.left + rect.width / 2;
      const offset = Math.abs(rootCenter - slideCenter);
      const isCenter = offset < rootRect.width * 0.08;

      inner.style.transform = "scale(1)";
      inner.style.opacity = "1";
      inner.dataset.center = isCenter ? "true" : "false";
      slide.style.zIndex = isCenter ? "20" : "10";
    });
  }, [emblaApi]);

  const onScroll = useCallback(() => {
    if (tweenRaf.current !== null) cancelAnimationFrame(tweenRaf.current);
    tweenRaf.current = requestAnimationFrame(() => {
      applyCenterHighlight();
      tweenRaf.current = null;
    });
  }, [applyCenterHighlight]);

  useEffect(() => {
    if (!emblaApi) return;

    applyCenterHighlight();
    emblaApi.on("scroll", onScroll);
    emblaApi.on("reInit", applyCenterHighlight);
    emblaApi.on("resize", applyCenterHighlight);
    emblaApi.on("select", applyCenterHighlight);

    return () => {
      emblaApi.off("scroll", onScroll);
      emblaApi.off("reInit", applyCenterHighlight);
      emblaApi.off("resize", applyCenterHighlight);
      emblaApi.off("select", applyCenterHighlight);
    };
  }, [emblaApi, onScroll, applyCenterHighlight]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit({ loop: recommendations.length > 1, align: "center" });
    applyCenterHighlight();
  }, [emblaApi, recommendations, currentProductId, applyCenterHighlight]);

  useEffect(() => {
    if (!emblaApi || isMobile) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        emblaApi.scrollPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        emblaApi.scrollNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [emblaApi, isMobile]);

  if (recommendations.length === 0) return null;

  const handleProductClick = (id: number) => {
    navigate(`/product/${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section
      className="mt-16 lg:mt-20 pt-14 border-t border-border/80"
      aria-label="More products you may like"
    >
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-primary/80" />
          <span className="text-[10px] font-body font-medium uppercase tracking-[0.25em] text-primary/90">
            Handpicked for you
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-light text-foreground mb-3">
          You May Also Like
        </h2>
        <p className="text-sm font-body text-muted-foreground max-w-md mx-auto leading-relaxed">
          {isMobile
            ? "Swipe to see more — five pieces at a time."
            : "Five at a time — swipe, arrow keys, or buttons for the rest."}
        </p>
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-1 sm:px-2">
        <div ref={emblaRef} className="reco-viewport overflow-hidden py-4 sm:py-8">
          <div className="flex touch-pan-y items-stretch">
            {recommendations.map((item) => (
              <div
                key={item.id}
                className="reco-slide min-w-0 px-1 sm:px-1.5 flex justify-center items-center"
                style={{ flex: `0 0 ${SLIDE_SIZE}` }}
              >
                <div
                  data-reco-inner
                  data-center="false"
                  className="reco-slide-inner group/card relative w-full max-w-[200px] sm:max-w-none mx-auto will-change-transform"
                >
                  {!isMobile && (
                    <span
                      className={cn(
                        "pointer-events-none absolute right-full top-1/2 z-30 -translate-y-1/2",
                        "mr-1 max-w-[3.5rem] sm:max-w-[4rem] text-right",
                        "font-body text-[8px] sm:text-[9px] uppercase tracking-[0.18em] leading-tight",
                        "text-muted-foreground/80 line-clamp-3",
                        "opacity-0 translate-x-1 transition-all duration-300 ease-out",
                        "group-hover/card:opacity-100 group-hover/card:translate-x-0",
                        "group-focus-within/card:opacity-100 group-focus-within/card:translate-x-0",
                      )}
                      aria-hidden
                    >
                      {item.category}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleProductClick(item.id)}
                    className={cn(
                      "reco-card group/btn w-full text-left",
                      "flex flex-col rounded-sm overflow-hidden",
                      "border border-border/40 bg-card",
                      "shadow-[0_4px_24px_-8px_hsl(var(--foreground)/0.08)]",
                      "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      "group-data-[center=true]/card:border-primary/25",
                      "group-data-[center=true]/card:shadow-[0_16px_48px_-16px_hsl(var(--primary)/0.22)]",
                      "hover:-translate-y-1 hover:border-primary/35",
                      "hover:shadow-[0_12px_40px_-12px_hsl(var(--primary)/0.2)]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    )}
                    aria-label={`View ${item.name}, ${item.category}`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F9F7F5]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:scale-[1.06]"
                          loading="lazy"
                          draggable={false}
                        />
                      ) : (
                        <div
                          className="h-full w-full transition-opacity duration-500 group-hover/btn:opacity-70"
                          style={{ backgroundColor: item.color, opacity: 0.5 }}
                        />
                      )}
                      <div
                        className={cn(
                          "absolute inset-0 bg-gradient-to-t from-foreground/45 via-transparent to-transparent",
                          "opacity-0 transition-opacity duration-500",
                          "group-hover/btn:opacity-100",
                          "group-data-[center=true]/card:opacity-0",
                        )}
                      />
                    </div>

                    <div
                      className={cn(
                        "px-2 py-2 sm:py-3 text-center border-t border-border/30 bg-card/95",
                        "transition-colors duration-500",
                        "group-data-[center=true]/card:bg-primary/[0.04]",
                        "group-hover/btn:bg-primary/[0.06]",
                      )}
                    >
                      <h3
                        className={cn(
                          "font-body text-[10px] sm:text-xs font-medium text-foreground leading-snug",
                          "line-clamp-2 transition-all duration-300",
                          "group-data-[center=true]/card:text-sm group-data-[center=true]/card:font-medium",
                          "group-hover/btn:text-primary group-hover/btn:tracking-wide",
                        )}
                      >
                        {item.name}
                      </h3>
                    </div>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {!isMobile && (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => emblaApi?.scrollPrev()}
              className={cn(
                "absolute left-0 top-1/2 -translate-y-1/2 z-30",
                "h-10 w-10 sm:h-11 sm:w-11 rounded-full",
                "border-border/80 bg-background/90 backdrop-blur-sm shadow-md",
                "hover:bg-primary hover:text-primary-foreground hover:border-primary",
                "transition-all duration-300 hover:scale-105",
              )}
              aria-label="Previous products"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => emblaApi?.scrollNext()}
              className={cn(
                "absolute right-0 top-1/2 -translate-y-1/2 z-30",
                "h-10 w-10 sm:h-11 sm:w-11 rounded-full",
                "border-border/80 bg-background/90 backdrop-blur-sm shadow-md",
                "hover:bg-primary hover:text-primary-foreground hover:border-primary",
                "transition-all duration-300 hover:scale-105",
              )}
              aria-label="Next products"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </section>
  );
};

export default ProductRecommendations;
