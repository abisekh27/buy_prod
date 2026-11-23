/**
 * Format number to currency string (INR default based on backend prices like 59,999)
 */
export const formatCurrency = (amount) => {
  const numericAmount = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numericAmount);
};

/**
 * Get category visual badge theme based on slug
 */
export const getCategoryTheme = (slug) => {
  const s = slug?.toLowerCase();
  switch (s) {
    case 'mobiles':
      return {
        badge: 'bg-blue-100 text-blue-800 border-blue-200',
        accentBg: 'bg-gradient-to-br from-blue-500/10 to-indigo-500/10',
        iconColor: 'text-blue-600',
        tag: 'Mobile Phones',
      };
    case 'laptops':
      return {
        badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        accentBg: 'bg-gradient-to-br from-indigo-500/10 to-violet-500/10',
        iconColor: 'text-indigo-600',
        tag: 'Computing',
      };
    case 'headphones':
      return {
        badge: 'bg-purple-100 text-purple-800 border-purple-200',
        accentBg: 'bg-gradient-to-br from-purple-500/10 to-pink-500/10',
        iconColor: 'text-purple-600',
        tag: 'Audio & Music',
      };
    case 'accessories':
      return {
        badge: 'bg-amber-100 text-amber-800 border-amber-200',
        accentBg: 'bg-gradient-to-br from-amber-500/10 to-orange-500/10',
        iconColor: 'text-amber-600',
        tag: 'Tech Accessories',
      };
    case 'televisions':
      return {
        badge: 'bg-rose-100 text-rose-800 border-rose-200',
        accentBg: 'bg-gradient-to-br from-rose-500/10 to-red-500/10',
        iconColor: 'text-rose-600',
        tag: 'Smart TVs',
      };
    default:
      return {
        badge: 'bg-slate-100 text-slate-800 border-slate-200',
        accentBg: 'bg-gradient-to-br from-slate-500/10 to-zinc-500/10',
        iconColor: 'text-slate-600',
        tag: 'Catalog Item',
      };
  }
};
