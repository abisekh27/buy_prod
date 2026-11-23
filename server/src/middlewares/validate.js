/**
 * Generic Zod validation middleware
 * Validates req.body, req.query, or req.params against a Zod schema
 */
const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    // Replace with sanitized/validated data if defined
    if (parsed.body) req.body = parsed.body;
    if (parsed.query) req.query = parsed.query;
    if (parsed.params) req.params = parsed.params;

    next();
  } catch (error) {
    const issues = error.issues || error.errors;
    if (issues && Array.isArray(issues)) {
      const formattedErrors = issues.map((err) => ({
        field: err.path.filter((p) => p !== 'body' && p !== 'query' && p !== 'params').join('.') || err.path.join('.'),
        message: err.message,
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: formattedErrors,
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || 'Invalid request payload',
    });
  }
};

module.exports = validate;
