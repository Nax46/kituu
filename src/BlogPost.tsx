import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { getArticleBySlug } from "./lib/blogData";


// ✅ Maine aapke components folder se Related Products yahan import kar liya hai
import ProductRecommendations from "./components/ProductRecommendations";


export default function BlogPost() {
  const { slug } = useParams();
 
  // Fetching the correct article data based on the URL slug
  const article = getArticleBySlug(slug || "");


  // Fallback if the article doesn't exist
  if (!article) {
    return (
      <div style={{ textAlign: "center", padding: "100px", fontSize: "24px" }}>
        Article not found
      </div>
    );
  }


  return (
    <>
      {/* SEO & Meta Tags */}
      <Helmet>
        <title>{article.title} | OnCanvas</title>
        <meta name="description" content={article.excerpt} />
      </Helmet>


      {/* Main Blog Container - Theme colors kept exactly same */}
      <div
        style={{
          maxWidth: "1000px",
          margin: "auto",
          padding: "60px",
          background: "#fffaf8" // Aapka original background color
        }}
      >
        {/* Category, Date & Read Time */}
        <p style={{ color: "#7E1E1E", fontWeight: "bold", textTransform: "uppercase", fontSize: "14px", letterSpacing: "1px" }}>
          {article.category} • {article.date} • {article.readTime}
        </p>


        {/* Dynamic H1 Title */}
        <h1 style={{ color: "#7E1E1E", fontSize: "42px", marginTop: "10px", marginBottom: "20px" }}>
          {article.title}
        </h1>


        {/* IMAGE 1: Main Banner Image */}
        <img
          src={article.image}
          alt={article.title}
          style={{ width: "100%", borderRadius: "8px", marginBottom: "40px", objectFit: "cover", maxHeight: "500px" }}
        />


        {/* Article Content (Includes Text, FAQs, and IMAGE 2) */}
        <div style={{ fontSize: "18px", color: "#5c4b46", lineHeight: "1.8" }}>
          {article.content.map((paragraph, index) => (
            <div
              key={index}
              dangerouslySetInnerHTML={{ __html: paragraph }}
              style={{ marginBottom: "20px" }}
            />
          ))}
        </div>


        {/* =========================================================
          ✅ RELATED PRODUCTS SECTION (Fully Integrated)
          =========================================================
        */}
        <div style={{ marginTop: "80px", paddingTop: "40px", borderTop: "1px solid #e5d9d5" }}>
          {/* Agar aapke ProductRecommendations component me heading pehle se nahi hai, toh ye video wali heading show karega */}
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <h2 style={{ color: "#7E1E1E", fontSize: "36px", fontStyle: "italic", fontFamily: "serif", margin: "0 0 10px 0" }}>
              Related Products
            </h2>
            <p style={{ color: "#5c4b46", fontSize: "18px", margin: 0 }}>
              Handcrafted wooden pieces that pair with ideas from this article.
            </p>
          </div>


          {/* Actual Slider/Grid Component */}
          {/* Actual Slider/Grid Component */}
          <ProductRecommendations currentProductId="blog-article" />
        </div>
       
      </div>
    </>
  );
}
