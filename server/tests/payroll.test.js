import { describe, it, expect } from "vitest"

// Mirrors the derivation in payslip.controller.js. Net pay is always computed
// server-side; a client-supplied netSalary is ignored.
const netSalary = (basic, allowances = 0, deductions = 0) =>
    Number(basic) + Number(allowances) - Number(deductions)

describe("net salary", () => {
    it("adds allowances and subtracts deductions", () => {
        expect(netSalary(5000, 500, 200)).toBe(5300)
    })

    it("handles a zero basic salary", () => {
        expect(netSalary(0, 0, 0)).toBe(0)
    })

    it("allows deductions to exceed earnings", () => {
        expect(netSalary(1000, 0, 1500)).toBe(-500)
    })

    it("keeps fractional amounts", () => {
        expect(netSalary(1000, 100, 9.98)).toBeCloseTo(1090.02, 2)
    })
})
