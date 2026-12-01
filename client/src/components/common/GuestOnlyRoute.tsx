import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getCurrentUser, getToken, verifySession } from "../../services/authService";

interface GuestOnlyRouteProps {
    children: React.ReactNode;
    allowStudent?: boolean;
}

/**
 * Route guard for public/guest and student pages:
 * - Verifies the user against the backend database via verifySession().
 * - If user is not in DB or has no valid token -> treated as unauthenticated guest.
 * - If user is logged in as "admin" -> redirect directly to "/admin"
 * - If user is logged in as "student":
 *     - If allowStudent is true -> allow student to view page (e.g. Home, Lost/Found items, About, Contact)
 *     - If allowStudent is false -> redirect to "/" (for auth pages like /login, /signup)
 */
export default function GuestOnlyRoute({ children, allowStudent = false }: GuestOnlyRouteProps) {
    const localUser = getCurrentUser();
    const token = getToken();
    const hasAuthCandidate = Boolean(token || localUser);

    const [checked, setChecked] = useState(!hasAuthCandidate);
    const [targetRedirect, setTargetRedirect] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        const checkUser = async () => {
            const currentToken = getToken();
            const currentLocalUser = getCurrentUser();

            if (!currentToken && !currentLocalUser) {
                if (isMounted) {
                    setTargetRedirect(null);
                    setChecked(true);
                }
                return;
            }

            const liveUser = await verifySession();
            if (!isMounted) return;

            if (!liveUser) {
                setTargetRedirect(null);
                setChecked(true);
                return;
            }

            const liveRole = String(liveUser.role || "").trim().toLowerCase();
            if (liveRole === "admin") {
                setTargetRedirect("/admin");
            } else if (liveRole === "student") {
                setTargetRedirect(allowStudent ? null : "/");
            } else {
                setTargetRedirect(null);
            }
            setChecked(true);
        };

        checkUser();

        return () => {
            isMounted = false;
        };
    }, [allowStudent]);

    if (!checked) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0D0E12] text-[#6B7280] dark:text-[#9CA3AF]">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-600 border-t-transparent" />
                    <p className="text-sm font-medium">Loading FindBack...</p>
                </div>
            </div>
        );
    }

    if (targetRedirect) {
        return <Navigate to={targetRedirect} replace />;
    }

    return <>{children}</>;
}

