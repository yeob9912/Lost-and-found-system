import { getToken } from "./authService";

const API_URL =
    (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    "http://localhost:5000";
const API_BASE = `${API_URL}/api/claims`;

export interface VerificationAttachment {
    url: string;
    publicId: string;
}

export interface VerificationMessage {
    _id?: string;
    sender?: { _id?: string; fullName?: string; email?: string } | string;
    senderRole: "admin" | "user";
    message: string;
    attachments: VerificationAttachment[];
    createdAt: string;
}

export interface BackendClaim {
    _id: string;
    claimType?: "claim" | "match";
    foundItem?: {
        _id: string;
        name: string;
        category: string;
        foundLocation?: string;
        foundDate?: string;
        image?: string;
        status?: string;
        description?: string;
    };
    lostItem?: {
        _id: string;
        name: string;
        category: string;
        location?: string;
        date?: string;
        image?: string;
        status?: string;
        description?: string;
    };
    claimedBy?: {
        _id?: string;
        fullName?: string;
        email?: string;
        studentId?: string;
        phone?: string;
    };
    explanation: string;
    contactPhone?: string;
    incidentDate?: string;
    incidentLocation?: string;
    ownershipEvidence?: VerificationAttachment[];
    status:
        | "pending"
        | "verification_requested"
        | "response_submitted"
        | "approved"
        | "rejected"
        | "completed";
    verificationMessages?: VerificationMessage[];
    verificationRequestedAt?: string;
    lastResponseAt?: string;
    rejectionReason?: string;
    returnNotes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface SubmitClaimPayload {
    itemId: string;
    mode?: "claim" | "match";
    explanation: string;
    phoneNumber?: string;
    date?: string;
    location?: string;
    proofFile?: File | null;
}

export const getMyClaims = async (token?: string): Promise<BackendClaim[]> => {
    const authToken = token || getToken();
    const res = await fetch(`${API_BASE}/my-claims`, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || "Failed to fetch your claims.");
    }
    return data.claims || [];
};

export const submitClaim = async (payload: SubmitClaimPayload, token?: string) => {
    const authToken = token || getToken();
    const formData = new FormData();

    const mode = payload.mode === "match" ? "match" : "claim";
    formData.append("mode", mode);
    formData.append("claimType", mode);
    if (mode === "match") {
        formData.append("lostItemId", payload.itemId);
    } else {
        formData.append("foundItemId", payload.itemId);
    }

    formData.append("explanation", payload.explanation.trim());
    if (payload.phoneNumber) formData.append("contactPhone", payload.phoneNumber.trim());
    if (payload.date) formData.append("incidentDate", payload.date);
    if (payload.location) formData.append("incidentLocation", payload.location.trim());
    if (payload.proofFile) {
        formData.append("evidence", payload.proofFile);
    }

    const res = await fetch(API_BASE, {
        method: "POST",
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || "Failed to submit claim request.");
    }
    return data;
};

export const replyToClaim = async (
    claimId: string,
    message: string,
    files: File[] = [],
    token?: string
) => {
    const authToken = token || getToken();
    const formData = new FormData();
    formData.append("message", message.trim());
    files.forEach((file) => formData.append("evidence", file));

    const res = await fetch(`${API_BASE}/${claimId}/messages`, {
        method: "POST",
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || "Failed to send verification response.");
    }
    return data;
};
