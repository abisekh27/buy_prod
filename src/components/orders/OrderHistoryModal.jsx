import { useState, useEffect } from 'react';
import { orderService } from '../../services/orderService';
import { formatCurrency } from '../../utils/formatters';
import {
  X,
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
} from 'lucide-react';

export const OrderHistoryModal = ({ isOpen, onClose }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen, reloadKey]);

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

  if (!isOpen) return null;

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full capitalize">
            <CheckCircle2 className="w-3 h-3" />
            Confirmed
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full capitalize">
            <Clock className="w-3 h-3" />
            Pending
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full capitalize">
            <Ban className="w-3 h-3" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full capitalize">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 flex flex-col max-h-[90vh] z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Orders</h2>
              <p className="text-xs text-slate-500">View and manage your recent purchases</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {loading ? (
            <div className="py-16 text-center">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
              <p className="text-xs text-slate-500">Loading your orders...</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-center">
              <AlertCircle className="w-5 h-5 text-rose-500 mx-auto mb-2" />
              <p className="text-xs text-rose-700 font-medium mb-3">{error}</p>
              <button
                onClick={() => setReloadKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-600 text-white cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-3">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">No orders placed yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Once you check out items from your cart, your orders will appear here.
              </p>
            </div>
          ) : (
            orders.map((order) => {
              const canCancel = order.status === 'pending' || order.status === 'confirmed';

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs hover:border-slate-300 transition"
                >
                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        #ORD-{order.id}
                      </span>
                      {getStatusBadge(order.status)}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(order.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Order Items List */}
                  <div className="py-3 divide-y divide-slate-100">
                    {order.order_items?.map((item) => (
                      <div
                        key={item.id}
                        className="py-2 flex items-center justify-between text-xs"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-medium text-slate-800 truncate block">
                            {item.products?.name || `Product #${item.product_id}`}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Qty: {item.quantity} × {formatCurrency(item.price)}
                          </span>
                        </div>
                        <span className="font-semibold text-slate-900 shrink-0">
                          {formatCurrency(Number(item.price) * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Bottom Bar: Address, Payment & Total */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      {order.addresses && (
                        <p className="text-[11px] text-slate-500">
                          Ship to:{' '}
                          <span className="text-slate-700">
                            {order.addresses.address}, {order.addresses.city}
                          </span>
                        </p>
                      )}
                      <p className="text-[10px] text-slate-400 uppercase font-medium flex items-center gap-1 mt-0.5">
                        <CreditCard className="w-3 h-3" />
                        <span>Payment: {order.payments?.[0]?.payment_method || 'cod'}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 ml-auto">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 uppercase block font-semibold">
                          Total
                        </span>
                        <span className="font-bold text-slate-950 text-sm">
                          {formatCurrency(order.total_amount)}
                        </span>
                      </div>

                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={cancellingId === order.id}
                          className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-medium transition cursor-pointer disabled:opacity-50"
                        >
                          {cancellingId === order.id ? 'Cancelling...' : 'Cancel'}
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
    </div>
  );
};
