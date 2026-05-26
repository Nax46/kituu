import fs from "fs";
import path from "path";

const dataFile = path.join(process.cwd(), "src", "lib", "data.ts");

function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h + s.charCodeAt(i) * (i + 1)) % 999983;
  return h;
}

function pick(arr, seed) {
  return arr[seed % arr.length];
}

function titleCaseWords(s) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

function imageContext(image) {
  if (!image) return "";
  const base = path.basename(image, path.extname(image));
  if (/^[a-f0-9]{32}$/i.test(base)) return "";
  return base.replace(/[-_]+/g, " ");
}

function traits(name, subcategory, imgCtx) {
  const t = `${name} ${subcategory} ${imgCtx}`.toLowerCase();
  return {
    wooden: /\bwood|teak|sheesham|bamboo|rattan|grain\b/.test(t),
    metal: /\bmetal|brass|copper\b/.test(t),
    corian: /corian/.test(t),
    laser: /laser|lattice|cnc/.test(t),
    carved: /carv|floral|ornate|mandala/.test(t),
    led: /\bled|rgb|neon|backlit|glow\b/.test(t),
    mirror: /mirror/.test(t),
    frame: /frame/.test(t),
    shelf: /shelf|shelv|floating|honeycomb|ladder|tiered/.test(t),
    lamp: /lamp|light|pendant|ceiling|night/.test(t),
    kit: /kit|diy|project|starter/.test(t),
    wall: /wall|panel|mount|hanging|pendant/.test(t),
    mandir: /mandir|temple|pooja|puja/.test(t),
    organizer: /organiz|desk|stationery|pen\b/.test(t),
    gift: /gift|personaliz|name art|plaque|engrav/.test(t),
    plant: /plant|botanical|monstera|lotus|jellyfish/.test(t),
    minimal: /minimal|modern|clean/.test(t),
    rustic: /rustic|vintage|classic/.test(t),
    boho: /boho|bohemian|macrame/.test(t),
    geometric: /geometric|hexagon|parametric|voronoi|prism/.test(t),
    premium: /premium|luxury|artisan|handcraft|bespoke/.test(t),
    set: /\bset\b|collage|cluster|modular/.test(t),
    floor: /floor|standing|tripod/.test(t),
    table: /table|bedside|desk/.test(t),
    installGuide: /kit|diy|project|mount|shelf|floating|lamp|mandir|organiz/.test(t),
    accessories: /kit|set|collage|cluster|modular|complete|craft/.test(t),
  };
}

const CATEGORY_INTRO = {
  "Home Decor": [
    (n) =>
      `Elevate your interiors with the ${n}, a statement piece crafted to bring warmth and refined character to living rooms, entryways, and curated home spaces.`,
    (n) =>
      `Transform everyday corners into gallery-worthy moments with the ${n}. Designed for discerning décor lovers, it blends artisan craftsmanship with timeless visual appeal.`,
    (n) =>
      `Add depth and personality to your home with the ${n}. Thoughtfully made for modern and traditional interiors alike, it balances sculptural beauty with everyday charm.`,
  ],
  "Home DIY": [
    (n) =>
      `Bring a stylish and creative touch to your home with the ${n}. Designed for DIY enthusiasts and modern interiors, this project helps you build an organized, elegant space with your own hands.`,
    (n) =>
      `Enjoy the satisfaction of making something beautiful with the ${n}. Perfect for weekend makers and décor lovers, it turns raw materials into a finished piece you will be proud to display.`,
    (n) =>
      `Create a custom accent for your home with the ${n}. Built for hands-on creators, it pairs premium wooden components with clear guidance for a rewarding build experience.`,
  ],
  Lamps: [
    (n) =>
      `Illuminate your space with the ${n}, where warm ambient light meets sculptural wooden design. Ideal for bedrooms, living areas, and intimate reading nooks.`,
    (n) =>
      `Set the mood with the ${n}, crafted to cast a soft, inviting glow while doubling as a premium accent for desks, side tables, and curated interiors.`,
    (n) =>
      `Upgrade your lighting story with the ${n}. Designed for style-conscious homes, it pairs functional illumination with artisan woodwork and a distinctive silhouette.`,
  ],
  "Office Decor": [
    (n) =>
      `Upgrade your workspace with the ${n}, crafted to keep your desk neat, focused, and visually polished. A premium touch for offices, studios, and study setups.`,
    (n) =>
      `Work smarter in a space that inspires with the ${n}. Designed for professionals and students, it combines practical organization with refined wooden aesthetics.`,
    (n) =>
      `Bring order and elegance to your desk with the ${n}. Built for daily use, it keeps essentials within reach while elevating the look of your workspace.`,
  ],
  Temples: [
    (n) =>
      `Honor your sacred space with the ${n}, thoughtfully designed for daily worship and serene pooja rituals. A dignified centerpiece for home mandirs and prayer corners.`,
    (n) =>
      `Create a peaceful devotional atmosphere with the ${n}. Crafted with reverence and precision, it brings traditional artistry to your family's spiritual corner.`,
    (n) =>
      `Enrich your home temple with the ${n}, blending devotional purpose with premium materials and meticulous finishing for years of daily use.`,
  ],
  "Personalized Gifts": [
    (n) =>
      `Celebrate someone special with the ${n}, a bespoke keepsake designed to turn names, dates, and messages into lasting wooden art.`,
    (n) =>
      `Make every occasion memorable with the ${n}. Personalization and premium craftsmanship come together in a gift that feels thoughtful, elegant, and truly one of a kind.`,
    (n) =>
      `Give a gift that speaks from the heart with the ${n}. Ideal for birthdays, anniversaries, and housewarmings, it is finished to display beautifully for years.`,
  ],
};

