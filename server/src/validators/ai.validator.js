const { z } = require('zod');

const chatSchema = z.object({
  body: z.object({
    message: z
      .string({ required_error: 'Message is required' })
      .trim()
      .min(1, 'Message cannot be empty')
      .max(1000, 'Message cannot exceed 1000 characters'),
  }),
});

module.exports = {
  chatSchema,
};
