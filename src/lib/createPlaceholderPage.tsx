import PlaceholderPage from "@/components/layout/PlaceholderPage";
import CategoryCatalogPage from "@/components/category/CategoryCatalogPage";
import ContactCatalogPage from "@/components/contact/ContactCatalogPage";
import CustomDesignCatalogPage from "@/components/custom-design/CustomDesignCatalogPage";
import SiteCatalogPage from "@/components/site/SiteCatalogPage";
import { getPageMeta } from "@/config/pageRegistry";
import { getCategoryPageConfig, isCategoryCatalogPath } from "@/lib/categoryCatalogData";
import { isCustomDesignPath } from "@/lib/customDesignConfig";
import { getSitePageConfig, isSiteCatalogPath } from "@/lib/siteCatalogData";

function isContactPath(path: string): boolean {
  return path === "/contact" || path.startsWith("/contact/");
}

/** Factory for thin route page modules */
export function createPlaceholderPage(path: string) {
  if (isContactPath(path)) {
    const Component = () => <ContactCatalogPage path={path} />;
    Component.displayName = `ContactPage(${path})`;
    return Component;
  }

  if (isCustomDesignPath(path)) {
    const Component = () => <CustomDesignCatalogPage path={path} />;
    Component.displayName = `CustomDesignPage(${path})`;
    return Component;
  }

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
