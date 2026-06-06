import { Helmet } from "react-helmet-async";
import CategoryCatalogPage from "@/components/category/CategoryCatalogPage";

const CategoriesPage = () => {
  return (
    <>
      <Helmet>
        <title>Shop Wooden Art Categories | Lamps, Temples, Home Decor — OnCanvas Bundi</title>
        <meta
          name="description"
          content="Explore our handcrafted categories — wooden temples, table lamps, wall decor, name plates, personalized gifts & more. Made in Bundi, Rajasthan."
        />
        <meta
          name="keywords"
          content="wooden temple Bundi, handcrafted lamp India, wall decor online India, name plate wooden, home decor Rajasthan"
        />
        <link rel="canonical" href="https://www.oncanvas.in/categories" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Shop Wooden Art Categories | Lamps, Temples, Home Decor — OnCanvas Bundi" />
        <meta property="og:description" content="Explore our handcrafted categories — wooden temples, table lamps, wall decor, name plates, personalized gifts & more. Made in Bundi, Rajasthan." />
        <meta property="og:image" content="https://www.oncanvas.in/og-image.jpg" />
        <meta property="og:site_name" content="OnCanvas by Aryans Art" />
        <meta property="og:url" content="https://www.oncanvas.in/categories" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Shop Wooden Art Categories | Lamps, Temples, Home Decor — OnCanvas Bundi" />
        <meta name="twitter:description" content="Explore our handcrafted categories — wooden temples, table lamps, wall decor, name plates, personalized gifts & more. Made in Bundi, Rajasthan." />
        <meta name="twitter:image" content="https://www.oncanvas.in/og-image.jpg" />
      </Helmet>
      <CategoryCatalogPage path="/categories" />
    </>
  );
};

export default CategoriesPage;
