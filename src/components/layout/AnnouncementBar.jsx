import { Sparkles, Truck, ShieldCheck, HelpCircle } from 'lucide-react';

export const AnnouncementBar = () => {
  return (
    <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <span className="inline-flex items-center gap-1 bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            Special Sale
          </span>
          <span className="text-[11px] text-slate-300">
            Free Express Delivery on orders above ₹999 • 7-Day Easy Returns
          </span>
        </div>

        <div className="hidden md:flex items-center gap-4 text-[11px] text-slate-400">
          <span className="flex items-center gap-1 hover:text-white transition">
            <Truck className="w-3.5 h-3.5 text-slate-400" />
            Fast Dispatch
          </span>
          <span className="text-slate-700">•</span>
          <span className="flex items-center gap-1 hover:text-white transition">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            100% Genuine Brands
          </span>
          <span className="text-slate-700">•</span>
          <span className="flex items-center gap-1 hover:text-white transition">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            24/7 Support
          </span>
        </div>
      </div>
    </div>
  );
};
