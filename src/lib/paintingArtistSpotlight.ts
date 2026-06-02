/** Featured artist block on the Paintings parent category page */

import type { MockProduct } from "@/lib/mockProducts";
import { getProductsForPagePath } from "@/lib/categoryProducts";

export interface PaintingArtistSpotlight {
  name: string;
  title: string;
  photo: string;
  photoCredit: string;
  description: string;
  disclaimer: string;
  worksEyebrow: string;
  worksTitle: string;
  worksSubtitle: string;
}

export const PAINTINGS_PARENT_PATH = "/categories/paintings";

/** One pick per painting subcategory, then round-robin for up to 8 works */
export const PAINTING_SUBCATEGORY_PATHS = [
  "/categories/paintings/miniatures",
  "/categories/paintings/oil-painting",
  "/categories/paintings/watercolour-landscape",
  "/categories/paintings/portraits",
  "/categories/paintings/modern-art",
] as const;

export const PAINTING_ARTIST_SPOTLIGHT: PaintingArtistSpotlight = {
  name: "Jagannath Panda",
  title: "Contemporary Indian Painter & Sculptor · b. 1970, Odisha",
  photo: "/artists/jagannath-panda.jpg",
  photoCredit: "Photo: Wikimedia Commons (artist portrait)",
  description:
    "Jagannath Panda is a leading contemporary Indian artist known for mixed-media paintings, drawings, and sculpture that weave Odissi traditions with the pulse of modern Indian cities. Born near Bhubaneswar and trained at B.K. College of Art & Crafts, M.S. University Baroda, Fukuoka University of Education, and the Royal College of Art, London, his work often explores myth and memory alongside urban growth, migration, and the tension between nature and the built environment. His practice has been shown widely in India and internationally, with work held in collections including the National Gallery of Modern Art, New Delhi.",
  disclaimer:
    "Artist spotlight for appreciation only. OnCanvas is not affiliated with Jagannath Panda and does not represent his studio or gallery.",
  worksEyebrow: "Explore Styles",
  worksTitle: "Painting Categories on OnCanvas",
  worksSubtitle:
    "Miniatures, oil, watercolour landscape, portraits, and modern art — browse pieces in themes that echo the breadth of contemporary Indian painting. The items below are OnCanvas catalogue works, not original artworks by Jagannath Panda.",
};

export function getPaintingArtistSpotlightWorks(maxTotal = 8): MockProduct[] {
  const works: MockProduct[] = [];
  const seen = new Set<string>();
  let round = 0;

  while (works.length < maxTotal && round < 4) {
    for (const path of PAINTING_SUBCATEGORY_PATHS) {
      const items = getProductsForPagePath(path);
      const pick = items[round];
      if (pick && !seen.has(pick.id)) {
        seen.add(pick.id);
        works.push(pick);
        if (works.length >= maxTotal) break;
      }
    }
    round += 1;
  }

  return works;
}
