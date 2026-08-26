import sendEmail from "../config/nodemailer.js";
import Attendance from "../models/attendance.js"
import Employee from "../models/employee.js"
import LeaveApplication from "../models/LeaveApplication.js"
import { EVENT_EMPLOYEE_CHECK_OUT, EVENT_LEAVE_PENDING } from "../constants/events.js"
import { TIMEZONE, CHECK_IN_DEADLINE_LABEL } from "../constants/attendance.js"

import { Inngest } from "inngest";

export const inngest = new Inngest({ id: "EMS" });

const HOURS = 60 * 60 * 1000

// Start of the current day in TIMEZONE, as a real Date. en-CA formats as
// YYYY-MM-DD, which parses as a UTC midnight.
const startOfDayIn = (timeZone) => {
    const ymd = new Date().toLocaleDateString("en-CA", { timeZone })
    return new Date(`${ymd}T00:00:00.000Z`)
}

// Auto check-out for employees who forget.
// Triggered from the event name constant so the sender and the trigger cannot
// drift apart the way "check-out" and "check-Out" did.
const autoCheckOut = inngest.createFunction(
    { id: "autoCheckOut", triggers: [{ event: EVENT_EMPLOYEE_CHECK_OUT }] },
    async ({ event, step }) => {
        const { employeeId, attendanceId } = event.data;

        await step.sleep("wait-for-9-hours", "9h");

        // `let`, because it is re-read after the grace period below.
        let attendance = await Attendance.findById(attendanceId);
        if (attendance?.checkOut) return { closed: false, reason: "already checked out" }

        const employee = await Employee.findById(employeeId);
        if (!employee) return { closed: false, reason: "employee not found" }

        await step.run("send-checkout-reminder", () => sendEmail({
            to: employee.email,
            subject: `Reminder: please check out for ${new Date().toLocaleDateString()}`,
            body: `
                <div style="max-width: 600px;">
                    <h2>Hi ${employee.firstName}, 👋</h2>
                    <p style="font-size: 16px;">You checked in today at:</p>
                    <p style="font-size: 18px; font-weight: bold; color: #007bff; margin: 8px 0;">${attendance?.checkIn?.toLocaleTimeString()}</p>
                    <p style="font-size: 16px;">Please check out within the next hour, or your day will be closed automatically at 4 hours.</p>
                    <p style="font-size: 16px;">If you have any questions, please contact your admin.</p>
                    <br />
                    <p style="font-size: 16px;">Best Regards,</p>
                    <p style="font-size: 16px;">EMS</p>
                </div>
            `
        }))

        await step.sleep("wait-for-the-1-hour", "1h")

        // Re-read: the employee may have checked out during the grace hour.
        attendance = await Attendance.findById(attendanceId);
        if (attendance && !attendance.checkOut) {
            attendance.checkOut = new Date(new Date(attendance.checkIn).getTime() + 4 * HOURS);
            attendance.workingHours = 4;
            attendance.dayType = "Half Day";
            attendance.status = "LATE";
            await attendance.save();
            return { closed: true }
        }

        return { closed: false, reason: "checked out during grace period" }
    },
);

const leaveApplicationReminder = inngest.createFunction(
    { id: "leave-application-reminder", triggers: [{ event: EVENT_LEAVE_PENDING }] },
    async ({ event, step }) => {
        const { leaveApplicationId } = event.data;

        await step.sleep("wait-for-the-24-hours", "24h");

        const leaveApplication = await LeaveApplication.findById(leaveApplicationId);
        if (leaveApplication?.status !== "PENDING") return { reminded: false }

        const employee = await Employee.findById(leaveApplication.employeeId);
        if (!employee) return { reminded: false }

        await step.run("send-admin-reminder", () => sendEmail({
            to: process.env.ADMIN_EMAIL,
            subject: `Leave application still awaiting approval`,
            body: `
                <div style="max-width: 600px;">
                    <h2>Hi Admin, 👋</h2>
                    <p style="font-size: 16px;">${employee.firstName} ${employee.lastName} (${employee.department}) has a leave request still pending, starting:</p>
                    <p style="font-size: 18px; font-weight: bold; color: #007bff; margin: 8px 0;">${leaveApplication?.startDate?.toLocaleDateString()}</p>
                    <p style="font-size: 16px;">Please approve or reject it in the EMS dashboard.</p>
                    <br />
                    <p style="font-size: 16px;">Best Regards,</p>
                    <p style="font-size: 16px;">EMS</p>
                </div>
            `
        }))

        return { reminded: true }
    },
);

