import { useState, useEffect, useCallback } from "react";
import {
    Search,
    Eye,
    Check,
    X,
    MessageSquare,
    RefreshCw,
    CheckCheck,
    AlertTriangle,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
    fetchAdminClaims,
    approveClaim,
    rejectClaim,
    requestVerification,
    completeClaim,
} from "../../services/adminService";

interface EvidenceFile {
    url: string;
    publicId: string;
}

interface VerificationMsg {
    _id?: string;
    senderRole: "admin" | "user";
    message: string;
    attachments?: EvidenceFile[];
    createdAt: string;
}

interface Claim {
    _id: string;
    claimType?: "claim" | "match";
    foundItem?: { _id?: string; name?: string; category?: string; foundLocation?: string; image?: string };
    lostItem?: { _id?: string; name?: string; category?: string; location?: string; image?: string };
    claimedBy?: { fullName: string; email: string; studentId: string; phone?: string };
    explanation?: string;
    contactPhone?: string;
    incidentLocation?: string;
    incidentDate?: string;
    ownershipEvidence?: EvidenceFile[];
    verificationMessages?: VerificationMsg[];
    rejectionReason?: string;
    returnNotes?: string;
    status:
        | "pending"
        | "verification_requested"
        | "response_submitted"
        | "approved"
        | "rejected"
        | "completed";
    createdAt: string;
}

