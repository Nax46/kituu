import type { LucideIcon } from "lucide-react";
import {
  Upload,
  Palette,
  ImageIcon,
  Frame,
  Lamp,
} from "lucide-react";

export interface CustomDesignOption {
  path: string;
  title: string;
  description: string;
  image: string;
  icon: LucideIcon;
}

export const CUSTOM_DESIGN_OPTIONS: CustomDesignOption[] = [
  {
    path: "/custom-design/upload-custom-design",
    title: "Upload Custom Design",
    description: "Share sketches, references, or files — our artisans refine and craft your vision.",
    image: "https://images.unsplash.com/photo-1452860606248-08befadbe6f8?auto=format&fit=crop&w=800&q=80",
    icon: Upload,
  },
  {
    path: "/custom-design/personalized-wooden-art",
    title: "Personalized Wooden Art",
    description: "Custom text, fonts, and finishes for wall art that tells your story.",
    image: "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=80",
    icon: Palette,
  },
  {
    path: "/custom-design/photo-to-wooden-frame",
    title: "Photo To Wooden Frame",
    description: "Transform cherished photos into premium engraved wooden frames.",
    image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
    icon: ImageIcon,
  },
  {
    path: "/custom-design/custom-name-board",
    title: "Custom Name Board",
    description: "Elegant name boards for homes, offices, and receptions — live preview included.",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    icon: Frame,
  },
  {
    path: "/custom-design/custom-lamp-design",
    title: "Custom Lamp Design",
    description: "Bespoke table, hanging, or night lamps with your chosen materials and glow.",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    icon: Lamp,
  },
];

export const MATERIALS = ["Teak", "Sheesham", "MDF Premium", "Plywood Grade A", "Reclaimed Wood"];
export const COLORS = ["Natural Wood", "Walnut Stain", "Honey Oak", "Ebony", "Whitewash", "Custom Match"];
export const SIZES = ["Small (12×12 in)", "Medium (18×24 in)", "Large (24×36 in)", "Extra Large (36×48 in)", "Custom Size"];

export const FONTS = [
  { id: "display", label: "Classic Serif", className: "font-display" },
  { id: "body", label: "Elegant Script", className: "font-body italic" },
  { id: "sans", label: "Modern Caps", className: "font-body tracking-[0.2em] uppercase text-sm" },
];

export const FRAME_STYLES = ["Classic Rectangle", "Rounded Corners", "Arch Top", "Double Border", "Rustic Live Edge"];
export const NAME_SHAPES = [
  { id: "rectangle", label: "Rectangle", className: "rounded-lg" },
  { id: "rounded", label: "Rounded", className: "rounded-2xl" },
  { id: "arch", label: "Arch", className: "rounded-t-[2rem] rounded-b-lg" },
  { id: "circle", label: "Circle", className: "rounded-full aspect-square flex items-center justify-center" },
];

export const LAMP_TYPES = ["Table Lamp", "Hanging Pendant", "Night Lamp", "LED Accent", "Designer Statement"];
export const DESIGN_PREFERENCES = [
  "Minimal & Clean",
  "Nature Inspired",
  "Geometric / Modern",
  "Traditional / Ornate",
  "Personalized Text",
  "Religious / Spiritual",
];

export const SUBPAGE_COPY: Record<string, { eyebrow: string; title: string; subtitle: string }> = {
  "/custom-design/upload-custom-design": {
    eyebrow: "Upload & Brief",
    title: "Upload Custom Design",
    subtitle: "Send reference files and preferences — our Bundi workshop will review and respond within 48 hours.",
  },
  "/custom-design/personalized-wooden-art": {
    eyebrow: "Wall Art",
    title: "Personalized Wooden Art",
    subtitle: "Choose typography, size, and finish for a one-of-a-kind wooden art piece.",
  },
  "/custom-design/photo-to-wooden-frame": {
    eyebrow: "Photo Frames",
    title: "Photo To Wooden Frame",
    subtitle: "Upload your photo and select frame style, size, and wood finish.",
  },
  "/custom-design/custom-name-board": {
    eyebrow: "Name Boards",
    title: "Custom Name Board",
    subtitle: "Preview your name board live before submitting to our craftsmen.",
  },
  "/custom-design/custom-lamp-design": {
    eyebrow: "Lighting",
    title: "Custom Lamp Design",
    subtitle: "Specify lamp type, materials, and reference images for a bespoke light piece.",
  },
};

export function isCustomDesignPath(path: string): boolean {
  return path === "/custom-design" || path.startsWith("/custom-design/");
}
