import { getBestSellers } from "@/lib/mockProducts";
import ProductCard from "@/components/products/ProductCard";
import SectionHeader from "./SectionHeader";

const BestSellers = () => (
  <section className="py-12 sm:py-16 bg-gradient-to-b from-transparent to-[#fdf9f6]/60">
    <div className="page-container">
      <SectionHeader
        eyebrow="Customer Favorites"
        title="Best Sellers"
        subtitle="Our most gifted and reviewed wooden decor pieces."
        href="/home/best-sellers"
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5">
        {getBestSellers().map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
    </div>
  </section>
);

export default BestSellers;
