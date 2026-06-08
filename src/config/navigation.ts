/** Central navigation tree, single source for mega menus, mobile accordion, and routes */

export interface NavLeaf {
  label: string;
  path: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  path: string;
  description?: string;
  children: NavLeaf[];
}

export interface NavSection {
  label: string;
  path: string;
  description?: string;
}

export type MegaMenuVariant = "home" | "columns" | "grid" | "links";

export interface TopNavItem {
  id: string;
  label: string;
  path?: string;
  variant: MegaMenuVariant;
  /** Simple link list (collections, rooms, custom, contact) */
  links?: NavLeaf[];
  /** Multi-group columns (categories) */
  groups?: NavGroup[];
  /** Home featured links */
  homeLinks?: NavLeaf[];
}

export const ROUTES = {
  home: "/",
  wishlist: "/wishlist",
  cart: "/cart",
  profile: "/profile",
  blog: "/blog",
  account: "/account",
} as const;

const home = (slug: string) => `/home/${slug}`;
const category = (parent: string, child?: string) =>
  child ? `/categories/${parent}/${child}` : `/categories/${parent}`;
const collection = (slug: string) => `/collections/${slug}`;
const room = (slug: string) => `/rooms/${slug}`;
const custom = (slug: string) => `/custom-design/${slug}`;
const contact = (slug: string) => `/contact/${slug}`;

export const HOME_LINKS: NavLeaf[] = [
  { label: "Featured Products", path: home("featured-products"), description: "Handpicked wooden masterpieces" },
  { label: "Trending", path: home("trending"), description: "What collectors love right now" },
  { label: "New Arrivals", path: home("new-arrivals"), description: "Fresh from our workshop" },
  { label: "Best Sellers", path: home("best-sellers"), description: "Our most loved pieces" },
  { label: "Recommended", path: home("recommended"), description: "Curated for your space" },
];

export const CATEGORY_GROUPS: NavGroup[] = [
  {
    label: "Home Decor",
    path: category("home-diy"),
    description: "Creative kits, wall-mount projects, and decor for your home",
    children: [
      { label: "DIY Kits", path: category("home-diy", "diy-kits") },
      { label: "Wall Mount Projects", path: category("home-diy", "wall-mount-projects") },
      // { label: "Craft Accessories", path: category("home-diy", "craft-accessories") },
      // { label: "Shelving Projects", path: category("home-diy", "shelving-projects") },
      // { label: "Custom DIY", path: category("home-diy", "custom-diy") },
      { label: "Wall Decor", path: category("home-diy", "wall-decor") },
      { label: "Shelves", path: category("home-diy", "shelves") },
      { label: "Decorative Pieces", path: category("home-diy", "decorative-pieces") },
    ],
  },
  {
    label: "Temples",
    path: category("temples"),
    description: "Precision CNC & laser-cut mandir designs",
    children: [
      { label: "Home Temples", path: category("temples", "home-temples") },
      { label: "Mandir Designs", path: category("temples", "mandir-designs") },
      { label: "CNC Temples", path: category("temples", "cnc-temples") },
      { label: "Laser Cut Temples", path: category("temples", "laser-cut-temples") },
      { label: "Custom Temples", path: category("temples", "custom-temples") },
    ],
  },
  {
    label: "Paintings",
    path: category("paintings"),
    description: "Handcrafted art panels, portraits, and gallery-worthy wall pieces",
    children: [
      { label: "Miniatures", path: category("paintings", "miniatures") },
      { label: "Oil Painting", path: category("paintings", "oil-painting") },
      { label: "Watercolour Landscape", path: category("paintings", "watercolour-landscape") },
      { label: "Portraits", path: category("paintings", "portraits") },
      { label: "Modern Art", path: category("paintings", "modern-art") },
    ],
  },
  {
    label: "Lamps",
    path: category("lamps"),
    description: "Warm ambient handcrafted lighting",
    children: [
      { label: "Table Lamps", path: category("lamps", "table-lamps") },
      { label: "Hanging Lamps", path: category("lamps", "hanging-lamps") },
      { label: "Night Lamps", path: category("lamps", "night-lamps") },
      { label: "LED Lamps", path: category("lamps", "led-lamps") },
      { label: "Designer Lamps", path: category("lamps", "designer-lamps") },
    ],
  },
  {
    label: "Office Decor",
    path: category("office-decor"),
    description: "Professional wooden accents",
    children: [
      { label: "Desk Organizer", path: category("office-decor", "desk-organizer") },
      { label: "Name Plates", path: category("office-decor", "name-plates") },
      { label: "Office Wall Art", path: category("office-decor", "office-wall-art") },
      { label: "Pen Stands", path: category("office-decor", "pen-stands") },
      { label: "Clock Designs", path: category("office-decor", "clock-designs") },
    ],
  },
  {
    label: "Personalized Gifts",
    path: category("personalized-gifts"),
    description: "Meaningful bespoke creations",
    children: [
      { label: "Name Art", path: category("personalized-gifts", "name-art") },
      { label: "Photo Frame", path: category("personalized-gifts", "photo-frame") },
      { label: "Couple Gifts", path: category("personalized-gifts", "couple-gifts") },
      { label: "Birthday Gifts", path: category("personalized-gifts", "birthday-gifts") },
      { label: "Corporate Gifts", path: category("personalized-gifts", "corporate-gifts") },
    ],
  },
];

