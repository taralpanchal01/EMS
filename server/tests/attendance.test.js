import { describe, it, expect } from "vitest"
import {
    dayTypeForHours,
    isLateCheckIn,
    LATE_AFTER_HOUR,
    DAY_TYPE_BANDS,
} from "../constants/attendance.js"

// These rules feed payroll, so they are pinned by a table rather than by
// reading the branches. A regression here silently mis-pays people.
describe("dayTypeForHours", () => {
    const cases = [
        [0, "Absent"],
        [0.5, "Absent"],
        [2, "Absent"],
        [3.99, "Absent"],
        [4, "Half Day"],
        [5.99, "Half Day"],
        [6, "Three quarter"],
        [7.99, "Three quarter"],
        [8, "Full Day"],
        [12, "Full Day"],
    ]

    it.each(cases)("%s hours -> %s", (hours, expected) => {
        expect(dayTypeForHours(hours)).toBe(expected)
    })

    it("never returns a label with stray whitespace", () => {
        for (const band of DAY_TYPE_BANDS) {
            expect(band.label).toBe(band.label.trim())
        }
    })

    it("is monotonic: more hours never gives a worse day type", () => {
        const rank = ["Absent", "Half Day", "Three quarter", "Full Day"]
        let previous = -1
        for (let h = 0; h <= 12; h += 0.25) {
            const current = rank.indexOf(dayTypeForHours(h))
            expect(current).toBeGreaterThanOrEqual(previous)
            previous = current
        }
    })

    it("treats missing or junk input as a zero-hour day", () => {
        expect(dayTypeForHours(undefined)).toBe("Absent")
        expect(dayTypeForHours(null)).toBe("Absent")
        expect(dayTypeForHours("not a number")).toBe("Absent")
    })
})

describe("isLateCheckIn", () => {
    const at = (h, m) => new Date(2026, 0, 5, h, m, 0)

    it("is on time up to and including the cutoff", () => {
        expect(isLateCheckIn(at(7, 5))).toBe(false)
        expect(isLateCheckIn(at(8, 59))).toBe(false)
        expect(isLateCheckIn(at(LATE_AFTER_HOUR, 0))).toBe(false)
    })

    it("is late from one minute past the cutoff", () => {
        expect(isLateCheckIn(at(LATE_AFTER_HOUR, 1))).toBe(true)
        expect(isLateCheckIn(at(10, 30))).toBe(true)
        expect(isLateCheckIn(at(17, 0))).toBe(true)
    })

    // The original bug: `now.getTime() >= 9` compares epoch milliseconds, so it
    // was true for every date and made lateness depend only on the minute hand.
    it("does not depend on the minute alone", () => {
        expect(isLateCheckIn(at(6, 30))).toBe(false)
        expect(isLateCheckIn(at(6, 0))).toBe(false)
    })
})
