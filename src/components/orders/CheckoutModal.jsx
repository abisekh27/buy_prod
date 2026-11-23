import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { orderService } from '../../services/orderService';
import { formatCurrency } from '../../utils/formatters';
import {
  X,
  MapPin,
  CreditCard,
  Banknote,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  PackageCheck,
  ArrowRight,
  ShieldCheck,
  Loader2,
} from 'lucide-react';

export const CheckoutModal = ({ isOpen, onClose, onOrderPlaced }) => {
  const navigate = useNavigate();
  const { items, totalAmount, refreshCart, closeCart } = useCart();

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);

  if (!isOpen) return null;

  const handleFillSampleAddress = () => {
    setAddress('42 MG Road, Indiranagar');
    setCity('Bengaluru');
    setState('Karnataka');
    setPincode('560001');
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address.trim() || !city.trim() || !pincode.trim()) {
      setError('Please provide a complete street address, city, and pincode.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const orderData = await orderService.placeOrder({
        shippingAddress: {
          address: address.trim(),
          city: city.trim(),
          state: state.trim() || null,
          pincode: pincode.trim(),
        },
        paymentMethod,
      });

      setPlacedOrder(orderData);
      await refreshCart();
      if (onOrderPlaced) onOrderPlaced(orderData);
    } catch (err) {
      setError(err.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setPlacedOrder(null);
    setError(null);
    onClose();
  };

  const handleGoToOrders = () => {
    handleClose();
    closeCart();
    navigate('/orders');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={handleClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200 p-6 sm:p-8 z-10 my-8">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ── Order Success View ─────────────────────────────────── */}
        {placedOrder ? (
          <div className="text-center py-2 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <h2 className="text-xl font-bold text-slate-900">Order Confirmed!</h2>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
              Thank you for shopping with ProductX. Your order has been placed and is being prepared for express delivery.
            </p>

            {/* Order Card Preview */}
            <div className="mt-6 bg-slate-50 border border-slate-200/90 rounded-2xl p-4 text-left space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Order Reference
                  </span>
                  <span className="font-bold text-slate-900 text-sm">
                    #ORD-{placedOrder.id}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Delivery Status
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 capitalize">
                    {placedOrder.status}
                  </span>
                </div>
              </div>

              <div className="flex justify-between text-xs text-slate-600">
                <span>Total Amount:</span>
                <span className="font-bold text-slate-900">
                  {formatCurrency(placedOrder.total_amount)}
                </span>
              </div>

              <div className="flex justify-between text-xs text-slate-600">
                <span>Payment Mode:</span>
                <span className="font-semibold text-slate-800 uppercase">
                  {placedOrder.payments?.[0]?.payment_method || paymentMethod}
                </span>
              </div>

              <div className="text-xs text-slate-600 pt-2 border-t border-slate-200/60">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  Shipping Address
                </span>
                <span className="text-slate-700 font-medium">
                  {placedOrder.addresses?.address}, {placedOrder.addresses?.city} - {placedOrder.addresses?.pincode}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={handleGoToOrders}
                className="w-full py-3 px-4 rounded-xl border border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition cursor-pointer"
              >
                Track My Orders
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  closeCart();
                }}
                className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          /* ── Checkout Form View ─────────────────────────────────── */
          <div>
            <div className="flex items-center gap-2 mb-1">
              <PackageCheck className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">Complete Your Order</h2>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Confirm your delivery address and payment choice to finish.
            </p>

            {/* Error Banner */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Order Items Preview Pill */}
            <div className="mb-5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div className="text-slate-600">
                Ordering <span className="font-bold text-slate-900">{items.length}</span> items • <span className="text-emerald-600 font-semibold">Free Shipping</span>
              </div>
              <div className="font-extrabold text-slate-950 text-sm">
                {formatCurrency(totalAmount)}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Shipping Address Section */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>Delivery Address</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleFillSampleAddress}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold underline underline-offset-2 cursor-pointer"
                  >
                    Use Sample Address
                  </button>
                </div>

                <div className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Flat / House No. / Street / Area"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    />
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="State"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    />
                  </div>

                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Pincode (e.g. 560001)"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-2">
                  <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                  <span>Choose Payment Method</span>
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      paymentMethod === 'cod'
                        ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 ring-2 ring-indigo-200'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <Banknote className="w-4 h-4 text-emerald-600 mb-1" />
                    <div>
                      <span className="block text-[11px] font-bold">Cash on Delivery</span>
                      <span className="text-[10px] text-slate-400">Pay at doorstep</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      paymentMethod === 'upi'
                        ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 ring-2 ring-indigo-200'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-indigo-600 mb-1" />
                    <div>
                      <span className="block text-[11px] font-bold">UPI / QR</span>
                      <span className="text-[10px] text-slate-400">Fast online pay</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      paymentMethod === 'card'
                        ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 ring-2 ring-indigo-200'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-violet-600 mb-1" />
                    <div>
                      <span className="block text-[11px] font-bold">Debit/Credit Card</span>
                      <span className="text-[10px] text-slate-400">Visa, Mastercard</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Security Badge */}
              <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>256-bit Bank Grade SSL Encryption. 100% Safe & Secure.</span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || items.length === 0}
                className="w-full mt-3 py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold shadow-xs hover:shadow-indigo-200 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Order...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm & Place Order ({formatCurrency(totalAmount)})</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
