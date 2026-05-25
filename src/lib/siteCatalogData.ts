/** Site-wide page content, home, collections, rooms, custom design, contact */

import type { CategoryReview, RelatedCollection } from "./catalogShared";
import {
  COLLECTION_LINKS,
  CONTACT_LINKS,
  CUSTOM_DESIGN_LINKS,
  HOME_LINKS,
  ROOM_LINKS,
} from "@/config/navigation";

export type SitePageVariant = "catalog" | "index" | "contact" | "custom-design";

export interface SiteHero {
  title: string;
  description: string;
  bannerImage: string;
  eyebrow?: string;
}

export interface SitePageConfig {
  path: string;
  sectionLabel: string;
  subLabel?: string;
  variant: SitePageVariant;
  hero: SiteHero;
  relatedLinks: RelatedCollection[];
  reviews: CategoryReview[];
  cta: {
    headline: string;
    subtext: string;
    buttonLabel: string;
    buttonPath: string;
  };
  relatedSectionTitle?: string;
  featuredSectionTitle?: string;
}

const DEFAULT_REVIEWS: CategoryReview[] = [
  {
    name: "Priya Sharma",
    location: "Jaipur, Rajasthan",
    rating: 5,
    review:
      "OnCanvas pieces feel genuinely artisan-made. The wood grain, finish, and packaging all reflect premium Bundi craftsmanship.",
    initials: "PS",
  },
  {
    name: "Rahul Mehta",
    location: "Mumbai, Maharashtra",
    rating: 5,
    review:
      "We furnished our office with OnCanvas wall art and desk organizers. Clients notice the quality immediately.",
    initials: "RM",
  },
  {
    name: "Ananya Reddy",
    location: "Hyderabad, Telangana",
    rating: 5,
    review:
      "Custom lamp design was exactly what we envisioned. Warm light and beautiful wood base, a true centerpiece.",
    initials: "AR",
  },
  {
    name: "Vikram Singh",
    location: "Delhi NCR",
    rating: 4,
    review:
      "Fast delivery across India and thoughtful packaging. Every piece arrived flawless and ready to display.",
    initials: "VS",
  },
];

const BANNERS = {
  home: "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1600&q=80",
  collections:
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
  rooms: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1600&q=80",
  custom:
    "https://images.unsplash.com/photo-1452860606248-08befadbe6f8?auto=format&fit=crop&w=1600&q=80",
  contact:
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80",
  living:
    "https://images.unsplash.com/photo-1616486338812-3d58e0e9e0c3?auto=format&fit=crop&w=1600&q=80",
  bedroom:
    "https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1600&q=80",
  office:
    "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1600&q=80",
  kitchen:
    "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1600&q=80",
  study:
    "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1600&q=80",
  lamps:
    "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1600&q=80",
  gifts:
    "https://images.unsplash.com/photo-1518199266791-5375a575a556?auto=format&fit=crop&w=1600&q=80",
};

function linksFromNav(
  items: { label: string; path: string; description?: string }[],
  image: string,
): RelatedCollection[] {
  return items.map((item) => ({
    label: item.label,
    path: item.path,
    description: item.description ?? "",
    image,
  }));
}

function hero(
  title: string,
  description: string,
  bannerImage: string,
  eyebrow = "OnCanvas, Handcrafted Wooden Art",
): SiteHero {
  return { title, description, bannerImage, eyebrow };
}

function cta(headline: string, buttonPath = "/custom-design", buttonLabel = "Start Custom Design") {
  return {
    headline,
    subtext:
      "Every piece is made to order in our Bundi workshop with premium wood, precision CNC detailing, and artisan finishing.",
    buttonLabel,
    buttonPath,
  };
}

