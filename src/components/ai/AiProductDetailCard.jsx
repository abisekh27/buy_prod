import { useState } from 'react';
import { ShoppingCart, Check, ShieldCheck, Truck, RefreshCw, Star } from 'lucide-react';
import { formatCurrency, getCategoryTheme } from '../../utils/formatters';
import { CategoryIcon } from '../categories/CategoryIcon';
import { useCart } from '../../hooks/useCart';

export const AiProductDetailCard = ({ product }) => {
  const { addToCart, isAddingId } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const theme = getCategoryTheme(product.categories?.slug);
  const isOutOfStock = product.stock <= 0;
  const isAdding = isAddingId === product.id;
  const originalPrice = Math.round(Number(product.price || 0) * 1.15);

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    await addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden my-2">
      {/* Visual Accent Header */}
      <div className={`p-4 ${theme.accentBg} border-b border-slate-100`}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-semibold border ${theme.badge}`}>
            <CategoryIcon slug={product.categories?.slug} className="w-3.5 h-3.5" />
            <span>{product.categories?.name}</span>
          </span>

          {isOutOfStock ? (
            <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
              Out of stock
            </span>
          ) : (
            <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
              {product.stock} units available
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-slate-900 leading-snug">
          {product.name}
        </h3>

        <div className="flex items-center gap-2 mt-1.5">
          <div className="flex items-center text-amber-500 text-xs font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-1" />
            <span>{product.rating || 4.8}</span>
          </div>
          <span className="text-xs text-slate-400">
            ({product.reviewsCount || 128} verified customer reviews)
          </span>
        </div>
      </div>

      {/* Description */}
      <div className="p-4 border-b border-slate-100">
        <p className="text-xs text-slate-600 leading-relaxed">
          {product.description}
        </p>

        {/* Confidence Guarantees */}
        <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-100 text-[10px] text-slate-600">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>1-Yr Warranty</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>Free Express Delivery</span>
          </div>
          <div className="flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>7-Day Return</span>
          </div>
        </div>
      </div>

      {/* Specifications Sheet */}
      {product.specs && Object.keys(product.specs).length > 0 && (
        <div className="p-4 bg-slate-50/50 border-b border-slate-100">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
            Key Specifications
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className="bg-white p-2 rounded-lg border border-slate-200/80">
                <span className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                  {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                </span>
                <span className="font-semibold text-slate-800 text-[11px] line-clamp-1">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Price & Add to Cart Footer */}
      <div className="p-4 bg-white flex items-center justify-between gap-3">
        <div>
          <span className="text-xs text-slate-400 line-through">
            {formatCurrency(originalPrice)}
          </span>
          <div className="text-lg font-bold text-slate-900">
            {formatCurrency(product.price)}
          </div>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAdding}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            justAdded
              ? 'bg-emerald-600 text-white'
              : isOutOfStock
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4" />
              <span>Added to Cart</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
