import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import Map3D from "@/components/Map3d";
// Add this with the other imports at the top
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  Loader2,
  ChevronDown,
  MessageCircle,
  Headphones,
  HelpCircle,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { usePageTitle } from "@/components/layout/usePageTitle";
import { getPageMeta } from "@/config/pageRegistry";
import { CONTACT_LINKS } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface ContactCatalogPageProps {
  path: string;
}

const FAQ_ITEMS = [
  {
    q: "How long does custom design take?",
    a: "Most custom pieces are crafted within 7–14 business days after design approval. Complex projects may take up to 3 weeks.",
  },
  {
    q: "Do you ship across India?",
    a: "Yes. We deliver pan-India from our workshop in Bundi, Rajasthan. Free shipping on orders above ₹5,000.",
  },
  {
    q: "What wood types do you use?",
    a: "We work with teak, sheesham, premium MDF, and grade-A plywood, selected based on your project needs.",
  },
  {
    q: "Can I visit your workshop?",
    a: "Studio visits are welcome by appointment. Contact us on WhatsApp to schedule a tour.",
  },
  {
    q: "Do you offer Cash on Delivery?",
    a: "Yes, COD is available on select orders across India. COD orders above ₹10,000 may require a partial advance payment.",
  },
  {
    q: "Can I request a fully custom design?",
    a: "Absolutely. We specialize in custom CNC and laser-cut pieces. Share your idea, dimensions, and reference images and our team will craft it for you.",
  },
  {
    q: "What is your return and refund policy?",
    a: "We accept returns within 7 days of delivery for damaged or defective items. Custom-made products are non-returnable unless there is a manufacturing defect.",
  },
  {
    q: "How do I track my order?",
    a: "Once your order is shipped, you will receive a tracking link via WhatsApp and email. You can also track it from your account dashboard.",
  },
  {
    q: "Do you offer bulk or wholesale orders?",
    a: "Yes, we offer special pricing for bulk orders, interior designers, and corporate gifting. Contact us directly for a custom quote.",
  },
  {
    q: "Are your products safe for home use?",
    a: "Yes. All our products use non-toxic finishes and food-safe coatings where applicable. Every piece is quality-checked before dispatch.",
  },
];

const HERO_COPY: Record<string, { title: string; description: string }> = {
  "/contact": {
    title: "Contact OnCanvas",
    description:
      "Questions about custom orders, delivery, or craftsmanship? Our Bundi workshop team is here to help.",
  },
  "/contact/contact-us": {
    title: "Contact Us",
    description: "Reach our team for orders, collaborations, and general enquiries.",
  },
  "/contact/support": {
    title: "Customer Support",
    description: "Order tracking, returns, and product care, we're one message away.",
  },
  "/contact/faq": {
    title: "Frequently Asked Questions",
    description: "Quick answers about shipping, materials, custom design, and workshop visits.",
  },
  "/contact/feedback": {
    title: "Share Your Feedback",
    description: "Your experience helps us refine every piece we craft. We read every note.",
  },
};

const ContactHero = ({ path }: { path: string }) => {
  const copy = HERO_COPY[path] ?? HERO_COPY["/contact"];
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[220px] sm:min-h-[280px] mb-8 sm:mb-10"
    >
      <img
        src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80"
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#2a1810]/95 via-[#4a2511]/80 to-[#8b1a1a]/45" />
      <div className="relative z-10 px-4 md:px-6 lg:px-8 py-8 sm:py-12 max-w-2xl">
        <p className="text-[10px] tracking-[0.3em] uppercase text-[#E8D5C4]/70 font-body mb-2">
          OnCanvas Workshop
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-white italic mb-3 leading-tight">
          {copy.title}
        </h1>
        <p className="text-white/85 font-body text-sm sm:text-base leading-relaxed">{copy.description}</p>
      </div>
    </motion.section>
  );
};

