import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { AnnouncementBar } from '../components/layout/AnnouncementBar';
import { Footer } from '../components/layout/Footer';
import { CategoryList } from '../components/categories/CategoryList';
import { ProductFilters } from '../components/products/ProductFilters';
import { ProductGrid } from '../components/products/ProductGrid';
import { CartDrawer } from '../components/cart/CartDrawer';
import { CheckoutModal } from '../components/orders/CheckoutModal';
import { Toast } from '../components/common/Toast';
import { useProductCatalog } from '../hooks/useProductCatalog';
import { useAuth } from '../hooks/useAuth';
import {
  LogIn,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Zap,
} from 'lucide-react';

export const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const {
    categories,
    selectedCategory,
    onSelectCategory,
    products,
    activeCategoryObj,
    loadingCategories,
    loadingProducts,
    categoryError,
    productError,
    retryCategories,
    retryProducts,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    inStockOnly,
    setInStockOnly,
    resetFilters,
    hasActiveFilters,
  } = useProductCatalog();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Notification Announcement */}
      <AnnouncementBar />

      {/* Main Navigation */}
      <Header />

      {/* Hero Storefront Banner */}
      <section className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-indigo-950/40 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-72 h-72 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Premium Electronics Showcase</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Upgrade Your Tech Lifestyle.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Explore authentic smartphones, high-performance laptops, studio headphones, and essential gear from world-class brands.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-indigo-400" />
                Free Express Delivery
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                100% Brand Guarantee
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-amber-400" />
                7-Day Easy Returns
              </span>
            </div>
          </div>

          {!isAuthenticated && (
            <div className="bg-white/10 backdrop-blur-md border border-white/15 p-6 rounded-2xl max-w-sm w-full text-white shadow-xl">
              <div className="flex items-center gap-2 mb-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>Member Privileges</span>
              </div>
              <h3 className="text-base font-bold text-white mb-1.5">
                Sign in to start shopping
              </h3>
              <p className="text-xs text-slate-300 mb-5 leading-relaxed">
                Unlock real-time stock, your personal cart, and express checkout.
              </p>
              <Link
                to="/login"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-bold shadow-md transition"
              >
                <LogIn className="w-4 h-4" />
                <span>Customer Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Main Store Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {!isAuthenticated ? (
          /* Inviting Member Gate */
          <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-14 text-center shadow-xs max-w-2xl mx-auto my-6">
            <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-5 shadow-xs">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
              Welcome to ProductX
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-7 leading-relaxed">
              Sign in with your customer account to browse all product categories, view active stock, add items to your cart, and place orders.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold shadow-xs hover:shadow-indigo-200 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In to Shop</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <>
            {/* Category Navigation Bar */}
            <section aria-label="Product Categories">
              <CategoryList
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={onSelectCategory}
                loading={loadingCategories}
                error={categoryError}
                onRetry={retryCategories}
              />
            </section>

            {/* Search, Filter & Sort Controls */}
            <section aria-label="Filters and Sorting">
              <ProductFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                sortBy={sortBy}
                onSortChange={setSortBy}
                inStockOnly={inStockOnly}
                onInStockOnlyToggle={setInStockOnly}
                onResetFilters={resetFilters}
                hasActiveFilters={hasActiveFilters}
                resultCount={products.length}
              />
            </section>

            {/* Product Grid */}
            <section aria-label="Products">
              <ProductGrid
                products={products}
                activeCategory={activeCategoryObj}
                loading={loadingProducts}
                error={productError}
                onRetry={retryProducts}
                onResetFilters={resetFilters}
              />
            </section>
          </>
        )}
      </main>

      {/* Slide-over Cart Drawer */}
      <CartDrawer onOpenCheckout={() => setIsCheckoutOpen(true)} />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />

      {/* Instant Action Toast Notification */}
      <Toast />

      {/* E-Commerce Footer */}
      <Footer />
    </div>
  );
};
