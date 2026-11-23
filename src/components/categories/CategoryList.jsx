import { CategoryIcon } from './CategoryIcon';
import { RefreshCw, AlertCircle } from 'lucide-react';

export const CategoryList = ({
  categories,
  selectedCategory,
  onSelectCategory,
  loading = false,
  error = null,
  onRetry,
}) => {
  if (loading) {
    return (
      <div className="w-full">
        <div className="h-5 w-32 bg-slate-200 rounded animate-pulse mb-3" />
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {[1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className="h-10 w-28 bg-slate-200/70 rounded-xl animate-pulse shrink-0"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 flex items-center justify-between text-xs text-rose-700">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Unable to load categories right now.</span>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1 font-semibold underline underline-offset-2 hover:text-rose-900 ml-3 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <span>Explore Collections</span>
          <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {categories.length} categories
          </span>
        </h2>
        <span className="text-xs text-slate-400 hidden sm:block">Select a category to shop</span>
      </div>

      {/* Horizontal scrollable category pill list */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((category) => {
          const isSelected = selectedCategory === category.id;

          return (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category.id)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 border cursor-pointer ${
                isSelected
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-100 ring-2 ring-indigo-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <CategoryIcon
                slug={category.slug}
                className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-500'}`}
              />
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
