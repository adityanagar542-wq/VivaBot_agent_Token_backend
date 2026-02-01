// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Don't leak error internals in production
  const isProd = process.env.NODE_ENV === 'production';
  const message = isProd ? 'Internal Server Error' : err.message;
  const details = isProd ? undefined : err.stack;

  // Log error to console / central logger if needed
  // (logger used via import in server; keep this lightweight)
  // eslint-disable-next-line no-console
  console.error(err);

  res.status(err.status || 500).json({ error: message, details });
}