function cfg(
  path: string,
  sectionLabel: string,
  subLabel: string | undefined,
  variant: SitePageVariant,
  heroConfig: SiteHero,
  relatedLinks: RelatedCollection[],
  options?: Partial<Pick<SitePageConfig, "relatedSectionTitle" | "featuredSectionTitle" | "cta">>,
): SitePageConfig {
  return {
    path,
    sectionLabel,
    subLabel,
    variant,
    hero: heroConfig,
    relatedLinks,
    reviews: DEFAULT_REVIEWS,
    cta: options?.cta ?? cta("Craft your space with timeless wooden designs"),
    relatedSectionTitle: options?.relatedSectionTitle,
    featuredSectionTitle: options?.featuredSectionTitle,
  };
}

/** Canonical path aliases (user-friendly URLs → existing routes) */
export const SITE_PATH_ALIASES: Record<string, string> = {
  "/collections/trending-collection": "/collections/trending",
  "/collections/premium-collection": "/collections/premium",
  "/collections/festival-collection": "/collections/festival",
  "/collections/minimal-collection": "/collections/minimal",
  "/collections/luxury-collection": "/collections/luxury",
  "/collections/best-selling-collection": "/collections/best-selling",
  "/categories/wooden-wall-art": "/categories/temples",
  "/categories/wooden-lamps": "/categories/lamps",
  "/categories/wooden-clocks": "/categories/home-decor",
  "/categories/wooden-wall-art/nature-design": "/categories/temples/mandir-designs",
  "/categories/wooden-wall-art/abstract-design": "/categories/temples/mandir-designs",
  "/categories/wooden-wall-art/quotes-design": "/categories/temples/laser-cut-temples",
  "/categories/wooden-wall-art/religious-design": "/categories/temples/home-temples",
  "/categories/wooden-wall-art/personalized-design": "/categories/temples/custom-temples",
  "/categories/wooden-lamps/table-lamps": "/categories/lamps/table-lamps",
  "/categories/wooden-lamps/hanging-lamps": "/categories/lamps/hanging-lamps",
  "/categories/wooden-lamps/night-lamps": "/categories/lamps/night-lamps",
  "/categories/wooden-lamps/led-lamps": "/categories/lamps/led-lamps",
  "/categories/wooden-lamps/designer-lamps": "/categories/lamps/designer-lamps",
  "/categories/wooden-clocks/modern": "/categories/home-decor/wall-decor",
  "/categories/wooden-clocks/vintage": "/categories/home-decor/decorative-pieces",
  "/categories/wooden-clocks/minimal": "/categories/home-decor/mirrors",
  "/categories/wooden-clocks/custom": "/categories/personalized-gifts",
};

