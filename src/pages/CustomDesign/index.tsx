import { Helmet } from "react-helmet-async";
import CustomDesignCatalogPage from "@/components/custom-design/CustomDesignCatalogPage";

const CustomDesignPage = () => {
  return (
    <>
      <Helmet>
        <title>Custom Wooden Art & Personalized Design | OnCanvas by Aryans Art</title>
        <meta
          name="description"
          content="Get your custom wooden art made — name art, couple gifts, photo frames, corporate gifts & more. Designed and crafted in Bundi, Rajasthan."
        />
        <meta
          name="keywords"
          content="custom wooden art India, personalized wooden gift, custom name art online, couple gift handmade India, corporate gift Bundi"
        />
        <link rel="canonical" href="https://www.oncanvas.in/custom-design" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Custom Wooden Art & Personalized Design | OnCanvas by Aryans Art" />
        <meta property="og:description" content="Get your custom wooden art made — name art, couple gifts, photo frames, corporate gifts & more. Designed and crafted in Bundi, Rajasthan." />
        <meta property="og:image" content="https://www.oncanvas.in/og-image.jpg" />
        <meta property="og:site_name" content="OnCanvas by Aryans Art" />
        <meta property="og:url" content="https://www.oncanvas.in/custom-design" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Custom Wooden Art & Personalized Design | OnCanvas by Aryans Art" />
        <meta name="twitter:description" content="Get your custom wooden art made — name art, couple gifts, photo frames, corporate gifts & more. Designed and crafted in Bundi, Rajasthan." />
        <meta name="twitter:image" content="https://www.oncanvas.in/og-image.jpg" />
      </Helmet>
      <CustomDesignCatalogPage path="/custom-design" />
    </>
  );
};

export default CustomDesignPage;
