import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const BLOG_DATA_PATH = path.resolve(process.cwd(), "src/lib/blogData.ts");

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const escapeString = (value) => value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

const askNonEmpty = async (rl, question) => {
  while (true) {
    const answer = (await rl.question(question)).trim();
    if (answer) return answer;
    output.write("This field is required.\n");
  }
};

const formatBlogEntry = (post) => {
  const paragraphs = post.content.map((line) => `      "${escapeString(line)}",`).join("\n");
  return `  {
    slug: "${escapeString(post.slug)}",
    title: "${escapeString(post.title)}",
    excerpt: "${escapeString(post.excerpt)}",
    date: "${escapeString(post.date)}",
    category: "${escapeString(post.category)}",
    section: "${escapeString(post.section)}",
    image: "${escapeString(post.image)}",
    readTime: "${escapeString(post.readTime)}",
    author: "${escapeString(post.author)}",
    content: [
${paragraphs}
    ],
  },`;
};

const run = async () => {
  if (!fs.existsSync(BLOG_DATA_PATH)) {
    throw new Error("blogData.ts not found. Run this command from project root.");
  }

  const rl = readline.createInterface({ input, output });
  try {
    output.write("\nOnCanvas Blog Writer\n\n");

    const title = await askNonEmpty(rl, "Title: ");
    const customSlug = (await rl.question("Slug (Enter for auto): ")).trim();
    const slug = customSlug || slugify(title);
    const excerpt = await askNonEmpty(rl, "Excerpt: ");
    const date =
      (await rl.question("Date (default today): ")).trim() ||
      new Date().toLocaleDateString("en-US", { month: "long", day: "2-digit", year: "numeric" });
    const category = await askNonEmpty(rl, "Category: ");
    const section = await askNonEmpty(
      rl,
      "Section (latest | decor-ideas | styling-tips | diy | trending-designs): "
    );
    const image = await askNonEmpty(rl, "Image URL: ");
    const readTime = (await rl.question("Read time (default 5 min read): ")).trim() || "5 min read";
    const author = (await rl.question("Author (default OnCanvas Studio): ")).trim() || "OnCanvas Studio";
    const contentRaw = await askNonEmpty(rl, "Paragraphs separated by || : ");
    const content = contentRaw.split("||").map((p) => p.trim()).filter(Boolean);

    if (!content.length) throw new Error("At least one paragraph is required.");

    const source = fs.readFileSync(BLOG_DATA_PATH, "utf8");
    if (source.includes(`slug: "${slug}"`)) {
      throw new Error(`Slug "${slug}" already exists.`);
    }

    const marker = "];\n\nexport function getArticleBySlug";
    const markerIndex = source.indexOf(marker);
    if (markerIndex === -1) throw new Error("Could not find BLOG_ARTICLES end marker.");

    const entry = formatBlogEntry({
      slug,
      title,
      excerpt,
      date,
      category,
      section,
      image,
      readTime,
      author,
      content,
    });

    const updated = `${source.slice(0, markerIndex)}${entry}\n${source.slice(markerIndex)}`;
    fs.writeFileSync(BLOG_DATA_PATH, updated);

    output.write(`\nDone. New blog added at /blog/${slug}\n`);
  } finally {
    rl.close();
  }
};

run().catch((error) => {
  console.error(`\nError: ${error.message}`);
  process.exit(1);
});
