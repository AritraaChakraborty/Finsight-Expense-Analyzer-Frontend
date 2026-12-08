import { describe, expect, it } from "vitest";

import { updateTransactionCategory } from "@/lib/transactions";
import type { Transaction } from "@/lib/api";

describe("transaction feedback", () => {
  it("sets the corrected category and full confidence on the matching row", () => {
    const transactions: Transaction[] = [
      { id: 21, date: "2026-12-01", description: "UPI/SWIGGY", amount: 540, category: "Shopping", confidence: 0.72, is_anomaly: false, is_recurring: false },
      { id: 22, date: "2026-12-02", description: "UBER TRIP", amount: 320, category: "Transport", confidence: 0.94, is_anomaly: false, is_recurring: false },
    ];

    const updated = updateTransactionCategory(transactions, 21, "Food & Dining");

    expect(updated[0]).toMatchObject({ id: 21, category: "Food & Dining", confidence: 1 });
    expect(updated[1]).toEqual(transactions[1]);
  });
});