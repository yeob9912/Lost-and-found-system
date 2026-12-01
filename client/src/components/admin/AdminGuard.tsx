import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { verifySession } from "../../services/authService";

interface AdminGuardProps {
    children: React.ReactNode;
}

export default function AdminGuard({ children }: AdminGuardProps) {
    const location = useLocation();

    const [checked, setChecked] = useState(false);
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const verifyAdminStatus = async () => {
            const liveUser = await verifySession();
            if (!isMounted) return;

            if (!liveUser) {
                setAuthorized(false);
                setChecked(true);
                return;
            }

            const liveRole = String(liveUser.role || "").trim().toLowerCase();
            setAuthorized(liveRole === "admin");
            setChecked(true);
        };

        verifyAdminStatus();

        return () => {
            isMounted = false;
        };
    }, [location.pathname]);

    if (!checked) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0D0E12] text-[#6B7280] dark:text-[#9CA3AF]">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-600 border-t-transparent" />
                    <p className="text-sm font-medium">Verifying administrator authorization...</p>
                </div>
            </div>
        );
    }

    if (!authorized) {
        // Strict RBAC: Non-admin users and unauthenticated visitors cannot access admin pages
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location.pathname, unauthorized: true, message: "Administrator privileges required to access this area." }}
            />
        );
    }

    return <>{children}</>;
}

