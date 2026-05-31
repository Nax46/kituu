import { motion } from "framer-motion";
import SectionHeader from "@/components/home/SectionHeader";
import ProductCard from "@/components/products/ProductCard";
import {
  getPaintingArtistSpotlightWorks,
  PAINTING_ARTIST_SPOTLIGHT,
} from "@/lib/paintingArtistSpotlight";

const PaintingArtistSpotlight = () => {
  const artist = PAINTING_ARTIST_SPOTLIGHT;
  const works = getPaintingArtistSpotlightWorks(8);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.08 }}
      className="mb-10 sm:mb-12"
    >
      <div className="rounded-2xl sm:rounded-3xl border border-[#8b1a1a]/10 bg-white overflow-hidden shadow-[0_8px_32px_rgba(139,26,26,0.06)]">
        <div className="flex flex-col lg:flex-row">
          <div className="lg:w-[38%] xl:w-[34%] shrink-0">
            <div className="aspect-[4/5] sm:aspect-[5/6] lg:aspect-auto lg:min-h-full relative">
              <img
                src={artist.photo}
                alt={artist.name}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2a1810]/50 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#2a1810]/10" />
            </div>
          </div>

          <div className="flex-1 px-5 sm:px-8 py-6 sm:py-8 lg:py-10 flex flex-col justify-center">
            <p className="text-[10px] sm:text-xs tracking-[0.3em] uppercase text-[#8b1a1a]/55 font-body mb-3">
              Artist Spotlight
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#4A2511] italic mb-1.5">
              {artist.name}
            </h2>
            <p className="text-sm font-body font-medium text-[#8b1a1a]/75 mb-4">{artist.title}</p>
            <p className="text-sm sm:text-base text-[#4A2511]/75 font-body leading-relaxed max-w-2xl">
              {artist.description}
            </p>
            <p className="mt-4 text-xs sm:text-sm text-[#8b1a1a]/50 font-body italic border-l-2 border-[#8b1a1a]/20 pl-3 max-w-2xl">
              {artist.disclaimer}
            </p>
            {artist.photoCredit && (
              <p className="mt-2 text-[10px] text-[#4A2511]/40 font-body">{artist.photoCredit}</p>
            )}
          </div>
        </div>
      </div>

      {works.length > 0 && (
        <div className="mt-8 sm:mt-10">
          <SectionHeader
            eyebrow={artist.worksEyebrow}
            title={artist.worksTitle}
            subtitle={artist.worksSubtitle}
          />
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5">
            {works.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </motion.section>
  );
};

export default PaintingArtistSpotlight;
