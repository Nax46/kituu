/** Category & subcategory page content, hero, reviews, related collections, CTA */

import { CATEGORY_GROUPS } from "@/config/navigation";
import { getSubcategoryCoverImage } from "@/lib/categoryImages";
import type {
  CategoryHero,
  CategoryPageConfig,
  CategoryReview,
  RelatedCollection,
} from "./catalogShared";

export type { CategoryHero, CategoryPageConfig, CategoryReview, RelatedCollection };

const DEFAULT_REVIEWS: CategoryReview[] = [
  {
    name: "Priya Sharma",
    location: "Jaipur, Rajasthan",
    rating: 5,
    review:
      "The craftsmanship is exceptional, grain detail, finish, and packaging all feel genuinely premium.",
    initials: "PS",
  },
  {
    name: "Rahul Mehta",
    location: "Mumbai, Maharashtra",
    rating: 5,
    review:
      "Ordered for our office and the wooden pieces elevated the entire workspace. Real Bundi workshop artistry.",
    initials: "RM",
  },
  {
    name: "Ananya Reddy",
    location: "Hyderabad, Telangana",
    rating: 5,
    review:
      "LED moon lamp is the centerpiece of our bedroom. Warm light and beautiful wood base, guests always ask where it is from.",
    initials: "AR",
  },
  {
    name: "Vikram Singh",
    location: "Delhi NCR",
    rating: 4,
    review:
      "Fast delivery, secure packaging, and the piece looks even better in person. Craftsmanship reflects real Bundi artistry.",
    initials: "VS",
  },
];

const COLLECTION_PRESETS: RelatedCollection[] = [
  {
    label: "Premium Collection",
    path: "/collections/premium",
    description: "Luxury wooden artistry for discerning homes",
    image: "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=600&q=80",
  },
  {
    label: "Trending Collection",
    path: "/collections/trending",
    description: "What collectors love this season",
    image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80",
  },
  {
    label: "Minimal Collection",
    path: "/collections/minimal",
    description: "Clean lines and quiet elegance",
    image: "https://images.unsplash.com/photo-1563861826100-9cb518e86a24?auto=format&fit=crop&w=600&q=80",
  },
  {
    label: "Best Selling Collection",
    path: "/collections/best-selling",
    description: "Customer favorites across India",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=600&q=80",
  },
];

const BANNERS: Record<string, string> = {
  "home-diy":
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1600&q=80",
  temples:
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1600&q=80",
  paintings:
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1600&q=80",
  lamps:
    "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1600&q=80",
  "office-decor":
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80",
  "personalized-gifts":
    "https://images.unsplash.com/photo-1518199266791-5375a575a556?auto=format&fit=crop&w=1600&q=80",
  categories:
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
};

