/** Blog articles and sections — frontend only */

export type BlogSectionId =
  | "latest"
  | "decor-ideas"
  | "styling-tips"
  | "diy"
  | "trending-designs";

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  section: BlogSectionId;
  image: string;
  readTime: string;
  author: string;
  content: string[];
}

export const BLOG_SECTIONS: {
  id: BlogSectionId;
  label: string;
  description: string;
}[] = [
  {
    id: "latest",
    label: "Latest Articles",
    description: "Fresh stories from our Bundi workshop and collector community.",
  },
  {
    id: "decor-ideas",
    label: "Wooden Decor Ideas",
    description: "Inspiration for wall art, shelves, lamps, and accent pieces.",
  },
  {
    id: "styling-tips",
    label: "Home Styling Tips",
    description: "Layer warmth and character into living, bedroom, and office spaces.",
  },
  {
    id: "diy",
    label: "DIY Articles",
    description: "Care guides, mounting tips, and creative ways to personalize wood.",
  },
  {
    id: "trending-designs",
    label: "Trending Designs",
    description: "What is popular this season in handcrafted wooden decor.",
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "warm-wood-living-room-styling",
    title: "Warm Wood Styling for Modern Living Rooms",
    excerpt:
      "Layer walnut wall art, ambient lamps, and floating shelves to create a living room that feels curated, not cluttered.",
    date: "May 18, 2026",
    category: "Home Styling",
    section: "styling-tips",
    image:
      "https://images.unsplash.com/photo-1616486338812-3d58e0e9e0c3?auto=format&fit=crop&w=1200&q=80",
    readTime: "6 min read",
    author: "OnCanvas Studio",
    content: [
      "Natural wood introduces warmth that paint alone cannot replicate. Start with one statement wall piece — a forest panel or geometric triptych — then echo its tone in smaller accents.",
      "Pair matte wood with soft textiles: linen throws, cream cushions, and a single brass or copper accent. Avoid mixing too many wood species in one view; two complementary tones are ideal.",
      "Lighting matters. A wooden table lamp with a warm bulb anchors evening gatherings. Keep overhead light dimmable so grain detail remains visible after sunset.",
    ],
  },
  {
    slug: "choosing-wooden-wall-art-size",
    title: "How to Choose the Right Size for Wooden Wall Art",
    excerpt:
      "Proportion rules, viewing distance, and furniture alignment — a practical guide for statement panels.",
    date: "May 10, 2026",
    category: "Decor Ideas",
    section: "decor-ideas",
    image:
      "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=80",
    readTime: "5 min read",
    author: "OnCanvas Studio",
    content: [
      "For sofas, aim for art that spans roughly two-thirds of the furniture width. Center at eye level — typically 57–60 inches from the floor to the middle of the piece.",
      "In dining areas, align art with the table rather than the full wall. Narrow vertical pieces suit entryways; wide horizontal panels suit media walls.",
      "When in doubt, paper templates on the wall help you visualize before ordering custom sizes from our workshop.",
    ],
  },
  {
    slug: "cnc-wood-care-guide",
    title: "Caring for CNC-Carved Wooden Decor",
    excerpt:
      "Dust gently, avoid direct sun, and maintain finish — keep handcrafted pieces beautiful for years.",
    date: "May 02, 2026",
    category: "DIY & Care",
    section: "diy",
    image:
      "https://images.unsplash.com/photo-1452860606248-08befadbe6f8?auto=format&fit=crop&w=1200&q=80",
    readTime: "4 min read",
    author: "OnCanvas Studio",
    content: [
      "Use a dry microfiber cloth weekly. For carved areas, a soft brush removes dust without scratching.",
      "Keep pieces away from prolonged direct sunlight to prevent uneven fading. Maintain stable humidity where possible.",
      "Never soak wooden decor. If a light refresh is needed, consult our support team for finish-safe products matched to your piece.",
    ],
  },
  {
    slug: "trending-minimal-wood-clocks",
    title: "Trending Now: Minimal Wooden Clocks",
    excerpt:
      "Quiet dials and slim profiles dominate 2026 interiors — why collectors love less noise, more grain.",
    date: "April 28, 2026",
    category: "Trending",
    section: "trending-designs",
    image:
      "https://images.unsplash.com/photo-1563861826100-9cb518e86a24?auto=format&fit=crop&w=1200&q=80",
    readTime: "5 min read",
    author: "OnCanvas Studio",
    content: [
      "Minimal clocks strip away numerals and excess ornament so wood grain becomes the hero. Dot markers and single-hand designs suit bedrooms and studios.",
      "Teak and walnut remain favorites for their contrast against cream and grey walls. Silent sweep movements are essential for sleep spaces.",
      "Pair a minimal clock with one shelf and a single lamp — the trio creates balance without visual competition.",
    ],
  },
  {
    slug: "personalized-gifts-that-last",
    title: "Personalized Wooden Gifts That Last a Lifetime",
    excerpt:
      "Name art, photo frames, and anniversary boards — meaningful gifts crafted to order in Bundi.",
    date: "April 20, 2026",
    category: "Latest",
    section: "latest",
    image:
      "https://images.unsplash.com/photo-1518199266791-5375a575a556?auto=format&fit=crop&w=1200&q=80",
    readTime: "7 min read",
    author: "OnCanvas Studio",
    content: [
      "Personalization transforms wood from decor into memory. Names, dates, and coordinates engrave cleanly with CNC precision.",
      "For weddings, interlocking designs and dual-name boards remain bestsellers. Corporate gifts benefit from logo panels and executive name plates.",
      "Order two weeks ahead for festivals and celebrations. Our team confirms proofs before production so every detail is correct.",
    ],
  },
  {
    slug: "office-wood-accents-productivity",
    title: "Office Wood Accents That Elevate Focus",
    excerpt:
      "Desk organizers, motivational panels, and pen stands — professional spaces with artisan character.",
    date: "April 12, 2026",
    category: "Home Styling",
    section: "styling-tips",
    image:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
    readTime: "5 min read",
    author: "OnCanvas Studio",
    content: [
      "A clutter-free desk improves focus. Modular wooden organizers keep pens, phones, and cables in dedicated zones.",
      "Wall art with restrained typography motivates without overwhelming video-call backgrounds. Choose pieces sized for camera framing.",
      "Name plates and welcome boards signal professionalism to clients visiting your workspace or reception.",
    ],
  },
  {
    slug: "diy-floating-shelf-install",
    title: "DIY: Installing Floating Wooden Shelves Safely",
    excerpt:
      "Stud finding, level alignment, and weight limits — mount shelves securely on plaster or brick.",
    date: "April 05, 2026",
    category: "DIY & Care",
    section: "diy",
    image:
      "https://images.unsplash.com/photo-1616486338812-3d58e0e9e0c3?auto=format&fit=crop&w=1200&q=80",
    readTime: "6 min read",
    author: "OnCanvas Studio",
    content: [
      "Always locate studs for heavy loads. For lighter display shelves, use rated wall anchors appropriate to your wall type.",
      "Use a level and mark both bracket points before drilling. Pre-drill to prevent splitting in hardwood mounting blocks.",
      "Distribute weight evenly. Books and ceramics look best in odd-number groupings with one accent object taller than the rest.",
    ],
  },
  {
    slug: "festival-season-wood-decor",
    title: "Festival Season: Decorating with Handcrafted Wood",
    excerpt:
      "Mandala panels, warm lamps, and gift-ready frames — celebrate with pieces made to endure beyond the season.",
    date: "March 28, 2026",
    category: "Trending",
    section: "trending-designs",
    image:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80",
    readTime: "5 min read",
    author: "OnCanvas Studio",
    content: [
      "Festival decor should feel meaningful, not disposable. Wooden mandala and quote panels return year after year.",
      "Layer warm light with wooden lamps rather than plastic string lights alone. The combination feels premium and calm.",
      "Gift personalized frames and name boards early — workshop lead times extend during peak festival weeks.",
    ],
  },
];

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((a) => a.slug === slug);
}

export function getArticlesBySection(section: BlogSectionId): BlogArticle[] {
  return BLOG_ARTICLES.filter((a) => a.section === section);
}
