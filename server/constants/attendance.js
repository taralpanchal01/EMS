// Shared attendance rules. The check-in cutoff and the working-hour bands are
// payroll-relevant, so they live in one place that both the API and the
// scheduled reminder jobs read from.

export const TIMEZONE = process.env.ATTENDANCE_TIMEZONE || "Asia/Kolkata"

// Anyone checking in after this is marked LATE.
export const LATE_AFTER_HOUR = 9
export const LATE_AFTER_MINUTE = 0

export const CHECK_IN_DEADLINE_LABEL = `${LATE_AFTER_HOUR}:${String(LATE_AFTER_MINUTE).padStart(2, "0")} AM`

// Hours worked, from longest to shortest. Order matters: the first match wins.
export const DAY_TYPE_BANDS = [
    { minHours: 8, label: "Full Day" },
    { minHours: 6, label: "Three quarter" },
    { minHours: 4, label: "Half Day" },
    { minHours: 0, label: "Absent" },
]

export const DEFAULT_DAY_TYPE = "---"

export const dayTypeForHours = (workingHours) => {
    const hours = Number(workingHours) || 0
    const band = DAY_TYPE_BANDS.find((b) => hours >= b.minHours)
    return band ? band.label : "Absent"
}

// `now` is compared in the server's local time; set ATTENDANCE_TIMEZONE and run
// the server in that zone if staff are not co-located with the host.
export const isLateCheckIn = (now) =>
    now.getHours() > LATE_AFTER_HOUR ||
    (now.getHours() === LATE_AFTER_HOUR && now.getMinutes() > LATE_AFTER_MINUTE)