// Standard 5-field cron with an explicit timezone. The previous expression had
// six fields and a trailing space, so it did not mean 6 AM.
const attendanceReminderCron = inngest.createFunction(
    { id: "attendance-reminder-cron", triggers: [{ cron: `TZ=${TIMEZONE} 0 6 * * *` }] },
    async ({ step }) => {
        const window = await step.run("get-today-window", () => {
            const start = startOfDayIn(TIMEZONE)
            return {
                startUtc: start.toISOString(),
                endUtc: new Date(start.getTime() + 24 * HOURS).toISOString(),
            };
        })

        const start = new Date(window.startUtc)
        const end = new Date(window.endUtc)

        const activeEmployees = await step.run("get-active-employees", async () => {
            const employees = await Employee.find({
                isDeleted: false,
                employmentStatus: "ACTIVE",
            }).lean()
            return employees.map((emp) => ({
                _id: emp._id.toString(),
                firstName: emp.firstName,
                lastName: emp.lastName,
                email: emp.email,
                department: emp.department,
            }));
        })

        const onLeaveIds = await step.run("get-on-leave-ids", async () => {
            const leaves = await LeaveApplication.find({
                status: "APPROVED",
                startDate: { $lte: end },
                endDate: { $gte: start },
            }).lean()
            return leaves.map((l) => l.employeeId.toString());
        });

        const checkedInIds = await step.run("get-checked-in-ids", async () => {
            const attendances = await Attendance.find({
                date: { $gte: start, $lt: end }
            }).lean()
            return attendances.map((a) => a.employeeId.toString());
        });

        const absentEmployees = activeEmployees.filter(
            (emp) => !onLeaveIds.includes(emp._id) && !checkedInIds.includes(emp._id)
        );

        if (absentEmployees.length > 0) {
            await step.run("send-reminder-emails", async () => {
                // Awaited, and allSettled so one bad address does not stop the
                // rest going out. Previously the promises were never awaited,
                // so the step reported success before any mail was sent.
                const results = await Promise.allSettled(
                    absentEmployees.map((emp) => sendEmail({
                        to: emp.email,
                        subject: "Reminder: please check in",
                        body: `
                        <div style="max-width: 600px; font-family: Arial, sans-serif;">
                                <h2>Hi ${emp.firstName}, 👋</h2>
                                <p style="font-size: 16px;">We noticed you haven't marked your attendance yet today.</p>
                                <p style="font-size: 16px;">The check-in deadline is <strong>${CHECK_IN_DEADLINE_LABEL}</strong>.</p>
                                <p style="font-size: 16px;">Please check in as soon as possible, or contact your admin if you're having trouble.</p>
                                <br />
                                <p style="font-size: 14px; color: #666;">Department: ${emp.department}</p>
                                <br />
                                <p style="font-size: 16px;">Best Regards,</p>
                                <p style="font-size: 16px;"><strong>QuickEMS</strong></p>
                            </div>
                        `
                    }))
                )

                const failed = results.filter((r) => r.status === "rejected")
                if (failed.length) {
                    console.error(`${failed.length} reminder email(s) failed`, failed[0].reason)
                }
                return { sent: results.length - failed.length, failed: failed.length }
            })
        }

        return {
            totalActive: activeEmployees.length,
            absent: absentEmployees.length,
            onLeave: onLeaveIds.length,
            checkedIn: checkedInIds.length,
        }
    }
);

export const functions = [
    autoCheckOut,
    leaveApplicationReminder,
    attendanceReminderCron,
];
