const mongoose = require("mongoose");

const blogPostSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true, trim: true },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    section: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    readTime: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    content: { type: [String], required: true, default: [] },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.BlogPost || mongoose.model("BlogPost", blogPostSchema);
