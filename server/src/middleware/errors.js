export function notFound(req, res) { res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` }) }
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  let status = error.status || 500, message = error.message || 'Something went wrong.'
  if (error.name === 'ValidationError') { status = 400; message = Object.values(error.errors).map(e => e.message).join(', ') }
  if (error.name === 'CastError') { status = 400; message = 'Invalid resource identifier.' }
  if (error.code === 11000) { status = 409; message = 'A record with that value already exists.' }
  if (error.name === 'ZodError') { status = 400; message = error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join(', ') }
  if (status >= 500) console.error(error)
  res.status(status).json({ success: false, message })
}
