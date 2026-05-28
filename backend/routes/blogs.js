const express = require("express");
const BlogPost = require("../models/BlogPost");

const router = express.Router();

const isAdmin = (req) => {
  const token = req.headers["x-blog-admin-token"] || "";
  return process.env.BLOG_ADMIN_TOKEN && token === process.env.BLOG_ADMIN_TOKEN;
};

router.get("/", async (_req, res) => {
  try {
    const posts = await BlogPost.find({ published: true }).sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: posts });
  } catch (error) {
    console.error("Fetch blogs error:", error);
    return res.status(500).json({ success: false, message: "Unable to fetch blogs" });
  }
});

router.get("/:slug", async (req, res) => {
  try {
    const post = await BlogPost.findOne({ slug: req.params.slug, published: true }).lean();
    if (!post) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }
    return res.json({ success: true, data: post });
  } catch (error) {
    console.error("Fetch blog by slug error:", error);
    return res.status(500).json({ success: false, message: "Unable to fetch blog" });
  }
});

router.post("/", async (req, res) => {
  try {
    if (!isAdmin(req)) {
      return res.status(401).json({ success: false, message: "Unauthorized blog publish request" });
    }

    const payload = req.body || {};
    const requiredFields = ["slug", "title", "excerpt", "date", "category", "section", "image", "readTime", "author"];
    for (const field of requiredFields) {
      if (!String(payload[field] || "").trim()) {
        return res.status(400).json({ success: false, message: `${field} is required` });
      }
    }

    if (!Array.isArray(payload.content) || payload.content.length === 0) {
      return res.status(400).json({ success: false, message: "content must contain at least one paragraph" });
    }

    const exists = await BlogPost.findOne({ slug: payload.slug.trim() }).lean();
    if (exists) {
      return res.status(409).json({ success: false, message: "A blog with this slug already exists" });
    }

    const created = await BlogPost.create({
      slug: payload.slug.trim(),
      title: payload.title.trim(),
      excerpt: payload.excerpt.trim(),
      date: payload.date.trim(),
      category: payload.category.trim(),
      section: payload.section.trim(),
      image: payload.image.trim(),
      readTime: payload.readTime.trim(),
      author: payload.author.trim(),
      content: payload.content.map((p) => String(p).trim()).filter(Boolean),
      published: payload.published !== false,
    });

    return res.status(201).json({ success: true, data: created, message: "Blog published successfully" });
  } catch (error) {
    console.error("Create blog error:", error);
    return res.status(500).json({ success: false, message: "Unable to publish blog" });
  }
});

module.exports = router;
