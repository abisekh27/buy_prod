const { z } = require('zod');

const placeOrderSchema = z.object({
  body: z.object({
    addressId: z.coerce.number().int().positive('Address ID must be a positive integer').optional(),
    address_id: z.coerce.number().int().positive('Address ID must be a positive integer').optional(),
    paymentMethod: z.enum(['cod', 'upi', 'card', 'netbanking']).optional(),
    payment_method: z.enum(['cod', 'upi', 'card', 'netbanking']).optional(),
  }),
});

module.exports = {
  placeOrderSchema,
};
