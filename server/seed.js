import dotenv from "dotenv"
import { connectDB } from "./config/db.js"
import bcrypt from "bcrypt"
import User from "./models/User.js"
dotenv.config()

const TemporaryPassword = "Admin@123"
async function regitserAdmin() {
    try{
        const ADMIN_EMAIL = process.env.ADMIN_EMAIL
        if(!ADMIN_EMAIL){
            throw new Error("ADMIN_EMAIL not found")
        }
        if(ADMIN_EMAIL === "" ){
            throw new Error("Please provide valid ADMIN_EMAIL")
        }
        
        await connectDB()

        const existingAdmin = await User.findOne({email:process.env.ADMIN_EMAIL})
        if(existingAdmin){
            console.log("Admin already exists",existingAdmin.role)
            process.exit(0)
        }

        const hashPassword = await bcrypt.hash(TemporaryPassword, 10);

        const admin = await User.create({
            email:process.env.ADMIN_EMAIL,
            password:hashPassword,
            role:"ADMIN"
        })
        console.log("Admin created successfully",admin.role)
        console.log("\n email : ",admin.email)
        console.log("Admin password is : ",TemporaryPassword)
        console.log("\n change the password after login.")

        process.exit(0)
    }
    catch(err){

    }
}

regitserAdmin()