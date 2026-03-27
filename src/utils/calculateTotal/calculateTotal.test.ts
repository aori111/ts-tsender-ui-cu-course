import { describe, it, expect } from "vitest";
import { calculateTotal } from "@/utils/calculateTotal/calculateTotal"; // sesuaikan path jika perlu

describe("calculateTotal", () => {
  it("should sum numbers separated by commas", () => {
    expect(calculateTotal("10,20,30")).toBe(60);
    expect(calculateTotal("1,2,3,4,5")).toBe(15);
  });

  it("should sum numbers separated by newlines", () => {
    expect(calculateTotal("5\n15\n25")).toBe(45);
    expect(calculateTotal("1\n2\n3\n4")).toBe(10);
  });

  it("should handle mixed separators (commas and newlines)", () => {
    expect(calculateTotal("1,2\n3,4")).toBe(10);
    expect(calculateTotal("10\n20,30\n40")).toBe(100);
  });

  it("should trim whitespace around numbers", () => {
    expect(calculateTotal(" 1 , 2 , 3 ")).toBe(6);
    expect(calculateTotal("\n5\n 10 \n15\n")).toBe(30);
  });

  it("should ignore empty entries caused by multiple separators", () => {
    expect(calculateTotal("1,,2")).toBe(3);
    expect(calculateTotal("1\n\n2")).toBe(3);
    expect(calculateTotal("1,\n,2")).toBe(3);
  });

  it("should ignore non-numeric values", () => {
    expect(calculateTotal("10, abc, 20")).toBe(30);
    expect(calculateTotal("foo, bar, baz")).toBe(0);
    expect(calculateTotal("1,2,three,4")).toBe(7);
  });

  it("should handle decimal numbers", () => {
    expect(calculateTotal("1.5,2.5,3.0")).toBe(7);
    expect(calculateTotal("0.1,0.2,0.3")).toBeCloseTo(0.6); // karena floating point
  });

  it("should handle negative numbers", () => {
    expect(calculateTotal("-5,10,-2")).toBe(3);
    expect(calculateTotal("-1.5, -2.5, 5")).toBe(1);
  });

  it("should return 0 for empty string", () => {
    expect(calculateTotal("")).toBe(0);
  });

  it("should return 0 for string with only whitespace", () => {
    expect(calculateTotal("   ")).toBe(0);
    expect(calculateTotal("\n\t\n")).toBe(0);
  });

  it("should handle leading/trailing separators gracefully", () => {
    expect(calculateTotal(",1,2,")).toBe(3);
    expect(calculateTotal("\n1\n2\n")).toBe(3);
  });
});