const ContactCards = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mb-8 sm:mb-10">
    {[
      {
        icon: Phone,
        title: "Phone",
        line: "+91 94130 87970",
        sub: "Mon–Sat, 10am–7pm",
        href: "tel:+919413087970",
      },
      {
        icon: Mail,
        title: "Email",
        line: "hello@oncanvas.art",
        sub: "Reply within 24 hours",
        href: "mailto:hello@oncanvas.art",
      },
      {
        icon: MapPin,
        title: "Address",
        line: "Bundi, Rajasthan",
        sub: "India, workshop visits by appointment",
        href: undefined,
      },
    ].map((card, i) => (
      <motion.div
        key={card.title}
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: i * 0.06 }}
        className="rounded-2xl border border-[#8b1a1a]/10 bg-white p-5 sm:p-6 hover:shadow-[0_12px_32px_rgba(139,26,26,0.1)] transition-shadow"
      >
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
          <card.icon className="w-5 h-5 text-primary" />
        </div>
        <h3 className="font-body font-semibold text-foreground text-sm">{card.title}</h3>
        {card.href ? (
         <a href={card.href} className={`${card.title === "Phone" ? "font-body font-bold whitespace-nowrap text-primary text-xl" : "font-display italic font-bold text-primary"} text-lg mt-1 block no-underline hover:no-underline`}>
  {card.line}
</a>
        ) : (
          <p className="font-display italic text-lg font-bold text-primary mt-1">{card.line}</p>
        )}
        <p className="text-xs text-muted-foreground font-body mt-1">{card.sub}</p>
      </motion.div>
    ))}
  </div>
);

const WorkingHours = () => (
  <div className="rounded-2xl border border-[#8b1a1a]/15 bg-white p-5 sm:p-6">
    <div className="flex items-center gap-2 mb-3">
      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
        <Clock className="w-4 h-4 text-primary" />
      </div>
      <h3 className="font-display text-xl font-bold italic text-primary mb-2">Working Hours</h3>
    </div>
    <ul className="space-y-2 text-sm font-body text-[#4A2511]/75">
      <li className="flex items-center justify-between py-1.5 border-b border-[#8b1a1a]/08">
        <span>Monday – Friday</span>
        <span className="font-semibold text-[#4A2511]">10:00 AM – 7:00 PM</span>
      </li>
      <li className="flex items-center justify-between py-1.5 border-b border-[#8b1a1a]/08">
        <span>Saturday</span>
        <span className="font-semibold text-[#4A2511]">10:00 AM – 5:00 PM</span>
      </li>
      <li className="flex items-center justify-between py-1.5">
        <span>Sunday</span>
        <span className="font-semibold text-primary/60">Closed</span>
      </li>
    </ul>
  </div>
);

const MapSection = () => (
  <div className="rounded-2xl border border-[#8b1a1a]/10 overflow-hidden">
    <Map3D />
  </div>
);

