import PlaceholderPage from "@/components/layout/PlaceholderPage";
import CategoryCatalogPage from "@/components/category/CategoryCatalogPage";
import SiteCatalogPage from "@/components/site/SiteCatalogPage";
import { getPageMeta } from "@/config/pageRegistry";
import { getCategoryPageConfig, isCategoryCatalogPath } from "@/lib/categoryCatalogData";
import { getSitePageConfig, isSiteCatalogPath } from "@/lib/siteCatalogData";

/** Factory for thin route page modules */
export function createPlaceholderPage(path: string) {
  if (isCategoryCatalogPath(path) && getCategoryPageConfig(path)) {
    const Component = () => <CategoryCatalogPage path={path} />;
    Component.displayName = `CategoryPage(${path})`;
    return Component;
  }

  if (isSiteCatalogPath(path)) {
    const config = getSitePageConfig(path);
    if (config) {
      const Component = () => <SiteCatalogPage path={path} config={config} />;
      Component.displayName = `SitePage(${path})`;
      return Component;
    }
  }

  const Component = () => <PlaceholderPage meta={getPageMeta(path)} />;
  Component.displayName = `Page(${path})`;
  return Component;
}
