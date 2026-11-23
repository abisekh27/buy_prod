import { ShoppingCart, AlertCircle, Plus, Minus, Star, Loader2, ShieldCheck } from 'lucide-react';
import { formatCurrency, getCategoryTheme } from '../../utils/formatters';
import { CategoryIcon } from '../categories/CategoryIcon';
import { useCart } from '../../hooks/useCart';

export const ProductCard = ({ product }) => {
  const { addToCart, updateQuantity, getItemQuantity, isAddingId } = useCart();
  const quantityInCart = getItemQuantity(product.id);
  const theme = getCategoryTheme(product.categories?.slug);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isCurrentlyAdding = isAddingId === product.id;

  const originalPrice = Math.round(Number(product.price) * 1.18);
  const rating = product.rating || 4.7;
  const reviewsCount = product.reviewsCount || (product.id * 17) + 38;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-300 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between overflow-hidden">
      {/* Top Banner / Card Header */}
      <div className={`p-5 ${theme.accentBg} border-b border-slate-100 relative`}>
        <div className="flex items-start justify-between gap-2">
          {/* Category Tag */}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${theme.badge}`}
          >
            <CategoryIcon slug={product.categories?.slug} className="w-3.5 h-3.5" />
            <span>{product.categories?.name || 'Top Pick'}</span>
          </span>

          {/* Stock Badge */}
          {isOutOfStock ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
              <AlertCircle className="w-3 h-3" />
              Out of stock
            </span>
          ) : isLowStock ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
              Only {product.stock} left
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              In stock
            </span>
          )}
        </div>

        {/* Product Visual Signature (Themed Icon Showcase) */}
        <div className="mt-5 mb-2 flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-white shadow-xs border border-slate-200/80 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <CategoryIcon
              slug={product.categories?.slug}
              className={`w-7 h-7 ${theme.iconColor}`}
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {theme.tag}
            </p>
            <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Official Warranty</span>
            </p>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Star Rating & Reviews */}
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex items-center text-amber-400">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </div>
            <span className="text-xs font-bold text-slate-800">
              {Number(rating).toFixed(1)}
            </span>
            <span className="text-xs text-slate-400">
              ({reviewsCount} reviews)
            </span>
          </div>

          {/* Product Name */}
          <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1 group-hover:text-indigo-600 transition-colors">
            {product.name}
          </h3>

          {/* Description */}
          <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Footer: Price & Add to Cart */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(originalPrice)}
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                15% OFF
              </span>
            </div>
            <span className="text-xl font-extrabold text-slate-950 block leading-tight">
              {formatCurrency(product.price)}
            </span>
          </div>

          <div>
            {isOutOfStock ? (
              <button
                disabled
                className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-400 text-xs font-medium cursor-not-allowed border border-slate-200"
              >
                Unavailable
              </button>
            ) : quantityInCart > 0 ? (
              <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-xl p-1 shadow-2xs">
                <button
                  onClick={() => updateQuantity(product.id, quantityInCart - 1)}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-slate-700 hover:bg-slate-200 text-xs font-bold transition cursor-pointer shadow-xs"
                  title="Decrease quantity"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center text-xs font-bold text-slate-900">
                  {quantityInCart}
                </span>
                <button
                  onClick={() => updateQuantity(product.id, quantityInCart + 1)}
                  disabled={quantityInCart >= product.stock}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-slate-700 hover:bg-slate-200 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer shadow-xs"
                  title="Increase quantity"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => addToCart(product, 1)}
                disabled={isCurrentlyAdding}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold shadow-xs hover:shadow-indigo-200 transition-all duration-150 cursor-pointer disabled:opacity-60"
              >
                {isCurrentlyAdding ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ShoppingCart className="w-3.5 h-3.5" />
                )}
                <span>{isCurrentlyAdding ? 'Adding...' : 'Add to Cart'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
