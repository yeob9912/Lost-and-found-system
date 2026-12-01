import { getToken } from "./authService";

const API_URL =
    (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    "http://localhost:5000";

export interface CreateAbuseReportPayload {
    targetType: "LostItem" | "FoundItem" | "Claim" | "User" | "Other";
    targetId?: string;
    targetLabel: string;
    abuserName?: string;
    reason: string;
    details: string;
}

export const submitAbuseReport = async (payload: CreateAbuseReportPayload) => {
    const token = getToken();
    const res = await fetch(`${API_URL}/api/abuse-reports`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || "Failed to submit abuse report.");
    }
    return data;
};

