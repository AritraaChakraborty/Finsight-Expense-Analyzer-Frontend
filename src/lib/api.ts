import { API_BASE_URL } from "@/config/api";

export interface AnalyticsResponse {
  empty: boolean;
  kpis: {
    total_spend: number;
    transaction_count: number;
    avg_transaction: number;
    anomaly_count: number;
    projected_next_30d: number;
  };
  category_breakdown: Array<{ category: string; amount: number }>;
  monthly_trend: Array<{ month: string; amount: number }>;
  anomalies: Array<{
    id: number;
    date: string;
    description: string;
    amount: number;
    category: string;
  }>;
  subscriptions: Array<{
    description: string;
    category: string;
    monthly_cost: number;
  }>;
  forecast_series: Array<{
    date: string;
    predicted_spend?: number;
    amount?: number;
    spend?: number;
  }>;
}

export interface Transaction {
  id: number;
  date: string;
  description: string;
  amount: number;
  category: string;
  confidence: number;
  is_anomaly: boolean;
  is_recurring: boolean;
}

export interface ChatResponse {
  answer: string;
  data?: Array<Record<string, unknown>>;
  sql_used?: string;
}

export interface HealthResponse {
  status: string;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function detailMessage(payload: unknown): string | undefined {
  if (typeof payload === "string") return payload;
  if (typeof payload !== "object" || payload === null) return undefined;
  const record = payload as Record<string, unknown>;
  const detail = record["detail"] ?? record["message"] ?? record["error"];
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === "object" && item !== null && "msg" in item) {
          return String(item["msg"]);
        }
        return String(item);
      })
      .join(" · ");
  }
  return undefined;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Network request failed";
    throw new ApiError(`Could not reach the finance service. ${message}`, 0);
  }

  if (!response.ok) {
    const body = await response.text();
    let payload: unknown = body;
    try {
      payload = body ? JSON.parse(body) : undefined;
    } catch {
      payload = body;
    }
    throw new ApiError(
      detailMessage(payload) ?? `The finance service returned ${response.status}.`,
      response.status,
    );
  }

  if (response.status === 204) return undefined as T;
  const body = await response.text();
  return (body ? JSON.parse(body) : undefined) as T;
}

function jsonBody(value: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  };
}

export const getHealth = () => request<HealthResponse>("/health");
export const getAnalytics = () => request<AnalyticsResponse>("/api/analytics");
export const getTransactions = () => request<Transaction[]>("/api/transactions");
export const submitFeedback = (transactionId: number, correctedCategory: string) =>
  request<unknown>(
    "/api/feedback",
    jsonBody({ transaction_id: transactionId, corrected_category: correctedCategory }),
  );
export const askCopilot = (question: string) =>
  request<ChatResponse>("/api/chat", jsonBody({ question }));
export const resetDemo = () => request<unknown>("/api/demo", { method: "POST" });

export function uploadBankCsv(file: File): Promise<unknown> {
  const form = new FormData();
  form.append("file", file);
  return request<unknown>("/api/upload", { method: "POST", body: form });
}