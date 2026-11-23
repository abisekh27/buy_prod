import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { orderService } from '../services/orderService';
import { formatCurrency } from '../utils/formatters';
import { Header } from '../components/layout/Header';
import { AnnouncementBar } from '../components/layout/AnnouncementBar';
import { Footer } from '../components/layout/Footer';
import { CartDrawer } from '../components/cart/CartDrawer';
import { CheckoutModal } from '../components/orders/CheckoutModal';
import {
  PackageCheck,
  Calendar,
  AlertCircle,
  RefreshCw,
  ShoppingBag,
  CreditCard,
  Ban,
  CheckCircle2,
  Clock,
  Loader2,
  ArrowRight,
  LogIn,
  MapPin,
} from 'lucide-react';

export const OrdersPage = () => {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;

    let isCancelled = false;

    async function loadOrders() {
      try {
        const data = await orderService.getMyOrders();
        if (!isCancelled) {
          setOrders(data);
          setError(null);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Failed to load order history');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    Promise.resolve().then(() => {
      if (!isCancelled) {
        setLoading(true);
        loadOrders();
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [isAuthenticated, reloadKey]);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm(`Are you sure you want to cancel order #ORD-${orderId}?`)) return;

    try {
      setCancellingId(orderId);
      await orderService.cancelOrder(orderId);
      setReloadKey((k) => k + 1);
    } catch (err) {
      alert(err.message || 'Failed to cancel order');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full capitalize">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Confirmed
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full capitalize">
            <Clock className="w-3.5 h-3.5" />
            Order Received
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full capitalize">
            <Ban className="w-3.5 h-3.5" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full capitalize">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased selection:bg-indigo-500 selection:text-white">
      <AnnouncementBar />
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {!isAuthenticated ? (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-10 text-center max-w-lg mx-auto shadow-xs my-8">
            <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <PackageCheck className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Sign In to View Your Orders
            </h2>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Log in with your customer account to track your packages, view past receipts, or manage returns.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Go to Sign In</span>
            </Link>
          </div>
        ) : (
          <div>
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    My Orders
                  </h1>
                  <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-2.5 py-0.5 rounded-full">
                    {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Track deliveries, view order details, and review invoice summaries.
                </p>
              </div>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Orders Content */}
            <div className="mt-8 space-y-6">
              {loading ? (
                <div className="py-20 text-center bg-white rounded-3xl border border-slate-200">
                  <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
                  <p className="text-xs text-slate-500">Retrieving your order records...</p>
                </div>
              ) : error ? (
                <div className="p-6 rounded-3xl bg-rose-50 border border-rose-200 text-center max-w-md mx-auto my-6">
                  <AlertCircle className="w-6 h-6 text-rose-500 mx-auto mb-2" />
                  <p className="text-xs text-rose-700 font-medium mb-4">{error}</p>
                  <button
                    onClick={() => setReloadKey((k) => k + 1)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-rose-600 text-white cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Try Again</span>
                  </button>
                </div>
              ) : orders.length === 0 ? (
                <div className="py-20 text-center bg-white rounded-3xl border border-slate-200/90 shadow-2xs">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">No orders placed yet</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto mb-6">
                    Looks like you haven't placed an order yet. Browse our top categories and grab your favorite gear!
                  </p>
                  <Link
                    to="/"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition"
                  >
                    <span>Explore Products</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                orders.map((order) => {
                  const canCancel = order.status === 'pending' || order.status === 'confirmed';

                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden"
                    >
                      {/* Top Bar */}
                      <div className="bg-slate-50/70 p-4 sm:px-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-slate-900 text-sm">
                            Order #ORD-{order.id}
                          </span>
                          {getStatusBadge(order.status)}
                        </div>

                        <div className="flex items-center gap-4 text-slate-500 text-xs">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>Placed on {new Date(order.created_at).toLocaleDateString()}</span>
                          </span>
                        </div>
                      </div>

                      {/* Items List */}
                      <div className="p-4 sm:p-6 divide-y divide-slate-100">
                        {order.order_items?.map((item) => (
                          <div
                            key={item.id}
                            className="py-3 flex items-center justify-between gap-4 text-xs"
                          >
                            <div className="min-w-0 pr-2">
                              <span className="font-semibold text-slate-900 block truncate">
                                {item.products?.name || `Product #${item.product_id}`}
                              </span>
                              <span className="text-[11px] text-slate-500 mt-0.5 block">
                                Quantity: {item.quantity} × {formatCurrency(item.price)}
                              </span>
                            </div>
                            <span className="font-bold text-slate-950 shrink-0 text-sm">
                              {formatCurrency(Number(item.price) * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Bottom Footer Info */}
                      <div className="bg-slate-50/50 p-4 sm:px-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                        <div className="space-y-1">
                          {order.addresses && (
                            <p className="text-[11px] text-slate-600 flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>
                                Shipping to: <strong className="text-slate-800">{order.addresses.address}, {order.addresses.city} - {order.addresses.pincode}</strong>
                              </span>
                            </p>
                          )}
                          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                            <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>
                              Payment: <strong className="uppercase text-slate-700">{order.payments?.[0]?.payment_method || 'Cash on Delivery'}</strong>
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 uppercase block font-semibold">
                              Total Paid
                            </span>
                            <span className="text-base font-bold text-slate-950">
                              {formatCurrency(order.total_amount)}
                            </span>
                          </div>

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(order.id)}
                              disabled={cancellingId === order.id}
                              className="px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                            >
                              {cancellingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </main>

      <CartDrawer onOpenCheckout={() => setIsCheckoutOpen(true)} />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />

      <Footer />
    </div>
  );
};