const ContactForm = ({
  isFeedback,
  showSubject,
}: {
  isFeedback?: boolean;
  showSubject?: boolean;
}) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    setSubmitting(false);
    toast.success(isFeedback ? "Thank you for your feedback!" : "Message sent!", {
      description: "We'll respond within 24 hours.",
    });
    setForm({ name: "", email: "", phone: "", subject: "", message: "" });
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#8b1a1a]/10 bg-white p-5 sm:p-8 space-y-4 shadow-[0_12px_40px_rgba(139,26,26,0.06)]"
    >
      <h2 className="font-display text-xl sm:text-2xl font-bold text-primary italic">
        {isFeedback ? "Share your feedback" : "Send a message"}
      </h2>
      {[
        { key: "name" as const, label: "Name", type: "text", required: true },
        { key: "email" as const, label: "Email", type: "email", required: true },
        { key: "phone" as const, label: "Phone", type: "tel", required: false },
        ...(showSubject
          ? [{ key: "subject" as const, label: "Subject", type: "text", required: true }]
          : []),
      ].map(({ key, label, type, required }) => (
        <div key={key}>
          <label className="block text-xs uppercase tracking-wider text-primary/50 font-body mb-1.5">
            {label}
          </label>
          <input
            type={type}
            required={required}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            className="w-full h-11 px-4 rounded-xl border border-[#8b1a1a]/15 font-body text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      ))}
      <div>
        <label className="block text-xs uppercase tracking-wider text-primary/50 font-body mb-1.5">
          Message
        </label>
        <textarea
          required
          rows={isFeedback ? 6 : 5}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-[#8b1a1a]/15 font-body text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-body font-semibold text-sm hover:bg-primary/90 disabled:opacity-70 min-h-[44px]"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        Submit
      </button>
    </motion.form>
  );
};

const FaqSection = ({ compact }: { compact?: boolean }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const items = compact ? FAQ_ITEMS.slice(0, 10) : FAQ_ITEMS;

  return (
    <section className="py-8 sm:py-10">
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary italic mb-5 sm:mb-6">
        Frequently Asked Questions
      </h2>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={item.q} className="rounded-xl border border-[#8b1a1a]/10 bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
              className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-4 text-left font-body font-semibold text-foreground hover:bg-primary/[0.03] transition-colors min-h-[48px]"
            >
              {item.q}
              <ChevronDown
                className={cn(
                  "w-5 h-5 text-primary/40 shrink-0 transition-transform",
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
                  className="px-4 sm:px-5 pb-4 text-sm text-muted-foreground font-body leading-relaxed"
                >
                  {item.a}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
};

const SupportSection = () => (
  <section className="py-8 sm:py-10 border-t border-[#8b1a1a]/8">
    <div className="flex items-center gap-3 mb-5">
      <div className="p-2.5 rounded-xl bg-primary/10">
        <Headphones className="w-5 h-5 text-primary" />
      </div>
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-primary italic">Support</h2>
        <p className="text-sm text-muted-foreground font-body">Order help, delivery, and product care</p>
      </div>
    </div>
    <div className="grid sm:grid-cols-2 gap-4">
      {[
        { title: "Order tracking", text: "Share your order ID via WhatsApp or email for live status." },
        { title: "Returns & damage", text: "Report within 48 hours of delivery with photos, we resolve quickly." },
        { title: "Care guide", text: "Dust with soft cloth; avoid direct moisture on unfinished edges." },
        { title: "Custom revisions", text: "One complimentary design revision before production starts." },
      ].map((item) => (
        <div
          key={item.title}
          className="rounded-xl border border-[#8b1a1a]/10 bg-white p-4 sm:p-5"
        >
          <h3 className="font-body font-semibold text-foreground text-sm mb-1">{item.title}</h3>
          <p className="text-sm text-muted-foreground font-body leading-relaxed">{item.text}</p>
        </div>
      ))}
    </div>
    <a
      href="https://wa.me/919413087970"
      target="_blank"
      rel="noopener noreferrer"
      className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-body font-semibold text-sm hover:bg-primary/90 min-h-[44px]"
    >
      <MessageCircle className="w-5 h-5" />
      Chat on WhatsApp
    </a>
  </section>
);

const ContactIndexLinks = () => (
  <section className="mb-8 sm:mb-10">
    <h2 className="font-display text-xl font-bold text-primary italic mb-4">How can we help?</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
      {CONTACT_LINKS.map((link) => {
        const Icon =
          link.path.includes("faq")
            ? HelpCircle
            : link.path.includes("support")
              ? Headphones
              : link.path.includes("feedback")
                ? MessageSquare
                : Mail;
        return (
          <Link
            key={link.path}
            to={link.path}
            className="flex items-start gap-3 rounded-2xl border border-[#8b1a1a]/10 bg-white p-4 sm:p-5 hover:shadow-md hover:border-primary/20 transition-all"
          >
            <div className="p-2 rounded-lg bg-primary/10 shrink-0">
              <Icon className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="font-body font-semibold text-foreground">{link.label}</h3>
              {link.description && (
                <p className="text-xs text-muted-foreground font-body mt-0.5 line-clamp-2">
                  {link.description}
                </p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  </section>
);

const ContactCatalogPage = ({ path }: ContactCatalogPageProps) => {
  const meta = getPageMeta(path);
  usePageTitle(meta.title);

  const isIndex = path === "/contact";
  const isFaq = path.includes("faq");
  const isSupport = path.includes("support");
  const isFeedback = path.includes("feedback");
  const isContactUs = path.includes("contact-us");

  return (
    <div className="w-full">
      <Breadcrumbs items={meta.breadcrumbs} />
      <ContactHero path={path} />

      {isIndex && <ContactIndexLinks />}
      <ContactCards />

      {isFeedback ? (
        <div className="max-w-2xl mb-8 sm:mb-10">
          <ContactForm isFeedback showSubject={false} />
        </div>
      ) : isFaq ? (
        <>
          <FaqSection />
          <div className="grid lg:grid-cols-2 gap-6 mb-8 sm:mb-10">
            <WorkingHours />
            <MapSection />
          </div>
        </>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-10">
          <ContactForm isFeedback={false} showSubject={isContactUs || isIndex} />
          <div className="space-y-5">
            <WorkingHours />
            <MapSection />
            
          </div>
        </div>
      )}

      {(isSupport || isIndex) && <SupportSection />}
      {!isFaq && <FaqSection compact />}
    </div>
  );
};

export default ContactCatalogPage;
