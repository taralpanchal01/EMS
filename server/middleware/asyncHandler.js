// Wraps an async route handler so a rejected promise reaches the error
// middleware instead of leaving the request hanging with no response.
export const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next)

export default asyncHandler
