import { getApiUrl } from "@/lib/api";
import { BLOG_ARTICLES, type BlogArticle } from "@/lib/blogData";

const normalizeBlog = (raw: Record<string, unknown>): BlogArticle => ({
  slug: String(raw.slug || ""),
  title: String(raw.title || ""),
  excerpt: String(raw.excerpt || ""),
  date: String(raw.date || ""),
  category: String(raw.category || "Latest"),
  section: String(raw.section || "latest") as BlogArticle["section"],
  image: String(raw.image || ""),
  readTime: String(raw.readTime || "5 min read"),
  author: String(raw.author || "OnCanvas Studio"),
  content: Array.isArray(raw.content) ? raw.content.map((p) => String(p)) : [],
});

export const fetchBlogs = async (): Promise<BlogArticle[]> => {
  try {
    const res = await fetch(`${getApiUrl()}/blogs`);
    if (!res.ok) throw new Error("Blogs API unavailable");
    const data = await res.json();
    const rows = Array.isArray(data?.data) ? data.data : [];
    if (!rows.length) return BLOG_ARTICLES;
    return rows.map((row: Record<string, unknown>) => normalizeBlog(row));
  } catch {
    return BLOG_ARTICLES;
  }
};

export const fetchBlogBySlug = async (slug: string): Promise<BlogArticle | undefined> => {
  try {
    const res = await fetch(`${getApiUrl()}/blogs/${slug}`);
    if (!res.ok) throw new Error("Blog not found");
    const data = await res.json();
    if (!data?.data) throw new Error("Blog not found");
    return normalizeBlog(data.data as Record<string, unknown>);
  } catch {
    return BLOG_ARTICLES.find((a) => a.slug === slug);
  }
};
