// Login for employee and admin
// POST /api/auth/login

import User from "../models/User.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import asyncHandler from "../middleware/asyncHandler.js"
import { ApiError } from "../middleware/errorHandler.js"

const TOKEN_TTL = process.env.JWT_EXPIRES_IN || "8h"
const BCRYPT_ROUNDS = 10

// Compared against when no user matches, so a missing account and a wrong
// password take the same amount of time to reject.
const DUMMY_HASH = bcrypt.hashSync("invalid-placeholder-password", BCRYPT_ROUNDS)

const INVALID_CREDENTIALS = "Invalid email or password"

export let login = asyncHandler(async (req, res) => {
    const { email, password, role_type } = req.body

    if (!email || !password) {
        throw new ApiError(400, "Email and password are required")
    }

    const requestedRole = String(role_type || "").toUpperCase()
    if (requestedRole && !["ADMIN", "EMPLOYEE"].includes(requestedRole)) {
        throw new ApiError(400, "Invalid portal")
    }

    // Matched exactly (only trimmed) so accounts already stored with mixed-case
    // emails keep working. Normalising case would need a data migration first.
    const user = await User.findOne({ email: String(email).trim() })

    // Always run a comparison so response timing does not reveal whether the
    // account exists, and return one message for every failure mode so the
    // endpoint cannot be used to enumerate staff.
    const isValid = await bcrypt.compare(password, user ? user.password : DUMMY_HASH)

    if (!user || !isValid || (requestedRole && user.role !== requestedRole)) {
        throw new ApiError(401, INVALID_CREDENTIALS)
    }

    const payload = {
        userId: user._id.toString(),
        role: user.role,
        email: user.email,
    }

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: TOKEN_TTL })

    return res.json({
        success: true,
        user: payload,
        token,
    })
})

// Get session for employee and admin
// GET /api/auth/session

export let getSession = asyncHandler(async (req, res) => {
    return res.json({ success: true, user: req.session })
})

// Change password for employee and admin
// POST /api/auth/change-password

export let changePassword = asyncHandler(async (req, res) => {
    const session = req.session
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
        throw new ApiError(400, "Both current and new password are required")
    }

    if (String(newPassword).length < 8) {
        throw new ApiError(400, "New password must be at least 8 characters")
    }

    if (currentPassword === newPassword) {
        throw new ApiError(400, "New password must be different from the current one")
    }

    const user = await User.findById(session.userId)
    if (!user) throw new ApiError(404, "User not found")

    const isValid = await bcrypt.compare(currentPassword, user.password)
    if (!isValid) {
        throw new ApiError(401, "Current password is incorrect")
    }

    user.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS)
    await user.save()

    return res.json({
        success: true,
        message: "Password changed successfully",
    })
})
