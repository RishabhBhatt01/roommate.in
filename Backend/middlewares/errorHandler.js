// One place that turns errors into JSON. Both "error" and "message" keys are
// sent because different screens read different keys.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Express 4 does not catch rejected promises, so every async handler is wrapped.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export const notFound = (req, res) =>
  res.status(404).json({ error: 'Route not found', message: 'Route not found' });

const send = (res, status, msg) =>
  res.status(status).json({ error: msg, message: msg });

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) return send(res, err.status, err.message);
  if (err.name === 'MulterError') {
    const msg =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Image must be 5 MB or smaller'
        : 'Upload failed. Check the file and try again.';
    return send(res, 400, msg);
  }
  if (err.type === 'entity.parse.failed') return send(res, 400, 'Invalid JSON');
  if (err.type === 'entity.too.large') return send(res, 413, 'Request too large');
  if (err.name === 'ValidationError') return send(res, 400, 'Invalid data');
  if (err.name === 'CastError') return send(res, 400, 'Invalid id');
  if (err.code === 11000) return send(res, 409, 'That value is already in use');

  console.error('Unhandled error:', err);
  return send(res, 500, 'Something went wrong. Please try again.');
};
