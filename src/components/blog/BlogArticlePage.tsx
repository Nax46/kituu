import { Link, useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Facebook, Twitter, Linkedin, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { usePageTitle } from "@/components/layout/usePageTitle";
import ProductCard from "@/components/products/ProductCard";
import SectionHeader from "@/components/home/SectionHeader";
import { getArticleBySlug, BLOG_ARTICLES } from "@/lib/blogData";
import { getFeaturedProducts } from "@/lib/mockProducts";
import NotFound from "@/pages/NotFound";

const BlogArticlePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const article = slug ? getArticleBySlug(slug) : undefined;
  const relatedProducts = getFeaturedProducts().slice(0, 4);

  usePageTitle(article ? `${article.title} | OnCanvas Blog` : "Blog | OnCanvas");

  if (!article) {
    return <NotFound />;
  }

  // --- Logic for Previous/Next Navigation ---
  const currentIndex = BLOG_ARTICLES.findIndex((a) => a.slug === article.slug);
  const prevArticle = currentIndex > 0 ? BLOG_ARTICLES[currentIndex - 1] : null;
  const nextArticle = currentIndex < BLOG_ARTICLES.length - 1 ? BLOG_ARTICLES[currentIndex + 1] : null;

  // --- Logic for Related Blogs (Same Category) ---
  const relatedBlogs = BLOG_ARTICLES.filter((a) => a.category === article.category && a.slug !== article.slug).slice(0, 3);
  // If not enough related blogs, fill with latest
  if (relatedBlogs.length < 3) {
    const extraBlogs = BLOG_ARTICLES.filter((a) => a.slug !== article.slug && !relatedBlogs.includes(a)).slice(0, 3 - relatedBlogs.length);
    relatedBlogs.push(...extraBlogs);
  }

  // --- Social Share Logic ---
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = encodeURIComponent(`Check out this article: ${article.title}`);

  // --- Image Fallback Logic: CoverImage first, then Image ---
  const heroImageToDisplay = article.coverImage ? article.coverImage : article.image;

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-10 sm:-mt-14 lg:-mt-16">
      <div className="px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <Breadcrumbs
          items={[
            { label: "Home", path: "/" },
            { label: "Blog", path: "/blog" },
            { label: article.title },
          ]}
        />
      </div>

      <article>
        <div className="relative h-[40vh] min-h-[280px] flex items-end overflow-hidden">
          {/* UPDATED: Using heroImageToDisplay */}
          <img
            src={heroImageToDisplay}
            alt={article.title}
            className="absolute inset-0 w-full h-full object-cover brightness-[0.45]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2a1810]/95 via-[#2a1810]/40 to-transparent" />
          
          {/* Main Title Container */}
          <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#E8D5C4]/70 font-body mb-3">
              {article.category}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white italic leading-tight mb-4">
              {article.title}
            </h1>
            <div className="flex items-center gap-3 text-xs text-[#E8D5C4]/75 font-body uppercase tracking-wider">
              <span>{article.date}</span>
              <span className="w-1 h-1 rounded-full bg-[#E8D5C4]/40" />
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {article.readTime}
              </span>
              <span className="w-1 h-1 rounded-full bg-[#E8D5C4]/40" />
              <span>{article.author}</span>
            </div>
          </div>
        </div>

        {/* Article Body Container */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <p className="font-body text-lg text-[#4A2511]/80 leading-relaxed mb-8 italic">
            {article.excerpt}
          </p>

          {/* HTML Parsing Styles */}
          <style>{`
            .article-content-body h2 { font-size: 1.8rem; font-weight: 700; color: #7E1E1E; margin-top: 2.5rem; margin-bottom: 1rem; font-family: serif; }
            .article-content-body h3 { font-size: 1.4rem; font-weight: 600; color: #7E1E1E; margin-top: 2rem; margin-bottom: 1rem; font-family: serif; }
            .article-content-body p { margin-bottom: 1.2rem; }
            .article-content-body ul { list-style-type: disc; margin-left: 1.5rem; margin-bottom: 1.5rem; }
            .article-content-body ol { list-style-type: decimal; margin-left: 1.5rem; margin-bottom: 1.5rem; }
            .article-content-body li { margin-bottom: 0.5rem; }
            .article-content-body strong { font-weight: 600; color: #4A2511; }
          `}</style>

          <div className="space-y-6 article-content-body">
            {article.content.map((paragraph, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="font-body text-[#4A2511]/85 leading-relaxed text-[17px]"
                dangerouslySetInnerHTML={{ __html: paragraph }}
              />
            ))}
          </div>

          {/* --- Social Share Buttons --- */}
          <div className="mt-12 pt-8 border-t border-[#8b1a1a]/10 flex flex-wrap items-center justify-between gap-4">
            <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-[#8b1a1a] font-body hover:gap-3 transition-all">
              <ArrowLeft className="w-4 h-4" /> Back to Blog
            </Link>
            
            <div className="flex items-center gap-3">
              <span className="text-sm text-[#4A2511]/60 font-body mr-2">Share:</span>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${currentUrl}`} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-[#f8f1eb] text-[#8b1a1a] hover:bg-[#8b1a1a] hover:text-white transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href={`https://twitter.com/intent/tweet?url=${currentUrl}&text=${shareText}`} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-[#f8f1eb] text-[#8b1a1a] hover:bg-[#8b1a1a] hover:text-white transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href={`https://www.linkedin.com/shareArticle?mini=true&url=${currentUrl}`} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-[#f8f1eb] text-[#8b1a1a] hover:bg-[#8b1a1a] hover:text-white transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href={`https://api.whatsapp.com/send?text=${shareText} ${currentUrl}`} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-[#f8f1eb] text-[#8b1a1a] hover:bg-[#8b1a1a] hover:text-white transition-colors">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* --- Previous / Next Navigation --- */}
          <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4 bg-[#fffaf8] p-6 rounded-2xl border border-[#8b1a1a]/10">
            {prevArticle ? (
              <button onClick={() => { navigate(`/blog/${prevArticle.slug}`); window.scrollTo(0, 0); }} className="flex items-center gap-3 text-left w-full sm:w-1/2 group">
                <div className="p-2 rounded-full bg-white shadow-sm group-hover:bg-[#8b1a1a] group-hover:text-white transition-colors text-[#8b1a1a]">
                  <ChevronLeft className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#4A2511]/50 font-semibold">Previous</span>
                  <p className="text-sm font-semibold text-[#8b1a1a] line-clamp-1">{prevArticle.title}</p>
                </div>
              </button>
            ) : <div className="w-full sm:w-1/2"></div>}

            {nextArticle && (
              <button onClick={() => { navigate(`/blog/${nextArticle.slug}`); window.scrollTo(0, 0); }} className="flex items-center justify-end gap-3 text-right w-full sm:w-1/2 group">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#4A2511]/50 font-semibold">Next Article</span>
                  <p className="text-sm font-semibold text-[#8b1a1a] line-clamp-1">{nextArticle.title}</p>
                </div>
                <div className="p-2 rounded-full bg-white shadow-sm group-hover:bg-[#8b1a1a] group-hover:text-white transition-colors text-[#8b1a1a]">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </button>
            )}
          </div>
        </div>
      </article>

      {/* --- Related Blogs Section --- */}
      <section className="page-container px-4 sm:px-6 lg:px-8 py-12 border-t border-[#8b1a1a]/10 bg-[#f8f1eb]/30">
        <SectionHeader eyebrow="Keep Reading" title="Related Articles" subtitle="Discover more insights and styling tips." />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {relatedBlogs.map((blog) => (
            <Link key={blog.slug} to={`/blog/${blog.slug}`} onClick={() => window.scrollTo(0, 0)} className="group bg-white rounded-2xl overflow-hidden border border-[#8b1a1a]/10 shadow-sm hover:shadow-md transition-all">
              <div className="aspect-[16/9] overflow-hidden">
                {/* Related blogs hamesha choti thumbnail hi dikhayenge bahar */}
                <img src={blog.image} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-5">
                <p className="text-[10px] uppercase tracking-wider text-[#8b1a1a]/60 font-semibold mb-2">{blog.category}</p>
                <h3 className="font-display text-lg text-[#4A2511] mb-2 line-clamp-2">{blog.title}</h3>
                <p className="text-sm text-[#4A2511]/70 line-clamp-2">{blog.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* --- Original Related Products Section --- */}
      <section className="page-container px-4 sm:px-6 lg:px-8 py-12 border-t border-[#8b1a1a]/10">
        <SectionHeader
          eyebrow="Shop The Story"
          title="Related Products"
          subtitle="Handcrafted wooden pieces that pair with ideas from this article."
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {relatedProducts.map((product, index) => (
            <ProductCard key={product.id || index} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default BlogArticlePage;