export const SITE_PRODUCT_NAME_SEEDS: Record<string, string[]> = {
  "/home/featured-products": [
    "Curated Walnut Wall Triptych",
    "Artisan Table Lamp Classic",
    "Premium Floating Shelf Set",
    "Executive Desk Organizer",
    "Minimal Geometric Clock",
    "Custom Name Art Plaque",
    "LED Moon Ambient Lamp",
    "Arched Sheesham Mirror",
    "Botanical Forest Panel",
    "Designer Bentwood Pendant",
    "Personalized Photo Frame",
    "Sacred Om Mandala Art",
  ],
  "/home/trending": [
    "Trending Mountain Wall Art",
    "Collector Moon Lamp",
    "Best Seller Quote Plaque",
    "Trending Couple Gift Set",
    "Popular Office Name Plate",
    "Trending Hex Shelf Duo",
    "Hot Seller Forest Panel",
    "Trending Minimal Clock",
    "Popular Hanging Pendant",
    "Trending Photo Frame Gift",
  ],
  "/home/new-arrivals": [
    "New Arrival Forest Panel",
    "Fresh Studio Table Lamp",
    "New Minimal Wall Clock",
    "Latest LED Desk Lamp",
    "New Floating Shelf Trio",
    "Fresh Botanical Relief",
    "New Custom Name Board",
    "Latest Arched Mirror",
    "New Designer Pendant",
    "Fresh Desk Organizer",
  ],
  "/home/best-sellers": [
    "Best Seller Mountain Art",
    "Top Rated Moon Lamp",
    "Customer Favorite Clock",
    "Best Seller Name Plate",
    "Top Shelf Decor Set",
    "Best Seller Quote Art",
    "Top Rated Mirror Frame",
    "Best Seller Desk Caddy",
    "Top Hanging Lamp Design",
    "Best Seller Couple Gift",
  ],
  "/home/recommended": [
    "Recommended Living Panel",
    "Curated Bedside Lamp",
    "Suggested Wall Clock",
    "Recommended Office Art",
    "Picked For You Shelf",
    "Suggested Gift Frame",
    "Recommended Pendant Light",
    "Curated Desk Organizer",
    "Suggested Nature Art",
    "Recommended Custom Plaque",
  ],
  "/collections": [
    "Trending Forest Wall Art",
    "Premium Moon Table Lamp",
    "Festival Mandala Panel",
    "Minimal Geometric Clock",
    "Luxury Executive Name Plate",
    "Best Seller Floating Shelf",
  ],
  "/collections/trending": [
    "Trending Forest Triptych",
    "Popular Moon Lamp",
    "Hot Quote Wall Plaque",
    "Trending Couple Keepsake",
    "Collector Pendant Lamp",
    "Trending Minimal Clock",
    "Popular Desk Organizer",
    "Trending Arched Mirror",
    "Hot Seller Nature Panel",
    "Trending Gift Frame Set",
  ],
  "/collections/premium": [
    "Premium Walnut Wall Art",
    "Luxury Studio Table Lamp",
    "Premium Arched Mirror",
    "Executive Name Plate Gold",
    "Premium Floating Shelf",
    "Luxury Geometric Clock",
    "Premium Designer Pendant",
    "Luxury Desk Organizer",
    "Premium Botanical Panel",
    "Luxury Photo Frame Gift",
  ],
  "/collections/festival": [
    "Festival Mandala Panel",
    "Diwali Lantern Lamp",
    "Festive Quote Plaque",
    "Celebration Gift Frame",
    "Festival Wall Garland Art",
    "Seasonal Name Board",
    "Festive Couple Keepsake",
    "Festival Floating Shelf",
    "Holiday Forest Panel",
    "Celebration Table Lamp",
  ],
  "/collections/minimal": [
    "Minimal Line Wall Clock",
    "Clean Geometric Panel",
    "Minimal Cone Table Lamp",
    "Simple Floating Ledge",
    "Minimal Dot Marker Clock",
    "Quiet Grain Wall Art",
    "Minimal Desk Organizer",
    "Thin Frame Mirror",
    "Minimal Pendant Light",
    "Single Line Quote Art",
  ],
  "/collections/luxury": [
    "Luxury Statement Wall Art",
    "Opulent Brass Wood Lamp",
    "Luxury Full-Length Mirror",
    "Executive Gold Name Plate",
    "Luxury Sculptural Clock",
    "Collector Edition Pendant",
    "Luxury Handcarved Panel",
    "Opulent Gift Frame Set",
    "Luxury Desk Valet",
    "Gallery Collection Art",
  ],
  "/collections/best-selling": [
    "Best Seller Mountain Art",
    "Top Moon Table Lamp",
    "Customer Choice Clock",
    "Best Seller Name Plate",
    "Top Floating Shelf",
    "Best Seller Quote Panel",
    "Top Rated Mirror",
    "Best Desk Organizer",
    "Top Hanging Lamp",
    "Best Couple Gift",
  ],
  "/rooms": [
    "Living Room Statement Art",
    "Bedroom Night Lamp",
    "Office Desk Organizer",
    "Kitchen Wall Shelf",
    "Study Room Clock",
    "Workspace Name Plate",
  ],
  "/rooms/living-room": [
    "Living Room Forest Panel",
    "Statement Wall Triptych",
    "Living Room Pendant Lamp",
    "Console Floating Shelf",
    "Living Room Arched Mirror",
    "Coffee Table Decor Bowl",
    "Living Room Quote Art",
    "Accent Wall Clock",
    "Living Room Photo Frame",
    "Sculptural Table Lamp",
  ],
  "/rooms/bedroom": [
    "Bedroom Night Lamp",
    "Bedside Minimal Clock",
    "Bedroom Wall Art Panel",
    "Soft Glow Moon Lamp",
    "Bedroom Floating Shelf",
    "Couple Name Plaque",
    "Bedroom Photo Frame",
    "Calm Botanical Panel",
    "Bedroom Accent Mirror",
    "Warm Table Lamp",
  ],
  "/rooms/office": [
    "Office Desk Organizer",
    "Executive Name Plate",
    "Office Motivation Wall Art",
    "Professional Pen Stand",
    "Office Wall Clock",
    "Office Floating Shelf",
    "Branded Logo Panel",
    "Conference Name Board",
    "Office Table Lamp",
    "Cable Management Caddy",
  ],
  "/rooms/kitchen": [
    "Kitchen Wall Shelf",
    "Herb Garden Wall Art",
    "Kitchen Quote Plaque",
    "Rustic Serving Tray",
    "Kitchen Floating Ledge",
    "Spice Rack Wood Shelf",
    "Kitchen Accent Clock",
    "Decorative Bowl Set",
    "Kitchen Photo Frame",
    "Warm Pendant Light",
  ],
  "/rooms/study-room": [
    "Study Desk Organizer",
    "Study Wall Clock",
    "Focus Quote Panel",
    "Study Table Lamp",
    "Bookshelf Floating Set",
    "Study Name Plate",
    "Minimal Wall Art",
    "Study Pen Stand",
    "Reading Light Lamp",
    "Study Photo Frame",
  ],
  "/rooms/workspace": [
    "Workspace Desk Caddy",
    "Modular Organizer Set",
    "Workspace Name Board",
    "Minimal Workspace Clock",
    "Workspace Wall Art",
    "Laptop Stand Wood Base",
    "Workspace Table Lamp",
    "Floating Document Shelf",
    "Workspace Pen Holder",
    "Professional Quote Art",
  ],
  "/custom-design": [
    "Custom Upload Design",
    "Personalized Wall Art",
    "Photo To Wood Frame",
    "Custom Name Board",
    "Bespoke Lamp Design",
    "Anniversary Gift Plaque",
  ],
  "/custom-design/upload-custom-design": [
    "Your Sketch Wall Art",
    "Custom File Upload Panel",
    "Bespoke Pattern Plaque",
    "Personal Blueprint Lamp",
    "Custom Vector Name Board",
    "Uploaded Photo Frame",
    "Custom Logo Wall Piece",
    "Sketch To Wood Clock",
    "Personal Design Shelf",
    "Custom File Pendant",
  ],
  "/custom-design/personalized-wooden-art": [
    "Personalized Name Art",
    "Custom Portrait Panel",
    "Family Crest Wall Art",
    "Script Name Plaque",
    "Layered Monogram Art",
    "Custom Quote Wooden Art",
    "Kids Name Nursery Art",
    "Couple Name Wall Piece",
    "Anniversary Custom Art",
    "Bold Block Name Design",
  ],
  "/custom-design/photo-to-wooden-frame": [
    "Photo Engraved Frame",
    "Landscape Memory Frame",
    "Wedding Photo Wood Frame",
    "Collage Photo Frame Set",
    "Heart Shape Photo Gift",
    "Vintage Style Photo Frame",
    "Magnetic Photo Block",
    "Multi-Photo Gallery Frame",
    "Custom Date Frame",
    "Family Portrait Frame",
  ],
  "/custom-design/custom-name-board": [
    "Custom Name Board",
    "House Number Name Sign",
    "Office Reception Board",
    "Wedding Name Display",
    "Shop Front Name Board",
    "Kids Room Name Sign",
    "Bold Block Name Board",
    "Script Entrance Sign",
    "Two-Line Name Plaque",
    "Illuminated Name Board",
  ],
  "/custom-design/custom-lamp-design": [
    "Custom Table Lamp",
    "Bespoke Pendant Design",
    "Personalized Night Lamp",
    "Custom LED Desk Lamp",
    "Sculptural Custom Lamp",
    "Engraved Base Lamp",
    "Custom Shade Lamp",
    "Anniversary Lamp Gift",
    "Logo Branded Lamp",
    "Artisan Custom Light",
  ],
  "/contact": [
    "Support Desk Organizer",
    "Contact Gift Frame",
    "Hello Name Plate",
    "Workshop Tour Plaque",
  ],
  "/contact/contact-us": [
    "General Inquiry Frame",
    "Contact Gift Plaque",
    "Hello Wooden Sign",
    "Studio Visit Board",
  ],
  "/contact/support": [
    "Support Desk Set",
    "Help Desk Organizer",
    "Service Name Plate",
    "Support Quote Panel",
  ],
  "/contact/faq": [
    "FAQ Display Board",
    "Info Wall Plaque",
    "Guide Quote Panel",
    "Help Shelf Decor",
  ],
  "/contact/feedback": [
    "Feedback Gift Frame",
    "Review Display Plaque",
    "Thank You Name Board",
    "Customer Story Panel",
  ],
};

