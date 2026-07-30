/**
 * Wraps an async Express handler so any rejected promise / thrown error
 * is forwarded to next(err), letting the global error handler deal with it.
 */
function catchAsync(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = catchAsync;
