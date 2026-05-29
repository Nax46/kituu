import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { usePageTitle } from "@/components/layout/usePageTitle";
import { getPageMeta } from "@/config/pageRegistry";
import {
  CUSTOM_DESIGN_OPTIONS,
  SUBPAGE_COPY,
} from "@/lib/customDesignConfig";
import { PLACEHOLDER_CATEGORY_IMAGE } from "@/lib/categoryImages";
import UploadCustomDesignForm from "./UploadCustomDesignForm";
import PersonalizedWoodenArtForm from "./PersonalizedWoodenArtForm";
import PhotoToWoodenFrameForm from "./PhotoToWoodenFrameForm";
import CustomNameBoardForm from "./CustomNameBoardForm";
import CustomLampDesignForm from "./CustomLampDesignForm";

interface CustomDesignCatalogPageProps {
  path: string;
}

const HERO_BANNER =
  "https://images.unsplash.com/photo-1452860606248-08befadbe6f8?auto=format&fit=crop&w=1600&q=80";

const FORM_BY_PATH: Record<string, React.ComponentType> = {
  "/custom-design/upload-custom-design": UploadCustomDesignForm,
  "/custom-design/personalized-wooden-art": PersonalizedWoodenArtForm,
  "/custom-design/photo-to-wooden-frame": PhotoToWoodenFrameForm,
  "/custom-design/custom-name-board": CustomNameBoardForm,
  "/custom-design/custom-lamp-design": CustomLampDesignForm,
};

const CustomDesignHub = () => (
  <>
    <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[280px] sm:min-h-[360px] mb-8 sm:mb-10">
      <img
        src={HERO_BANNER}
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-center"
        onError={(e) => {
          e.currentTarget.src = PLACEHOLDER_CATEGORY_IMAGE;
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#2a1810]/95 via-[#4a2511]/80 to-[#8b1a1a]/45" />
      <div className="relative z-10 px-4 md:px-6 lg:px-8 py-10 sm:py-14 max-w-2xl">
        <p className="text-[10px] sm:text-xs tracking-[0.3em] uppercase text-[#E8D5C4]/70 font-body mb-3">
          Bespoke Workshop · Bundi
        </p>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white italic mb-4 leading-tight">
          Custom Design Studio
        </h1>
        <p className="text-white/85 font-body text-sm sm:text-base leading-relaxed">
          From uploaded sketches to personalized art, photo frames, name boards, and lamps, every piece
          is handcrafted in our workshop with precision CNC and premium wood finishes.
        </p>
      </div>
    </section>

    <section>
      <div className="mb-6 sm:mb-8">
        <p className="text-[10px] sm:text-xs tracking-[0.3em] uppercase text-primary/50 font-body mb-2">
          Start Your Project
        </p>
        <h2 className="type-section-title text-2xl sm:text-3xl">Choose a custom path</h2>
        <p className="type-body mt-2 max-w-xl">
          Select a workflow below. Each opens a dedicated brief, no checkout required until you approve
          the final design.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {CUSTOM_DESIGN_OPTIONS.map((option) => {
          const Icon = option.icon;
          return (
            <Link
              key={option.path}
              to={option.path}
              className="premium-card group flex flex-col h-full"
            >
              <div className="premium-card-media aspect-[16/10]">
                <img
                  src={option.image}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover object-center"
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_CATEGORY_IMAGE;
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2a1810]/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-md z-10">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="premium-card-body">
                <h3 className="type-card-title italic mb-1.5 group-hover:text-primary transition-colors">
                  {option.title}
                </h3>
                <p className="type-body text-sm flex-1 line-clamp-3">{option.description}</p>
                <span className="type-btn inline-flex items-center gap-1.5 text-xs text-primary mt-4 group-hover:gap-2 transition-all">
                  Open workflow
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  </>
);

const SubPageHero = ({ path }: { path: string }) => {
  const copy = SUBPAGE_COPY[path];
  if (!copy) return null;

  const option = CUSTOM_DESIGN_OPTIONS.find((o) => o.path === path);

  return (
    <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[200px] sm:min-h-[260px] mb-8 sm:mb-10">
      {option && (
        <img
          src={option.image}
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={(e) => {
            e.currentTarget.src = PLACEHOLDER_CATEGORY_IMAGE;
          }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#2a1810]/95 via-[#4a2511]/75 to-[#8b1a1a]/40" />
      <div className="relative z-10 px-4 md:px-6 lg:px-8 py-8 sm:py-12 max-w-2xl">
        <p className="text-[10px] tracking-[0.3em] uppercase text-[#E8D5C4]/70 font-body mb-2">
          {copy.eyebrow}
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-white italic mb-3 leading-tight">
          {copy.title}
        </h1>
        <p className="text-white/85 font-body text-sm sm:text-base leading-relaxed">{copy.subtitle}</p>
      </div>
    </section>
  );
};

const CustomDesignCatalogPage = ({ path }: CustomDesignCatalogPageProps) => {
  const meta = getPageMeta(path);
  usePageTitle(meta.title);

  const isHub = path === "/custom-design";
  const FormComponent = FORM_BY_PATH[path];

  return (
    <div className="w-full">
      <Breadcrumbs items={meta.breadcrumbs} />

      {isHub ? (
        <CustomDesignHub />
      ) : FormComponent ? (
        <>
          <SubPageHero path={path} />
          <FormComponent />
        </>
      ) : null}
    </div>
  );
};

export default CustomDesignCatalogPage;
