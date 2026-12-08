import { describe, expect, it } from "vitest";

import { buildSampleCsv } from "@/lib/sample-csv";

describe("sample bank statement", () => {
  it("uses the required column names", () => {
    expect(buildSampleCsv().split("\n")[0]).toBe("date,description,amount");
  });

  it("contains exactly twelve transaction rows", () => {
    expect(buildSampleCsv().split("\n").slice(1)).toHaveLength(12);
  });

  it("includes the requested merchant examples and a 45,000 rupee spike", () => {
    const csv = buildSampleCsv();
    for (const merchant of ["Swiggy", "Uber", "Netflix", "Blinkit", "Amazon"]) {
      expect(csv).toContain(merchant);
    }
    expect(csv).toContain(",45000");
  });
});