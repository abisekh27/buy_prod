import { useState, useMemo, useEffect, useCallback } from 'react';
import { CartContext } from './cart-context';
import { cartService } from '../services/cartService';
import { useAuth } from '../hooks/useAuth';

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const [items, setItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [isLoadingCart, setIsLoadingCart] = useState(false);
  const [isAddingId, setIsAddingId] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Format backend cart items into UI structure
  const transformBackendCart = (cartData) => {
    if (!cartData || !cartData.cart_items) return [];
    return cartData.cart_items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      product: item.products,
      quantity: item.quantity,
    }));
  };

  // Fetch cart from backend whenever user is authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    let isCancelled = false;

    async function fetchUserCart() {
      try {
        const cartData = await cartService.getCart();
        if (!isCancelled) {
          setItems(transformBackendCart(cartData));
        }
      } catch (err) {
        console.error('Failed to load user cart:', err);
      } finally {
        if (!isCancelled) {
          setIsLoadingCart(false);
        }
      }
    }

    Promise.resolve().then(() => {
      if (!isCancelled) {
        setIsLoadingCart(true);
        fetchUserCart();
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [isAuthenticated]);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setIsLoadingCart(true);
      const cartData = await cartService.getCart();
      setItems(transformBackendCart(cartData));
    } catch (err) {
      console.error('Failed to reload cart:', err);
    } finally {
      setIsLoadingCart(false);
    }
  }, [isAuthenticated]);

  /**
   * Add to cart against the logged in user
   */
  const addToCart = async (product, quantity = 1) => {
    if (!isAuthenticated) {
      showToast('Please sign in to add items to your cart');
      return;
    }

    if (!product || product.stock <= 0) return;

    try {
      setIsAddingId(product.id);
      const result = await cartService.addToCart(product.id, quantity);
      if (result?.cart) {
        setItems(transformBackendCart(result.cart));
      }
      showToast(`Added "${product.name}" to your cart`);
    } catch (err) {
      showToast(err.message || 'Failed to add item to cart');
    } finally {
      setIsAddingId(null);
    }
  };

  /**
   * Update quantity of an item in the cart
   */
  const updateQuantity = async (productId, newQuantity) => {
    if (!isAuthenticated) return;

    try {
      const updatedCart = await cartService.updateQuantity(productId, newQuantity);
      if (updatedCart) {
        setItems(transformBackendCart(updatedCart));
      }
    } catch (err) {
      showToast(err.message || 'Failed to update quantity');
    }
  };

  /**
   * Remove item from cart by cart item ID
   */
  const removeFromCart = async (itemId) => {
    if (!isAuthenticated) return;

    try {
      const updatedCart = await cartService.removeItem(itemId);
      if (updatedCart) {
        setItems(transformBackendCart(updatedCart));
      }
      showToast('Item removed from cart');
    } catch (err) {
      showToast(err.message || 'Failed to remove item');
    }
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = useMemo(
    () => (isAuthenticated ? items.reduce((sum, item) => sum + item.quantity, 0) : 0),
    [isAuthenticated, items]
  );

  const totalAmount = useMemo(
    () =>
      isAuthenticated
        ? items.reduce((sum, item) => sum + Number(item.product?.price || 0) * item.quantity, 0)
        : 0,
    [isAuthenticated, items]
  );

  const getItemQuantity = (productId) => {
    if (!isAuthenticated) return 0;
    const found = items.find((item) => item.productId === productId || item.product?.id === productId);
    return found ? found.quantity : 0;
  };

  const value = {
    items: isAuthenticated ? items : [],
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    refreshCart,
    totalItems,
    totalAmount,
    getItemQuantity,
    isCartOpen,
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    toast,
    isLoadingCart,
    isAddingId,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
