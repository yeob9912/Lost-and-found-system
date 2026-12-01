import { getToken } from "./authService";

const API_URL =
    (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    "http://localhost:5000/api";
const BASE_URL = `${API_URL}/found-items`;

export type FoundItemStatus = "available" | "claimed" | "returned";
export type FoundApprovalStatus = "pending" | "approved" | "rejected";

export interface FoundItem {
    _id: string;
    name: string;
    category: string;
    brand?: string;
    color?: string;
    foundLocation: string;
    storageLocation?: string;
    foundDate: string;
    description: string;
    privateDetails?: string;
    finderContact?: string;
    image: string;
    imagePublicId: string;
    status: FoundItemStatus;
    approvalStatus?: FoundApprovalStatus;
    rejectionReason?: string;
    reportedBy:
        | string
        | {
            _id: string;
            fullName?: string;
            email?: string;
            studentId?: string;
        };
    createdAt: string;
    updatedAt: string;
}

export interface CreateFoundItemData {
    name: string;
    category: string;
    brand?: string;
    color?: string;
    foundLocation: string;
    storageLocation?: string;
    foundDate: string;
    description: string;
    privateDetails?: string;
    finderContact?: string;
    image?: File | Blob | string;
}

export interface FoundItemQuery {
    search?: string;
    category?: string;
    location?: string;
    page?: number;
    limit?: number;
}

export interface FoundItemsResponse {
    items: FoundItem[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

const getHeaders = (): HeadersInit => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const handleResponse = async <T>(response: Response): Promise<T> => {
    const result = await response.json().catch(() => ({
        message: "Unable to process server response",
    }));

    if (!response.ok) {
        throw new Error(result.message || "Something went wrong");
    }

    return result as T;
};

const createFormData = (data: Record<string, any>): FormData => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            formData.append(key, value as any);
        }
    });
    return formData;
};

// 1. CREATE FOUND ITEM
export const createFoundItem = async (
    data: CreateFoundItemData
): Promise<FoundItem> => {
    const response = await fetch(BASE_URL, {
        method: "POST",
        headers: getHeaders(),
        body: createFormData(data),
    });

    const result = await handleResponse<{ foundItem?: FoundItem; data?: FoundItem }>(response);
    return (result.foundItem || result.data) as FoundItem;
};

// 2. GET APPROVED FOUND ITEMS
export const getFoundItems = async (
    filters: FoundItemQuery = {}
): Promise<FoundItemsResponse> => {
    const queryParams = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            queryParams.append(key, String(value));
        }
    });

    const queryString = queryParams.toString();
    const response = await fetch(
        `${BASE_URL}${queryString ? `?${queryString}` : ""}`,
        {
            method: "GET",
            headers: getHeaders(),
        }
    );

    return handleResponse<FoundItemsResponse>(response);
};

// 3. GET ONE FOUND ITEM
export const getFoundItemById = async (id: string): Promise<FoundItem> => {
    const response = await fetch(`${BASE_URL}/${id}`, {
        method: "GET",
        headers: getHeaders(),
    });

    const result = await handleResponse<{ foundItem?: FoundItem; data?: FoundItem }>(response);
    return (result.foundItem || result.data) as FoundItem;
};

// 4. GET MY FOUND ITEM REPORTS
export const getMyFoundItems = async (): Promise<FoundItem[]> => {
    const response = await fetch(`${BASE_URL}/my-items`, {
        method: "GET",
        headers: getHeaders(),
    });

    const result = await handleResponse<{ items?: FoundItem[]; data?: FoundItem[] }>(response);
    return result.items || result.data || [];
};

// 5. DELETE MY FOUND ITEM REPORT
export const deleteFoundItem = async (id: string): Promise<string> => {
    const response = await fetch(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
    });

    const result = await handleResponse<{ message: string }>(response);
    return result.message;
};
