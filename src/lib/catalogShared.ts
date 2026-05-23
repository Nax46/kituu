/** Shared catalog page types for category & site pages */

export interface CategoryReview {
  name: string;
  location: string;
  rating: number;
  review: string;
  initials: string;
}

export interface RelatedCollection {
  label: string;
  path: string;
  description: string;
  image: string;
}

export interface CategoryHero {
  title: string;
  description: string;
  bannerImage: string;
  eyebrow?: string;
}

export interface CategoryPageConfig {
  path: string;
  categoryLabel: string;
  subcategoryLabel?: string;
  hero: CategoryHero;
  relatedCollections: RelatedCollection[];
  reviews: CategoryReview[];
  cta: {
    headline: string;
    subtext: string;
    buttonLabel: string;
    buttonPath: string;
  };
}
