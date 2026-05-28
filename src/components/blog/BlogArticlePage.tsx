import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, CalendarDays, UserRound } from "lucide-react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { usePageTitle } from "@/components/layout/usePageTitle";
import ProductCard from "@/components/products/ProductCard";
import SectionHeader from "@/components/home/SectionHeader";
import type { BlogArticle } from "@/lib/blogData";
import { fetchBlogBySlug } from "@/lib/blogApi";
import { getFeaturedProducts } from "@/lib/mockProducts";
import NotFound from "@/pages/NotFound";

const BlogArticlePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<BlogArticle | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const relatedProducts = getFeaturedProducts().slice(0, 4);

  useEffect(() => {
    let isMounted = true;
    if (!slug) {
      setArticle(undefined);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    fetchBlogBySlug(slug)
      .then((data) => {
        if (isMounted) setArticle(data);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [slug]);

  usePageTitle(article ? `${article.title} | OnCanvas Blog` : "Blog | OnCanvas");

  if (isLoading) {
    return (
      <div className="min-h-[45vh] flex items-center justify-center font-body text-[#4A2511]/70">
        Loading article...
      </div>
    );
  }

  if (!article) {
    return <NotFound />;
  }

  const pageUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/blog/${article.slug}`
      : `https://www.oncanvas.in/blog/${article.slug}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image: article.image,
    author: {
      "@type": "Person",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: "OnCanvas",
      url: "https://www.oncanvas.in",
    },
    mainEntityOfPage: pageUrl,
    datePublished: article.date,
  };

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-10 sm:-mt-14 lg:-mt-16">
      <Helmet>
        <title>{article.title} | OnCanvas Blog</title>
        <meta name="description" content={article.excerpt} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={article.excerpt} />
        <meta property="og:image" content={article.image} />
        <meta property="og:url" content={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
      </Helmet>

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
          <img
            src={article.image}
            alt=""
            className="absolute inset-0 w-full h-full object-cover brightness-[0.45]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2a1810]/95 via-[#2a1810]/40 to-transparent" />
          <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#E8D5C4]/70 font-body mb-3">
              {article.category}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white italic leading-tight mb-4">
              {article.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#E8D5C4]/75 font-body uppercase tracking-wider">
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="w-3.5 h-3.5" /> {article.date}
              </span>
              <span className="w-1 h-1 rounded-full bg-[#E8D5C4]/40" />
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {article.readTime}
              </span>
              <span className="w-1 h-1 rounded-full bg-[#E8D5C4]/40" />
              <span className="inline-flex items-center gap-1">
                <UserRound className="w-3.5 h-3.5" /> {article.author}
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <p className="font-body text-lg text-[#4A2511]/80 leading-relaxed mb-8 italic">
            {article.excerpt}
          </p>
          <div className="space-y-6">
            {article.content.map((paragraph, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="font-body text-[#4A2511]/85 leading-relaxed"
              >
                {paragraph}
              </motion.p>
            ))}
          </div>

          <Link
            to="/blog"
            className="inline-flex items-center gap-2 mt-12 text-sm font-semibold text-[#8b1a1a] font-body hover:gap-3 transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>
        </div>
      </article>

      <section className="page-container px-4 sm:px-6 lg:px-8 py-12 border-t border-[#8b1a1a]/10">
        <SectionHeader
          eyebrow="Shop The Story"
          title="Related Products"
          subtitle="Handcrafted wooden pieces that pair with ideas from this article."
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {relatedProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default BlogArticlePage;
