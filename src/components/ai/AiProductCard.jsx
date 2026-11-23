import { useState } from 'react';
import { ShoppingCart, Check, Star, ShieldCheck } from 'lucide-react';
import { formatCurrency, getCategoryTheme } from '../../utils/formatters';
import { CategoryIcon } from '../categories/CategoryIcon';
import { useCart } from '../../hooks/useCart';

export const AiProductCard = ({ product, onAskDetails }) => {
  const { addToCart, isAddingId } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const theme = getCategoryTheme(product?.categories?.slug);
  const isOutOfStock = !product || product.stock <= 0;
  const isAdding = isAddingId === product?.id;
  const originalPrice = Math.round(Number(product?.price || 0) * 1.15);

  const handleAddToCart = async () => {
    if (!product || isOutOfStock) return;
    await addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 hover:border-indigo-300 shadow-2xs hover:shadow-xs transition p-3.5 flex flex-col justify-between">
      <div>
        {/* Header: Category & Stock */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${theme.badge}`}>
            <CategoryIcon slug={product?.categories?.slug} className="w-3 h-3" />
            <span>{product?.categories?.name || 'Item'}</span>
          </span>

          {isOutOfStock ? (
            <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
              Out of stock
            </span>
          ) : (
            <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
              In stock
            </span>
          )}
        </div>

        {/* Product Title & Rating */}
        <h4 className="font-bold text-slate-900 text-sm leading-snug line-clamp-1">
          {product?.name}
        </h4>

        <div className="flex items-center gap-2 mt-1 mb-2">
          <div className="flex items-center text-amber-500 text-xs font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-1" />
            <span>{product?.rating || 4.7}</span>
          </div>
          <span className="text-[11px] text-slate-400">
            ({product?.reviewsCount || 42} reviews)
          </span>
          <span className="text-[10px] text-emerald-600 font-medium flex items-center gap-0.5 ml-auto">
            <ShieldCheck className="w-3 h-3" />
            Warranty
          </span>
        </div>

        {/* Brief Description */}
        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
          {product?.description}
        </p>

        {/* Key Specs Pills if available */}
        {product?.specs && (
          <div className="flex flex-wrap gap-1 mt-2.5">
            {Object.entries(product.specs).slice(0, 2).map(([key, value]) => (
              <span
                key={key}
                className="inline-block text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium"
              >
                {value}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Price & Actions */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          <div className="text-[10px] text-slate-400 line-through">
            {formatCurrency(originalPrice)}
          </div>
          <div className="text-sm font-bold text-slate-900">
            {formatCurrency(product?.price)}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onAskDetails && (
            <button
              onClick={() => onAskDetails(product)}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium px-2 py-1 rounded hover:bg-indigo-50 transition cursor-pointer"
              title="Inspect specifications"
            >
              Specs
            </button>
          )}

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock || isAdding}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition shadow-2xs cursor-pointer ${
              justAdded
                ? 'bg-emerald-600 text-white'
                : isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
