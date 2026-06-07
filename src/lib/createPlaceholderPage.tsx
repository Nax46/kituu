import { lazy, Suspense, type ComponentType } from "react";
import PlaceholderPage from "@/components/layout/PlaceholderPage";
import CategoryCatalogPage from "@/components/category/CategoryCatalogPage";
import PageCatalogSkeleton from "@/components/site/PageCatalogSkeleton";
import { getPageMeta } from "@/config/pageRegistry";
import { isCategoryCatalogPath } from "@/lib/categoryCatalogData";
import { isCustomDesignPath } from "@/lib/customDesignConfig";
import { getSitePageConfig, isSiteCatalogPath } from "@/lib/siteCatalogData";

/** Lazy — pulls maplibre-gl only for contact routes, not category/product chunks */
const ContactCatalogPage = lazy(() => import("@/components/contact/ContactCatalogPage"));
const CustomDesignCatalogPage = lazy(() => import("@/components/custom-design/CustomDesignCatalogPage"));
const SiteCatalogPage = lazy(() => import("@/components/site/SiteCatalogPage"));

function isContactPath(path: string): boolean {
  return path === "/contact" || path.startsWith("/contact/");
}

function lazyPage<P extends { path: string }>(
  LazyComponent: ComponentType<P>,
  path: string,
  props: Omit<P, "path"> = {} as Omit<P, "path">,
) {
  const Component = () => (
    <Suspense fallback={<PageCatalogSkeleton />}>
      <LazyComponent path={path} {...(props as P)} />
    </Suspense>
  );
  Component.displayName = `Page(${path})`;
  return Component;
}

/** Factory for thin route page modules */
export function createPlaceholderPage(path: string) {
  if (isContactPath(path)) {
    return lazyPage(ContactCatalogPage, path);
  }

  if (isCustomDesignPath(path)) {
    return lazyPage(CustomDesignCatalogPage, path);
  }

  if (isCategoryCatalogPath(path)) {
    const Component = () => <CategoryCatalogPage path={path} />;
    Component.displayName = `CategoryPage(${path})`;
    return Component;
  }

  if (isSiteCatalogPath(path)) {
    const config = getSitePageConfig(path);
    if (config) {
      return lazyPage(SiteCatalogPage, path, { config });
    }
  }

  const Component = () => <PlaceholderPage meta={getPageMeta(path)} />;
  Component.displayName = `Page(${path})`;
  return Component;
}
