const shimmer = "animate-pulse bg-[#7D624D]/8 rounded-xl";

const PageCatalogSkeleton = () => (
  <div className="space-y-10" aria-busy="true" aria-label="Loading page">
    <div className="space-y-3">
      <div className={`h-3 w-48 ${shimmer}`} />
      <div className={`h-10 w-2/3 max-w-md ${shimmer}`} />
    </div>
    <div className={`min-h-[280px] sm:min-h-[360px] w-full ${shimmer} rounded-3xl`} />
    <div className="space-y-4">
      <div className={`h-8 w-56 ${shimmer}`} />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className={`aspect-[4/5] w-full ${shimmer}`} />
            <div className={`h-4 w-3/4 ${shimmer}`} />
            <div className={`h-4 w-1/2 ${shimmer}`} />
          </div>
        ))}
      </div>
    </div>
    <div className={`min-h-[200px] w-full ${shimmer} rounded-3xl`} />
  </div>
);

export default PageCatalogSkeleton;
