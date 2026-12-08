import type { Transaction } from "@/lib/api";

export function updateTransactionCategory(
  transactions: Transaction[],
  transactionId: number,
  correctedCategory: string,
): Transaction[] {
  return transactions.map((transaction) =>
    transaction.id === transactionId
      ? { ...transaction, category: correctedCategory, confidence: 1 }
      : transaction,
  );
}