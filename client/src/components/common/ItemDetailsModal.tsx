import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    X,
    Tag,
    ClipboardList,
    Palette,
    FileText,
    MapPin,
    CalendarDays,
    ShieldCheck,
    Shield,
    Handshake,
    Info,
} from "lucide-react";
import { getCurrentUser, getToken } from "../../services/authService";
import { formatDisplayDate } from "./ItemDetails";
import AuthRequiredModal from "./AuthRequiredModal";

export interface ModalItem {
    id?: string | number;
    _id?: string;
    name: string;
    category: string;
    brand?: string;
    color?: string;
    description: string;
    location: string;
    date: string;
    image?: string;
    status: string;
}

interface ItemDetailsModalProps {
    item: ModalItem | null;
    onClose: () => void;
}

export default function ItemDetailsModal({ item, onClose }: ItemDetailsModalProps) {
    const navigate = useNavigate();
    const [showAuthModal, setShowAuthModal] = useState(false);

    useEffect(() => {
        if (!item) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !showAuthModal) {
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
    }, [item, onClose, showAuthModal]);

    if (!item) return null;

    const normalizedStatus = (item.status || "Lost").trim();
    const isClaimed = normalizedStatus.toLowerCase() === "claimed";
    const isFound = normalizedStatus.toLowerCase() === "found";

    const getStatusBadge = (status: string) => {
        switch (status.toLowerCase()) {
            case "found":
                return "bg-emerald-100/95 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-700/70";
            case "lost":
                return "bg-rose-100/95 dark:bg-rose-950/90 text-rose-800 dark:text-rose-300 border border-rose-300/70 dark:border-rose-700/70";
            case "claimed":
                return "bg-amber-100/95 dark:bg-amber-950/90 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/70";
            default:
                return "bg-gray-100/95 dark:bg-gray-800/90 text-gray-800 dark:text-gray-200 border border-gray-300/70 dark:border-gray-700";
        }
    };

    const handleAction = () => {
        const user = getCurrentUser();
        const token = getToken();
        const mode = normalizedStatus.toLowerCase() === "lost" ? "match" : "claim";

        if (!user || !token) {
            setShowAuthModal(true);
            return;
        }

        onClose();
        navigate("/claim", { state: { item, mode } });
    };

    const infoFields = [
        {
            icon: Tag,
            label: "Item Name",
            value: item.name,
        },
        {
            icon: ClipboardList,
            label: "Item Category",
            value: item.category || "General",
        },
        {
            icon: Tag,
            label: "Brand / Manufacturer",
            value: item.brand || "Unknown",
        },
        {
            icon: Palette,
            label: "Color",
            value: item.color || "Unknown",
        },
        {
            icon: MapPin,
            label: "Lost / Found Location",
            value: item.location || "Campus",
        },
        {
            icon: CalendarDays,
            label: "Lost / Found Date",
            value: formatDisplayDate(item.date),
        },
    ];

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 dark:bg-black/75 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
            style={{ animation: "fbModalBackdropIn 0.22s ease-out forwards" }}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="item-details-modal-title"
        >
            <style>{`
                @keyframes fbModalBackdropIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes fbModalCardIn {
                    from {
                        opacity: 0;
                        transform: translateY(16px) scale(0.96);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }
            `}</style>

            <div
                className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-emerald-900/15 dark:border-[#2A2D35] bg-white/95 dark:bg-[#14161D]/95 backdrop-blur-2xl shadow-[0_25px_70px_-15px_rgba(16,91,69,0.28)] dark:shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)] my-auto transition-colors"
                style={{ animation: "fbModalCardIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Top Decorative Emerald Accent Line */}
                <div className="h-1.5 w-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700" />

                {/* Header Image Banner */}
                <div className="relative h-52 sm:h-64 w-full overflow-hidden bg-emerald-50 dark:bg-[#0D0E12] group">
                    {item.image ? (
                        <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-emerald-300 dark:text-gray-700">
                            <Tag size={48} />
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/20" />

                    {/* Close Button */}
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close item details"
                        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 dark:bg-[#181A20]/90 text-gray-800 dark:text-gray-100 backdrop-blur-md border border-white/60 dark:border-[#2A2D35] shadow-lg transition-all duration-200 hover:bg-white dark:hover:bg-[#22252E] hover:scale-105 active:scale-95 cursor-pointer"
                    >
                        <X size={18} />
                    </button>

                    {/* Badges & Title Overlay */}
                    <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-sm backdrop-blur-md ${getStatusBadge(normalizedStatus)}`}>
                                    <ShieldCheck size={13} />
                                    {normalizedStatus}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-[#181A20]/90 px-3 py-1 text-xs font-semibold text-emerald-950 dark:text-emerald-300 border border-white/70 dark:border-[#2A2D35] backdrop-blur-md shadow-sm">
                                    {item.category}
                                </span>
                            </div>
                            <h2
                                id="item-details-modal-title"
                                className="text-xl sm:text-2xl font-extrabold text-white drop-shadow-md truncate"
                            >
                                {item.name}
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Scrollable Body */}
                <div className="max-h-[55vh] overflow-y-auto p-5 sm:p-7 space-y-4">
                    {/* Metadata Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {infoFields.map((field) => {
                            const Icon = field.icon;
                            return (
                                <div
                                    key={field.label}
                                    className="flex items-start gap-3 rounded-2xl border border-gray-200/75 dark:border-[#2A2D35] bg-[#F4F7F5] dark:bg-[#0D0E12]/75 p-3.5 transition-colors hover:border-emerald-500/40 dark:hover:border-emerald-500/40"
                                >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100/90 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 shadow-xs">
                                        <Icon size={17} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                            {field.label}
                                        </p>
                                        <p className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-white break-words">
                                            {field.value}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Item Status Card */}
                        <div className="flex items-start gap-3 rounded-2xl border border-gray-200/75 dark:border-[#2A2D35] bg-[#F4F7F5] dark:bg-[#0D0E12]/75 p-3.5 sm:col-span-2 transition-colors hover:border-emerald-500/40 dark:hover:border-emerald-500/40">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100/90 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 shadow-xs">
                                <ShieldCheck size={17} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Item Status
                                </p>
                                <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${getStatusBadge(normalizedStatus)}`}>
                                    {normalizedStatus}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="rounded-2xl border border-gray-200/75 dark:border-[#2A2D35] bg-[#F4F7F5] dark:bg-[#0D0E12]/75 p-4">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-400 mb-2">
                            <FileText size={15} />
                            <span>Description</span>
                        </div>
                        <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                            {item.description || "No additional description provided."}
                        </p>
                    </div>

                    {/* Privacy Notice */}
                    <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/90 dark:bg-emerald-950/35 p-3.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-950 dark:text-emerald-300">
                            <Shield size={15} className="shrink-0 text-emerald-700 dark:text-emerald-400" />
                            <span>Private Identifying Information</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                            Additional identifying details are kept private for ownership verification and are only accessible to authorized administrators.
                        </p>
                    </div>

                    {/* Status-Specific Notices */}
                    {normalizedStatus.toLowerCase() === "lost" && (
                        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200/80 dark:border-rose-900/40 bg-rose-50/90 dark:bg-rose-950/35 p-3.5 text-xs leading-relaxed text-rose-800 dark:text-rose-300">
                            <Info size={15} className="shrink-0 mt-0.5" />
                            <p>
                                This item has been reported as lost. You can check the found items section for possible matches.
                            </p>
                        </div>
                    )}

                    {isClaimed && (
                        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/80 dark:border-amber-900/40 bg-amber-50/90 dark:bg-amber-950/35 p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                            <Info size={15} className="shrink-0 mt-0.5" />
                            <p>
                                This item has already been claimed and is awaiting or has completed the recovery process.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-gray-200/75 dark:border-[#2A2D35] bg-[#F4F7F5]/90 dark:bg-[#0F1117] px-5 py-4 sm:px-7">
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex items-center justify-center rounded-xl border border-gray-300 dark:border-[#2A2D35] bg-white dark:bg-[#181A20] px-5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-[#22252E] active:scale-[0.98] cursor-pointer"
                    >
                        Close
                    </button>

                    {!isClaimed && (
                        <button
                            type="button"
                            onClick={handleAction}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 dark:bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-900/15 dark:shadow-black/30 transition-all duration-200 hover:bg-emerald-900 dark:hover:bg-emerald-500 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
                        >
                            <Handshake size={16} />
                            {isFound ? "Claim this item" : "Report Found Match"}
                        </button>
                    )}
                </div>
            </div>

            <AuthRequiredModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                actionLabel={isFound ? "claim this item" : "report a found match"}
            />
        </div>
    );
}
