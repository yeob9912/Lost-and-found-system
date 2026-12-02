import { API_BASE_URL } from "../config/api";

const API_URL = `${API_BASE_URL}/auth`;

export interface AuthUser {
    id: string;
    fullName: string;
    studentId: string;
    email: string;
    role: "student" | "admin";
    profileImage?: string;
    phone?: string;
    department?: string;
    yearOfStudy?: string;
}

interface AuthResponse {
    message: string;
    token: string;
    user: AuthUser;
}

export interface RegisterData {
    fullName: string;
    studentId: string;
    email: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
}

export interface LoginData {
    email: string;
    password: string;
}

export const getUserProfileImageKey = (user?: AuthUser | null): string | null => {
    const currentUser = user || getCurrentUser();
    if (!currentUser) return null;
    const identifier = currentUser.id || currentUser.studentId || currentUser.email;
    return identifier ? `findback-profile-image_${identifier}` : null;
};

export const getUserProfileImage = (user?: AuthUser | null): string | null => {
    const currentUser = user || getCurrentUser();
    if (!currentUser) return null;

    if (currentUser.profileImage) {
        return currentUser.profileImage;
    }

    const key = getUserProfileImageKey(currentUser);
    if (key) {
        const stored = localStorage.getItem(key);
        if (stored) return stored;
    }

    return null;
};

export const setUserProfileImage = (
    imageData: string | null,
    user?: AuthUser | null
): void => {
    const currentUser = user || getCurrentUser();
    if (!currentUser) return;

    const key = getUserProfileImageKey(currentUser);
    if (imageData && key) {
        localStorage.setItem(key, imageData);
    } else if (key) {
        localStorage.removeItem(key);
    }

    // Always clean up legacy global key so pictures never bleed across accounts
    localStorage.removeItem("findback-profile-image");

    const updatedUser: AuthUser = {
        ...currentUser,
        profileImage: imageData || "",
    };

    sessionStorage.setItem("findback_user", JSON.stringify(updatedUser));
    sessionStorage.setItem("user", JSON.stringify(updatedUser));
    localStorage.setItem("findback_user", JSON.stringify(updatedUser));
    localStorage.setItem("user", JSON.stringify(updatedUser));

    window.dispatchEvent(new Event("profile_image_updated"));
    window.dispatchEvent(new Event("auth_state_changed"));
};

const saveAuthentication = (data: AuthResponse) => {
    sessionStorage.setItem("findback_token", data.token);
    sessionStorage.setItem("findback_user", JSON.stringify(data.user));
    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("user", JSON.stringify(data.user));
    localStorage.setItem("findback_token", data.token);
    localStorage.setItem("findback_user", JSON.stringify(data.user));
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    // Clear legacy unkeyed storage
    localStorage.removeItem("findback-profile-image");

    // Cache image specifically for this user
    if (data.user?.profileImage) {
        const key = getUserProfileImageKey(data.user);
        if (key) {
            localStorage.setItem(key, data.user.profileImage);
        }
    }

    window.dispatchEvent(new Event("profile_image_updated"));
    window.dispatchEvent(new Event("auth_state_changed"));
};

export const registerUser = async (
    formData: RegisterData
): Promise<AuthResponse> => {
    const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
    });

    const data: AuthResponse = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
    }

    saveAuthentication(data);

    return data;
};

export const loginUser = async (
    formData: LoginData
): Promise<AuthResponse> => {
    const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
    });

    const data: AuthResponse = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Login failed.");
    }

    saveAuthentication(data);

    return data;
};

export const getToken = (): string | null => {
    return (
        sessionStorage.getItem("findback_token") ||
        sessionStorage.getItem("token") ||
        localStorage.getItem("findback_token") ||
        localStorage.getItem("token")
    );
};

export const getCurrentUser = (): AuthUser | null => {
    const token = getToken();
    if (!token) {
        return null;
    }

    const raw =
        sessionStorage.getItem("findback_user") ||
        sessionStorage.getItem("user") ||
        localStorage.getItem("findback_user") ||
        localStorage.getItem("user");

    if (!raw) return null;
    try {
        return JSON.parse(raw) as AuthUser;
    } catch {
        return null;
    }
};

export const logoutUser = (): void => {
    localStorage.removeItem("findback-profile-image");
    localStorage.removeItem("findback_token");
    localStorage.removeItem("findback_user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("findback_token");
    sessionStorage.removeItem("findback_user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    window.dispatchEvent(new Event("profile_image_updated"));
    window.dispatchEvent(new Event("auth_state_changed"));
};

let activeVerifyPromise: Promise<AuthUser | null> | null = null;

/**
 * Verifies the current session against the backend database (/api/auth/me).
 * If no valid token exists or the user no longer exists in the DB (401/403/404),
 * clears all local auth storage and returns null so unverified users cannot
 * use the system as logged-in users.
 */
export const verifySession = async (): Promise<AuthUser | null> => {
    const token = getToken();
    if (!token) {
        if (
            localStorage.getItem("findback_user") ||
            localStorage.getItem("user") ||
            sessionStorage.getItem("findback_user") ||
            sessionStorage.getItem("user")
        ) {
            logoutUser();
        }
        return null;
    }

    if (activeVerifyPromise) {
        return activeVerifyPromise;
    }

    activeVerifyPromise = (async () => {
        try {
            const res = await fetch(`${API_URL}/me`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.ok) {
                const data = await res.json();
                const liveUser = data?.user as AuthUser | undefined;
                if (liveUser) {
                    sessionStorage.setItem("findback_user", JSON.stringify(liveUser));
                    sessionStorage.setItem("user", JSON.stringify(liveUser));
                    localStorage.setItem("findback_user", JSON.stringify(liveUser));
                    localStorage.setItem("user", JSON.stringify(liveUser));
                    window.dispatchEvent(new Event("auth_state_changed"));
                    return liveUser;
                }
            }

            if (res.status === 401 || res.status === 403 || res.status === 404) {
                logoutUser();
            }
            return null;
        } catch {
            // Backend unreachable: do not treat cached user as verified/logged-in
            return null;
        } finally {
            activeVerifyPromise = null;
        }
    })();

    return activeVerifyPromise;
};