const PRODUCT_TEMPLATES: Record<string, string[]> = {
  "diy-kits": ["Starter Kit", "Wall Art Kit", "Shelf Kit", "Lamp Kit", "Temple Mini Kit", "Craft Bundle", "Family Project", "Weekend Build", "Gift DIY Set", "Premium Workshop"],
  "wall-mount-projects": ["Floating Panel", "Triptych Mount", "Entryway Set", "Living Wall", "Bedroom Accent", "Office Feature", "Gallery Rail", "Modular Mount", "Corner Install", "Statement Wall"],
  "craft-accessories": ["Wood Glue Set", "Sandpaper Pack", "Stain Sample", "Brush Kit", "Mounting Hardware", "Finishing Oil", "Stencil Pack", "Tool Roll", "Safety Kit", "Workshop Essentials"],
  "shelving-projects": ["Floating Shelf Kit", "Ladder Shelf", "Corner Unit", "Hex Display", "Modular Cube", "Plant Shelf", "Book Ledge", "Kitchen Rack", "Entryway Shelf", "Custom Length"],
  "custom-diy": ["Bespoke Blueprint", "Your Design Build", "Consultation Kit", "Sketch to Shelf", "Personal Pattern", "One-of-a-Kind", "Studio Collaboration", "Gift Build Plan", "Room Makeover", "Signature DIY"],
  "home-temples": ["Compact Mandir", "Wall Temple", "Corner Shrine", "Family Mandir", "LED Temple", "Teak Home Temple", "Minimal Mandir", "Traditional Design", "Premium Shrine", "Custom Size"],
  "mandir-designs": ["Classic Mandir", "Modern Mandir", "Carved Panel", "Dome Design", "Open Shelf Mandir", "Enclosed Shrine", "Dual Tier", "Floral Mandir", "Geometric Mandir", "Heritage Style"],
  "cnc-temples": ["CNC Panel Temple", "Precision Cut Mandir", "Layered CNC", "CNC Dome", "CNC Floral", "CNC Geometric", "CNC Name Panel", "CNC LED Temple", "CNC Premium", "CNC Custom"],
  "laser-cut-temples": ["Laser Mandala", "Laser Panel Shrine", "Laser Filigree", "Laser Name Temple", "Laser LED Backlit", "Laser Minimal", "Laser Heritage", "Laser Floral", "Laser Custom", "Laser Signature"],
  "custom-temples": ["Bespoke Mandir", "Your Sketch Build", "Room Fit Custom", "LED Custom Shrine", "Family Crest Temple", "Wedding Mandir", "Corporate Temple Gift", "Anniversary Shrine", "Photo Panel Temple", "Studio One-off"],
  "nature-design": [
    "Forest",
    "Mountain",
    "Botanical",
    "Sunrise Valley",
    "Pine",
    "Wildflower",
    "River Panorama",
    "Autumn Oak",
    "Desert Cactus",
    "Tropical Palm",
  ],
  "abstract-design": [
    "Geometric Mosaic",
    "Abstract Horizon",
    "Circular Flow",
    "Hexagon Pattern",
    "Modern Wave",
    "Asymmetric Balance",
    "Organic Curve",
    "Minimal Line",
    "Layered Triangle",
    "Contemporary Mandala",
  ],
  "quotes-design": [
    "Live Laugh Love",
    "Home Sweet Home",
    "Dream Big",
    "Family First",
    "Be Kind",
    "Bless This Home",
    "Create Your Story",
    "Good Vibes",
    "Work Hard",
    "Choose Joy",
  ],
  "religious-design": [
    "Om Mandala",
    "Ganesha Relief",
    "Cross Plaque",
    "Geometric Panel",
    "Buddha Portrait",
    "Krishna Flute",
    "Guru Nanak Panel",
    "Hanuman Relief",
    "Divine Lotus",
    "Prayer Room Set",
  ],
  "personalized-design": [
    "Family Name Crest",
    "Monogram Panel",
    "Couple Heart",
    "Nursery Plaque",
    "Wedding Date",
    "House Number Sign",
    "Photo Outline",
    "Anniversary Panel",
    "Personal Motto",
    "Family Tree Board",
  ],
  "table-lamps": ["Classic Teak", "Minimal Cone", "Geometric Base", "Rustic Bedside", "Executive", "Boho Rattan", "Column", "Dual Shade", "Art Deco", "Grain Accent"],
  "hanging-lamps": ["Sculptural Oak", "Lantern", "Bentwood Pendant", "Geometric Cage", "Tropical Rattan", "Minimal Sphere", "Cluster Set", "Drum Shade", "Weave Lamp", "Brass Wood Duo"],
  "night-lamps": ["Moon Glow", "Starlight", "Cloud Soft", "Bear Nursery", "Owl Bedside", "Sleep Lamp", "Constellation", "Moon Crescent", "Animal Night", "Dimmer Glow"],
  "led-lamps": ["Warm LED Desk", "Smart Dimmer", "Cordless Strip", "Rechargeable Table", "Mood Color", "USB Reading", "LED Moon Globe", "LED Panel", "Touch Control", "Energy Saving"],
  "designer-lamps": ["Bentwood Pendant", "Statement Lamp", "Sculptural Table", "Limited Edition", "Gallery Pendant", "Hand-Bent Light", "Luxury Brass", "Award Form", "Collector Edition", "Signature Artisan"],
  "wall-decor": ["Layered Panel", "Botanical Hook", "Geometric Accent", "Rustic Arrow", "Macrame Wood", "Line Art Set", "Line Sculpture", "Sunburst", "Welcome Sign", "Feather Accent"],
  shelves: ["Floating Hex", "Geometric Trio", "Corner Ladder", "Minimal Ledges", "Honeycomb", "Rustic Bracket", "Arched Display", "Modular Cube", "Plant Display", "Pipe Wood"],
  "decorative-pieces": ["Carved Bowl", "Table Accent", "Serving Tray", "Candle Holder", "Wooden Vase", "Figurine Pair", "Bookend Set", "Centerpiece Bowl", "Wood Sculpture", "Lotus Ornament"],
  mirrors: ["Arched Mirror", "Sunburst Round", "Full-Length", "Hexagon Cluster", "Vanity Mirror", "Rectangle Minimal", "Carved Frame", "Oval Entryway", "Boho Rattan Edge", "Art Deco Frame"],
  frames: ["Photo Frame Duo", "Gallery Set", "Memory Frame", "Collage Frame", "Single Photo", "Shadow Box", "Vintage Frame", "Magnetic Block", "Panorama Frame", "Heart Couple"],
  "desk-organizer": ["Modular Organizer", "Desk Tray", "Multi Caddy", "Phone Pen Stand", "Minimal Set", "Executive Valet", "Drawer Insert", "Cable Box", "Rotating Organizer", "Desk Bundle"],
  "name-plates": ["Executive Plate", "Conference Board", "Desk Plate Logo", "Minimal Plate", "Door Name Sign", "Reception Board", "Two-Line Plate", "Brass Inlay", "Team Board Set", "Title Plate"],
  "office-wall-art": ["Motivation Art", "Motto Panel", "Success Mindset", "Teamwork Sign", "Innovation Quote", "Logo Panel", "Leadership Quote", "Growth Mindset", "Values Panel", "Vision Board"],
  "pen-stands": ["Premium Pen Stand", "Turned Holder", "Multi Slot", "Cylinder Stand", "Executive Holder", "Magnetic Stand", "Pen Cup Set", "Carved Holder", "Dual Stand", "Gift Pen Stand"],
  "clock-designs": ["Office Wall Clock", "Executive Desk", "Large Office", "Roman Numeral", "Silent Sweep", "Geometric Office", "Logo Clock", "Conference Clock", "Vintage Office", "Wood Dial"],
  modern: ["Silent Sweep", "Contemporary Dial", "Slim Profile", "Geometric Modern", "Black Wood Modern", "Large Statement", "Asymmetric Modern", "LED Backlit", "Floating Dial", "Studio Modern"],
  vintage: ["Roman Numeral", "Farmhouse", "Pendulum", "Distressed Wood", "Pocket Watch Wall", "Victorian", "Retro Dial", "Barn Wood", "Ornate Frame", "Grandfather Style"],
  minimal: ["Geometric Clock", "Slim Profile", "Single Hand", "Dot Marker", "No Numerals", "Thin Frame", "Scandinavian", "Monochrome", "Small Desk", "Ultra-Thin"],
  custom: ["Engraved Clock", "Name Clock", "Family Name", "Wedding Date", "Logo Branded", "Photo Insert", "Anniversary", "Baby Birth Date", "Housewarming", "Bespoke Studio"],
  "name-art": ["Name Art Plaque", "3D Layered Sign", "Monogram Art", "Kids Name Board", "Couple Name Panel", "Script Plaque", "Bold Block Art", "Floral Name", "Minimal Line", "Gift Name Board"],
  "photo-frame": ["Engraved Frame", "Collage Frame", "Wedding Frame", "Heart Frame", "Panorama Frame", "Magnetic Block", "Shadow Box", "Vintage Frame", "Couple Frame", "Family Portrait"],
  "couple-gifts": ["Interlocking Hearts", "Anniversary Keepsake", "Couple Name Panel", "Wedding Plaque", "His Hers Set", "Love Timeline", "Couple Photo Frame", "Matching Keychains", "Romantic Quote", "Couple Portrait"],
  "birthday-gifts": ["Birthday Name Board", "Milestone Plaque", "Birthday Frame", "Birthday Quote", "Kids Birthday Sign", "Sweet 16 Board", "Birthday Photo Gift", "Celebration Board", "Friendship Plaque", "Birthday Gift Set"],
  "corporate-gifts": ["Logo Gift Set", "Executive Plate", "Team Plaque", "Branded Organizer", "Recognition Award", "Client Thank You", "Welcome Gift Box", "Anniversary Plaque", "Gift Pen Stand", "Corporate Frames"],
  miniatures: ["Miniature Portrait", "Tiny Landscape", "Small Still Life", "Petite Floral", "Compact Cityscape", "Mini Abstract", "Pocket Gallery", "Desk Mini Art"],
  "oil-painting": ["Classic Oil Portrait", "Rich Floral Oil", "Oil Seascape", "Oil Still Life", "Heritage Oil Panel", "Sunset Oil Study", "Oil Countryside", "Gallery Oil Canvas"],
  "watercolour-landscape": ["Misty Valley", "River Watercolour", "Mountain Wash", "Forest Glade", "Coastal Horizon", "Autumn Fields", "Lake Reflection", "Hill Country View"],
  portraits: ["Family Portrait", "Couple Portrait", "Individual Study", "Child Portrait", "Pet Portrait", "Heritage Portrait", "Profile Silhouette", "Classic Bust Study"],
  "modern-art": ["Abstract Flow", "Geometric Modern", "Bold Colour Block", "Minimal Line Art", "Contemporary Splash", "Urban Modern", "Neo Expression", "Gallery Modern Piece"],
};

