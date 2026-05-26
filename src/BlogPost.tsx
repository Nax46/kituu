import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";

export default function BlogPost() {
  const { slug } = useParams();

  return (
    <>
      <Helmet>
        <title>{slug} | OnCanvas</title>
        <meta
          name="description"
          content="Premium handcrafted wooden decor insights for Indian homes."
        />
      </Helmet>

      <div
        style={{
          maxWidth: "1000px",
          margin: "auto",
          padding: "60px",
          background: "#fffaf8"
        }}
      >
        <h1 style={{ color: "#7E1E1E", fontSize: "42px" }}>
          {slug?.replace(/-/g, " ")}
        </h1>

        <p style={{ fontSize: "18px", color: "#5c4b46" }}>
          Explore premium handcrafted wooden décor insights, expert guidance,
          design inspiration, and luxury Indian interior trends.
        </p>

        <h2 style={{ color: "#7E1E1E" }}>Why It Matters</h2>
        <p>
          Wooden craftsmanship adds elegance, warmth, and timeless beauty to interiors.
        </p>

        <h2 style={{ color: "#7E1E1E" }}>Popular Across India</h2>
        <p>
          Indian homeowners prefer handcrafted décor for luxury and durability.
        </p>
      </div>
    </>
  );
}