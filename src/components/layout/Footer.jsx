import { Layers, ShieldCheck, Truck, RefreshCw, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="mt-24 border-t border-slate-200 bg-white">
      {/* Trust Badges Bar */}
      <div className="border-b border-slate-100 bg-slate-50/50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Free Express Delivery</h4>
                <p className="text-[11px] text-slate-500">On all prepaid & COD orders</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">100% Genuine Products</h4>
                <p className="text-[11px] text-slate-500">Official brand warranties</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">7-Day Easy Returns</h4>
                <p className="text-[11px] text-slate-500">Hassle-free replacement policy</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">24/7 Dedicated Care</h4>
                <p className="text-[11px] text-slate-500">Instant customer support</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <Layers className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-slate-900">ProductX</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Your trusted destination for top-tier electronics, laptops, smartphones, and audio gear. Delivered swiftly with care.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link to="/" className="hover:text-indigo-600 transition">
                  Home & Catalog
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-indigo-600 transition">
                  Track My Orders
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-indigo-600 transition">
                  Customer Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Customer Support
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <span className="hover:text-indigo-600 transition cursor-pointer">
                  Shipping & Delivery FAQs
                </span>
              </li>
              <li>
                <span className="hover:text-indigo-600 transition cursor-pointer">
                  Return & Refund Policy
                </span>
              </li>
              <li>
                <span className="hover:text-indigo-600 transition cursor-pointer">
                  Privacy Policy & Terms
                </span>
              </li>
            </ul>
          </div>

          {/* Payment Badges */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Payment Methods
            </h4>
            <p className="text-xs text-slate-500 mb-3">
              We support Cash on Delivery, UPI, Cards, and Net Banking.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <span className="px-2 py-1 bg-slate-100 rounded border border-slate-200">COD</span>
              <span className="px-2 py-1 bg-slate-100 rounded border border-slate-200">UPI</span>
              <span className="px-2 py-1 bg-slate-100 rounded border border-slate-200">Visa</span>
              <span className="px-2 py-1 bg-slate-100 rounded border border-slate-200">Mastercard</span>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} ProductX Commerce Ltd. All rights reserved.</p>
          <p>Designed with care for exceptional shopping experiences.</p>
        </div>
      </div>
    </footer>
  );
};
