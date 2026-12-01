import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { verifySession } from "../../services/authService";

interface StudentGuardProps {
    children: React.ReactNode;
}

/**
 * Strict Role-Based Access Control Guard for Student routes.
 *
 * Rules:
 * - Always verifies the user against the backend database via verifySession().
 * - Users not in the DB, with invalid/expired tokens, or unauthenticated are redirected to /login.
 * - Authenticated users with role 'admin' are redirected to /admin.
 * - Authenticated users with role 'student' are granted access.
 */
export default function StudentGuard({ children }: StudentGuardProps) {
    const location = useLocation();

    const [checked, setChecked] = useState(false);
    const [status, setStatus] = useState<"authorized" | "redirect_login" | "redirect_admin">(
        "redirect_login"
    );

    useEffect(() => {
        let isMounted = true;

        const verifyStudentStatus = async () => {
            const liveUser = await verifySession();
            if (!isMounted) return;

            if (!liveUser) {
                setStatus("redirect_login");
                setChecked(true);
                return;
            }

            const liveRole = String(liveUser.role || "").trim().toLowerCase();
            if (liveRole === "admin") {
                setStatus("redirect_admin");
            } else if (liveRole === "student") {
                setStatus("authorized");
            } else {
                setStatus("redirect_login");
            }
            setChecked(true);
        };

        verifyStudentStatus();

        return () => {
            isMounted = false;
        };
    }, [location.pathname]);

    if (!checked) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0D0E12] text-[#6B7280] dark:text-[#9CA3AF]">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-600 border-t-transparent" />
                    <p className="text-sm font-medium">Verifying student account authorization...</p>
                </div>
            </div>
        );
    }

    if (status === "redirect_admin") {
        // Admins cannot access student pages; redirect to admin dashboard
        return <Navigate to="/admin" replace />;
    }

    if (status === "redirect_login") {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: location.pathname,
                    unauthorized: true,
                    message: "Student account required to access this area.",
                }}
            />
        );
    }

    return <>{children}</>;
}