function buildConfigs(): Map<string, SitePageConfig> {
  const map = new Map<string, SitePageConfig>();
  const homeLinks = linksFromNav(HOME_LINKS, BANNERS.home);
  const collectionLinks = linksFromNav(COLLECTION_LINKS, BANNERS.collections);
  const roomLinks = linksFromNav(ROOM_LINKS, BANNERS.living);
  const customLinks = linksFromNav(CUSTOM_DESIGN_LINKS, BANNERS.custom);
  const contactLinks = linksFromNav(CONTACT_LINKS, BANNERS.contact);

  const entries: [string, string, string | undefined, SitePageVariant, SiteHero, RelatedCollection[]][] =
    [
      [
        "/home/featured-products",
        "Home",
        "Featured Products",
        "catalog",
        hero(
          "Featured Products",
          "Handpicked wooden masterpieces, curated for quality, character, and timeless workshop craftsmanship.",
          BANNERS.home,
        ),
        collectionLinks,
      ],
      [
        "/home/trending",
        "Home",
        "Trending",
        "catalog",
        hero(
          "Trending",
          "What collectors and interior lovers are choosing right now across India.",
          BANNERS.home,
        ),
        homeLinks,
      ],
      [
        "/home/new-arrivals",
        "Home",
        "New Arrivals",
        "catalog",
        hero(
          "New Arrivals",
          "Fresh from our Bundi workshop, new designs, finishes, and limited runs.",
          BANNERS.home,
        ),
        homeLinks,
      ],
      [
        "/home/best-sellers",
        "Home",
        "Best Sellers",
        "catalog",
        hero(
          "Best Sellers",
          "Our most loved pieces, proven favorites from thousands of happy homes.",
          BANNERS.home,
        ),
        homeLinks,
      ],
      [
        "/home/recommended",
        "Home",
        "Recommended",
        "catalog",
        hero(
          "Recommended",
          "Curated picks to complete your space, complementary designs chosen by our artisans.",
          BANNERS.home,
        ),
        homeLinks,
      ],
      [
        "/collections",
        "Collections",
        undefined,
        "index",
        hero(
          "Collections",
          "Curated wooden collections for every style, from minimal calm to luxury statement pieces.",
          BANNERS.collections,
        ),
        collectionLinks,
      ],
      [
        "/collections/trending",
        "Collections",
        "Trending Collection",
        "catalog",
        hero(
          "Trending Collection",
          "Popular picks this season, what homes across India are loving right now.",
          BANNERS.collections,
        ),
        collectionLinks,
      ],
      [
        "/collections/premium",
        "Collections",
        "Premium Collection",
        "catalog",
        hero(
          "Premium Collection",
          "Luxury wooden artistry with rich finishes and gallery-worthy presence.",
          BANNERS.collections,
        ),
        collectionLinks,
      ],
      [
        "/collections/festival",
        "Collections",
        "Festival Collection",
        "catalog",
        hero(
          "Festival Collection",
          "Celebrate with handcrafted wooden decor, warm, meaningful, and made to gift.",
          BANNERS.collections,
        ),
        collectionLinks,
      ],
      [
        "/collections/minimal",
        "Collections",
        "Minimal Collection",
        "catalog",
        hero(
          "Minimal Collection",
          "Clean lines and quiet elegance, less noise, more natural grain beauty.",
          BANNERS.collections,
        ),
        collectionLinks,
      ],
      [
        "/collections/luxury",
        "Collections",
        "Luxury Collection",
        "catalog",
        hero(
          "Luxury Collection",
          "Opulent statement pieces for discerning interiors and executive spaces.",
          BANNERS.collections,
        ),
        collectionLinks,
      ],
      [
        "/collections/best-selling",
        "Collections",
        "Best Selling Collection",
        "catalog",
        hero(
          "Best Selling Collection",
          "Customer favorites, proven bestsellers trusted in homes and offices nationwide.",
          BANNERS.collections,
        ),
        collectionLinks,
      ],
      [
        "/rooms",
        "Rooms",
        undefined,
        "index",
        hero(
          "Shop by Room",
          "Find the perfect handcrafted wooden piece for every space in your home or office.",
          BANNERS.rooms,
        ),
        roomLinks,
      ],
      [
        "/rooms/living-room",
        "Rooms",
        "Living Room",
        "catalog",
        hero(
          "Living Room",
          "Statement wall art, warm lamps, and shelves that anchor your gathering space.",
          BANNERS.living,
        ),
        roomLinks,
      ],
      [
        "/rooms/bedroom",
        "Rooms",
        "Bedroom",
        "catalog",
        hero(
          "Bedroom",
          "Soft ambient lighting, calm wall art, and keepsakes for restful personal spaces.",
          BANNERS.bedroom,
        ),
        roomLinks,
      ],
      [
        "/rooms/office",
        "Rooms",
        "Office",
        "catalog",
        hero(
          "Office",
          "Professional wooden accents, organizers, name plates, and motivational wall art.",
          BANNERS.office,
        ),
        roomLinks,
      ],
      [
        "/rooms/kitchen",
        "Rooms",
        "Kitchen",
        "catalog",
        hero(
          "Kitchen",
          "Functional shelves, warm accents, and decor that brings character to culinary spaces.",
          BANNERS.kitchen,
        ),
        roomLinks,
      ],
      [
        "/rooms/study-room",
        "Rooms",
        "Study Room",
        "catalog",
        hero(
          "Study Room",
          "Focus-friendly organizers, clocks, and wall art for productive learning spaces.",
          BANNERS.study,
        ),
        roomLinks,
      ],
      [
        "/rooms/workspace",
        "Rooms",
        "Workspace",
        "catalog",
        hero(
          "Workspace",
          "Modular desk solutions and refined wooden pieces for modern work setups.",
          BANNERS.study,
        ),
        roomLinks,
      ],
      [
        "/custom-design",
        "Custom Design",
        undefined,
        "index",
        hero(
          "Custom Design",
          "Bespoke wooden creations made to your vision, upload, personalize, and craft with us.",
          BANNERS.custom,
        ),
        customLinks,
      ],
      [
        "/custom-design/upload-custom-design",
        "Custom Design",
        "Upload Custom Design",
        "custom-design",
        hero(
          "Upload Custom Design",
          "Share your sketch, photo, or file, our artisans transform it into precision wooden art.",
          BANNERS.custom,
        ),
        customLinks,
      ],
      [
        "/custom-design/personalized-wooden-art",
        "Custom Design",
        "Personalized Wooden Art",
        "custom-design",
        hero(
          "Personalized Wooden Art",
          "Names, quotes, and portraits crafted in layered premium wood.",
          BANNERS.custom,
        ),
        customLinks,
      ],
      [
        "/custom-design/photo-to-wooden-frame",
        "Custom Design",
        "Photo To Wooden Frame",
        "custom-design",
        hero(
          "Photo To Wooden Frame",
          "Preserve memories in engraved and custom-fit wooden frames.",
          BANNERS.gifts,
        ),
        customLinks,
      ],
      [
        "/custom-design/custom-name-board",
        "Custom Design",
        "Custom Name Board",
        "custom-design",
        hero(
          "Custom Name Board",
          "Entrance signs, office boards, and celebration name displays.",
          BANNERS.custom,
        ),
        customLinks,
      ],
      [
        "/custom-design/custom-lamp-design",
        "Custom Design",
        "Custom Lamp Design",
        "custom-design",
        hero(
          "Custom Lamp Design",
          "Bespoke table, pendant, and night lamps with your chosen form and finish.",
          BANNERS.lamps,
        ),
        customLinks,
      ],
      [
        "/contact",
        "Contact",
        undefined,
        "index",
        hero(
          "Contact",
          "We're here for orders, custom projects, support, and workshop visits.",
          BANNERS.contact,
        ),
        contactLinks,
      ],
      [
        "/contact/contact-us",
        "Contact",
        "Contact Us",
        "contact",
        hero(
          "Contact Us",
          "Reach our Bundi workshop team, we respond within 24 hours on business days.",
          BANNERS.contact,
        ),
        contactLinks,
      ],
      [
        "/contact/support",
        "Contact",
        "Support",
        "contact",
        hero(
          "Support",
          "Order help, delivery questions, and product care, our team is ready to assist.",
          BANNERS.contact,
        ),
        contactLinks,
      ],
      [
        "/contact/faq",
        "Contact",
        "FAQ",
        "contact",
        hero(
          "FAQ",
          "Answers about custom orders, shipping, materials, and workshop visits.",
          BANNERS.contact,
        ),
        contactLinks,
      ],
      [
        "/contact/feedback",
        "Contact",
        "Feedback",
        "contact",
        hero(
          "Feedback",
          "Share your experience, your feedback helps us refine every handcrafted detail.",
          BANNERS.contact,
        ),
        contactLinks,
      ],
    ];

  for (const [path, section, sub, variant, heroConfig, related] of entries) {
    map.set(path, cfg(path, section, sub, variant, heroConfig, related));
  }

  for (const [alias, canonical] of Object.entries(SITE_PATH_ALIASES)) {
    const base = map.get(canonical);
    if (base) {
      map.set(alias, { ...base, path: alias });
    }
  }

  return map;
}

export const SITE_PAGE_CONFIGS = buildConfigs();

export function resolveSitePath(path: string): string {
  return SITE_PATH_ALIASES[path] ?? path;
}

export function isSiteCatalogPath(path: string): boolean {
  const resolved = resolveSitePath(path);
  return (
    resolved.startsWith("/home/") ||
    resolved === "/collections" ||
    resolved.startsWith("/collections/") ||
    resolved === "/rooms" ||
    resolved.startsWith("/rooms/") ||
    resolved === "/custom-design" ||
    resolved.startsWith("/custom-design/") ||
    resolved === "/contact" ||
    resolved.startsWith("/contact/")
  );
}

export function getSitePageConfig(path: string): SitePageConfig | undefined {
  return SITE_PAGE_CONFIGS.get(path) ?? SITE_PAGE_CONFIGS.get(resolveSitePath(path));
}
