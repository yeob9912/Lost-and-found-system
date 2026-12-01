import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { LogIn, UserPlus, ShieldAlert, X } from "lucide-react";

interface AuthRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  actionLabel?: string;
}

export default function AuthRequiredModal({
  isOpen,
  onClose,
  title = "Sign In Required",
  description,
  actionLabel = "continue",
}: AuthRequiredModalProps) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  const redirectState = {
    from: location.pathname + location.search,
    returnTo: location.pathname + location.search,
  };

  const handleGoToLogin = () => {
    onClose();
    navigate("/login", { state: redirectState });
  };

  const handleGoToSignup = () => {
    onClose();
    navigate("/registration", { state: redirectState });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-required-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-black/55 dark:bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-gray-100 dark:border-[#2A2D35] bg-white dark:bg-[#181A20] shadow-2xl shadow-black/25 dark:shadow-black/70 animate-in zoom-in-95 fade-in duration-200">
        {/* Top Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-5 flex h-8 w-8 items-center justify-center rounded-xl text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-[#2A2D35] hover:text-gray-700 dark:hover:text-gray-200 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="p-6 sm:p-7">
          {/* Icon */}
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-100 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 shadow-sm">
            <ShieldAlert size={26} />
          </div>

          <h2
            id="auth-required-title"
            className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white"
          >
            {title}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            {description ||
              `Only logged-in ASTU students can ${actionLabel}. Would you like to redirect to the Login or Sign Up page?`}
          </p>

          <div className="mt-7 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto rounded-xl border border-gray-200 dark:border-[#2A2D35] bg-white dark:bg-[#1E2028] px-4 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#2A2D35] transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleGoToSignup}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 px-4 py-2.5 text-sm font-bold text-emerald-800 dark:text-emerald-300 transition-colors cursor-pointer"
            >
              <UserPlus size={16} />
              <span>Sign Up</span>
            </button>

            <button
              type="button"
              onClick={handleGoToLogin}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-800 hover:to-emerald-950 dark:from-emerald-600 dark:to-emerald-700 dark:hover:from-emerald-500 dark:hover:to-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition-all active:scale-[0.98] cursor-pointer"
            >
              <LogIn size={16} />
              <span>Log In</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