const SUBCATEGORY_ROOM = {
  "Decorative Pieces": "accent tables, consoles, and display niches",
  Frames: "gallery walls, family photos, and curated art displays",
  Mirrors: "entryways, dressing areas, and statement walls",
  Shelves: "living rooms, bedrooms, and compact display walls",
  "Wall Decor": "feature walls, corridors, and focal points",
  "DIY Kits": "creative home projects and weekend builds",
  "Craft Accessories": "craft tables, hobby corners, and maker spaces",
  "Custom Diy": "personalized home projects and bespoke builds",
  "Diy Kits": "hands-on décor upgrades and gift-worthy builds",
  "Shelving Projects": "walls, corners, and storage-focused rooms",
  "Wall Mount Projects": "vertical displays and gallery-style walls",
  "Table Lamps": "bedside tables, desks, and reading corners",
  "Designer Lamps": "living rooms, lounges, and designer interiors",
  "Hanging Lamps": "dining nooks, kitchens, and ceiling focal points",
  "Led Lamps": "modern interiors, accent lighting, and mood settings",
  "Night Lamps": "bedrooms, nurseries, and calming night-time spaces",
  "Desk Organizer": "work desks, study tables, and home offices",
  "Home Temples": "dedicated pooja rooms and prayer altars",
  "Mandir Designs": "living mandirs, wall niches, and spiritual corners",
  "Name Art": "gift displays, desks, and entryway accents",
};

function materialFeature(tr) {
  if (tr.corian) return "Premium Corian finish with smooth, lasting surface";
  if (tr.wooden) return "Premium wooden construction with natural grain character";
  if (tr.metal) return "Quality metal accents paired with refined detailing";
  return "Artisan-grade materials with a precision-finished surface";
}

function designFeature(name, tr) {
  if (tr.geometric) return "Bold geometric silhouette for contemporary interiors";
  if (tr.minimal) return "Clean minimal profile that suits modern spaces";
  if (tr.rustic) return "Warm rustic character with timeless appeal";
  if (tr.boho) return "Relaxed bohemian styling with organic charm";
  if (tr.carved) return "Intricate carved detailing with depth and shadow play";
  if (tr.laser) return "Precision laser-cut patterns for crisp visual impact";
  if (tr.plant) return "Nature-inspired form ideal for greenery and botanical styling";
  if (tr.mandir) return "Devotional design suited to daily worship and rituals";
  if (tr.led) return "Integrated LED lighting for adjustable ambient glow";
  if (tr.mirror) return "Reflective glass set in a balanced, sturdy frame";
  return `Distinctive design inspired by the ${name} profile`;
}

function usageFeature(category, subcategory, tr) {
  if (tr.kit) return "Rewarding DIY build suited to home makers and décor upgrades";
  if (tr.organizer) return "Keeps stationery and desk essentials neatly arranged";
  if (tr.gift) return "Perfect for gifting, celebrations, and personalized keepsakes";
  if (tr.lamp) return "Creates warm, inviting light for everyday living";
  if (tr.shelf) return "Ideal for displaying books, plants, and cherished objects";
  if (tr.wall) return "Transforms blank walls into curated focal points";
  if (tr.mandir) return "Designed for daily aarti, offerings, and peaceful prayer";
  const room = SUBCATEGORY_ROOM[subcategory];
  if (room) return `Versatile for ${room}`;
  return `Thoughtfully suited to premium ${category.toLowerCase()} styling`;
}

