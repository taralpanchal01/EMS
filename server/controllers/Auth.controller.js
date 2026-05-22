
// login for emploee and admin 
// post /api/auth/login

import User from "../models/User.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

export let login = async(req,res)=>{
    try {
        let {email,password,role_type} = req.body

        if(!email || !password){
            return res.status(400).json({
                success:false,
                message:"Missing required fields"
            })
        }
        const user = User.findOne({email})
        if(!user) return res.status(404).json({error:"User not found"})

        if(role_type === "admin" && user.role !== "ADMIN")
        {
            return res.status(404).json({
                success:false,
                message:"not authorized"
            })

        }

        if(role_type === "employee" && user.role !== "EMPLOYEE")
        {
            return res.status(404).json({
                success:false,
                message:"not authorized"
            })

        }

        let isValid = await bcrypt.compare(password,user.password)
        if(!isValid){
            return res.status(404).json({
                success:false,
                message:"Invalid Credentials"
            })
        }

        let payload = {
            userId:user._id.toString(),
            role:user.role, 
            email:user.email,
            
        }
        let token = jwt.sign(payload,process.env.JWT_SECRET)

        return res.json({
            user:payload,
            token 
        })
        
    } catch (error) {
        console.log("error during login",error)
        return res.status(500).json({
            success:false,
            message:error.message,
        })
        
    }
}

// get seesion for employee and admin
// get /api/auth/session

export let getSession = async(req,res)=>{
    const session = req.session
    return res.json({
        user:session
    })
}

// chnage password for employee and admin 
// POST /api/auth/change-password

export let changePassword = async(req,res)=>{
    try {
        const session = req.session
        const{currentPassword,newPassword} = req.body

        if(!currentPassword || !newPassword){
            return res.status(400).json({
                success:false,
                message:"Both Current and new password are required"
            })
        }


        const user = await User.findById(session.userId)
        if(!user) return res.status(404).json({error:"User not found"})

        const isValid = await bcrypt.compare(currentPassword,user.password)
        if(!isValid){
            return res.status(404).json({
                success:false,
                message:"Invalid Current Password",
            })
        }
        
        const hashed = await bcrypt.hash(newPassword,10)
        await User.findByIdAndUpdate(session.userId,{password:hashed})

        return res.json({
            success:true,
            message:"password changed successfully"
        })
    }
    catch (error) {
        console.log("error during password change",error)
        return res.status(500).json({
            success:false,
            message:error.message,
        })
        
    }
}