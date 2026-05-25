import mongoose from "mongoose"

let attendanceSchema = new mongoose.Schema({

    email:{
        type:String,
        required:true,
        unique:true,
    },
    date:{
        type:Date,
        required:true,
        unique:true,
    },
    CheckIn:{
        type:String,
        required:true,
        default:"NULL",
    },
    CheckOut:{
        type:String,
        required:true,
        default:"NULL",
    },
    status:{
        type:String,
        required:true,
        enum:["PRESENT","ABSENT","LATE","HOLIDAY"],
        default:"PRESENT",
    }  
}, {timestamps:true})

attendanceSchema.index({employeeId:1,date:1}, {unique:true})
const Attendance = mongoose.models.Attendance || mongoose.model("Attendance",attendanceSchema)

export default Attendance