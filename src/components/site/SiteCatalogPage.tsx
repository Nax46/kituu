import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Send,
  Star,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { usePageTitle } from "@/components/layout/usePageTitle";
import SectionHeader from "@/components/home/SectionHeader";
import ProductCard from "@/components/products/ProductCard";
import CustomDesignForm from "@/components/custom-design/CustomDesignForm";
import { getPageMeta } from "@/config/pageRegistry";
import type { SitePageConfig } from "@/lib/siteCatalogData";
import {
  getFeaturedForSitePath,
  getRecommendedForSitePath,
  getTrendingForSitePath,
} from "@/lib/siteProducts";
import { cn } from "@/lib/utils";

interface SiteCatalogPageProps {
  path: string;
  config: SitePageConfig;
}

const ProductGrid = ({
  products,
  columns = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
}: {
  products: ReturnType<typeof getFeaturedForSitePath>;
  columns?: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className={`grid ${columns} gap-3 sm:gap-4 md:gap-5`}
  >
    {products.map((product, index) => (
      <ProductCard key={product.id} product={product} index={index} />
    ))}
  </motion.div>
);

const SiteHero = ({ config }: { config: SitePageConfig }) => (
  <motion.section
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="relative rounded-3xl overflow-hidden min-h-[280px] sm:min-h-[360px] mb-12 sm:mb-16"
  >
    <img
      src={config.hero.bannerImage}
      alt=""
      className="absolute inset-0 w-full h-full object-cover"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-[#2a1810]/95 via-[#4a2511]/75 to-[#7D624D]/40" />
    <div className="relative z-10 px-6 sm:px-12 py-10 sm:py-14 max-w-2xl">
      <p className="text-[10px] sm:text-xs tracking-[0.3em] uppercase text-[#E8D5C4]/70 font-body mb-3">
        {config.hero.eyebrow ?? "OnCanvas — Handcrafted Wooden Art"}
      </p>
      <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white italic mb-4 leading-tight">
        {config.hero.title}
      </h1>
      <p className="text-white/85 font-body text-sm sm:text-base leading-relaxed max-w-xl">
        {config.hero.description}
      </p>
      {config.subLabel && (
        <p className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/90 text-xs font-body tracking-wide">
          {config.sectionLabel} · {config.subLabel}
        </p>
      )}
    </div>
  </motion.section>
);

const IndexOverview = ({ config }: { config: SitePageConfig }) => (
  <section className="mb-12">
    <SectionHeader
      eyebrow="Explore"
      title={`Browse ${config.sectionLabel}`}
      subtitle="Select a section below to discover curated handcrafted wooden pieces."
    />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {config.relatedLinks.map((link, i) => (
        <motion.div
          key={link.path}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06 }}
        >
          <Link
            to={link.path}
            className="group block rounded-2xl border border-[#7D624D]/10 bg-white p-5 shadow-[0_12px_40px_rgba(125,98,77,0.06)] hover:shadow-[0_20px_50px_rgba(125,98,77,0.1)] transition-shadow"
          >
            <h3 className="font-display text-lg font-bold text-[#7D624D] italic mb-1 group-hover:text-[#6B5342] transition-colors">
              {link.label}
            </h3>
            {link.description && (
              <p className="text-sm text-[#4A2511]/65 font-body mb-3 line-clamp-2">{link.description}</p>
            )}
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7D624D] font-body">
              View <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  </section>
);

const RelatedSection = ({ config }: { config: SitePageConfig }) => (
  <section className="py-12 sm:py-16">
    <SectionHeader
      eyebrow="Curated For You"
      title={config.relatedSectionTitle ?? "Related Collections"}
      subtitle="Explore more handcrafted wooden pages that complement this section."
    />
    <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {config.relatedLinks.slice(0, 4).map((col, i) => (
        <motion.div
          key={col.path}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
        >
          <Link
            to={col.path}
            className="group block relative rounded-2xl overflow-hidden aspect-[4/3] border border-[#7D624D]/10 shadow-[0_12px_40px_rgba(125,98,77,0.08)] hover:shadow-[0_20px_50px_rgba(125,98,77,0.14)] transition-shadow"
          >
            <img
              src={col.image}
              alt={col.label}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2a1810]/90 via-[#2a1810]/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <h3 className="font-display text-lg font-bold text-white italic mb-1">{col.label}</h3>
              <p className="text-white/75 text-xs font-body line-clamp-2">{col.description}</p>
            </div>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  </section>
);

const CustomerReviews = ({ config }: { config: SitePageConfig }) => (
  <section className="py-12 sm:py-16 rounded-3xl bg-[#F9F7F5]/60 px-4 sm:px-8 -mx-4 sm:mx-0 sm:px-10">
    <SectionHeader
      eyebrow="Trusted Across India"
      title="Customer Reviews"
      subtitle="Real stories from homes and offices that chose OnCanvas craftsmanship."
    />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {config.reviews.map((t, i) => (
        <motion.div
          key={t.name}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
          className="relative rounded-2xl border border-[#7D624D]/10 bg-white p-6 shadow-[0_12px_40px_rgba(125,98,77,0.06)]"
        >
          <Quote className="w-7 h-7 text-[#7D624D]/12 absolute top-5 right-5" />
          <div className="flex gap-1 mb-3">
            {Array.from({ length: t.rating }).map((_, j) => (
              <Star key={j} className="w-4 h-4 fill-amber-500 text-amber-500" />
            ))}
          </div>
          <p className="font-body text-[#4A2511]/80 text-sm leading-relaxed mb-5">{t.review}</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7D624D] to-[#4A2511] flex items-center justify-center text-white font-display text-xs font-bold">
              {t.initials}
            </div>
            <div>
              <p className="font-body font-semibold text-[#4A2511] text-sm">{t.name}</p>
              <p className="text-[11px] text-[#7D624D]/50 font-body">{t.location}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  </section>
);

const PremiumCta = ({ config }: { config: SitePageConfig }) => (
  <motion.section
    initial={{ opacity: 0, scale: 0.98 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    className="relative rounded-3xl overflow-hidden min-h-[240px] flex items-center my-12 sm:my-16"
  >
    <img src={config.hero.bannerImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-r from-[#7D624D]/95 to-[#4A2511]/85" />
    <div className="relative z-10 px-8 sm:px-14 py-10 sm:py-12 max-w-2xl">
      <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white italic mb-3">
        {config.cta.headline}
      </h2>
      <p className="text-white/85 font-body text-sm sm:text-base mb-6">{config.cta.subtext}</p>
      <Link
        to={config.cta.buttonPath}
        className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-[#7D624D] font-body font-semibold text-sm rounded-xl hover:bg-[#F9F7F5] transition-all hover:-translate-y-0.5 shadow-lg"
      >
        {config.cta.buttonLabel}
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  </motion.section>
);

const FAQ_ITEMS = [
  {
    q: "How long does custom design take?",
    a: "Most custom pieces are crafted within 7–14 business days after design approval.",
  },
  {
    q: "Do you ship across India?",
    a: "Yes — pan-India delivery from our Bundi workshop. Free shipping on orders above ₹5,000.",
  },
  {
    q: "What wood types do you use?",
    a: "Teak, sheesham, premium MDF, and grade-A plywood based on your project.",
  },
];

const ContactExtras = ({ path }: { path: string }) => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const isFeedback = path.includes("feedback");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    setSubmitting(false);
    toast.success(isFeedback ? "Thank you for your feedback!" : "Message sent!", {
      description: "We'll respond within 24 hours.",
    });
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <section className="py-10 sm:py-14 border-t border-[#7D624D]/8">
      <div className="grid lg:grid-cols-3 gap-6 mb-10">
        {[
          { icon: Phone, title: "Call", line: "+91 94130 87970" },
          { icon: Mail, title: "Email", line: "hello@oncanvas.art" },
          { icon: MapPin, title: "Workshop", line: "Bundi, Rajasthan" },
        ].map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.5 }}
            className="rounded-2xl border border-[#7D624D]/10 bg-white p-6"
          >
            <card.icon className="w-5 h-5 text-[#7D624D] mb-3" />
            <p className="font-body text-xs uppercase tracking-wider text-[#7D624D]/50">{card.title}</p>
            <p className="font-display text-lg font-bold text-[#7D624D] mt-1">{card.line}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <motion.form
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#7D624D]/10 bg-white p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-display text-2xl font-bold text-[#7D624D] italic">
            {isFeedback ? "Share your feedback" : "Send a message"}
          </h2>
          {(["name", "email"] as const).map((key) => (
            <div key={key}>
              <label className="block text-xs uppercase tracking-wider text-[#7D624D]/50 font-body mb-1.5">
                {key}
              </label>
              <input
                type={key === "email" ? "email" : "text"}
                required
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full h-11 px-4 rounded-xl border border-[#7D624D]/15 font-body text-sm focus:outline-none focus:ring-2 focus:ring-[#7D624D]/20"
              />
            </div>
          ))}
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#7D624D]/50 font-body mb-1.5">
              Message
            </label>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#7D624D]/15 font-body text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#7D624D]/20"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-[#7D624D] text-white font-body font-semibold text-sm hover:bg-[#6B5342] disabled:opacity-70"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Submit
          </button>
        </motion.form>

        <div className="space-y-4">
          {(path.includes("faq") || path === "/contact" ? FAQ_ITEMS : FAQ_ITEMS.slice(0, 2)).map(
            (item, i) => (
              <motion.div
                key={item.q}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="rounded-xl border border-[#7D624D]/10 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left font-body font-semibold text-[#4A2511]"
                >
                  {item.q}
                  <ChevronDown
                    className={cn(
                      "w-5 h-5 text-[#7D624D]/40 transition-transform",
                      openFaq === i && "rotate-180",
                    )}
                  />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-5 pb-4 text-sm text-[#4A2511]/70 font-body"
                    >
                      {item.a}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            ),
          )}
          <a
            href="https://wa.me/919413087970"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-[#7D624D]/15 bg-white p-5 hover:bg-[#7D624D]/5 transition-colors"
          >
            <MessageCircle className="w-6 h-6 text-[#7D624D]" />
            <span className="font-body font-semibold text-[#7D624D]">Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
};

const SiteCatalogPage = ({ path, config }: SiteCatalogPageProps) => {
  const meta = getPageMeta(path);
  usePageTitle(meta.title);

  const featured = getFeaturedForSitePath(path, 12);
  const trending = getTrendingForSitePath(path, 4);
  const recommended = getRecommendedForSitePath(path, 4);
  const isIndex = config.variant === "index";
  const showProducts = config.variant !== "index" || featured.length > 0;

  return (
    <div>
      <Breadcrumbs items={meta.breadcrumbs} />
      <SiteHero config={config} />

      {isIndex && <IndexOverview config={config} />}

      {showProducts && featured.length > 0 && (
        <section className="py-8 sm:py-12">
          <SectionHeader
            eyebrow="Curated Selection"
            title={config.featuredSectionTitle ?? "Related Products"}
            subtitle={`${featured.length} handcrafted pieces — precision CNC detailing and premium wood finishes from Bundi.`}
          />
          <ProductGrid products={featured} />
        </section>
      )}

      {trending.length > 0 && !isIndex && (
        <section className="py-8 sm:py-12 border-t border-[#7D624D]/8">
          <SectionHeader eyebrow="Collector Favorites" title="Trending Products" />
          <ProductGrid products={trending} columns="grid-cols-2 lg:grid-cols-4" />
        </section>
      )}

      {recommended.length > 0 && (
        <section className="py-8 sm:py-12 border-t border-[#7D624D]/8">
          <SectionHeader eyebrow="Picked For You" title="Recommended Products" />
          <ProductGrid products={recommended} columns="grid-cols-2 lg:grid-cols-4" />
        </section>
      )}

      {config.variant === "custom-design" && (
        <section className="py-10 sm:py-14 border-t border-[#7D624D]/8">
          <SectionHeader
            eyebrow="Bespoke Craftsmanship"
            title="Start Your Custom Design"
            subtitle="Upload references, choose materials, and submit your request to our workshop."
          />
          <CustomDesignForm />
        </section>
      )}

      {config.variant === "contact" && <ContactExtras path={path} />}

      {!isIndex && <RelatedSection config={config} />}
      <CustomerReviews config={config} />
      <PremiumCta config={config} />
    </div>
  );
};

export default SiteCatalogPage;
