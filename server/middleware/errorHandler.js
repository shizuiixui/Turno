export const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Resource not found at ${req.originalUrl}`,
  });
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const isProd = process.env.NODE_ENV === 'production';

  console.error(`[Error] ${req.method} ${req.originalUrl} - ${message}`);
  if (!isProd && err.stack) {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message: isProd && statusCode === 500 ? 'Internal Server Error' : message,
    ...(!isProd && { stack: err.stack }),
  });
};