import { useState } from 'react';
import { ShoppingCart, Check, Scale, Sparkles } from 'lucide-react';
import { formatCurrency, getCategoryTheme } from '../../utils/formatters';
import { CategoryIcon } from '../categories/CategoryIcon';
import { useCart } from '../../hooks/useCart';

export const AiComparisonMatrix = ({ data }) => {
  const { addToCart, isAddingId } = useCart();
  const [addedIds, setAddedIds] = useState({});

  if (!data || !data.products || data.products.length < 2) return null;

  const [p1, p2] = data.products;
  const { rows, verdict } = data;

  const handleAdd = async (product) => {
    if (!product || product.stock <= 0) return;
    await addToCart(product, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 2000);
  };

  const theme1 = getCategoryTheme(p1.categories?.slug);
  const theme2 = getCategoryTheme(p2.categories?.slug);

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden my-2">
      {/* Header bar */}
      <div className="bg-slate-50 border-b border-slate-200/80 px-3.5 py-2.5 flex items-center gap-2">
        <Scale className="w-4 h-4 text-indigo-600" />
        <span className="text-xs font-bold text-slate-800">
          Side-by-Side Comparison
        </span>
      </div>

      {/* Product Headers with 1-click Add to Cart */}
      <div className="grid grid-cols-2 divide-x divide-slate-200 bg-slate-50/50 border-b border-slate-200/80">
        {/* Product 1 */}
        <div className="p-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${theme1.badge}`}>
                <CategoryIcon slug={p1.categories?.slug} className="w-2.5 h-2.5" />
                <span>{p1.categories?.name}</span>
              </span>
            </div>
            <h4 className="font-bold text-xs text-slate-900 leading-snug line-clamp-2">
              {p1.name}
            </h4>
            <div className="text-xs font-extrabold text-slate-900 mt-1">
              {formatCurrency(p1.price)}
            </div>
          </div>
          <button
            onClick={() => handleAdd(p1)}
            disabled={p1.stock <= 0 || isAddingId === p1.id}
            className={`mt-2.5 flex items-center justify-center gap-1 w-full py-1.5 px-2 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
              addedIds[p1.id]
                ? 'bg-emerald-600 text-white'
                : p1.stock <= 0
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs'
            }`}
          >
            {addedIds[p1.id] ? (
              <>
                <Check className="w-3 h-3" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3 h-3" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>

        {/* Product 2 */}
        <div className="p-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${theme2.badge}`}>
                <CategoryIcon slug={p2.categories?.slug} className="w-2.5 h-2.5" />
                <span>{p2.categories?.name}</span>
              </span>
            </div>
            <h4 className="font-bold text-xs text-slate-900 leading-snug line-clamp-2">
              {p2.name}
            </h4>
            <div className="text-xs font-extrabold text-slate-900 mt-1">
              {formatCurrency(p2.price)}
            </div>
          </div>
          <button
            onClick={() => handleAdd(p2)}
            disabled={p2.stock <= 0 || isAddingId === p2.id}
            className={`mt-2.5 flex items-center justify-center gap-1 w-full py-1.5 px-2 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
              addedIds[p2.id]
                ? 'bg-emerald-600 text-white'
                : p2.stock <= 0
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs'
            }`}
          >
            {addedIds[p2.id] ? (
              <>
                <Check className="w-3 h-3" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3 h-3" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Comparison Rows Table */}
      <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto text-xs">
        {rows.map((row, idx) => (
          <div key={idx} className="grid grid-cols-5 py-2 px-3 hover:bg-slate-50/60 transition">
            <span className="col-span-2 font-medium text-slate-500 pr-2">
              {row.attribute}
            </span>
            <span className={`col-span-1.5 pr-2 font-semibold ${row.isPrice ? 'text-indigo-600' : 'text-slate-800'}`}>
              {row.isPrice ? formatCurrency(row.val1) : row.val1}
            </span>
            <span className={`col-span-1.5 font-semibold ${row.isPrice ? 'text-indigo-600' : 'text-slate-800'}`}>
              {row.isPrice ? formatCurrency(row.val2) : row.val2}
            </span>
          </div>
        ))}
      </div>

      {/* Verdict / AI Recommendation summary */}
      {verdict && (
        <div className="p-3 bg-indigo-50/70 border-t border-indigo-100 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <p className="text-[11px] text-indigo-950 font-medium leading-relaxed">
            <strong className="font-semibold text-indigo-900">Buying Verdict: </strong>
            {verdict}
          </p>
        </div>
      )}
    </div>
  );
};