export const COLLECTION_LINKS: NavLeaf[] = [
  { label: "Trending Collection", path: collection("trending"), description: "Popular picks this season" },
  { label: "Premium Collection", path: collection("premium"), description: "Luxury wooden artistry" },
  { label: "Festival Collection", path: collection("festival"), description: "Celebrate with handcrafted decor" },
  { label: "Minimal Collection", path: collection("minimal"), description: "Clean lines, quiet elegance" },
  { label: "Luxury Collection", path: collection("luxury"), description: "Opulent statement pieces" },
  { label: "Best Selling Collection", path: collection("best-selling"), description: "Customer favorites" },
];

export const ROOM_LINKS: NavLeaf[] = [
  { label: "Living Room", path: room("living-room") },
  { label: "Bedroom", path: room("bedroom") },
  { label: "Office", path: room("office") },
  { label: "Kitchen", path: room("kitchen") },
  { label: "Study Room", path: room("study-room") },
  { label: "Workspace", path: room("workspace") },
];

export const CUSTOM_DESIGN_LINKS: NavLeaf[] = [
  { label: "Upload Custom Design", path: custom("upload-custom-design") },
  { label: "Personalized Wooden Art", path: custom("personalized-wooden-art") },
  { label: "Photo To Wooden Frame", path: custom("photo-to-wooden-frame") },
  { label: "Custom Name Board", path: custom("custom-name-board") },
  { label: "Custom Lamp Design", path: custom("custom-lamp-design") },
];

export const CONTACT_LINKS: NavLeaf[] = [
  { label: "Contact Us", path: contact("contact-us") },
  { label: "Support", path: contact("support") },
  { label: "FAQ", path: contact("faq") },
  { label: "Feedback", path: contact("feedback") },
];

export const BLOG_LINKS: NavLeaf[] = [
  { label: "All Articles", path: ROUTES.blog, description: "Stories, guides & inspiration" },
];

export const TOP_NAV: TopNavItem[] = [
  { id: "home", label: "Home", path: ROUTES.home, variant: "home", homeLinks: HOME_LINKS },
  { id: "categories", label: "Categories", path: "/categories", variant: "columns", groups: CATEGORY_GROUPS },
  { id: "custom-design", label: "Custom Design", path: "/custom-design", variant: "links", links: CUSTOM_DESIGN_LINKS },
  { id: "blog", label: "Blog", path: ROUTES.blog, variant: "links", links: BLOG_LINKS },
  { id: "contact", label: "Contact", path: "/contact", variant: "links", links: CONTACT_LINKS },
];

/** Flatten all navigable paths for route registration */
export function flattenNavPaths(): NavLeaf[] {
  const paths: NavLeaf[] = [];

  const add = (label: string, path: string, description?: string) => {
    if (!paths.some((p) => p.path === path)) paths.push({ label, path, description });
  };

  HOME_LINKS.forEach((l) => add(l.label, l.path, l.description));
  add("Categories", "/categories", "Explore wooden decor categories");
  CATEGORY_GROUPS.forEach((g) => {
    add(g.label, g.path, g.description);
    g.children.forEach((c) => add(c.label, c.path));
  });
  add("Collections", "/collections");
  COLLECTION_LINKS.forEach((l) => add(l.label, l.path, l.description));
  add("Rooms", "/rooms");
  ROOM_LINKS.forEach((l) => add(l.label, l.path));
  add("Custom Design", "/custom-design");
  CUSTOM_DESIGN_LINKS.forEach((l) => add(l.label, l.path));
  BLOG_LINKS.forEach((l) => add(l.label, l.path, l.description));
  add("Contact", "/contact");
  CONTACT_LINKS.forEach((l) => add(l.label, l.path));

  add("Wishlist", ROUTES.wishlist);
  add("Cart", ROUTES.cart);
  add("Profile", ROUTES.profile);

  return paths;
}