function titleCase(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function productNamesForPath(path: string): string[] {
  const parts = path.replace(/^\/categories\/?/, "").split("/");
  const sub = parts[1];
  if (sub && PRODUCT_TEMPLATES[sub]) {
    const parent = titleCase(parts[0]);
    return PRODUCT_TEMPLATES[sub].map((t) => `${t} ${parent}`);
  }
  if (path === "/categories") {
    return CATEGORY_GROUPS.flatMap((g) =>
      [`${g.label} Highlight`, `${g.label} Classic`, `${g.label} Premium`],
    ).slice(0, 12);
  }
  const parent = parts[0];
  const label = titleCase(parent);
  return Array.from({ length: 10 }, (_, i) => `${label} Artisan Piece ${i + 1}`);
}

export const PRODUCT_NAME_SEEDS: Record<string, string[]> = {};

function seedAllProducts() {
  const paths = ["/categories", ...CATEGORY_GROUPS.flatMap((g) => [g.path, ...g.children.map((c) => c.path)])];
  for (const path of paths) {
    PRODUCT_NAME_SEEDS[path] = productNamesForPath(path);
  }
}
seedAllProducts();

function buildConfigs(): Map<string, CategoryPageConfig> {
  const map = new Map<string, CategoryPageConfig>();

  const makeConfig = (
    path: string,
    categoryLabel: string,
    subcategoryLabel: string | undefined,
    description: string,
  ): CategoryPageConfig => {
    const pk = path.replace(/^\/categories\/?/, "").split("/")[0] || "categories";
    return {
      path,
      categoryLabel,
      subcategoryLabel,
      hero: {
        title: subcategoryLabel ?? categoryLabel,
        description,
        bannerImage: BANNERS[pk] ?? BANNERS.categories,
        eyebrow: "Handcrafted Collection",
      },
      relatedCollections: COLLECTION_PRESETS,
      reviews: DEFAULT_REVIEWS,
      cta: {
        headline: "Craft your space with timeless wooden designs",
        subtext:
          "Every piece is made to order in our Bundi workshop with premium wood and precision finishing.",
        buttonLabel: "Explore Custom Design",
        buttonPath: "/custom-design",
      },
    };
  };

  map.set(
    "/categories",
    makeConfig(
      "/categories",
      "All Categories",
      undefined,
      "Browse our complete range of premium handcrafted wooden decor categories.",
    ),
  );

  for (const group of CATEGORY_GROUPS) {
    map.set(
      group.path,
      makeConfig(
        group.path,
        group.label,
        undefined,
        group.description ?? `Explore premium ${group.label.toLowerCase()} from OnCanvas.`,
      ),
    );
    for (const child of group.children) {
      map.set(
        child.path,
        makeConfig(
          child.path,
          group.label,
          child.label,
          `Discover ${child.label.toLowerCase()}, handcrafted ${group.label.toLowerCase()} with premium wood finishes.`,
        ),
      );
    }
  }

  return map;
}

export const CATEGORY_PAGE_CONFIGS = buildConfigs();

export function isCategoryCatalogPath(path: string): boolean {
  return path === "/categories" || path.startsWith("/categories/");
}

export function getCategoryPageConfig(path: string): CategoryPageConfig | undefined {
  return CATEGORY_PAGE_CONFIGS.get(path);
}

export function isParentCategoryPath(path: string): boolean {
  return CATEGORY_GROUPS.some((g) => g.path === path);
}

export function isSubcategoryPath(path: string): boolean {
  return CATEGORY_GROUPS.some((g) => g.children.some((c) => c.path === path));
}

export function getCategoryGroupForPath(path: string) {
  return CATEGORY_GROUPS.find(
    (g) => g.path === path || g.children.some((c) => c.path === path),
  );
}

export function getSubcategoryImage(parentSlug: string, childSlug: string): string {
  return getSubcategoryCoverImage(parentSlug, childSlug);
}
