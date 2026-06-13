import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { BrowserRouter } from "react-router-dom";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { QuickViewProvider } from "@/context/QuickViewContext";
import { NotificationProvider } from "@/context/NotificationContext";
import { CatalogProvider } from "@/context/CatalogContext";
import { ThemeProvider } from "@/context/ThemeProvider";
import WishlistSelectModal from "@/components/WishlistSelectModal";
import QuickViewModal from "@/components/product/QuickViewModal";
import ScrollToTop from "./components/ScrollToTop";
import AppRoutes from "./routes/AppRoutes";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
    <TooltipProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <NotificationProvider>
              <CatalogProvider>
              <Toaster />
              <Sonner
                position="bottom-left"
                duration={2800}
                closeButton
                visibleToasts={2}
                toastOptions={{
                  classNames: {
                    toast: "font-body",
                  },
                }}
              />
              <WishlistSelectModal />
              <BrowserRouter>
                <QuickViewProvider>
                  <ScrollToTop />
                  <AppRoutes />
                  <QuickViewModal />
                </QuickViewProvider>
              </BrowserRouter>
              </CatalogProvider>
            </NotificationProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
