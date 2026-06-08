import { Helmet } from "react-helmet-async";
import FixedSiteHeader from "@/components/layout/FixedSiteHeader";
import HeaderSpacer from "@/components/layout/HeaderSpacer";
import Hero from "@/components/home/Hero";
import CategoryCards from "@/components/home/CategoryCards";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import Trending from "@/components/home/Trending";
import NewArrivals from "@/components/home/NewArrivals";
import BestSellers from "@/components/home/BestSellers";
import PersonalizedBanner from "@/components/home/PersonalizedBanner";
import Testimonials from "@/components/home/Testimonials";
import Newsletter from "@/components/home/Newsletter";
import CustomOrderForm from "@/components/CustomOrderForm";
import CartDrawer from "@/components/CartDrawer";
import WishlistDrawer from "@/components/WishlistDrawer";
import AuthModal from "@/components/AuthModal";

// Yahan apna HomeFooter wapas import kar liya hai
import HomeFooter from "@/components/home/Footer"; 

const Index = () => {
  return (
    <div className="min-h-[100dvh] bg-background overflow-x-hidden">
      <Helmet>
        <title>OnCanvas by Aryans Art | Handcrafted Wooden Art from Bundi, Rajasthan</title>
        <meta
          name="description"
          content="OnCanvas brings you premium handcrafted wooden art, custom paintings, temple designs, home decor & personalized gifts — crafted in Bundi, Rajasthan. Delivered across India."
        />
        <meta
          name="keywords"
          content="handcrafted wooden art Bundi, custom painting Bundi Rajasthan, wooden temple design India, personalized gifts online India, Aryans Art Bundi, canvas art India, home decor Bundi"
        />
        <link rel="canonical" href="https://www.oncanvas.in" />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="OnCanvas by Aryans Art | Handcrafted Wooden Art from Bundi, Rajasthan" />
        <meta property="og:description" content="OnCanvas brings you premium handcrafted wooden art, custom paintings, temple designs, home decor & personalized gifts — crafted in Bundi, Rajasthan. Delivered across India." />
        <meta property="og:image" content="https://www.oncanvas.in/og-image.jpg" />
        <meta property="og:site_name" content="OnCanvas by Aryans Art" />
        <meta property="og:url" content="https://www.oncanvas.in" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="OnCanvas by Aryans Art | Handcrafted Wooden Art from Bundi, Rajasthan" />
        <meta name="twitter:description" content="OnCanvas brings you premium handcrafted wooden art, custom paintings, temple designs, home decor & personalized gifts — crafted in Bundi, Rajasthan. Delivered across India." />
        <meta name="twitter:image" content="https://www.oncanvas.in/og-image.jpg" />
      </Helmet>
      <FixedSiteHeader />
      <HeaderSpacer />
      <Hero />
      <CategoryCards />
      <FeaturedProducts />
      <Trending />
      <NewArrivals />
      <BestSellers />
      <PersonalizedBanner />
      <Testimonials />
      <Newsletter />
      <CustomOrderForm />
      <HomeFooter />
      
      <CartDrawer />
      <WishlistDrawer />
      <AuthModal />
    </div>
  );
};

export default Index;