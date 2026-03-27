// utils/__tests__/formatTokenAmount.test.ts
import { describe, it, expect } from "vitest";
import { formatTokenAmount } from "@/utils/formatTokenAmount/formatTokenAmount"; // sesuaikan path dengan lokasi fungsi

describe("formatTokenAmount", () => {
  it("should convert wei to token with two decimal places", () => {
    // 1 ETH (18 desimal)
    expect(formatTokenAmount(1e18, 18)).toBe("1.00");
    // 1.5 ETH
    expect(formatTokenAmount(15e17, 18)).toBe("1.50");
    // 1 USDC (6 desimal)
    expect(formatTokenAmount(1e6, 6)).toBe("1.00");
    // 1.234567 USDC -> dibulatkan menjadi 1.23 (karena digit ketiga 4)
    expect(formatTokenAmount(1234567, 6)).toBe("1.23");
    // nilai sangat kecil (1 wei) -> 0.00
    expect(formatTokenAmount(1, 18)).toBe("0.00");
  });

  it("should handle zero wei", () => {
    expect(formatTokenAmount(0, 18)).toBe("0.00");
  });

  it("should handle negative wei (unlikely, but possible)", () => {
    expect(formatTokenAmount(-1e18, 18)).toBe("-1.00");
  });

  it("should format large token amounts with thousands separators (en-US locale assumed)", () => {
    // 1,234,567 USDC (wei = 1.234567e12, masih dalam safe integer)
    const result = formatTokenAmount(1234567000000, 6);
    // Memastikan ada pemisah ribuan (koma) dan format dua desimal
    expect(result).toMatch(/,/);
    expect(result).toBe("1,234,567.00");
  });

  it("should round to two decimal places correctly", () => {
    // 1.2349 ETH -> dibulatkan menjadi 1.23? toLocaleString dengan 2 desimal melakukan pembulatan ke terdekat
    // 1.2349 dibulatkan ke dua desimal = 1.23 (karena digit ketiga 4 < 5)
    expect(formatTokenAmount(1234900000000000000, 18)).toBe("1.23");
    // 1.2350 ETH -> 1.24 (digit ketiga 5, dibulatkan ke atas)
    expect(formatTokenAmount(1235000000000000000, 18)).toBe("1.24");
  });
});
