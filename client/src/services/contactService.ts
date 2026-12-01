import { getToken } from "./authService";

const API_URL =
    (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    "http://localhost:5000";

export interface ContactMessageItem {
    _id: string;
    fullName: string;
    email: string;
    subject: string;
    message: string;
    status: "New" | "In Progress" | "Replied" | "Resolved";
    adminReply?: string;
    repliedBy?: { fullName?: string };
    repliedAt?: string;
    createdAt: string;
}

export interface SubmitContactPayload {
    fullName: string;
    email: string;
    subject: string;
    message: string;
}

export const submitContactMessage = async (payload: SubmitContactPayload) => {
    const token = getToken();
    const res = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || "Failed to send message.");
    }
    return data;
};

export const getMyContactMessages = async (): Promise<ContactMessageItem[]> => {
    const token = getToken();
    if (!token) return [];
    const res = await fetch(`${API_URL}/api/contact/my-messages`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || "Failed to load your support messages.");
    }
    return data.messages || [];
};

