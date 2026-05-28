import { getNewArrivals } from "@/lib/mockProducts";
import ProductCard from "@/components/products/ProductCard";
import SectionHeader from "./SectionHeader";

const NewArrivals = () => (
  <section id="arrivals" className="py-12 sm:py-16">
    <div className="page-container">
      <SectionHeader
        eyebrow="Just Landed"
        title="New Arrivals"
        subtitle="Fresh designs from our Bundi workshop, in limited batches."
        href="/home/new-arrivals"
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5">
        {getNewArrivals().map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
    </div>
  </section>
);

export default NewArrivals;
