import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CheckoutPage from "./pages/CheckoutPage";
import AccountPage from "./pages/AccountPage";
import AuthPage from "./pages/AuthPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminManagement from "./pages/admin/AdminManagement";
import AdminSettings from "./pages/admin/AdminSettings";
import ComingSoonPage from "./pages/ComingSoonPage";
import TermsPage from "./pages/TermsPage";
import PrivacyPage from "./pages/PrivacyPage";
import ReturnPolicyPage from "./pages/ReturnPolicyPage";
import ShippingPolicyPage from "./pages/ShippingPolicyPage";
import NotFound from "./pages/NotFound";

export const routers = [
  { path: "/",                 name: "home",            element: <HomePage /> },
  { path: "/products",         name: "products",        element: <ProductsPage /> },
  { path: "/products/:id",     name: "product-detail",  element: <ProductDetailPage /> },
  { path: "/checkout",         name: "checkout",        element: <CheckoutPage /> },
  { path: "/account",          name: "account",         element: <AccountPage /> },
  { path: "/auth",             name: "auth",            element: <AuthPage /> },
  { path: "/app",              name: "coming-soon",     element: <ComingSoonPage /> },
  { path: "/terms",            name: "terms",           element: <TermsPage /> },
  { path: "/privacy",          name: "privacy",         element: <PrivacyPage /> },
  { path: "/return-policy",    name: "return-policy",   element: <ReturnPolicyPage /> },
  { path: "/shipping-policy",  name: "shipping-policy", element: <ShippingPolicyPage /> },
  { path: "/admin",              name: "admin",            element: <AdminDashboard /> },
  { path: "/admin/login",        name: "admin-login",      element: <AdminLoginPage /> },
  { path: "/admin/products",     name: "admin-products",   element: <AdminProducts /> },
  { path: "/admin/orders",       name: "admin-orders",     element: <AdminOrders /> },
  { path: "/admin/categories",   name: "admin-categories",  element: <AdminCategories /> },
  { path: "/admin/management",   name: "admin-management",  element: <AdminManagement /> },
  { path: "/admin/settings",     name: "admin-settings",    element: <AdminSettings /> },
  /* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */
  { path: "*",                 name: "404",             element: <NotFound /> },
];

(window as Record<string, unknown>).__routers__ = routers;