function StatusBadge({ status }: { status: string }) {
    const labels: Record<string, string> = {
        pending: "Pending",
        verification_requested: "Verification Req.",
        response_submitted: "Response Received",
        approved: "Approved",
        rejected: "Rejected",
        completed: "Completed",
    };
    const styles: Record<string, string> = {
        pending: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
        verification_requested: "bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300",
        response_submitted: "bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
        approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
        rejected: "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300",
        completed: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
    };
    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                styles[status] || "bg-slate-100 text-slate-600 dark:bg-[#2A2D35] dark:text-[#9CA3AF]"
            }`}
        >
            {labels[status] || status}
        </span>
    );
}

const getClaimTarget = (claim: Claim) => {
    const isMatch = claim.claimType === "match" || (!claim.foundItem && Boolean(claim.lostItem));
    const itemName = isMatch
        ? claim.lostItem?.name || "Unknown Lost Item"
        : claim.foundItem?.name || "Unknown Found Item";
    return { isMatch, itemName };
};

export default function ManageClaims() {
    const [claims, setClaims] = useState<Claim[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [actionMsg, setActionMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [viewClaim, setViewClaim] = useState<Claim | null>(null);

    // Input modal for Verification Request / Rejection / Completion Notes
    const [promptModal, setPromptModal] = useState<{
        mode: "verify" | "reject" | "complete";
        claim: Claim;
    } | null>(null);
    const [promptText, setPromptText] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params: Record<string, string> = {};
            if (statusFilter !== "all") params.status = statusFilter;
            const data = await fetchAdminClaims(params);
            const list: Claim[] = data?.claims || data?.data || [];
            setClaims(list);
            setViewClaim((prev) => (prev ? list.find((c) => c._id === prev._id) || prev : null));
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "";
            if (!msg.toLowerCase().includes("access denied") && !msg.toLowerCase().includes("administrator")) {
                setError(msg || "Failed to load claims");
            }
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        load();
    }, [load]);

    const notify = (type: "success" | "error", text: string) => {
        setActionMsg({ type, text });
        setTimeout(() => setActionMsg(null), 4000);
    };

    const runApprove = async (claim: Claim) => {
        try {
            const res = await approveClaim(claim._id);
            notify("success", res?.message || "Claim approved.");
            load();
        } catch (err: unknown) {
            notify("error", err instanceof Error ? err.message : "Failed to approve claim.");
        }
    };

    const openPrompt = (mode: "verify" | "reject" | "complete", claim: Claim) => {
        setPromptText("");
        setPromptModal({ mode, claim });
    };

    const handlePromptSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!promptModal) return;
        const { mode, claim } = promptModal;

        if ((mode === "verify" || mode === "reject") && !promptText.trim()) {
            notify("error", mode === "verify" ? "Verification instructions are required." : "Rejection reason is required.");
            return;
        }

        setSubmitting(true);
        try {
            if (mode === "verify") {
                await requestVerification(claim._id, promptText.trim());
                notify("success", "Verification request sent to claimant.");
            } else if (mode === "reject") {
                await rejectClaim(claim._id, promptText.trim());
                notify("success", "Claim rejected and claimant notified.");
            } else {
                await completeClaim(claim._id, promptText.trim() || undefined);
                notify("success", "Physical handover completed.");
            }
            setPromptModal(null);
            setPromptText("");
            load();
        } catch (err: unknown) {
            notify("error", err instanceof Error ? err.message : "Action failed.");
        } finally {
            setSubmitting(false);
        }
    };

    const filtered = claims.filter((c) => {
        const { itemName } = getClaimTarget(c);
        return `${itemName} ${c.claimedBy?.fullName || ""} ${c.claimedBy?.studentId || ""}`
            .toLowerCase()
            .includes(search.toLowerCase());
    });

    return (
        <AdminLayout title="Claims" subtitle="Ownership Verification">
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[#111827] dark:text-[#F3F4F6]">
                            Manage Claims &amp; Match Reports
                        </h1>
                        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                            Review ownership claims, found-match reports, and verification responses.
                        </p>
                    </div>
                    <button
                        onClick={load}
                        className="btn-dynamic flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] bg-white dark:bg-[#181A20] px-4 py-2.5 text-sm font-medium text-[#6B7280] dark:text-[#9CA3AF] hover:bg-slate-50 dark:hover:bg-[#2A2D35] transition-colors shadow-xs cursor-pointer"
                    >
                        <RefreshCw size={15} className={loading ? "animate-spin text-emerald-600" : ""} /> Refresh
                    </button>
                </div>

                {actionMsg && (
                    <div
                        className={`mb-5 rounded-2xl border px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                            actionMsg.type === "success"
                                ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300"
                                : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/50 text-red-800 dark:text-red-300"
                        }`}
                    >
                        {actionMsg.type === "error" && <AlertTriangle size={16} />}
                        <span>{actionMsg.type === "success" ? `✓ ${actionMsg.text}` : actionMsg.text}</span>
                    </div>
                )}

                <div className="mb-6 grid gap-4 sm:grid-cols-4">
                    {[
                        { label: "Total Submissions", value: claims.length, color: "text-blue-600 dark:text-blue-400" },
                        { label: "Pending Review", value: claims.filter((c) => c.status === "pending").length, color: "text-amber-600 dark:text-amber-400" },
                        {
                            label: "Verification Flow",
                            value: claims.filter((c) =>
                                ["verification_requested", "response_submitted"].includes(c.status)
                            ).length,
                            color: "text-purple-600 dark:text-purple-400",
                        },
                        {
                            label: "Approved / Handed Over",
                            value: claims.filter((c) => ["approved", "completed"].includes(c.status)).length,
                            color: "text-emerald-600 dark:text-emerald-400",
                        },
                    ].map(({ label, value, color }) => (
                        <div key={label} className="glass-card rounded-2xl p-5 transition-all hover:-translate-y-0.5">
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">{label}</p>
                            <h2 className={`mt-2 text-2xl font-bold ${color}`}>{loading ? "—" : value}</h2>
                        </div>
                    ))}
                </div>

                <div className="glass-panel overflow-hidden rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/30 transition-colors">
                    <div className="flex flex-col gap-3 border-b border-[#E2E8F0] dark:border-[#2A2D35] p-5 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="font-bold text-[#111827] dark:text-[#F3F4F6]">Claim &amp; Match Requests</h2>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] px-3 bg-slate-50 dark:bg-[#0D0E12]">
                                <Search size={16} className="text-[#6B7280] dark:text-[#9CA3AF]" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search claims..."
                                    className="w-full bg-transparent py-2 text-sm text-[#111827] dark:text-[#F3F4F6] outline-none sm:w-48 placeholder:text-[#6B7280] dark:placeholder:text-[#9CA3AF]"
                                />
                            </div>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] px-3 py-2 text-sm outline-none bg-slate-50 dark:bg-[#0D0E12] text-[#111827] dark:text-[#F3F4F6]"
                            >
                                <option value="all" className="dark:bg-[#181A20]">All Status</option>
                                <option value="pending" className="dark:bg-[#181A20]">Pending</option>
                                <option value="verification_requested" className="dark:bg-[#181A20]">Verification Requested</option>
                                <option value="response_submitted" className="dark:bg-[#181A20]">Response Submitted</option>
                                <option value="approved" className="dark:bg-[#181A20]">Approved</option>
                                <option value="rejected" className="dark:bg-[#181A20]">Rejected</option>
                                <option value="completed" className="dark:bg-[#181A20]">Completed</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        {error ? (
                            <div className="p-10 text-center text-sm text-red-500">{error}</div>
                        ) : loading ? (
                            <div className="p-10 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">Loading claims…</div>
                        ) : (
                            <table className="w-full min-w-[920px] text-left text-sm">
                                <thead className="bg-slate-50 dark:bg-[#0D0E12] text-xs uppercase text-[#6B7280] dark:text-[#9CA3AF] border-b border-[#E2E8F0] dark:border-[#2A2D35]">
                                    <tr>
                                        <th className="px-5 py-4">Item</th>
                                        <th className="px-5 py-4">Type</th>
                                        <th className="px-5 py-4">Claimant / Finder</th>
                                        <th className="px-5 py-4">Date</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#2A2D35]">
                                    {filtered.map((claim) => {
                                        const { isMatch, itemName } = getClaimTarget(claim);
                                        const canVerify = ["pending", "response_submitted"].includes(claim.status);
                                        const canDecide = [
                                            "pending",
                                            "verification_requested",
                                            "response_submitted",
                                        ].includes(claim.status);
                                        return (
                                            <tr key={claim._id} className="hover:bg-slate-50/70 dark:hover:bg-[#2A2D35]/30 transition-colors">
                                                <td className="px-5 py-4 font-semibold text-[#111827] dark:text-[#F3F4F6]">
                                                    {itemName}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                            isMatch
                                                                ? "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                                                                : "bg-slate-100 text-slate-700 dark:bg-[#2A2D35] dark:text-[#D1D5DB]"
                                                        }`}
                                                    >
                                                        {isMatch ? "Found Match" : "Item Claim"}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-[#111827] dark:text-[#F3F4F6]">
                                                        {claim.claimedBy?.fullName || "Unknown"}
                                                    </p>
                                                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                                        {claim.claimedBy?.studentId || claim.claimedBy?.email || ""}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4 text-[#6B7280] dark:text-[#9CA3AF] text-xs">
                                                    {new Date(claim.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <StatusBadge status={claim.status} />
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            title="View details"
                                                            onClick={() => setViewClaim(claim)}
                                                            className="rounded-lg p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                                                        >
                                                            <Eye size={16} />
                                                        </button>
                                                        {canVerify && (
                                                            <button
                                                                title="Request verification"
                                                                onClick={() => openPrompt("verify", claim)}
                                                                className="rounded-lg p-2 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors cursor-pointer"
                                                            >
                                                                <MessageSquare size={16} />
                                                            </button>
                                                        )}
                                                        {canDecide && (
                                                            <>
                                                                <button
                                                                    title="Approve"
                                                                    onClick={() => runApprove(claim)}
                                                                    className="rounded-lg p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                                                                >
                                                                    <Check size={16} />
                                                                </button>
                                                                <button
                                                                    title="Reject"
                                                                    onClick={() => openPrompt("reject", claim)}
                                                                    className="rounded-lg p-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                                                                >
                                                                    <X size={16} />
                                                                </button>
                                                            </>
                                                        )}
                                                        {claim.status === "approved" && (
                                                            <button
                                                                title="Confirm physical handover"
                                                                onClick={() => openPrompt("complete", claim)}
                                                                className="rounded-lg p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                                                            >
                                                                <CheckCheck size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-10 text-center text-[#6B7280] dark:text-[#9CA3AF]">
                                                No claims or match reports found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* View Modal */}
                {viewClaim && (() => {
                    const { isMatch, itemName } = getClaimTarget(viewClaim);
                    const canVerify = ["pending", "response_submitted"].includes(viewClaim.status);
                    const canDecide = [
                        "pending",
                        "verification_requested",
                        "response_submitted",
                    ].includes(viewClaim.status);
                    return (
                        <div
                            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-xs p-4 animate-in fade-in"
                            onClick={() => setViewClaim(null)}
                        >
                            <div
                                className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-[#181A20] border border-[#E2E8F0] dark:border-[#2A2D35] p-6 shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="mb-4 flex items-start justify-between">
                                    <div>
                                        <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
                                            {isMatch ? "Match Report Details" : "Claim Details"}
                                        </h2>
                                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                            Ref #{viewClaim._id.slice(-6).toUpperCase()}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setViewClaim(null)}
                                        className="rounded-lg p-1 text-[#6B7280] dark:text-[#9CA3AF] hover:bg-slate-100 dark:hover:bg-[#2A2D35] cursor-pointer"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>

                                <div className="overflow-y-auto space-y-3 text-sm pr-1">
                                    {[
                                        ["Item", itemName],
                                        ["Submission Type", isMatch ? "Found Match Report" : "Ownership Claim"],
                                        ["Claimant", viewClaim.claimedBy?.fullName || "Unknown"],
                                        ["Student ID", viewClaim.claimedBy?.studentId || "—"],
                                        ["Phone", viewClaim.contactPhone || viewClaim.claimedBy?.phone || "—"],
                                        ["Email", viewClaim.claimedBy?.email || "—"],
                                        ["Location Mentioned", viewClaim.incidentLocation || "—"],
                                        ["Submitted", new Date(viewClaim.createdAt).toLocaleString()],
                                    ].map(([k, v]) => (
                                        <div
                                            key={k}
                                            className="flex justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#2A2D35] pb-2 last:border-0"
                                        >
                                            <span className="text-[#6B7280] dark:text-[#9CA3AF]">{k}</span>
                                            <span className="font-medium text-[#111827] dark:text-[#F3F4F6] text-right">
                                                {v}
                                            </span>
                                        </div>
                                    ))}

                                    <div className="flex justify-between items-center border-b border-[#E2E8F0] dark:border-[#2A2D35] pb-2">
                                        <span className="text-[#6B7280] dark:text-[#9CA3AF]">Status</span>
                                        <StatusBadge status={viewClaim.status} />
                                    </div>

                                    {viewClaim.explanation && (
                                        <div>
                                            <p className="text-[#6B7280] dark:text-[#9CA3AF] mb-1">
                                                Claimant Explanation
                                            </p>
                                            <p className="text-[#111827] dark:text-[#F3F4F6] text-xs leading-5 bg-slate-50 dark:bg-[#0D0E12] border border-[#E2E8F0] dark:border-[#2A2D35] rounded-xl p-3">
                                                {viewClaim.explanation}
                                            </p>
                                        </div>
                                    )}

                                    {viewClaim.ownershipEvidence && viewClaim.ownershipEvidence.length > 0 && (
                                        <div>
                                            <p className="text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                                                Ownership Proof / Evidence Photos
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {viewClaim.ownershipEvidence.map((ev, i) => (
                                                    <a
                                                        key={i}
                                                        href={ev.url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="block h-24 w-28 overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35]"
                                                    >
                                                        <img
                                                            src={ev.url}
                                                            alt={`Proof ${i + 1}`}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {viewClaim.verificationMessages &&
                                        viewClaim.verificationMessages.length > 0 && (
                                            <div>
                                                <p className="text-[#6B7280] dark:text-[#9CA3AF] mb-1">
                                                    Verification Thread
                                                </p>
                                                <div className="space-y-2 max-h-40 overflow-y-auto">
                                                    {viewClaim.verificationMessages.map((msg, i) => (
                                                        <div
                                                            key={msg._id || i}
                                                            className="rounded-xl p-2.5 text-xs border border-[#E2E8F0] dark:border-[#2A2D35] bg-slate-50 dark:bg-[#0D0E12]"
                                                        >
                                                            <p className="font-bold text-[#111827] dark:text-[#F3F4F6]">
                                                                {msg.senderRole === "admin" ? "Admin" : "Claimant"}{" "}
                                                                <span className="font-normal text-[#6B7280]">
                                                                    • {new Date(msg.createdAt).toLocaleString()}
                                                                </span>
                                                            </p>
                                                            <p className="mt-1 text-[#4B5563] dark:text-[#D1D5DB]">
                                                                {msg.message}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                    {viewClaim.rejectionReason && (
                                        <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 p-3 text-xs text-red-700 dark:text-red-300">
                                            <strong>Rejection Reason:</strong> {viewClaim.rejectionReason}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-5 pt-3 border-t border-[#E2E8F0] dark:border-[#2A2D35] flex flex-wrap gap-2">
                                    {canVerify && (
                                        <button
                                            onClick={() => openPrompt("verify", viewClaim)}
                                            className="btn-dynamic flex-1 rounded-xl bg-purple-600 hover:bg-purple-700 py-2.5 px-3 text-xs font-bold text-white cursor-pointer"
                                        >
                                            Request Verification
                                        </button>
                                    )}
                                    {canDecide && (
                                        <>
                                            <button
                                                onClick={() => runApprove(viewClaim)}
                                                className="btn-dynamic flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 px-3 text-xs font-bold text-white cursor-pointer"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => openPrompt("reject", viewClaim)}
                                                className="btn-dynamic flex-1 rounded-xl bg-red-600 hover:bg-red-700 py-2.5 px-3 text-xs font-bold text-white cursor-pointer"
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}
                                    {viewClaim.status === "approved" && (
                                        <button
                                            onClick={() => openPrompt("complete", viewClaim)}
                                            className="btn-dynamic flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 py-2.5 px-3 text-xs font-bold text-white cursor-pointer"
                                        >
                                            Confirm Handover
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setViewClaim(null)}
                                        className="rounded-xl bg-slate-100 dark:bg-[#2A2D35] px-5 py-2.5 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:bg-slate-200 dark:hover:bg-[#2A2D35]/80 transition-colors cursor-pointer"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })()}

                {/* Reason / Message Prompt Modal */}
                {promptModal && (
                    <div
                        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-xs p-4"
                        onClick={() => setPromptModal(null)}
                    >
                        <form
                            onSubmit={handlePromptSubmit}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#181A20] border border-[#E2E8F0] dark:border-[#2A2D35] p-6 shadow-2xl animate-in zoom-in-95 duration-200"
                        >
                            <h3 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
                                {promptModal.mode === "verify"
                                    ? "Request Additional Verification"
                                    : promptModal.mode === "reject"
                                      ? "Reject Submission"
                                      : "Confirm Physical Handover"}
                            </h3>
                            <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                {promptModal.mode === "verify"
                                    ? "Ask the student for specific identifying details, receipts, or photos."
                                    : promptModal.mode === "reject"
                                      ? "Provide a clear reason for rejecting this claim or match report."
                                      : "Optionally add handover notes (e.g., ID verified at security desk)."}
                            </p>

                            <textarea
                                rows={4}
                                required={promptModal.mode !== "complete"}
                                value={promptText}
                                onChange={(e) => setPromptText(e.target.value)}
                                placeholder={
                                    promptModal.mode === "verify"
                                        ? "e.g., Please upload a photo of your student ID alongside the device receipt or state the lock-screen wallpaper."
                                        : promptModal.mode === "reject"
                                          ? "e.g., Serial number and distinguishing marks did not match the item in custody."
                                          : "Optional return notes..."
                                }
                                className="mt-4 w-full rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] bg-slate-50 dark:bg-[#0D0E12] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F3F4F6] outline-none focus:border-emerald-500"
                            />

                            <div className="mt-5 flex gap-3">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className={`btn-dynamic flex-1 rounded-xl py-2.5 text-sm font-bold text-white cursor-pointer disabled:opacity-60 ${
                                        promptModal.mode === "reject"
                                            ? "bg-red-600 hover:bg-red-700"
                                            : promptModal.mode === "verify"
                                              ? "bg-purple-600 hover:bg-purple-700"
                                              : "bg-blue-600 hover:bg-blue-700"
                                    }`}
                                >
                                    {submitting ? "Processing..." : "Confirm"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPromptModal(null)}
                                    className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] py-2.5 text-sm font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:bg-slate-50 dark:hover:bg-[#2A2D35] cursor-pointer"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
