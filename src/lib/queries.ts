import { queryOptions } from "@tanstack/react-query";

import { getAnalytics, getTransactions } from "@/lib/api";

export const analyticsQueryOptions = () =>
  queryOptions({
    queryKey: ["finsight", "analytics"],
    queryFn: getAnalytics,
    staleTime: 30_000,
  });

export const transactionsQueryOptions = () =>
  queryOptions({
    queryKey: ["finsight", "transactions"],
    queryFn: getTransactions,
    staleTime: 30_000,
  });