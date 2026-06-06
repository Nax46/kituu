import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Search, CalendarDays, Clock3, ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { usePageTitle } from "@/components/layout/usePageTitle";
import { BLOG_ARTICLES, BLOG_SECTIONS } from "@/lib/blogData";
import { cn } from "@/lib/utils";

const POSTS_PER_PAGE = 6;

const Blog = () => {
  usePageTitle("Blog — Wooden Art, Craft & Home Decor Inspiration | OnCanvas Bundi");
  const [query, setQuery] = useState("");
  const [activeSection, setActiveSection] = useState<"all" | (typeof BLOG_SECTIONS)[number]["id"]>("all");
  const [visibleCount, setVisibleCount] = useState(POSTS_PER_PAGE);

  const allCategories = useMemo(
    () => Array.from(new Set(BLOG_ARTICLES.map((post) => post.category))),
    []
  );

  const featuredPost = BLOG_ARTICLES[0];

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_ARTICLES.filter((post) => {
      const sectionMatch = activeSection === "all" || post.section === activeSection;
      const textMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return sectionMatch && textMatch;
    });
  }, [query, activeSection]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const hasMore = filteredPosts.length > visibleCount;

  const pageUrl =
    typeof window !== "undefined" ? `${window.location.origin}/blog` : "https://www.oncanvas.in/blog";

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-10 sm:-mt-14 lg:-mt-16">
      <Helmet>
        <title>Blog — Wooden Art, Craft & Home Decor Inspiration | OnCanvas Bundi</title>
        <meta
          name="description"
          content="Read about handcrafted wooden art, Bundi craft traditions, home decor ideas, gifting guides & more from OnCanvas by Aryans Art."
        />
        <meta
          name="keywords"
          content="wooden art blog India, Bundi craft, handmade decor ideas, gifting guide India, Rajasthan art"
        />
        <link rel="canonical" href={pageUrl} />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Blog — Wooden Art, Craft & Home Decor Inspiration | OnCanvas Bundi" />
        <meta property="og:description" content="Read about handcrafted wooden art, Bundi craft traditions, home decor ideas, gifting guides & more from OnCanvas by Aryans Art." />
        <meta property="og:image" content="https://www.oncanvas.in/og-image.jpg" />
        <meta property="og:site_name" content="OnCanvas by Aryans Art" />
        <meta property="og:url" content={pageUrl} />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Blog — Wooden Art, Craft & Home Decor Inspiration | OnCanvas Bundi" />
        <meta name="twitter:description" content="Read about handcrafted wooden art, Bundi craft traditions, home decor ideas, gifting guides & more from OnCanvas by Aryans Art." />
        <meta name="twitter:image" content="https://www.oncanvas.in/og-image.jpg" />
      </Helmet>

      <div className="px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <Breadcrumbs
          items={[
            { label: "Home", path: "/" },
            { label: "Blog" },
          ]}
        />
      </div>
      <main className="pb-20">
        <div className="relative h-[42vh] min-h-[320px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1400&q=80"
              alt="OnCanvas blog hero"
              className="w-full h-full object-cover brightness-[0.4]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#2b1710]/10 via-[#2b1710]/60 to-[#2b1710]/80" />
          <div className="relative z-10 text-center px-4 max-w-3xl mx-auto mt-8">
            <h1 className="type-hero text-white mb-4">OnCanvas Journal</h1>
            <p className="type-body text-white/85 text-base sm:text-lg max-w-xl mx-auto">
              Weekly stories, expert styling tips, and decor ideas to help you choose canvas art with confidence.
            </p>
          </div>
        </div>

        <div className="page-container px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
          <section className="rounded-3xl border border-[#8b1a1a]/10 bg-gradient-to-br from-[#fffaf8] via-[#fff] to-[#f8f1eb] p-6 md:p-8 shadow-[0_22px_60px_rgba(139,26,26,0.08)]">
            <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6 md:gap-8 items-center">
              <Link to={`/blog/${featuredPost.slug}`} className="group block rounded-2xl overflow-hidden">
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
                  <img
                    src={featuredPost.image}
                    alt={featuredPost.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] tracking-wider font-semibold uppercase text-[#8b1a1a]">
                    Featured
                  </span>
                  <div className="absolute left-4 right-4 bottom-4">
                    <h2 className="font-display text-white text-xl sm:text-2xl leading-tight">{featuredPost.title}</h2>
                  </div>
                </div>
              </Link>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#8b1a1a]/60 mb-3">Editor pick</p>
                <h3 className="font-display text-2xl md:text-3xl text-[#4A2511] mb-3">{featuredPost.title}</h3>
                <p className="font-body text-[#4A2511]/75 leading-relaxed mb-5">{featuredPost.excerpt}</p>
                <div className="flex items-center gap-4 text-xs text-[#4A2511]/65 mb-5">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5" /> {featuredPost.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock3 className="w-3.5 h-3.5" /> {featuredPost.readTime}
                  </span>
                </div>
                <Link
                  to={`/blog/${featuredPost.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#8b1a1a] px-5 py-2.5 text-white text-sm font-semibold hover:bg-[#6f1616] transition-colors"
                >
                  Read featured article <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#8b1a1a]/10 bg-white p-4 md:p-6">
            <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b1a1a]/45" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleCount(POSTS_PER_PAGE);
                  }}
                  placeholder="Search blog topics..."
                  className="w-full h-11 rounded-xl border border-[#8b1a1a]/15 bg-[#fffaf8] pl-10 pr-3 text-sm font-body focus:outline-none focus:ring-2 focus:ring-[#8b1a1a]/20"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("all");
                    setVisibleCount(POSTS_PER_PAGE);
                  }}
                  className={cn(
                    "px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors",
                    activeSection === "all"
                      ? "bg-[#8b1a1a] text-white border-[#8b1a1a]"
                      : "bg-[#fffaf8] text-[#8b1a1a] border-[#8b1a1a]/20 hover:bg-[#8b1a1a]/5"
                  )}
                >
                  All
                </button>
                {BLOG_SECTIONS.map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(section.id);
                      setVisibleCount(POSTS_PER_PAGE);
                    }}
                    className={cn(
                      "px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors",
                      activeSection === section.id
                        ? "bg-[#8b1a1a] text-white border-[#8b1a1a]"
                        : "bg-[#fffaf8] text-[#8b1a1a] border-[#8b1a1a]/20 hover:bg-[#8b1a1a]/5"
                    )}
                  >
                    {section.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-3 text-xs text-[#4A2511]/60 font-body">
              {filteredPosts.length} article{filteredPosts.length !== 1 ? "s" : ""} found • Categories: {allCategories.join(", ")}
            </p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
            {visiblePosts.map((post) => (
              <article key={post.slug} className="premium-card group">
                <Link to={`/blog/${post.slug}`} className="premium-card-media aspect-[4/3] block">
                  <img src={post.image} alt={post.title} loading="lazy" />
                  <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-white/95 border border-[#8b1a1a]/10">
                    <span className="type-eyebrow normal-case tracking-wider text-primary mb-0">{post.category}</span>
                  </div>
                </Link>

                <div className="premium-card-body">
                  <div className="flex items-center gap-2 type-eyebrow mb-2 normal-case tracking-widest">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5" /> {post.date}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-primary/30" />
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="w-3.5 h-3.5" /> {post.readTime}
                    </span>
                  </div>

                  <h3 className="type-card-title text-lg sm:text-xl mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>

                  <p className="type-body line-clamp-3 flex-1 mb-4">{post.excerpt}</p>

                  <Link to={`/blog/${post.slug}`} className="type-btn inline-flex items-center text-primary mt-auto">
                    Read Article
                    <svg
                      className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                </div>
              </article>
            ))}
          </section>

          {filteredPosts.length === 0 && (
            <div className="text-center py-14 rounded-2xl border border-[#8b1a1a]/10 bg-[#fffaf8]">
              <p className="font-display text-2xl text-[#8b1a1a] mb-2">No articles found</p>
              <p className="font-body text-sm text-[#4A2511]/70">Try a different keyword or clear filters.</p>
            </div>
          )}

          {hasMore && (
            <div className="mt-2 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + POSTS_PER_PAGE)}
                className="type-btn px-8 py-3 border border-[#8b1a1a]/20 text-primary rounded-full hover:bg-primary hover:text-primary-foreground transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-2"
              >
                Load More Articles
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Blog;
