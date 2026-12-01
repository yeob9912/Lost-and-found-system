import { useState } from "react";
import { ShieldAlert, X, Send, CheckCircle2 } from "lucide-react";
import { submitAbuseReport } from "../../services/abuseReportService";

interface ReportAbuseModalProps {
    isOpen: boolean;
    onClose: () => void;
    targetType: "LostItem" | "FoundItem" | "Claim" | "User" | "Other";
    targetId?: string;
    targetLabel: string;
    abuserName?: string;
}

const PRESET_REASONS = [
    "Suspicious / Fake Post",
    "Misleading Item Description or Photo",
    "Spam / Duplicate Listing",
    "Inappropriate or Offensive Content",
    "Fraudulent / False Ownership Attempt",
    "Other",
];

export default function ReportAbuseModal({
    isOpen,
    onClose,
    targetType,
    targetId,
    targetLabel,
    abuserName,
}: ReportAbuseModalProps) {
    const [reason, setReason] = useState(PRESET_REASONS[0]);
    const [details, setDetails] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (!details.trim()) {
            setError("Please describe why this listing violates platform guidelines.");
            return;
        }
        setSubmitting(true);
        try {
            await submitAbuseReport({
                targetType,
                targetId,
                targetLabel,
                abuserName,
                reason,
                details: details.trim(),
            });
            setSuccess(true);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to submit abuse report.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = () => {
        setSuccess(false);
        setError("");
        setDetails("");
        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 animate-in fade-in"
            onClick={handleClose}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-3xl bg-white dark:bg-[#141A29] border border-gray-200 dark:border-slate-700/60 p-6 shadow-2xl animate-in zoom-in-95 duration-200"
            >
                <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400">
                            <ShieldAlert size={20} />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-gray-900 dark:text-white">
                                Report Abuse / Suspicious Post
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-1">
                                {targetLabel}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                {success ? (
                    <div className="py-4 text-center space-y-3">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 size={28} />
                        </div>
                        <h4 className="text-base font-bold text-gray-900 dark:text-white">
                            Report Submitted
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed">
                            Thank you for helping keep ASTU FindBack safe. Campus administrators have been notified and will review this report.
                        </p>
                        <button
                            type="button"
                            onClick={handleClose}
                            className="btn-dynamic mt-2 w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-sm font-bold text-white cursor-pointer"
                        >
                            Done
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1.5">
                                Reason
                            </label>
                            <select
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-[#0D1321] px-3.5 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-red-500"
                            >
                                {PRESET_REASONS.map((r) => (
                                    <option key={r} value={r}>
                                        {r}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1.5">
                                Details *
                            </label>
                            <textarea
                                rows={4}
                                required
                                value={details}
                                onChange={(e) => setDetails(e.target.value)}
                                placeholder="Explain why this listing or user behavior seems suspicious or abusive..."
                                className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-[#0D1321] px-3.5 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-red-500"
                            />
                        </div>

                        <div className="flex gap-2.5 pt-1">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="btn-dynamic flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 py-2.5 text-sm font-bold text-white disabled:opacity-60 cursor-pointer"
                            >
                                <Send size={15} />
                                <span>{submitting ? "Submitting..." : "Submit Report"}</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-xl border border-gray-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-white/5 cursor-pointer"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

