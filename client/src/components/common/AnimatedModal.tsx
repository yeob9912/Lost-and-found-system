import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface AnimatedModalProps {
    isOpen: boolean;
    onClose: () => void;
    children: ReactNode;
    maxWidthClass?: string;
    ariaLabel?: string;
}

const EXIT_DURATION_MS = 240;

export default function AnimatedModal({
    isOpen,
    onClose,
    children,
    maxWidthClass = "max-w-3xl",
    ariaLabel = "Modal dialog",
}: AnimatedModalProps) {
    const [shouldRender, setShouldRender] = useState(isOpen);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setShouldRender(true);
            let raf2 = 0;
            const raf1 = requestAnimationFrame(() => {
                raf2 = requestAnimationFrame(() => {
                    setIsVisible(true);
                });
            });
            return () => {
                cancelAnimationFrame(raf1);
                cancelAnimationFrame(raf2);
            };
        } else {
            setIsVisible(false);
            const timer = window.setTimeout(() => {
                setShouldRender(false);
            }, EXIT_DURATION_MS);
            return () => window.clearTimeout(timer);
        }
    }, [isOpen]);

    useEffect(() => {
        if (!shouldRender) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [shouldRender, onClose]);

    if (!shouldRender || typeof document === "undefined") return null;

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            onClick={onClose}
            className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6 transition-all duration-300 ease-out ${
                isVisible
                    ? "bg-slate-950/65 dark:bg-black/75 backdrop-blur-sm opacity-100"
                    : "bg-slate-950/0 dark:bg-black/0 backdrop-blur-none opacity-0"
            }`}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className={`relative w-full ${maxWidthClass} my-auto transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isVisible
                        ? "opacity-100 translate-y-0 scale-100"
                        : "opacity-0 translate-y-5 scale-[0.96]"
                }`}
            >
                {children}
            </div>
        </div>,
        document.body
    );
}

