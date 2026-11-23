const prisma = require('../config/prisma');

/**
 * Create an order along with its order_items and payment in a transaction
 */
const createOrder = async ({ userId, addressId, totalAmount, status = 'pending', items, paymentData }, tx = prisma) => {
  return tx.orders.create({
    data: {
      user_id: Number(userId),
      address_id: Number(addressId),
      total_amount: totalAmount,
      status: status,
      order_items: {
        create: items.map((item) => ({
          product_id: Number(item.productId),
          quantity: Number(item.quantity),
          price: item.price,
        })),
      },
      ...(paymentData && {
        payments: {
          create: {
            payment_id: paymentData.paymentId || `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            payment_method: paymentData.paymentMethod || 'cod',
            amount: totalAmount,
            status: paymentData.status || 'pending',
          },
        },
      }),
    },
    include: {
      order_items: {
        include: {
          products: {
            select: {
              id: true,
              name: true,
              price: true,
              product_images: true,
            },
          },
        },
      },
      addresses: true,
      payments: true,
      users: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

/**
 * Fetch a single order by ID
 */
const getOrderById = async (orderId, tx = prisma) => {
  return tx.orders.findUnique({
    where: { id: Number(orderId) },
    include: {
      order_items: {
        include: {
          products: {
            include: {
              product_images: true,
              categories: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
        },
      },
      addresses: true,
      payments: true,
      users: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

/**
 * Fetch all orders for a specific user
 */
const getOrdersByUserId = async (userId, tx = prisma) => {
  return tx.orders.findMany({
    where: { user_id: Number(userId) },
    include: {
      order_items: {
        include: {
          products: {
            select: {
              id: true,
              name: true,
              price: true,
              product_images: true,
            },
          },
        },
      },
      addresses: true,
      payments: true,
    },
    orderBy: {
      created_at: 'desc',
    },
  });
};

/**
 * Update order status
 */
const updateOrderStatus = async (orderId, status, tx = prisma) => {
  return tx.orders.update({
    where: { id: Number(orderId) },
    data: { status },
    include: {
      order_items: true,
      payments: true,
    },
  });
};

module.exports = {
  createOrder,
  getOrderById,
  getOrdersByUserId,
  updateOrderStatus,
};
