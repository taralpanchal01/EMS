import dotenv from "dotenv"
import crypto from "crypto"
import { connectDB } from "./config/db.js"
import bcrypt from "bcrypt"
import User from "./models/User.js"
import mongoose from "mongoose"

dotenv.config()

// A fresh random password each run, printed once. Never a hardcoded literal:
// a checked-in default is a checked-in credential.
const generatePassword = () => crypto.randomBytes(12).toString("base64url")

async function registerAdmin() {
    try {
        const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim()
        if (!ADMIN_EMAIL) {
            throw new Error("ADMIN_EMAIL is not set. Add it to server/.env before seeding.")
        }
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not set. Add it to server/.env before seeding.")
        }

        await connectDB()

        const existingAdmin = await User.findOne({ email: ADMIN_EMAIL })
        if (existingAdmin) {
            console.log(`Admin already exists (${existingAdmin.email}, role ${existingAdmin.role}). Nothing to do.`)
            await mongoose.connection.close()
            process.exit(0)
        }

        const temporaryPassword = generatePassword()
        const hashPassword = await bcrypt.hash(temporaryPassword, 10)

        const admin = await User.create({
            email: ADMIN_EMAIL,
            password: hashPassword,
            role: "ADMIN",
        })

        console.log("\nAdmin created successfully.")
        console.log("  Email:    ", admin.email)
        console.log("  Password: ", temporaryPassword)
        console.log("\nThis password is shown once. Copy it now, then change it after your first login.\n")

        await mongoose.connection.close()
        process.exit(0)
    }
    catch (err) {
        // Reported rather than swallowed, so a failed seed cannot look like a success.
        console.error("Seeding failed:", err.message)
        await mongoose.connection.close().catch(() => {})
        process.exit(1)
    }
}

registerAdmin()
