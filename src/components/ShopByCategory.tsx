import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";
import { useNavigate } from "react-router-dom";

const categories = [
  {
    name: "Lamps",
    subtitle: "Warm light, sculpted form",
    image: "/lamps.jfif",
    path: "/categories/lamps",
  },
  {
    name: "Temples",
    subtitle: "Precision mandir designs",
    image: "/products/temples/mandir-designs/2.jpg",
    path: "/categories/temples",
  },
  {
    name: "Paintings",
    subtitle: "Gallery-worthy wall art",
    image: "/products/paintings/modern-art/abstract-flow-panel.jpg",
    path: "/categories/paintings",
  },
];

const ShopByCategory = () => {
  const ref = useScrollFadeIn();
  const navigate = useNavigate();

  return (
    <section className="py-16 sm:py-24 px-4" ref={ref}>
      <div className="page-container">
        <div className="text-center mb-12">
          <p className="text-xs font-body tracking-[0.3em] uppercase text-muted-foreground mb-2">Browse</p>
          <h2 className="text-3xl sm:text-4xl font-display font-light text-foreground">
            Shop by Category
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
          {categories.map((cat) => (
            <div
              key={cat.name}
              onClick={() => navigate(cat.path)}
              className="relative aspect-[5/4] sm:aspect-[4/3] min-h-[200px] sm:min-h-[220px] rounded-sm flex flex-col justify-end p-5 sm:p-8 cursor-pointer group overflow-hidden"
            >
              {/* Background Image */}
              <img 
                src={cat.image} 
                alt={cat.name} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors duration-500" />
              
              {/* Content */}
              <div className="relative z-10">
                <h3 className="text-2xl sm:text-3xl font-display font-medium text-white">
                  {cat.name}
                </h3>
                <p className="font-body text-sm text-white/80 mt-1">{cat.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopByCategory;

