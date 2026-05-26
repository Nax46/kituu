export interface ProductDescriptionSection {
  title: string;
  items: string[];
}

export interface ParsedProductDescription {
  intro: string;
  sections: ProductDescriptionSection[];
}

const SECTION_TITLES = [
  "What You'll Receive",
  "Product Features",
  "Shipping & Packaging",
] as const;

export function parseProductDescription(raw: string): ParsedProductDescription | null {
  const text = raw?.trim();
  if (!text) return null;

  const hasStructure = SECTION_TITLES.some((title) => text.includes(title));
  if (!hasStructure) return null;

  const blocks = text.split(/\n\n+/).map((b) => b.trim()).filter(Boolean);
  if (blocks.length === 0) return null;

  let intro = "";
  let blockIndex = 0;
  const first = blocks[0];

  if (/^description:\s*/i.test(first)) {
    intro = first.replace(/^description:\s*/i, "").trim();
    blockIndex = 1;
  } else if (/^description$/i.test(first) && blocks[1]) {
    intro = blocks[1].trim();
    blockIndex = 2;
  } else {
    intro = first.replace(/^description:\s*/i, "").trim();
    blockIndex = 1;
  }

  const sections: ProductDescriptionSection[] = [];

  for (let i = blockIndex; i < blocks.length; i++) {
    const lines = blocks[i]
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    const title = lines[0];
    const items = lines
      .slice(1)
      .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
      .filter(Boolean);

    sections.push({ title, items });
  }

  if (!intro && sections.length === 0) return null;

  return { intro, sections };
}

export function descriptionNeedsExpand(description: string): boolean {
  const parsed = parseProductDescription(description);
  if (parsed) {
    const lineCount =
      (parsed.intro ? 2 : 0) +
      parsed.sections.reduce((n, s) => n + 1 + s.items.length, 0);
    return lineCount > 4 || description.length > 320;
  }
  return description.length > 200 || description.split("\n").length > 4;
}
