import { getCurrentUser, getToken } from "./authService";

export type NotificationType = "Claim" | "Report" | "Item" | "System";

export interface AppNotification {
    id: string;
    title: string;
    message: string;
    type: NotificationType;
    rawType?: string;
    date: string;
    time: string;
    isRead: boolean;
    link: string;
}

const API_URL =
    (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    "http://localhost:5000/api";

const cacheByRole: Record<"student" | "admin", AppNotification[]> = {
    student: [],
    admin: [],
};

const emitUpdate = (role: "student" | "admin") => {
    window.dispatchEvent(new CustomEvent("notifications_updated", { detail: { role } }));
};

const mapNotificationCategory = (rawType?: string): NotificationType => {
    const t = (rawType || "").toUpperCase();
    if (t.includes("CLAIM") || t.includes("VERIFICATION")) return "Claim";
    if (t.includes("FOUND_ITEM")) return "Item";
    if (t.includes("LOST_ITEM")) return "Report";
    return "System";
};

const resolveNotificationLink = (
    rawType: string | undefined,
    relatedEntityType: string | undefined,
    role: "student" | "admin"
): string => {
    const t = (rawType || "").toUpperCase();
    const entity = (relatedEntityType || "").toLowerCase();

    if (role === "admin") {
        if (t.includes("CONTACT") || entity === "message") return "/admin/messages";
        if (t.includes("ABUSE") || entity === "abusereport") return "/admin/abuse-reports";
        if (t.includes("LOST") || entity === "lostitem") return "/admin/lost-items";
        if (t.includes("FOUND_ITEM") || entity === "founditem") return "/admin/found-items";
        if (t.includes("CLAIM") || t.includes("VERIFICATION") || t.includes("MATCH") || entity === "claim" || entity === "foundmatch") return "/admin/claims";
        if (t.includes("USER") || entity === "user") return "/admin/users";
        return "/admin";
    }

    if (t.includes("CONTACT") || entity === "message") {
        return "/contact";
    }
    if (t.includes("CLAIM") || t.includes("VERIFICATION") || t.includes("MATCH") || entity === "claim" || entity === "foundmatch") {
        return "/my-claims";
    }
    if (t.includes("LOST") || t.includes("FOUND") || entity === "lostitem" || entity === "founditem") {
        return "/my-reports";
    }
    return "/";
};

const normalizeNotification = (raw: any, role: "student" | "admin"): AppNotification => {
    const createdAt = raw?.createdAt ? new Date(raw.createdAt) : new Date();
    const validDate = !Number.isNaN(createdAt.getTime()) ? createdAt : new Date();

    return {
        id: String(raw._id || raw.id),
        title: raw.title || "Notification",
        message: raw.message || "",
        type: mapNotificationCategory(raw.type),
        rawType: raw.type,
        date: validDate.toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
        }),
        time: validDate.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        }),
        isRead: Boolean(raw.isRead ?? raw.read ?? false),
        link: resolveNotificationLink(raw.type, raw.relatedEntityType, role),
    };
};

// Synchronous cache readers
export const getNotifications = (role: "student" | "admin" = "student"): AppNotification[] => {
    if (!getToken() || !getCurrentUser()) return [];
    return cacheByRole[role] || [];
};

export const getUnreadNotificationsCount = (role: "student" | "admin" = "student"): number => {
    return getNotifications(role).filter((n) => !n.isRead).length;
};

// Live API: fetch user notifications from MongoDB
export const fetchMyNotifications = async (
    role: "student" | "admin" = "student"
): Promise<AppNotification[]> => {
    const token = getToken();
    const currentUser = getCurrentUser();
    if (!token || !currentUser) {
        cacheByRole[role] = [];
        emitUpdate(role);
        return [];
    }

    try {
        const res = await fetch(`${API_URL}/notifications`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        if (!res.ok) {
            return cacheByRole[role];
        }
        const data = await res.json();
        const rawList = Array.isArray(data.notifications)
            ? data.notifications
            : Array.isArray(data.data)
              ? data.data
              : [];
        const normalized = rawList.map((item: any) => normalizeNotification(item, role));
        cacheByRole[role] = normalized;
        emitUpdate(role);
        return normalized;
    } catch {
        return cacheByRole[role];
    }
};

// Mark a single notification as read in DB
export const markNotificationAsRead = async (
    id: string,
    role: "student" | "admin" = "student"
): Promise<AppNotification[]> => {
    const token = getToken();
    cacheByRole[role] = cacheByRole[role].map((n) =>
        n.id === id ? { ...n, isRead: true } : n
    );
    emitUpdate(role);

    if (token) {
        try {
            await fetch(`${API_URL}/notifications/${id}/read`, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
        } catch {
            // Keep optimistic update on transient network error
        }
    }
    return cacheByRole[role];
};

// Mark all notifications as read in DB
export const markAllNotificationsAsRead = async (
    role: "student" | "admin" = "student"
): Promise<AppNotification[]> => {
    const token = getToken();
    cacheByRole[role] = cacheByRole[role].map((n) => ({ ...n, isRead: true }));
    emitUpdate(role);

    if (token) {
        try {
            await fetch(`${API_URL}/notifications/read-all`, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
        } catch {
            // Keep optimistic update
        }
    }
    return cacheByRole[role];
};

// Delete one notification in DB
export const deleteNotification = async (
    id: string,
    role: "student" | "admin" = "student"
): Promise<AppNotification[]> => {
    const token = getToken();
    cacheByRole[role] = cacheByRole[role].filter((n) => n.id !== id);
    emitUpdate(role);

    if (token) {
        try {
            await fetch(`${API_URL}/notifications/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
        } catch {
            // Keep optimistic update
        }
    }
    return cacheByRole[role];
};

// Delete all notifications in DB
export const clearAllNotifications = async (
    role: "student" | "admin" = "student"
): Promise<AppNotification[]> => {
    const token = getToken();
    cacheByRole[role] = [];
    emitUpdate(role);

    if (token) {
        try {
            await fetch(`${API_URL}/notifications`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
        } catch {
            // Keep optimistic update
        }
    }
    return cacheByRole[role];
};
