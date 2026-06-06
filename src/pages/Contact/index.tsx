import { Helmet } from "react-helmet-async";
import ContactCatalogPage from "@/components/contact/ContactCatalogPage";

const ContactPage = () => {
  return (
    <>
      <Helmet>
        <title>Contact OnCanvas | Aryans Art Bundi, Rajasthan</title>
        <meta
          name="description"
          content="Get in touch with OnCanvas by Aryans Art. We are based in Bundi, Rajasthan. Reach us for custom orders, bulk orders & collaborations."
        />
        <meta
          name="keywords"
          content="contact Aryans Art Bundi, wooden art order Rajasthan, custom order India, OnCanvas contact"
        />
        <link rel="canonical" href="https://www.oncanvas.in/contact" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Contact OnCanvas | Aryans Art Bundi, Rajasthan" />
        <meta property="og:description" content="Get in touch with OnCanvas by Aryans Art. We are based in Bundi, Rajasthan. Reach us for custom orders, bulk orders & collaborations." />
        <meta property="og:image" content="https://www.oncanvas.in/og-image.jpg" />
        <meta property="og:site_name" content="OnCanvas by Aryans Art" />
        <meta property="og:url" content="https://www.oncanvas.in/contact" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Contact OnCanvas | Aryans Art Bundi, Rajasthan" />
        <meta name="twitter:description" content="Get in touch with OnCanvas by Aryans Art. We are based in Bundi, Rajasthan. Reach us for custom orders, bulk orders & collaborations." />
        <meta name="twitter:image" content="https://www.oncanvas.in/og-image.jpg" />
      </Helmet>
      <ContactCatalogPage path="/contact" />
    </>
  );
};

export default ContactPage;
