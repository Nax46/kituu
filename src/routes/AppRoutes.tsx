import { Suspense } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import PageCatalogSkeleton from "@/components/site/PageCatalogSkeleton";
import Index from "@/pages/Index";
import ProductPage from "@/pages/Product";
import CategoryPage from "@/pages/CategoryPage";
import BlogPage from "@/pages/Blog/index";
import BlogStudioPage from "@/pages/Blog/BlogStudio";
import BlogArticlePage from "@/components/blog/BlogArticlePage";
import AccountPage from "@/pages/Account";
import SearchResults from "@/pages/SearchResults";
import NotFound from "@/pages/NotFound";
import { PLACEHOLDER_ROUTES } from "./placeholderRoutes";
import { SITE_PATH_ALIASES } from "@/lib/siteCatalogData";

const PageFallback = () => <PageCatalogSkeleton />;

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Index />} />

    <Route path="/product/:id" element={<ProductPage />} />
    <Route path="/category/:id" element={<CategoryPage />} />
    <Route path="/search" element={<SearchResults />} />
    <Route path="/account" element={<AccountPage />} />

    <Route element={<SiteLayout />}>
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog-studio" element={<BlogStudioPage />} />
      <Route path="/blog/:slug" element={<BlogArticlePage />} />

      {Object.entries(SITE_PATH_ALIASES).map(([alias, canonical]) => (
        <Route key={alias} path={alias} element={<Navigate to={canonical} replace />} />
      ))}

      {PLACEHOLDER_ROUTES.map(({ path, Component }) => (
        <Route
          key={path}
          path={path}
          element={
            <Suspense fallback={<PageFallback />}>
              <Component />
            </Suspense>
          }
        />
      ))}
    </Route>

    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default AppRoutes;
