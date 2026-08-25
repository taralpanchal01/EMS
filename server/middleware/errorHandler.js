export class ApiError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}

export const notFound = (req, res) => {
    res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` })
}

// eslint-disable-next-line no-unused-vars -- Express identifies error middleware by arity
export const errorHandler = (err, req, res, next) => {
    if (err instanceof ApiError) {
        return res.status(err.status).json({ success: false, message: err.message })
    }

    // Duplicate key: report the conflicting field rather than a generic 500.
    if (err?.code === 11000) {
        const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || "value"
        return res.status(409).json({ success: false, message: `That ${field} is already in use` })
    }

    if (err?.name === "ValidationError") {
        const detail = Object.values(err.errors || {}).map((e) => e.message).join(", ")
        return res.status(400).json({ success: false, message: detail || "Validation failed" })
    }

    if (err?.name === "CastError") {
        return res.status(400).json({ success: false, message: `Invalid ${err.path}` })
    }

    console.error("Unhandled error:", err)
    return res.status(500).json({ success: false, message: "Internal server error" })
}
