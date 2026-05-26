import { Helmet } from "react-helmet";
import { useEffect, useState } from "react";

export default function Blog() {
  const blogs = [
    {
      title: "Best Handcrafted Wooden Decor Ideas",
      slug: "best-handcrafted-wooden-decor-india",
      desc: "Elegant handcrafted décor for Indian homes.",
      image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",
      category: "Wood"
    },
    {
      title: "Why CNC Wooden Wall Art Is Trending",
      slug: "cnc-wooden-wall-art-india",
      desc: "Luxury precision crafted interiors.",
      image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",
      category: "CNC"
    },
    {
      title: "Latest Wooden Temple Designs",
      slug: "latest-wooden-temple-designs-india",
      desc: "Modern mandir inspiration.",
      image: "https://images.unsplash.com/photo-1513694203232-719a280e022f",
      category: "Temple"
    },
    {
      title: "How to Maintain Wooden Decor",
      slug: "maintain-wooden-decor-india",
      desc: "Expert long-life maintenance tips.",
      image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",
      category: "Wood"
    },
    {
      title: "Buy Premium Wooden Wall Decor",
      slug: "buy-premium-wooden-wall-decor-india",
      desc: "Luxury handcrafted collections.",
      image: "https://images.unsplash.com/photo-1513694203232-719a280e022f",
      category: "CNC"
    },
    {
      title: "Luxury Wooden Interior Trends",
      slug: "luxury-wooden-interior-design-india",
      desc: "Premium Indian home trends.",
      image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",
      category: "Temple"
    }
  ];

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [visibleItems, setVisibleItems] = useState([]);

  // filter logic
  const filteredBlogs = blogs.filter((b) => {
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
            marginBottom: "25px",
            color: "#7E1E1E",
            textAlign: "center"
          }}
        >
          Wooden Decor Blogs
        </h1>

        {/* SEARCH + FILTER */}
        <div
          style={{
            display: "flex",
            gap: "15px",
            justifyContent: "center",
            flexWrap: "wrap",
            marginBottom: "40px"
          }}
        >
          <input
            placeholder="Search blogs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "12px 16px",
              borderRadius: "10px",
              border: "1px solid #d9c7c1",
              width: "250px"
            }}
          />

          {["All", "Wood", "CNC", "Temple"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: "10px 16px",
                borderRadius: "10px",
                border: "none",
                cursor: "pointer",
                background:
                  category === cat ? "#7E1E1E" : "#f2e6e2",
                color: category === cat ? "#fff" : "#7E1E1E"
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

              <div style={{ padding: "20px" }}>
                <h2>{blog.title}</h2>
                <p>{blog.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* CSS */}
      <style>{`
        .blog-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 30px;
        }

        .blog-card {
          background: #fff;
          border-radius: 18px;
          overflow: hidden;
          text-decoration: none;
          box-shadow: 0 8px 25px rgba(126,30,30,0.12);
          transform: translateY(30px);
          opacity: 0;
          transition: 0.5s ease;
        }

        .blog-card.show {
          transform: translateY(0);
          opacity: 1;
        }

        .blog-card:hover {
          transform: translateY(-10px);
        }

        .img-box {
          overflow: hidden;
        }

        .blog-card img {
          width: 100%;
          height: 250px;
          object-fit: cover;
          transition: 0.5s;
        }

        .blog-card img:hover {
          transform: scale(1.1);
        }

        .blog-card h2 {
          color: #7E1E1E;
          font-size: 18px;
        }

        .blog-card p {
          color: #6f5a54;
          margin-top: 8px;
        }

        /* RESPONSIVE */
        @media (max-width: 900px) {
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