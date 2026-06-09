import jwt from "jsonwebtoken"

export const protect = (req, res, next) => {
    try {
        const authHeaders = req.headers.authorization
        if (!authHeaders || !authHeaders.startsWith("Bearer")) {
            return res.status(401).json({ error: "Unauthorized" })
        }

        let token = authHeaders.split(" ")[1]
        let session = jwt.verify(token, process.env.JWT_SECRET)

        if (!session) return res.status(401).json({ error: "Unauthorized" })
        req.user = session
        req.session = session
        next()
    }
    catch (err) {
        console.error("Error in protect middleware:", err)
        return res.status(500).json({ error: "Internal Server Error" })
    }
}
export const protectAdmin = (req, res, next) => {
    if (req?.session.role !== "ADMIN") {
        return res.status(403).json({ error: "admin access required" })
    }
    next()
}