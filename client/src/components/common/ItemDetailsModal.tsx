import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
    X,
    Tag,
    Palette,
    FileText,
    MapPin,
    CalendarDays,
    User,
    Lightbulb,
    Flag,
    Handshake,
    ShieldAlert,
} from "lucide-react";
import { getCurrentUser, getToken } from "../../services/authService";
import { formatDisplayDate } from "./ItemDetails";
import AuthRequiredModal from "./AuthRequiredModal";
import ReportAbuseModal from "./ReportAbuseModal";

export interface ModalItem {
    id?: string | number;
    _id?: string;
    itemType?: "found" | "lost";
    claimCount?: number;
    name: string;
    category: string;
    brand?: string;
    color?: string;
    description: string;
    location: string;
    date: string;
    image?: string;
    status: string;
    reportedBy?: string | { fullName?: string; name?: string };
}

interface ItemDetailsModalProps {
    item: ModalItem | null;
    onClose: () => void;
}

const EXIT_DURATION_MS = 240;

export default function ItemDetailsModal({ item, onClose }: ItemDetailsModalProps) {
    const navigate = useNavigate();
    const [activeItem, setActiveItem] = useState<ModalItem | null>(item);
    const [isVisible, setIsVisible] = useState(false);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [authActionLabel, setAuthActionLabel] = useState("claim this item");
    const [showAbuseModal, setShowAbuseModal] = useState(false);

    useEffect(() => {
        if (item) {
            setActiveItem(item);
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
                setActiveItem(null);
                setShowAuthModal(false);
                setShowAbuseModal(false);
            }, EXIT_DURATION_MS);
            return () => window.clearTimeout(timer);
        }
    }, [item]);

    const requestClose = () => {
        setIsVisible(false);
        window.setTimeout(() => {
            onClose();
        }, EXIT_DURATION_MS);
    };

    useEffect(() => {
        if (!activeItem) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !showAuthModal && !showAbuseModal) {
                requestClose();
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [activeItem, showAuthModal, showAbuseModal]);

    if (!activeItem || typeof document === "undefined") return null;

    const normalizedStatus = (activeItem.status || "Lost").trim().toLowerCase();
    const isFound = activeItem.itemType
        ? activeItem.itemType === "found"
        : ["found", "available", "claimed"].includes(normalizedStatus);
    const isReturned = normalizedStatus === "returned";
    const claimCount = Number(activeItem.claimCount ?? 0);

    const reporterName =
        typeof activeItem.reportedBy === "string"
            ? activeItem.reportedBy
            : activeItem.reportedBy?.fullName || activeItem.reportedBy?.name || "ASTU Student";

    const handleAction = () => {
        const user = getCurrentUser();
        const token = getToken();
        const mode = isFound ? "claim" : "match";

        if (!user || !token) {
            setAuthActionLabel(isFound ? "claim this item" : "report a match");
            setShowAuthModal(true);
            return;
        }

        onClose();
        navigate("/claim", { state: { item: activeItem, mode } });
    };

    const handleReportAbuse = () => {
        const user = getCurrentUser();
        const token = getToken();
        if (!user || !token) {
            setAuthActionLabel("report abuse on this listing");
            setShowAuthModal(true);
            return;
        }
        setShowAbuseModal(true);
    };

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="item-details-modal-title"
            onClick={requestClose}
            className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6 transition-all duration-300 ease-out ${
                isVisible
                    ? "bg-slate-950/65 dark:bg-black/75 backdrop-blur-sm opacity-100"
                    : "bg-slate-950/0 dark:bg-black/0 backdrop-blur-none opacity-0"
            }`}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className={`relative w-full max-w-3xl my-auto overflow-hidden rounded-[24px] border border-gray-200/90 dark:border-slate-700/60 bg-white dark:bg-[#0F172A] shadow-2xl dark:shadow-[0_25px_70px_-15px_rgba(0,0,0,0.9)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isVisible
                        ? "opacity-100 translate-y-0 scale-100"
                        : "opacity-0 translate-y-5 scale-[0.96]"
                }`}
            >
                {/* Top-Right Close X Icon */}
                <button
                    type="button"
                    onClick={requestClose}
                    aria-label="Close item details"
                    className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-700 dark:hover:text-white transition-all duration-200 cursor-pointer"
                >
                    <X size={20} />
                </button>

                <div className="p-5 sm:p-7">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-7 items-start">
                        {/* Left Column: Prominent Item Image (No thumbnails below) */}
                        <div className="md:col-span-5">
                            <div className="group relative aspect-[4/4.2] w-full overflow-hidden rounded-2xl border border-gray-200/80 dark:border-slate-700/60 bg-gray-100 dark:bg-slate-900 shadow-lg">
                                {activeItem.image ? (
                                    <img
                                        src={activeItem.image}
                                        alt={activeItem.name}
                                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center text-gray-300 dark:text-slate-600">
                                        <Tag size={48} />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Complete Item Details (No Approved status pill) */}
                        <div className="md:col-span-7 flex flex-col">
                            <div className="pr-8 flex flex-wrap items-center gap-2.5">
                                <h2
                                    id="item-details-modal-title"
                                    className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-gray-900 dark:text-white leading-tight"
                                >
                                    {activeItem.name}
                                </h2>
                                {claimCount > 0 && (
                                    <span className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 px-3 py-0.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                                        {claimCount} Claimed
                                    </span>
                                )}
                                {isReturned && (
                                    <span className="inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 px-3 py-0.5 text-xs font-bold text-blue-800 dark:text-blue-300">
                                        Returned
                                    </span>
                                )}
                            </div>

                            {/* Key-Value Details Grid */}
                            <div className="mt-5 space-y-3 text-sm">
                                <div className="grid grid-cols-[125px_1fr] sm:grid-cols-[135px_1fr] items-center gap-3">
                                    <span className="flex items-center gap-2.5 text-gray-500 dark:text-slate-400 font-medium">
                                        <Tag size={15} className="shrink-0 text-gray-400 dark:text-slate-400" />
                                        Category
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-slate-100 capitalize">
                                        {activeItem.category || "General"}
                                    </span>
                                </div>

                                {activeItem.brand && activeItem.brand !== "Unknown" && (
                                    <div className="grid grid-cols-[125px_1fr] sm:grid-cols-[135px_1fr] items-center gap-3">
                                        <span className="flex items-center gap-2.5 text-gray-500 dark:text-slate-400 font-medium">
                                            <Tag size={15} className="shrink-0 text-gray-400 dark:text-slate-400" />
                                            Brand
                                        </span>
                                        <span className="font-semibold text-gray-900 dark:text-slate-100">
                                            {activeItem.brand}
                                        </span>
                                    </div>
                                )}

                                {activeItem.color && activeItem.color !== "Unknown" && activeItem.color !== "Unspecified" && (
                                    <div className="grid grid-cols-[125px_1fr] sm:grid-cols-[135px_1fr] items-center gap-3">
                                        <span className="flex items-center gap-2.5 text-gray-500 dark:text-slate-400 font-medium">
                                            <Palette size={15} className="shrink-0 text-gray-400 dark:text-slate-400" />
                                            Color
                                        </span>
                                        <span className="font-semibold text-gray-900 dark:text-slate-100">
                                            {activeItem.color}
                                        </span>
                                    </div>
                                )}

                                <div className="grid grid-cols-[125px_1fr] sm:grid-cols-[135px_1fr] items-center gap-3">
                                    <span className="flex items-center gap-2.5 text-gray-500 dark:text-slate-400 font-medium">
                                        <MapPin size={15} className="shrink-0 text-gray-400 dark:text-slate-400" />
                                        {isFound ? "Found Location" : "Lost Location"}
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-slate-100">
                                        {activeItem.location || "Campus"}
                                    </span>
                                </div>

                                <div className="grid grid-cols-[125px_1fr] sm:grid-cols-[135px_1fr] items-center gap-3">
                                    <span className="flex items-center gap-2.5 text-gray-500 dark:text-slate-400 font-medium">
                                        <CalendarDays size={15} className="shrink-0 text-gray-400 dark:text-slate-400" />
                                        {isFound ? "Found Date" : "Lost Date"}
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-slate-100">
                                        {formatDisplayDate(activeItem.date)}
                                    </span>
                                </div>

                                <div className="grid grid-cols-[125px_1fr] sm:grid-cols-[135px_1fr] items-start gap-3 pt-1">
                                    <span className="flex items-center gap-2.5 text-gray-500 dark:text-slate-400 font-medium pt-2">
                                        <FileText size={15} className="shrink-0 text-gray-400 dark:text-slate-400" />
                                        Description
                                    </span>
                                    <div className="border-t border-gray-200 dark:border-slate-700/70 pt-2 text-gray-700 dark:text-slate-200 leading-relaxed">
                                        {activeItem.description || "No additional description provided."}
                                    </div>
                                </div>

                                <div className="grid grid-cols-[125px_1fr] sm:grid-cols-[135px_1fr] items-center gap-3">
                                    <span className="flex items-center gap-2.5 text-gray-500 dark:text-slate-400 font-medium">
                                        <User size={15} className="shrink-0 text-gray-400 dark:text-slate-400" />
                                        Reported By
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-slate-100">
                                        {reporterName}
                                    </span>
                                </div>
                            </div>

                            {/* Callout Box */}
                            <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-blue-200/80 dark:border-slate-700/70 bg-blue-50/70 dark:bg-[#162038]/85 px-4 py-3.5">
                                <Lightbulb size={20} className="shrink-0 text-amber-500 dark:text-amber-400" />
                                <p className="text-xs sm:text-sm font-medium text-blue-900 dark:text-sky-300 leading-snug">
                                    {isReturned
                                        ? "This item has been returned to its rightful owner."
                                        : isFound && claimCount > 0
                                          ? `${claimCount} Claimed — this item currently has ${claimCount} submitted claim request${claimCount > 1 ? "s" : ""} under review. You may still submit a claim if it belongs to you.`
                                          : isFound
                                            ? "If this item belongs to you, please claim this item."
                                            : "If you have found this item, please report a match."}
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-6 flex flex-wrap items-center gap-3">
                                {!isReturned && (
                                    <button
                                        type="button"
                                        onClick={handleAction}
                                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1D63FF] hover:bg-[#1554E6] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
                                    >
                                        {isFound ? <Handshake size={16} /> : <Flag size={16} />}
                                        <span>{isFound ? "Claim This Item" : "Report a Match"}</span>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={handleReportAbuse}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/40 px-4 py-2.5 text-xs sm:text-sm font-semibold text-red-700 dark:text-red-300 transition-all duration-200 active:scale-[0.98] cursor-pointer"
                                >
                                    <ShieldAlert size={15} />
                                    <span>Report Abuse</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={requestClose}
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 dark:border-slate-500/70 bg-transparent hover:bg-gray-100 dark:hover:bg-white/10 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-white transition-all duration-200 active:scale-[0.98] cursor-pointer"
                                >
                                    <X size={16} />
                                    <span>Close</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <AuthRequiredModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                actionLabel={authActionLabel}
            />

            <ReportAbuseModal
                isOpen={showAbuseModal}
                onClose={() => setShowAbuseModal(false)}
                targetType={isFound ? "FoundItem" : "LostItem"}
                targetId={String(activeItem._id || activeItem.id || "")}
                targetLabel={`${isFound ? "Found" : "Lost"} Item Post: ${activeItem.name}`}
                abuserName={reporterName}
            />
        </div>,
        document.body
    );
}
