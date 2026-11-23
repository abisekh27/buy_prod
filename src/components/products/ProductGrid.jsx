import { ProductCard } from './ProductCard';
import { PackageOpen, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { CategoryIcon } from '../categories/CategoryIcon';

export const ProductGrid = ({
  products,
  activeCategory,
  loading = false,
  error = null,
  onRetry,
  onResetFilters,
}) => {
  // Loading skeleton state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-20 bg-slate-200/60 rounded-2xl animate-pulse" />
        <div className="flex items-center gap-2 text-xs text-indigo-600 font-medium py-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading products...</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-72 bg-white rounded-2xl border border-slate-200 p-5 animate-pulse flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="h-5 w-24 bg-slate-200 rounded" />
                <div className="h-8 w-8 bg-slate-200 rounded-lg" />
                <div className="h-4 w-3/4 bg-slate-200 rounded mt-4" />
                <div className="h-3 w-full bg-slate-100 rounded" />
              </div>
              <div className="h-10 bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center my-6">
        <div className="w-12 h-12 mx-auto rounded-xl bg-rose-50 flex items-center justify-center text-rose-500 mb-3">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-900 mb-1">
          Unable to load products
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">{error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
        )}
      </div>
    );
  }

  // Empty state
  if (products.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center my-6">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
          <PackageOpen className="w-7 h-7" />
        </div>
        <h3 className="text-base font-semibold text-slate-900 mb-1">
          No items found in {activeCategory?.name || 'this collection'}
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mb-5">
          There are currently no products matching your selected filters.
        </p>
        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition cursor-pointer"
          >
            Clear Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category banner */}
      {activeCategory && (
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl shadow-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-center text-white border border-white/10 shrink-0">
              <CategoryIcon slug={activeCategory.slug} className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  Featured Collection
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[11px] text-emerald-300 font-medium">Verified In Stock</span>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                {activeCategory.name}
              </h1>
              {activeCategory.description && (
                <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
                  {activeCategory.description}
                </p>
              )}
            </div>
          </div>
          <div className="hidden sm:block text-right">
            <span className="text-xs text-slate-400 block">Available Items</span>
            <span className="text-lg font-bold text-white">{products.length}</span>
          </div>
        </div>
      )}

      {/* Grid container */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};
