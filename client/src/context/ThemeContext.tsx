import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ThemeContext, type Theme } from "./useTheme";

const applyThemeToDOM = (theme: Theme) => {
    const root = document.documentElement;
    const body = document.body;

    if (theme === "dark") {
        root.classList.add("dark");
        body.classList.add("dark");
        root.style.colorScheme = "dark";
    } else {
        root.classList.remove("dark");
        body.classList.remove("dark");
        root.style.colorScheme = "light";
    }

    try {
        localStorage.setItem("findback_theme", theme);
    } catch {
        // ignore
    }
};

type ViewTransitionDoc = Document & {
    startViewTransition?: (callback: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
    };
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const transitionTimerRef = useRef<number | null>(null);
    const rafRef = useRef<number | null>(null);

    const [theme, setThemeState] = useState<Theme>(() => {
        try {
            const saved = localStorage.getItem("findback_theme");
            if (saved === "dark" || saved === "light") {
                return saved;
            }
        } catch {
            // ignore
        }
        return "light";
    });

    useEffect(() => {
        applyThemeToDOM(theme);
    }, [theme]);

    useEffect(() => {
        return () => {
            if (transitionTimerRef.current) {
                window.clearTimeout(transitionTimerRef.current);
            }
            if (rafRef.current) {
                window.cancelAnimationFrame(rafRef.current);
            }
            document.documentElement.classList.remove("theme-transitioning", "theme-wipe-snap");
        };
    }, []);

    const commitWithDirectionalWipe = (nextTheme: Theme) => {
        const root = document.documentElement;
        const doc = document as ViewTransitionDoc;
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (doc.startViewTransition && !prefersReducedMotion) {
            root.classList.remove("theme-transitioning");

            const transition = doc.startViewTransition(() => {
                // Disable CSS color transitions briefly so the new theme snapshot renders instantaneously
                root.classList.add("theme-wipe-snap");
                flushSync(() => {
                    setThemeState(nextTheme);
                });
                applyThemeToDOM(nextTheme);
                window.dispatchEvent(
                    new CustomEvent("theme_applied_sync", {
                        detail: { isDark: nextTheme === "dark" },
                    })
                );
            });

            transition.ready
                .then(() => {
                    root.classList.remove("theme-wipe-snap");

                    // Dark -> Light: Light Mode wipes diagonally from Top-Left -> Bottom-Right (0% -> 50% -> 100%)
                    // Light -> Dark: Dark Mode wipes diagonally from Bottom-Right -> Top-Left (exact reverse)
                    const clipPath =
                        nextTheme === "dark"
                            ? [
                                  "polygon(100% 100%, 100% 100%, 100% 100%)",
                                  "polygon(100% 100%, -100% 100%, 100% -100%)",
                              ]
                            : [
                                  "polygon(0% 0%, 0% 0%, 0% 0%)",
                                  "polygon(0% 0%, 200% 0%, 0% 200%)",
                              ];

                    root.animate(
                        { clipPath },
                        {
                            duration: 750,
                            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                            pseudoElement: "::view-transition-new(root)",
                            fill: "both",
                        }
                    );
                })
                .catch(() => {
                    root.classList.remove("theme-wipe-snap");
                });

            transition.finished
                .then(() => {
                    root.classList.remove("theme-wipe-snap");
                })
                .catch(() => {
                    root.classList.remove("theme-wipe-snap");
                });
            return;
        }

        // Fallback for browsers without View Transitions API or reduced motion
        if (transitionTimerRef.current) {
            window.clearTimeout(transitionTimerRef.current);
        }
        if (rafRef.current) {
            window.cancelAnimationFrame(rafRef.current);
        }

        root.classList.add("theme-transitioning");
        rafRef.current = window.requestAnimationFrame(() => {
            setThemeState(nextTheme);
            applyThemeToDOM(nextTheme);
            window.dispatchEvent(
                new CustomEvent("theme_applied_sync", {
                    detail: { isDark: nextTheme === "dark" },
                })
            );
            rafRef.current = null;
        });

        transitionTimerRef.current = window.setTimeout(() => {
            root.classList.remove("theme-transitioning");
            transitionTimerRef.current = null;
        }, 560);
    };

    const setTheme = (newTheme: Theme) => {
        if (newTheme === theme) return;
        commitWithDirectionalWipe(newTheme);
    };

    const toggleTheme = () => {
        const next: Theme = theme === "dark" ? "light" : "dark";
        commitWithDirectionalWipe(next);
    };

    return (
        <ThemeContext.Provider
            value={{
                theme,
                toggleTheme,
                setTheme,
                isDark: theme === "dark",
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
};
