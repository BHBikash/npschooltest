// Central error handler — every error thrown in a route ends up here.
// Controllers set res.status(...) before throwing, so that status is used (it used to be ignored,
// which turned every 400/401/403/404 into a 500).
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || "Something went wrong";

  // Errors from other libraries that really mean "the request was bad"
  if (err.name === "MulterError") {
    status = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "That file is too large" : "The file could not be uploaded";
  } else if (err.name === "CastError" || err.name === "ValidationError") {
    status = 400;
    message = "Some of the information sent was not valid";
  } else if (err.code === 11000) {
    status = 409;
    message = "That already exists";
  }

  if (status >= 500) {
    console.error(err);
    // Don't show internal details to visitors on a live site
    if (process.env.NODE_ENV === "production") message = "Something went wrong on the server";
  }

  res.status(status).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined
  });
};

module.exports = errorHandler;
