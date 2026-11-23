import { useState } from 'react';
import { Check, Sparkles, Plus } from 'lucide-react';
import { formatCurrency, getCategoryTheme } from '../../utils/formatters';
import { CategoryIcon } from '../categories/CategoryIcon';
import { useCart } from '../../hooks/useCart';

export const AiRecommendationGroup = ({ targetProduct, items }) => {
  const { addToCart, isAddingId } = useCart();
  const [addedIds, setAddedIds] = useState({});

  if (!items || items.length === 0) return null;

  const handleAdd = async (product) => {
    if (!product || product.stock <= 0) return;
    await addToCart(product, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 2000);
  };

  return (
    <div className="space-y-2.5 my-2">
      {targetProduct && (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 pb-1 border-b border-slate-200">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Recommended companions for {targetProduct.name}:</span>
        </div>
      )}

      <div className="space-y-2">
        {items.map(({ product, reason }) => {
          const theme = getCategoryTheme(product?.categories?.slug);
          const isOutOfStock = product?.stock <= 0;
          const isAdding = isAddingId === product?.id;
          const isAdded = addedIds[product?.id];

          return (
            <div
              key={product?.id}
              className="bg-white rounded-xl border border-slate-200/90 hover:border-indigo-300 p-3 shadow-2xs transition flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${theme.badge}`}>
                      <CategoryIcon slug={product?.categories?.slug} className="w-2.5 h-2.5" />
                      <span>{product?.categories?.name}</span>
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-slate-900 leading-snug line-clamp-1">
                    {product?.name}
                  </h4>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-slate-900">
                    {formatCurrency(product?.price)}
                  </span>
                </div>
              </div>

              {/* AI Recommendation Reason */}
              <div className="bg-indigo-50/60 rounded-lg p-2 text-[11px] text-indigo-900 border border-indigo-100 flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                <span className="leading-snug">{reason}</span>
              </div>

              {/* Action */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] text-slate-400">
                  {isOutOfStock ? 'Out of stock' : 'Ready to ship'}
                </span>
                <button
                  onClick={() => handleAdd(product)}
                  disabled={isOutOfStock || isAdding}
                  className={`flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                    isAdded
                      ? 'bg-emerald-600 text-white'
                      : isOutOfStock
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3 h-3" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
