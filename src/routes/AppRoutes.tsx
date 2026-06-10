import RequireAdmin from "./RequireAdmin";
import RequireAuth from "./RequireAuth";
import {
  MyOrdersRedirect,
  OrderDetailRedirect,
  OrderTrackingRedirect,
} from "./orderRedirects";
import { lazy, Suspense } from "react";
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
import PlaceholderPage from "@/components/layout/PlaceholderPage";
import AdminLoginPage from "@/pages/Admin/AdminLoginPage";
import { PLACEHOLDER_ROUTES } from "./placeholderRoutes";
import { SITE_PATH_ALIASES } from "@/lib/siteCatalogData";
import { getPageMeta } from "@/config/pageRegistry";

const PageFallback = () => <PageCatalogSkeleton />;

const TrackOrderPage = lazy(() => import("@/pages/TrackOrderPage"));
const VerifyOtpPage = lazy(() => import("@/pages/VerifyOtpPage"));
const OrderSuccessPage = lazy(() => import("@/pages/Orders/OrderSuccessPage"));

const AdminLayout = lazy(() => import("@/components/admin/AdminLayout"));
const AdminDashboardPage = lazy(() => import("@/pages/Admin/AdminDashboardPage"));
const AdminOrdersPage = lazy(() => import("@/pages/Admin/AdminOrdersPage"));
const AdminOrderDetailPage = lazy(() => import("@/pages/Admin/AdminOrderDetailPage"));
const AdminProductsPage = lazy(() => import("@/pages/Admin/AdminProductsPage"));
const AdminProductFormPage = lazy(() => import("@/pages/Admin/AdminProductFormPage"));
const AdminUsersPage = lazy(() => import("@/pages/Admin/AdminUsersPage"));
const AdminUserDetailPage = lazy(() => import("@/pages/Admin/AdminUserDetailPage"));
const AdminCustomDesignsPage = lazy(() => import("@/pages/Admin/AdminCustomDesignsPage"));
const AdminAnalyticsPage = lazy(() => import("@/pages/Admin/AdminAnalyticsPage"));
const AdminSettingsPage = lazy(() => import("@/pages/Admin/AdminSettingsPage"));

const AppRoutes = () => (
  <Routes>
    {/* Homepage — no SiteLayout (uses its own header/footer) */}
    <Route path="/" element={<Index />} />

    {/* Admin login — outside SiteLayout; must not use ADMIN_SHELL flex row */}
    <Route path="/admin-login" element={<AdminLoginPage />} />
    <Route path="/admin/login" element={<Navigate to="/admin-login" replace />} />

    {/* OTP / order tracking — no SiteLayout */}
    <Route
      path="/verify-otp"
      element={
        <Suspense fallback={<PageFallback />}>
          <VerifyOtpPage />
        </Suspense>
      }
    />
    <Route
      path="/track/:orderId"
      element={
        <Suspense fallback={<PageFallback />}>
          <TrackOrderPage />
        </Suspense>
      }
    />

    {/* Admin panel — protected */}
    <Route
      path="/admin"
      element={
        <Suspense fallback={<PageFallback />}>
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        </Suspense>
      }
    >
      <Route index element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="dashboard" element={<Suspense fallback={<PageFallback />}><AdminDashboardPage /></Suspense>} />
      <Route path="orders" element={<Suspense fallback={<PageFallback />}><AdminOrdersPage /></Suspense>} />
      <Route path="orders/:id" element={<Suspense fallback={<PageFallback />}><AdminOrderDetailPage /></Suspense>} />
      <Route path="products" element={<Suspense fallback={<PageFallback />}><AdminProductsPage /></Suspense>} />
      <Route path="products/new" element={<Suspense fallback={<PageFallback />}><AdminProductFormPage /></Suspense>} />
      <Route path="products/edit/:id" element={<Suspense fallback={<PageFallback />}><AdminProductFormPage /></Suspense>} />
      <Route path="users" element={<Suspense fallback={<PageFallback />}><AdminUsersPage /></Suspense>} />
      <Route path="users/:id" element={<Suspense fallback={<PageFallback />}><AdminUserDetailPage /></Suspense>} />
      <Route path="custom-designs" element={<Suspense fallback={<PageFallback />}><AdminCustomDesignsPage /></Suspense>} />
      <Route path="analytics" element={<Suspense fallback={<PageFallback />}><AdminAnalyticsPage /></Suspense>} />
      <Route path="settings" element={<Suspense fallback={<PageFallback />}><AdminSettingsPage /></Suspense>} />
    </Route>

    {/* Storefront pages with global SiteLayout */}
    <Route element={<SiteLayout />}>
      <Route path="/product/:id" element={<ProductPage />} />
      <Route path="/products" element={<Navigate to="/categories" replace />} />
      <Route path="/category/*" element={<CategoryPage />} />
      <Route path="/category/:id" element={<CategoryPage />} />
      <Route path="/search" element={<SearchResults />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/track/:orderId" element={<Suspense fallback={<PageFallback />}><TrackOrderPage /></Suspense>} />

      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog-studio" element={<BlogStudioPage />} />
      <Route path="/blog/:slug" element={<BlogArticlePage />} />

      <Route path="/about" element={<PlaceholderPage meta={getPageMeta("/about")} />} />
      <Route path="/privacy-policy" element={<PlaceholderPage meta={getPageMeta("/privacy-policy")} />} />
      <Route path="/terms" element={<PlaceholderPage meta={getPageMeta("/terms")} />} />

      <Route path="/faq" element={<Navigate to="/contact/faq" replace />} />
      <Route path="/shipping" element={<Navigate to="/contact/support" replace />} />

      <Route path="/my-orders" element={<MyOrdersRedirect />} />
      <Route path="/orders" element={<MyOrdersRedirect />} />
      <Route path="/order/:id" element={<OrderDetailRedirect />} />
      <Route path="/order-tracking" element={<OrderTrackingRedirect />} />
      <Route
        path="/order-success"
        element={
          <Suspense fallback={<PageFallback />}>
            <RequireAuth>
              <OrderSuccessPage />
            </RequireAuth>
          </Suspense>
        }
      />
      <Route path="/checkout" element={<Navigate to="/cart" replace />} />
      <Route path="/profile" element={<Navigate to="/account" replace />} />
      <Route path="/wishlist" element={<Navigate to="/account?tab=wishlist" replace />} />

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