function receiveBullets(name, subcategory, tr) {
  const bullets = [`${name} as shown in product images`];
  if (tr.set) bullets.push("Complete multi-piece set with matching components");
  else if (tr.accessories) bullets.push("Included accessories for assembly and finishing");
  if (tr.kit && tr.installGuide) bullets.push("Pre-cut components and hardware for assembly");
  if (tr.lamp && tr.led) bullets.push("LED module and power-compatible setup (where applicable)");
  else if (tr.lamp) bullets.push("Lamp base/shade assembly as pictured");
  if (tr.installGuide) bullets.push("Step-by-step installation and setup guide");
  bullets.push("Secure protective packaging for transit");
  return bullets.slice(0, 4);
}

function featureBullets(name, category, subcategory, tr, seed) {
  const extras = [
    "Easy to install with standard household tools",
    "Low-maintenance finish for everyday use",
    "Built for long-lasting durability and stability",
    "Hand-finished edges and smooth touch surfaces",
    "Workshop quality-checked before dispatch",
    "Compact footprint for space-conscious rooms",
    "Pairs beautifully with complementary OnCanvas pieces",
  ];
  const core = [
    designFeature(name, tr),
    materialFeature(tr),
    usageFeature(category, subcategory, tr),
    pick(extras, seed),
    pick(extras, seed + 3),
  ];
  return [...new Set(core)].slice(0, 5);
}

function generateDescription({ name, category, subcategory, image, id }) {
  const imgCtx = imageContext(image);
  const tr = traits(name, subcategory, imgCtx);
  const seed = hash(`${id}|${name}|${image}|${subcategory}`);
  const intros = CATEGORY_INTRO[category] ?? CATEGORY_INTRO["Home Decor"];
  const introFn = pick(intros, seed);
  let intro = introFn(name);
  if (imgCtx && !/^\d/.test(imgCtx) && seed % 3 === 0) {
    const hint = titleCaseWords(imgCtx);
    intro = intro.replace(
      /\.$/,
      `, reflecting the ${hint.toLowerCase()} styling seen in our product imagery.`,
    );
  }

  const receive = receiveBullets(name, subcategory, tr);
  const features = featureBullets(name, category, subcategory, tr, seed);

  const shipping = [
    "Secure packaging for safe delivery",
    "Quality checked before dispatch",
    "Ready to ship product",
  ];

  return [
    "Description:",
    intro,
    "",
    "What You'll Receive",
    ...receive.map((b) => `• ${b}`),
    "",
    "Product Features",
    ...features.map((b) => `• ${b}`),
    "",
    "Shipping & Packaging",
    ...shipping.map((b) => `• ${b}`),
  ].join("\n");
}

const content = fs.readFileSync(dataFile, "utf8");
const productLineRe =
  /^\s*\{ id: (\d+), name: ([^,]+), price: (\d+), category: ([^,]+), subcategory: ([^,]+), image: ([^,]+), description: ([^,]+(?:\\.[^,]*)*), rating:/;

const lines = content.split("\n");
let updated = 0;
const newLines = lines.map((line) => {
  const m = line.match(
    /^\s*\{ id: (\d+), name: ("(?:\\.|[^"\\])*"), price: (\d+), category: ("(?:\\.|[^"\\])*"), subcategory: ("(?:\\.|[^"\\])*"), image: ("(?:\\.|[^"\\])*"), description: ("(?:\\.|[^"\\])*"), rating:/,
  );
  if (!m) return line;

  const id = Number(m[1]);
  const name = JSON.parse(m[2]);
  const category = JSON.parse(m[4]);
  const subcategory = JSON.parse(m[5]);
  const image = JSON.parse(m[6]);

  const description = generateDescription({ name, category, subcategory, image, id });
  const descJson = JSON.stringify(description);

  const rebuilt = line.replace(/description: ("(?:\\.|[^"\\])*"), rating:/, `description: ${descJson}, rating:`);
  updated++;
  return rebuilt;
});

if (updated === 0) {
  console.error("No product lines updated — check file format.");
  process.exit(1);
}

const descriptions = new Set();
for (const line of newLines) {
  const dm = line.match(/description: ("(?:\\.|[^"\\])*"), rating:/);
  if (dm) descriptions.add(JSON.parse(dm[1]));
}

fs.writeFileSync(dataFile, newLines.join("\n"), "utf8");
console.log(`Updated ${updated} product descriptions.`);
console.log(`Unique descriptions: ${descriptions.size}/${updated}`);
