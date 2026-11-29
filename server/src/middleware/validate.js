import { ValidationError } from '../errors.js';

export function validateBody(schema) {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req.body);
      req.body = parsed;
      next();
    } catch (err) {
      if (err.errors && Array.isArray(err.errors)) {
        const errorMessages = err.errors.map(
          (e) => `${e.path.join('.') || 'body'}: ${e.message}`
        );
        return next(new ValidationError(errorMessages.join('; ')));
      }
      return next(new ValidationError(err.message || 'Validation error'));
    }
  };
}
