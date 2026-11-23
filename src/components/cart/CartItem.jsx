import { Trash2, Plus, Minus } from 'lucide-react';
import { formatCurrency, getCategoryTheme } from '../../utils/formatters';
import { CategoryIcon } from '../categories/CategoryIcon';
import { useCart } from '../../hooks/useCart';

export const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const { product, quantity } = item;
  const theme = getCategoryTheme(product.categories?.slug);

  return (
    <div className="py-4 border-b border-slate-100 flex items-center gap-3">
      {/* Category Icon Badge Placeholder (No image) */}
      <div
        className={`w-12 h-12 rounded-xl ${theme.accentBg} border border-slate-200/60 flex items-center justify-center shrink-0`}
      >
        <CategoryIcon slug={product.categories?.slug} className={`w-5 h-5 ${theme.iconColor}`} />
      </div>

      {/* Product Details */}
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-semibold text-slate-900 truncate">
          {product.name}
        </h4>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-slate-500 font-medium">
            {formatCurrency(product.price)}
          </span>
          <span className="text-[10px] text-slate-400">× {quantity}</span>
        </div>

        {/* Quantity Controls */}
        <div className="flex items-center gap-2 mt-2">
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5">
            <button
              onClick={() => updateQuantity(product.id, quantity - 1)}
              className="w-5 h-5 flex items-center justify-center text-slate-600 hover:bg-slate-200 rounded"
              title="Decrease"
              aria-label="Decrease"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-6 text-center text-xs font-semibold text-slate-800">
              {quantity}
            </span>
            <button
              onClick={() => updateQuantity(product.id, quantity + 1)}
              disabled={quantity >= product.stock}
              className="w-5 h-5 flex items-center justify-center text-slate-600 hover:bg-slate-200 rounded disabled:opacity-40 disabled:cursor-not-allowed"
              title="Increase"
              aria-label="Increase"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <span className="text-xs font-bold text-slate-900 ml-auto">
            {formatCurrency(Number(product.price) * quantity)}
          </span>
        </div>
      </div>

      {/* Delete button */}
      <button
        onClick={() => removeFromCart(item.id)}
        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
        title="Remove item"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};
