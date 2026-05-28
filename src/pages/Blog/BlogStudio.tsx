import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { usePageTitle } from "@/components/layout/usePageTitle";
import { getApiUrl } from "@/lib/api";
import { BLOG_SECTIONS } from "@/lib/blogData";

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const BlogStudioPage = () => {
  usePageTitle("Blog Studio | OnCanvas");

  const [adminToken, setAdminToken] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("Home Styling");
  const [section, setSection] = useState(BLOG_SECTIONS[0]?.id || "latest");
  const [image, setImage] = useState("");
  const [author, setAuthor] = useState("OnCanvas Studio");
  const [readTime, setReadTime] = useState("5 min read");
  const [content, setContent] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);

  const generatedSlug = useMemo(() => slug || slugify(title), [slug, title]);
  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  const publishBlog = async () => {
    if (!title.trim() || !excerpt.trim() || !category.trim() || !image.trim() || !content.trim()) {
      toast.error("Please fill all required fields");
      return;
    }
    if (!adminToken.trim()) {
      toast.error("Admin token is required");
      return;
    }

    setIsPublishing(true);
    try {
      const payload = {
        slug: generatedSlug,
        title: title.trim(),
        excerpt: excerpt.trim(),
        date: today,
        category: category.trim(),
        section,
        image: image.trim(),
        readTime: readTime.trim() || "5 min read",
        author: author.trim() || "OnCanvas Studio",
        content: content
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      };

      const res = await fetch(`${getApiUrl()}/blogs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-blog-admin-token": adminToken.trim(),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to publish blog");
      }

      toast.success("Blog published successfully");
      setTitle("");
      setSlug("");
      setExcerpt("");
      setCategory("Home Styling");
      setSection(BLOG_SECTIONS[0]?.id || "latest");
      setImage("");
      setReadTime("5 min read");
      setContent("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Publish failed");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="page-container py-8 sm:py-10">
      <Helmet>
        <title>Blog Studio | OnCanvas</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <Breadcrumbs items={[{ label: "Home", path: "/" }, { label: "Blog Studio" }]} />

      <div className="mt-5 rounded-2xl border border-[#8b1a1a]/10 bg-white p-5 sm:p-7 shadow-sm">
        <h1 className="font-display text-3xl text-[#8b1a1a] mb-2">Blog Studio</h1>
        <p className="font-body text-sm text-[#4A2511]/75 mb-6">
          Publish SEO blogs quickly. Fill details, click publish, and article will appear on{" "}
          <Link to="/blog" className="text-[#8b1a1a] font-semibold hover:underline">
            Blog page
          </Link>
          .
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Admin Token *" value={adminToken} onChange={setAdminToken} type="password" />
          <Input label="Title *" value={title} onChange={setTitle} />
          <Input label="Slug (optional)" value={slug} onChange={setSlug} placeholder="auto-generated from title" />
          <Input label="Category *" value={category} onChange={setCategory} />
          <div>
            <label className="text-xs font-semibold text-[#4A2511]/70">Section *</label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[#8b1a1a]/15 bg-[#fffaf8] px-3 text-sm font-body"
            >
              {BLOG_SECTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <Input label="Read Time" value={readTime} onChange={setReadTime} />
          <Input label="Author" value={author} onChange={setAuthor} />
          <Input label="Feature Image URL *" value={image} onChange={setImage} className="sm:col-span-2" />
          <Input label="Excerpt *" value={excerpt} onChange={setExcerpt} className="sm:col-span-2" />
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#4A2511]/70">Content Paragraphs * (one line = one paragraph)</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              className="mt-1 w-full rounded-xl border border-[#8b1a1a]/15 bg-[#fffaf8] px-3 py-2 text-sm font-body"
              placeholder="Paragraph 1&#10;Paragraph 2&#10;Paragraph 3"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={publishBlog}
            disabled={isPublishing}
            className="rounded-xl bg-[#8b1a1a] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6f1616] disabled:opacity-60"
          >
            {isPublishing ? "Publishing..." : "Publish Blog"}
          </button>
          <span className="text-xs text-[#4A2511]/65">Final slug: {generatedSlug || "-"}</span>
        </div>
      </div>
    </div>
  );
};

const Input = ({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  className?: string;
}) => (
  <div className={className}>
    <label className="text-xs font-semibold text-[#4A2511]/70">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="mt-1 h-11 w-full rounded-xl border border-[#8b1a1a]/15 bg-[#fffaf8] px-3 text-sm font-body"
    />
  </div>
);

export default BlogStudioPage;
