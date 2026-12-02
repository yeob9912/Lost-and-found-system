const rawEnvUrl =
    (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL?.trim() ||
    "http://localhost:5000";

const normalizedOrigin = rawEnvUrl
    .replace(/\/+$/, "")
    .replace(/\/api$/i, "");

export const BACKEND_ORIGIN = normalizedOrigin || "http://localhost:5000";
export const API_BASE_URL = `${BACKEND_ORIGIN}/api`;

