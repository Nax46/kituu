import { getTrendingProducts } from "@/lib/mockProducts";
import ProductSlider from "@/components/products/ProductSlider";
import SectionHeader from "./SectionHeader";

const Trending = () => (
  <section className="py-12 sm:py-16 overflow-hidden">
    <div className="page-container">
      <SectionHeader
        eyebrow="Popular Now"
        title="Trending"
        subtitle="Pieces our customers are loving this season."
        href="/home/trending"
      />
      <ProductSlider products={getTrendingProducts()} />
    </div>
  </section>
);

export default Trending;
