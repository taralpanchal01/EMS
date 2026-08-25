import jwt from "jsonwebtoken"

export const protect = (req, res, next) => {
    const authHeaders = req.headers.authorization
    if (!authHeaders || !authHeaders.startsWith("Bearer ")) {
        return res.status(401).json({ success: false, message: "Unauthorized" })
    }

    const token = authHeaders.split(" ")[1]
    if (!token) {
        return res.status(401).json({ success: false, message: "Unauthorized" })
    }

    try {
        const session = jwt.verify(token, process.env.JWT_SECRET)
        req.user = session
        req.session = session
        return next()
    }
    catch (err) {
        // An expired or tampered token is a client problem, not a server fault.
        if (err instanceof jwt.TokenExpiredError) {
            return res.status(401).json({ success: false, message: "Session expired", code: "TOKEN_EXPIRED" })
        }
        if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.NotBeforeError) {
            return res.status(401).json({ success: false, message: "Unauthorized" })
        }
        return next(err)
    }
}

export const protectAdmin = (req, res, next) => {
    if (req.session?.role !== "ADMIN") {
        return res.status(403).json({ success: false, message: "Admin access required" })
    }
    next()
}
