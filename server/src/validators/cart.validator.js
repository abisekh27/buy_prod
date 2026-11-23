const { z } = require('zod');

const addItemSchema = z.object({
  body: z
    .object({
      productId: z.coerce.number().int().positive('Product ID must be a positive integer').optional(),
      product_id: z.coerce.number().int().positive('Product ID must be a positive integer').optional(),
      quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(50, 'Cannot exceed 50 items per product').default(1),
    })
    .refine((data) => data.productId || data.product_id, {
      message: 'productId is required',
      path: ['productId'],
    }),
});

const updateQuantitySchema = z.object({
  body: z
    .object({
      cartItemId: z.coerce.number().int().positive('Cart item ID must be a positive integer').optional(),
      itemId: z.coerce.number().int().positive('Cart item ID must be a positive integer').optional(),
      quantity: z.coerce.number().int().min(0, 'Quantity cannot be negative').max(50, 'Cannot exceed 50 items per product'),
    })
    .refine((data) => data.cartItemId || data.itemId, {
      message: 'cartItemId is required',
      path: ['cartItemId'],
    }),
});

module.exports = {
  addItemSchema,
  updateQuantitySchema,
};
