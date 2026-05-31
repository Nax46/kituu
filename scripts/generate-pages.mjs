import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..", "src", "pages");

function toPascal(segment) {
  return segment
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
}

function pathToComponentPath(routePath) {
  const segments = routePath.split("/").filter(Boolean);
  if (segments.length === 0) return null;
  const section = segments[0];
  const sectionFolder =
    section === "custom-design"
      ? "CustomDesign"
      : section.charAt(0).toUpperCase() + section.slice(1);

  if (segments.length === 1) {
    return path.join(sectionFolder, "index.tsx");
  }

  const rest = segments.slice(1).map(toPascal);
  if (rest.length === 1) {
    return path.join(sectionFolder, `${rest[0]}.tsx`);
  }
  return path.join(sectionFolder, ...rest.slice(0, -1), `${rest[rest.length - 1]}.tsx`);
}

const paths = [
  "/home/featured-products",
  "/home/trending",
  "/home/new-arrivals",
  "/home/best-sellers",
  "/home/recommended",
  "/categories",
  "/categories/home-diy",
  "/categories/home-diy/diy-kits",
  "/categories/home-diy/wall-mount-projects",
  // "/categories/home-diy/craft-accessories",
  // "/categories/home-diy/shelving-projects",
  // "/categories/home-diy/custom-diy",
  "/categories/home-diy/wall-decor",
  "/categories/home-diy/shelves",
  "/categories/home-diy/decorative-pieces",
  "/categories/temples",
  "/categories/temples/home-temples",
  "/categories/temples/mandir-designs",
  "/categories/temples/cnc-temples",
  "/categories/temples/laser-cut-temples",
  "/categories/temples/custom-temples",
  "/categories/paintings",
  "/categories/paintings/miniatures",
  "/categories/paintings/oil-painting",
  "/categories/paintings/watercolour-landscape",
  "/categories/paintings/portraits",
  "/categories/paintings/modern-art",
  "/categories/lamps",
  "/categories/lamps/table-lamps",
  "/categories/lamps/hanging-lamps",
  "/categories/lamps/night-lamps",
  "/categories/lamps/led-lamps",
  "/categories/lamps/designer-lamps",
  "/categories/personalized-gifts",
  "/categories/office-decor",
  "/categories/office-decor/desk-organizer",
  "/categories/office-decor/name-plates",
  "/categories/office-decor/office-wall-art",
  "/categories/office-decor/pen-stands",
  "/categories/office-decor/clock-designs",
  "/categories/personalized-gifts/name-art",
  "/categories/personalized-gifts/photo-frame",
  "/categories/personalized-gifts/couple-gifts",
  "/categories/personalized-gifts/birthday-gifts",
  "/categories/personalized-gifts/corporate-gifts",
  "/collections",
  "/collections/trending",
  "/collections/premium",
  "/collections/festival",
  "/collections/minimal",
  "/collections/luxury",
  "/collections/best-selling",
  "/rooms",
  "/rooms/living-room",
  "/rooms/bedroom",
  "/rooms/office",
  "/rooms/kitchen",
  "/rooms/study-room",
  "/rooms/workspace",
  "/custom-design",
  "/custom-design/upload-custom-design",
  "/custom-design/personalized-wooden-art",
  "/custom-design/photo-to-wooden-frame",
  "/custom-design/custom-name-board",
  "/custom-design/custom-lamp-design",
  "/contact",
  "/contact/contact-us",
  "/contact/support",
  "/contact/faq",
  "/contact/feedback",
  "/wishlist",
  "/cart",
  "/profile",
];

const template = (routePath) => `import { createPlaceholderPage } from "@/lib/createPlaceholderPage";

export default createPlaceholderPage("${routePath}");
`;

for (const routePath of paths) {
  const rel = pathToComponentPath(routePath);
  if (!rel) continue;
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, template(routePath));
  console.log("Created", rel);
}

console.log("Done:", paths.length, "pages");
