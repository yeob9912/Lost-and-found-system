import { getToken } from "./authService";
import { API_BASE_URL } from "../config/api";

const ABUSE_REPORTS_URL = `${API_BASE_URL}/abuse-reports`;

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
    const res = await fetch(ABUSE_REPORTS_URL, {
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

