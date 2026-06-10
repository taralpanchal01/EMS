import mongoose from "mongoose"

let attendanceSchema = new mongoose.Schema({
    employeeId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Employee",
        required:true,
    },
    date:{
        type:Date,
        required:true,
    },
    checkIn:{
        type:Date,
        default:null,
    },
    checkOut:{
        type:Date,
        default:null,
    },
    status:{
        type:String,
        required:true,
        enum:["PRESENT","ABSENT","LATE","HOLIDAY"],
        default:"PRESENT",
    },
    workingHours:{
        type:Number,
        default:0,
    },
    dayType:{
        type:String,
        default:"---"
    }
}, {timestamps:true})

attendanceSchema.index({employeeId:1,date:1}, {unique:true})
const Attendance = mongoose.models.Attendance || mongoose.model("Attendance",attendanceSchema)

export default Attendance