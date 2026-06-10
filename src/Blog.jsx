import { Helmet } from "react-helmet";
import { useEffect, useState } from "react";
// Yahan hum apne 18 articles wali file ko import kar rahe hain
import { BLOG_ARTICLES } from "@/lib/blogData"; 

export default function Blog() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // Dynamic Categories: Ye automatically tere 18 articles se unique categories nikal lega
  const categories = ["All", ...new Set(BLOG_ARTICLES.map((b) => b.category))];

  // filter logic
  const filteredBlogs = BLOG_ARTICLES.filter((b) => {
    const matchCategory = category === "All" || b.category === category;
    const matchSearch =
      b.title.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  // fade-in animation on scroll
  useEffect(() => {
    const handleScroll = () => {
      const cards = document.querySelectorAll(".blog-card");
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight - 80) {
          card.classList.add("show");
        }
      });
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [filteredBlogs]);

  return (
    <>
      <Helmet>
        <title>Wooden Decor Blogs | OnCanvas</title>
      </Helmet>

      <div
        style={{
          maxWidth: "1200px",
          margin: "auto",
          padding: "60px 20px",
          background: "#fffaf8" // ✅ LIGHT BACKGROUND SAME AS YOUR DESIGN
        }}
      >
        <h1
          style={{
            fontSize: "42px",
            marginBottom: "15px",
            color: "#7E1E1E",
            textAlign: "center",
            fontWeight: "bold"
          }}
        >
          OnCanvas Journal
        </h1>
        <p style={{ textAlign: "center", color: "#6f5a54", fontSize: "18px", marginBottom: "40px" }}>
          Explore our latest insights on handcrafted wooden decor, interior trends, and lifestyle.
        </p>

        {/* SEARCH + FILTER */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            justifyContent: "center",
            flexWrap: "wrap",
            marginBottom: "50px"
          }}
        >
          <input
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "10px 16px",
              borderRadius: "10px",
              border: "1px solid #d9c7c1",
              width: "250px",
              outline: "none",
              color: "#4A2511"
            }}
          />

          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: "10px 16px",
                borderRadius: "10px",
                border: "none",
                cursor: "pointer",
                background: category === cat ? "#7E1E1E" : "#f2e6e2",
                color: category === cat ? "#fff" : "#7E1E1E",
                fontWeight: "500",
                transition: "0.3s"
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* BLOG GRID */}
        <div className="blog-grid">
          {filteredBlogs.map((blog, i) => (
            <a
              key={i}
              href={`/blog/${blog.slug}`}
              className="blog-card"
            >
              <div className="img-box">
                <img src={blog.image} alt={blog.title} />
              </div>

              <div style={{ padding: "20px", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                <span style={{ fontSize: "11px", color: "#8b1a1a", textTransform: "uppercase", fontWeight: "bold", letterSpacing: "1px", marginBottom: "8px" }}>
                  {blog.category}
                </span>
                
                <h2 className="line-clamp-2" style={{ marginBottom: "10px" }}>{blog.title}</h2>
                <p className="line-clamp-2" style={{ flexGrow: 1 }}>{blog.excerpt}</p>
                
                <div style={{ marginTop: "20px", paddingTop: "15px", borderTop: "1px solid #f2e6e2", fontSize: "12px", color: "#888", display: "flex", justifyContent: "space-between" }}>
                  <span>{blog.date}</span>
                  <span>{blog.readTime}</span>
                </div>
              </div>
            </a>
          ))}
        </div>

        {filteredBlogs.length === 0 && (
          <p style={{ textAlign: "center", color: "#7E1E1E", marginTop: "50px", fontSize: "18px" }}>
            No articles found matching your search.
          </p>
        )}
      </div>

      {/* CSS */}
      <style>{`
        .blog-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 35px;
        }

        .blog-card {
          background: #fff;
          border-radius: 16px;
          overflow: hidden;
          text-decoration: none;
          box-shadow: 0 10px 30px rgba(126,30,30,0.05);
          transform: translateY(30px);
          opacity: 0;
          transition: transform 0.4s ease, opacity 0.5s ease, box-shadow 0.3s ease;
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .blog-card.show {
          transform: translateY(0);
          opacity: 1;
        }

        .blog-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 15px 35px rgba(126,30,30,0.12);
        }

        .img-box {
          overflow: hidden;
          height: 220px;
        }

        .blog-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s ease;
        }

        .blog-card:hover img {
          transform: scale(1.08);
        }

        .blog-card h2 {
          color: #4A2511;
          font-size: 20px;
          line-height: 1.35;
          transition: color 0.3s ease;
        }

        .blog-card:hover h2 {
          color: #7E1E1E;
        }

        .blog-card p {
          color: #6f5a54;
          font-size: 14px;
          line-height: 1.6;
        }

        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;  
          overflow: hidden;
        }

        /* RESPONSIVE */
        @media (max-width: 992px) {
          .blog-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 600px) {
          .blog-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}