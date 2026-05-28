import { usePageTitle } from "@/components/layout/usePageTitle";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

const BlogStudioPage = () => {
  usePageTitle("Blog Studio | OnCanvas");

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-10 sm:-mt-14 lg:-mt-16">
      <div className="px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <Breadcrumbs
          items={[
            { label: "Home", path: "/" },
            { label: "Blog", path: "/blog" },
            { label: "Blog Studio" },
          ]}
        />
      </div>

      <main className="page-container px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="max-w-3xl rounded-2xl border border-[#8b1a1a]/10 bg-gradient-to-br from-[#fffaf8] to-white p-6 sm:p-8 shadow-[0_16px_40px_rgba(139,26,26,0.08)]">
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#8b1a1a]/60 font-semibold mb-3">
            Internal Tool
          </p>
          <h1 className="font-display text-3xl text-[#8b1a1a] mb-3">Blog Studio</h1>
          <p className="font-body text-[#4A2511]/75 leading-relaxed">
            Use `npm run blog:new` from project root to add new blog posts quickly.
            This page exists to support routing and future editor integration.
          </p>
        </div>
      </main>
    </div>
  );
};

export default BlogStudioPage;
