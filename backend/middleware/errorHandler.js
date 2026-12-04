export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error?.code === 11000) {
    return res.status(400).json({ message: "Duplicate value" });
  }

  const status = error.status || error.statusCode || 500;
  const message =
    status >= 500
      ? "Internal server error"
      : error.message || "Internal server error";

  if (status >= 500) {
    console.error(error);
  }

  res.status(status).json({ message });
}
