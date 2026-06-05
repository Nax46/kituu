import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { countSearchResults, searchProducts } from "@/lib/catalog";
import SearchSuggestions, { saveRecentSearch } from "@/components/product/SearchSuggestions";
import { cn } from "@/lib/utils";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

const SearchOverlay = ({ open, onClose }: SearchOverlayProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const searchResults = useMemo(() => searchProducts(searchQuery, { limit: 8 }), [searchQuery]);
  const totalResults = useMemo(() => countSearchResults(searchQuery), [searchQuery]);

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) {
      setSearchQuery("");
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 100);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const goToSearchResults = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    saveRecentSearch(trimmed);
    setSearchQuery("");
    onClose();
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    goToSearchResults(searchQuery);
  };

  const handleSelect = (productId: string) => {
    if (searchQuery.trim()) saveRecentSearch(searchQuery);
    setSearchQuery("");
    onClose();
    navigate(`/product/${productId}`);
  };

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex items-start justify-center pt-[12vh] sm:pt-[15vh] px-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Search products"
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#1f120c]/85"
        onClick={onClose}
        aria-label="Close search"
      />

      <div className="relative w-full max-w-2xl animate-in zoom-in-95 slide-in-from-top-4 duration-300">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#8b1a1a]/20 bg-[#F9F7F5] shadow-[0_24px_64px_rgba(139,26,26,0.18)] overflow-hidden"
        >
          <div className="flex items-center gap-2 px-4 sm:px-6 py-4 border-b border-primary/10">
            <Search className="w-5 h-5 text-primary/50 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lamps, wall art, clocks..."
              className="flex-1 bg-transparent text-base sm:text-lg font-body text-foreground placeholder:text-primary/35 focus:outline-none"
              aria-label="Search products"
              autoComplete="off"
            />
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="px-2 py-1 rounded-lg text-xs font-body font-semibold text-primary/70 hover:text-primary hover:bg-primary/5 transition-all duration-300"
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-primary/60 hover:text-primary hover:bg-primary/5 transition-all duration-300"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <SearchSuggestions
            query={searchQuery}
            results={searchResults}
            totalCount={totalResults}
            onSelect={handleSelect}
            onApplySearch={goToSearchResults}
            onViewAll={() => goToSearchResults(searchQuery)}
          />
        </form>

        <p className="mt-4 text-center text-xs text-white/80 font-body tracking-wide">
          Press <kbd className={cn("px-1.5 py-0.5 rounded bg-white/20")}>Enter</kbd> for all results ·{" "}
          <kbd className={cn("px-1.5 py-0.5 rounded bg-white/20")}>Esc</kbd> to close
        </p>
      </div>
    </div>,
    document.body,
  );
};

export default SearchOverlay;
