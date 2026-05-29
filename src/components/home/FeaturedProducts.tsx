import { getFeaturedProducts } from "@/lib/mockProducts";
import ProductCard from "@/components/products/ProductCard";
import SectionHeader from "./SectionHeader";

const FeaturedProducts = () => {
  const products = getFeaturedProducts();

  return (
    <section id="featured" className="py-12 sm:py-16 bg-[#fdf9f6]/80">
      <div className="page-container">
        <SectionHeader
          eyebrow="Curated Selection"
          title="Featured Products"
          subtitle="Twelve handcrafted wooden pieces chosen for quality, character, and timeless appeal."
          href="/home/featured-products"
        />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
