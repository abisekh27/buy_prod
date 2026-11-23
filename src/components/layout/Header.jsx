import { ShoppingBag, Layers, LogIn, LogOut, PackageCheck, User, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';

export const Header = () => {
  const navigate = useNavigate();
  const { totalItems, openCart } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group select-none cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
                ProductX
              </span>
              <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded uppercase tracking-wider">
                Store
              </span>
            </div>
            <p className="text-[10px] text-slate-400 -mt-0.5 hidden sm:block">
              Premium Electronics & Essentials
            </p>
          </div>
        </Link>

        {/* Navigation Shortcuts */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
          <Link to="/" className="hover:text-indigo-600 transition">
            Shop All
          </Link>
          <Link to="/" className="hover:text-indigo-600 transition">
            Top Categories
          </Link>
          {isAuthenticated && (
            <Link
              to="/orders"
              className="hover:text-indigo-600 transition flex items-center gap-1"
            >
              <span>My Orders</span>
            </Link>
          )}
        </nav>

        {/* Right Actions: Orders, Account & Cart */}
        <div className="flex items-center gap-2.5">
          {/* Ask AI Assistant Trigger */}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('productx:open-ai-assistant'))}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 hover:from-indigo-100 hover:to-violet-100 border border-indigo-200/80 text-indigo-700 text-xs font-semibold shadow-2xs transition cursor-pointer"
            title="Ask AI Assistant"
            type="button"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          {/* User Auth Profile / Login Button */}
          {isAuthenticated ? (
            <>
              {/* My Orders Button */}
              <Link
                to="/orders"
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
                title="View your orders"
              >
                <PackageCheck className="w-4 h-4 text-indigo-600" />
                <span>Orders</span>
              </Link>

              {/* User Dropdown / Profile Badge */}
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 py-1.5 px-3 rounded-xl">
                <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[11px] font-bold">
                  {user?.name?.[0]?.toUpperCase() || <User className="w-3.5 h-3.5" />}
                </div>
                <div className="hidden sm:block text-left">
                  <span className="block text-xs font-semibold text-slate-900 leading-none">
                    {user?.name || 'Account'}
                  </span>
                  <span className="text-[10px] text-slate-400 capitalize font-medium">
                    {user?.role || 'Member'}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-1 p-1 text-slate-400 hover:text-rose-600 rounded-md transition cursor-pointer"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
          )}

          {/* Cart Trigger Button */}
          <button
            onClick={openCart}
            className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
            aria-label="View shopping cart"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalItems > 0 && (
              <span className="bg-indigo-500 text-white text-[11px] font-bold px-1.5 py-0.2 rounded-full min-w-5 text-center">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
