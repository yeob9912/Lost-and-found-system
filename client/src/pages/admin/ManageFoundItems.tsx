import { useState, useEffect, useCallback } from "react";
import {
    Search,
    Eye,
    EyeOff,
    Globe,
    Check,
    X,
    RefreshCw,
    RotateCw,
    Shield,
    Trash2,
    ShieldAlert,
    CheckCircle2,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
    fetchAdminFoundItems,
    approveFoundItem,
    rejectFoundItem,
    confirmFoundReturn,
    deleteAdminFoundItem,
    toggleFoundVisibility,
} from "../../services/adminService";

interface FoundItem {
    _id: string;
    name: string;
    title?: string;
    description: string;
    category: string;
    brand?: string;
    color?: string;
    foundLocation?: string;
    storageLocation?: string;
    location?: string;
    foundDate?: string;
    date?: string;
    privateDetails?: string;
    finderContact?: string;
    rejectionReason?: string;
    returnNotes?: string;
    returnedAt?: string;
    returnedBy?: { fullName: string; email: string };
    returnedTo?: { fullName: string; email: string; studentId?: string };
    status?: "available" | "claimed" | "returned";
    approvalStatus: "pending" | "approved" | "rejected";
    claimCount?: number;
    isHidden?: boolean;
    reportedBy?: { fullName: string; email: string; studentId: string };
    createdAt: string;
    image?: string;
}

function StatusBadge({ approvalStatus, status }: { approvalStatus: string; status?: string }) {
    const displayStatus =
        status === "returned"
            ? "returned"
            : status === "claimed" && approvalStatus === "approved"
              ? "claimed"
              : approvalStatus;
    const styles: Record<string, string> = {
        pending: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
        approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
        claimed: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
        rejected: "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300",
        returned: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
    };
    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                styles[displayStatus] || "bg-slate-100 text-slate-600 dark:bg-[#2A2D35] dark:text-[#9CA3AF]"
            }`}
        >
            {displayStatus}
        </span>
    );
}

export default function ManageFoundItems() {
    const [items, setItems] = useState<FoundItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [actionMsg, setActionMsg] = useState("");
    const [rejectTarget, setRejectTarget] = useState<FoundItem | null>(null);
    const [rejectReason, setRejectReason] = useState("");
    const [returnTarget, setReturnTarget] = useState<FoundItem | null>(null);
    const [returnNotes, setReturnNotes] = useState("");
    const [deleteTarget, setDeleteTarget] = useState<FoundItem | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [viewItem, setViewItem] = useState<FoundItem | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params: Record<string, string> = {};
            if (statusFilter !== "all") params.approvalStatus = statusFilter;
            const data = await fetchAdminFoundItems(params);
            const list: FoundItem[] = data?.items || data?.foundItems || data?.data || [];
            setItems(list);
            setViewItem((prev) => (prev ? list.find((i) => i._id === prev._id) || null : null));
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "";
            if (!msg.toLowerCase().includes("access denied") && !msg.toLowerCase().includes("administrator")) {
                setError(msg || "Failed to load found items");
            }
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        load();
    }, [load]);

    const notify = (msg: string) => {
        setActionMsg(msg);
        setTimeout(() => setActionMsg(""), 3500);
    };

    const getItemName = (item: FoundItem) => item.name || item.title || "Untitled Item";

    const handleApprove = async (item: FoundItem) => {
        try {
            await approveFoundItem(item._id);
            notify(`"${getItemName(item)}" approved and published to Found Items registry.`);
            if (viewItem?._id === item._id) setViewItem(null);
            load();
        } catch (err: unknown) {
            notify(err instanceof Error ? err.message : "Action failed");
        }
    };

    const handleReject = async () => {
        if (!rejectTarget) return;
        const reason = rejectReason.trim() || "Submission rejected by administrator.";
        setSubmitting(true);
        try {
            await rejectFoundItem(rejectTarget._id, reason);
            notify(`"${getItemName(rejectTarget)}" rejected.`);
            if (viewItem?._id === rejectTarget._id) setViewItem(null);
            setRejectTarget(null);
            setRejectReason("");
            load();
        } catch (err: unknown) {
            notify(err instanceof Error ? err.message : "Action failed");
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmReturn = async () => {
        if (!returnTarget) return;
        setSubmitting(true);
        try {
            await confirmFoundReturn(returnTarget._id, {
                returnNotes: returnNotes.trim() || undefined,
            });
            notify(`"${getItemName(returnTarget)}" confirmed as Returned.`);
            if (viewItem?._id === returnTarget._id) setViewItem(null);
            setReturnTarget(null);
            setReturnNotes("");
            load();
        } catch (err: unknown) {
            notify(err instanceof Error ? err.message : "Action failed");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setSubmitting(true);
        try {
            await deleteAdminFoundItem(deleteTarget._id);
            notify(`"${getItemName(deleteTarget)}" permanently deleted.`);
            if (viewItem?._id === deleteTarget._id) setViewItem(null);
            setDeleteTarget(null);
            load();
        } catch (err: unknown) {
            notify(err instanceof Error ? err.message : "Failed to delete found item");
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggleVisibility = async (item: FoundItem) => {
        const nextHidden = !item.isHidden;
        try {
            await toggleFoundVisibility(item._id, nextHidden);
            notify(
                nextHidden
                    ? `"${getItemName(item)}" is now hidden from public pages.`
                    : `"${getItemName(item)}" is now visible on public pages.`
            );
            setViewItem((prev) => (prev?._id === item._id ? { ...prev, isHidden: nextHidden } : prev));
            load();
        } catch (err: unknown) {
            notify(err instanceof Error ? err.message : "Failed to update visibility");
        }
    };

    const filtered = items.filter((item) =>
        `${getItemName(item)} ${item.category} ${item.foundLocation || item.location || ""} ${item.reportedBy?.fullName || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <AdminLayout title="Found Items" subtitle="Inventory & Turn-ins">
            <div>
                <div className="fb-fade-up mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[#111827] dark:text-[#F3F4F6]">
                            Manage Found Items
                        </h1>
                        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                            Review, approve, reject, delete, and confirm returned status for found item submissions.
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
                    <div className="mb-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 px-4 py-3 text-sm font-medium text-emerald-800 dark:text-emerald-300">
                        ✓ {actionMsg}
                    </div>
                )}

                <div className="fb-fade-up fb-delay-1 mb-6 grid gap-4 sm:grid-cols-4">
                    {[
                        { label: "Total Found", value: items.length, color: "text-blue-600 dark:text-blue-400" },
                        { label: "Pending", value: items.filter((i) => i.approvalStatus === "pending").length, color: "text-amber-600 dark:text-amber-400" },
                        { label: "Approved", value: items.filter((i) => i.approvalStatus === "approved" && i.status !== "returned").length, color: "text-emerald-600 dark:text-emerald-400" },
                        { label: "Returned", value: items.filter((i) => i.status === "returned").length, color: "text-purple-600 dark:text-purple-400" },
                    ].map(({ label, value, color }) => (
                        <div key={label} className="glass-card rounded-2xl p-5 transition-all hover:-translate-y-0.5">
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">{label}</p>
                            <h2 className={`mt-2 text-2xl font-bold ${color}`}>{loading ? "—" : value}</h2>
                        </div>
                    ))}
                </div>

                <div className="fb-fade-up fb-delay-2 glass-panel overflow-hidden rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/30 transition-colors">
                    <div className="flex flex-col gap-3 border-b border-[#E2E8F0] dark:border-[#2A2D35] p-5 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="font-bold text-[#111827] dark:text-[#F3F4F6]">Found Item Submissions</h2>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] px-3 bg-slate-50 dark:bg-[#0D0E12]">
                                <Search size={16} className="text-[#6B7280] dark:text-[#9CA3AF]" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search submissions..."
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
                                <option value="approved" className="dark:bg-[#181A20]">Approved</option>
                                <option value="rejected" className="dark:bg-[#181A20]">Rejected</option>
                                <option value="returned" className="dark:bg-[#181A20]">Returned</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        {error ? (
                            <div className="p-10 text-center text-sm text-red-500">{error}</div>
                        ) : loading ? (
                            <div className="p-10 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                                Loading submissions…
                            </div>
                        ) : (
                            <table className="w-full min-w-[900px] text-left text-sm">
                                <thead className="bg-slate-50 dark:bg-[#0D0E12] text-xs uppercase text-[#6B7280] dark:text-[#9CA3AF] border-b border-[#E2E8F0] dark:border-[#2A2D35]">
                                    <tr>
                                        <th className="px-5 py-4">Item</th>
                                        <th className="px-5 py-4">Category</th>
                                        <th className="px-5 py-4">Turned in By</th>
                                        <th className="px-5 py-4">Date</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#2A2D35]">
                                    {filtered.map((item) => (
                                        <tr
                                            key={item._id}
                                            className="hover:bg-slate-50/70 dark:hover:bg-[#2A2D35]/30 transition-colors"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    {item.image && (
                                                        <img
                                                            src={item.image}
                                                            alt={getItemName(item)}
                                                            className="h-10 w-10 rounded-xl object-cover border border-[#E2E8F0] dark:border-[#2A2D35] shrink-0"
                                                        />
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-[#111827] dark:text-[#F3F4F6] truncate">
                                                            {getItemName(item)}
                                                        </p>
                                                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] line-clamp-1">
                                                            {item.description}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-[#6B7280] dark:text-[#9CA3AF]">
                                                {item.category || "—"}
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="font-medium text-[#111827] dark:text-[#F3F4F6]">
                                                    {item.reportedBy?.fullName || "Anonymous"}
                                                </p>
                                                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                                    {item.reportedBy?.studentId || ""}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 text-[#6B7280] dark:text-[#9CA3AF] text-xs">
                                                {new Date(item.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <StatusBadge approvalStatus={item.approvalStatus} status={item.status} />
                                                    {(item.claimCount ?? 0) > 0 && (
                                                        <span className="rounded-full bg-amber-100 dark:bg-amber-950/40 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                                                            {item.claimCount} Claimed
                                                        </span>
                                                    )}
                                                    {item.isHidden && (
                                                        <span className="rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                                            Hidden
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        title="View"
                                                        onClick={() => setViewItem(item)}
                                                        className="rounded-lg p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    {item.approvalStatus === "pending" && (
                                                        <>
                                                            <button
                                                                title="Approve"
                                                                onClick={() => handleApprove(item)}
                                                                className="rounded-lg p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                                                            >
                                                                <Check size={16} />
                                                            </button>
                                                            <button
                                                                title="Reject"
                                                                onClick={() => setRejectTarget(item)}
                                                                className="rounded-lg p-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </>
                                                    )}
                                                    {item.approvalStatus === "approved" && item.status !== "returned" && (
                                                        <button
                                                            title="Confirm Returned"
                                                            onClick={() => {
                                                                setReturnNotes("");
                                                                setReturnTarget(item);
                                                            }}
                                                            className="rounded-lg p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                                                        >
                                                            <RotateCw size={16} />
                                                        </button>
                                                    )}
                                                    <button
                                                        title={item.isHidden ? "Show on Public Page" : "Hide from Public Page"}
                                                        onClick={() => handleToggleVisibility(item)}
                                                        className={`rounded-lg p-2 transition-colors cursor-pointer ${
                                                            item.isHidden
                                                                ? "text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                                                                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#2A2D35]"
                                                        }`}
                                                    >
                                                        {item.isHidden ? <Globe size={16} /> : <EyeOff size={16} />}
                                                    </button>
                                                    <button
                                                        title="Delete Found Item"
                                                        onClick={() => setDeleteTarget(item)}
                                                        className="rounded-lg p-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-10 text-center text-[#6B7280] dark:text-[#9CA3AF]">
                                                No found item submissions found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* View Modal */}
                {viewItem && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-xs p-4 animate-in fade-in"
                        onClick={() => setViewItem(null)}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#181A20] border border-[#E2E8F0] dark:border-[#2A2D35] p-6 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
                        >
                            <div className="mb-4 flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
                                        {getItemName(viewItem)}
                                    </h2>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                        <StatusBadge approvalStatus={viewItem.approvalStatus} status={viewItem.status} />
                                        <span className="rounded-full bg-amber-100 dark:bg-amber-950/40 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                                            {viewItem.claimCount ?? 0} Claimed
                                        </span>
                                        {viewItem.isHidden && (
                                            <span className="rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                Hidden from Public
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => setViewItem(null)}
                                    className="rounded-lg p-1 text-[#6B7280] dark:text-[#9CA3AF] hover:bg-slate-100 dark:hover:bg-[#2A2D35] cursor-pointer"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                            {viewItem.image && (
                                <img
                                    src={viewItem.image}
                                    alt={getItemName(viewItem)}
                                    className="mb-4 w-full rounded-2xl object-cover h-48 border border-[#E2E8F0] dark:border-[#2A2D35]"
                                />
                            )}
                            <div className="space-y-3 text-sm">
                                {[
                                    ["Category", viewItem.category || "—"],
                                    ["Brand", viewItem.brand || "—"],
                                    ["Color", viewItem.color || "—"],
                                    ["Found Location", viewItem.foundLocation || viewItem.location || "—"],
                                    ["Storage Location", viewItem.storageLocation || "—"],
                                    [
                                        "Date Found",
                                        viewItem.foundDate || viewItem.date
                                            ? new Date(viewItem.foundDate || viewItem.date!).toLocaleDateString()
                                            : "—",
                                    ],
                                    ["Turned In By", viewItem.reportedBy?.fullName || "Anonymous"],
                                    ["Student ID", viewItem.reportedBy?.studentId || "—"],
                                    ["Email", viewItem.reportedBy?.email || "—"],
                                    ["Finder Contact", viewItem.finderContact || "—"],
                                    ["Submitted", new Date(viewItem.createdAt).toLocaleString()],
                                ].map(([k, v]) => (
                                    <div
                                        key={k}
                                        className="flex justify-between border-b border-[#E2E8F0] dark:border-[#2A2D35] pb-2 last:border-0"
                                    >
                                        <span className="text-[#6B7280] dark:text-[#9CA3AF]">{k}</span>
                                        <span className="font-medium text-[#111827] dark:text-[#F3F4F6] text-right max-w-[60%]">
                                            {v}
                                        </span>
                                    </div>
                                ))}
                                <div className="border-b border-[#E2E8F0] dark:border-[#2A2D35] pb-2">
                                    <p className="text-[#6B7280] dark:text-[#9CA3AF] mb-1">Description</p>
                                    <p className="text-[#111827] dark:text-[#F3F4F6] text-xs leading-5">
                                        {viewItem.description}
                                    </p>
                                </div>
                                {viewItem.privateDetails && (
                                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 p-3">
                                        <p className="text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5 mb-1">
                                            <Shield size={13} /> Private Verification Details (Admin Confidential)
                                        </p>
                                        <p className="text-emerald-900 dark:text-emerald-200 text-xs leading-5">
                                            {viewItem.privateDetails}
                                        </p>
                                    </div>
                                )}
                                {viewItem.status === "returned" && (
                                    <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/50 p-3 space-y-1 text-xs">
                                        <p className="font-bold text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
                                            <CheckCircle2 size={13} /> Return Accountability Record
                                        </p>
                                        {viewItem.returnedBy?.fullName && (
                                            <p className="text-blue-900 dark:text-blue-200">
                                                <strong>Confirmed By:</strong> {viewItem.returnedBy.fullName}
                                            </p>
                                        )}
                                        {viewItem.returnedTo?.fullName && (
                                            <p className="text-blue-900 dark:text-blue-200">
                                                <strong>Returned To:</strong> {viewItem.returnedTo.fullName}
                                            </p>
                                        )}
                                        {viewItem.returnedAt && (
                                            <p className="text-blue-900 dark:text-blue-200">
                                                <strong>Returned At:</strong>{" "}
                                                {new Date(viewItem.returnedAt).toLocaleString()}
                                            </p>
                                        )}
                                        {viewItem.returnNotes && (
                                            <p className="text-blue-900 dark:text-blue-200">
                                                <strong>Notes:</strong> {viewItem.returnNotes}
                                            </p>
                                        )}
                                    </div>
                                )}
                                {viewItem.rejectionReason && (
                                    <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 p-3">
                                        <p className="text-red-700 dark:text-red-300 text-xs font-bold mb-1">
                                            Rejection Reason
                                        </p>
                                        <p className="text-red-800 dark:text-red-200 text-xs leading-5">
                                            {viewItem.rejectionReason}
                                        </p>
                                    </div>
                                )}
                            </div>
                            <div className="mt-5 flex flex-wrap gap-2">
                                {viewItem.approvalStatus === "pending" && (
                                    <>
                                        <button
                                            onClick={() => handleApprove(viewItem)}
                                            className="btn-dynamic flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                                        >
                                            Approve
                                        </button>
                                        <button
                                            onClick={() => setRejectTarget(viewItem)}
                                            className="btn-dynamic flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 cursor-pointer"
                                        >
                                            Reject
                                        </button>
                                    </>
                                )}
                                {viewItem.approvalStatus === "approved" && viewItem.status !== "returned" && (
                                    <button
                                        onClick={() => {
                                            setReturnNotes("");
                                            setReturnTarget(viewItem);
                                        }}
                                        className="btn-dynamic flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
                                    >
                                        Confirm Returned
                                    </button>
                                )}
                                <button
                                    onClick={() => handleToggleVisibility(viewItem)}
                                    className="btn-dynamic rounded-xl bg-slate-100 dark:bg-[#2A2D35] px-4 py-2.5 text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] hover:bg-slate-200 dark:hover:bg-[#2A2D35]/80 cursor-pointer"
                                >
                                    {viewItem.isHidden ? "Show Publicly" : "Hide from Public"}
                                </button>
                                <button
                                    onClick={() => setDeleteTarget(viewItem)}
                                    className="btn-dynamic rounded-xl bg-red-100 dark:bg-red-950/40 px-4 py-2.5 text-sm font-semibold text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50 cursor-pointer"
                                >
                                    Delete
                                </button>
                                <button
                                    onClick={() => setViewItem(null)}
                                    className="flex-1 rounded-xl bg-slate-100 dark:bg-[#2A2D35] py-2.5 text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] hover:bg-slate-200 dark:hover:bg-[#2A2D35]/80 cursor-pointer"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Reject Modal */}
                {rejectTarget && (
                    <div
                        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-xs p-4 animate-in fade-in"
                        onClick={() => {
                            setRejectTarget(null);
                            setRejectReason("");
                        }}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#181A20] border border-[#E2E8F0] dark:border-[#2A2D35] p-6 shadow-2xl animate-in zoom-in-95 duration-200"
                        >
                            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6] mb-1">
                                Reject Submission
                            </h2>
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-4">
                                Provide a reason for rejecting{" "}
                                <strong>&quot;{getItemName(rejectTarget)}&quot;</strong>.
                            </p>
                            <textarea
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="Reason for rejection..."
                                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] bg-white dark:bg-[#0D0E12] px-4 py-3 text-sm text-[#111827] dark:text-[#F3F4F6] outline-none focus:border-red-400 resize-none"
                                rows={3}
                            />
                            <div className="mt-4 flex gap-3">
                                <button
                                    onClick={handleReject}
                                    disabled={submitting}
                                    className="btn-dynamic flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                                >
                                    {submitting ? "Rejecting..." : "Reject"}
                                </button>
                                <button
                                    onClick={() => {
                                        setRejectTarget(null);
                                        setRejectReason("");
                                    }}
                                    className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] py-2.5 text-sm font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:bg-slate-50 dark:hover:bg-[#2A2D35] cursor-pointer"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Confirm Return Modal (Admin-only accountability) */}
                {returnTarget && (
                    <div
                        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-xs p-4 animate-in fade-in"
                        onClick={() => setReturnTarget(null)}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#181A20] border border-[#E2E8F0] dark:border-[#2A2D35] p-6 shadow-2xl animate-in zoom-in-95 duration-200"
                        >
                            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                                <CheckCircle2 size={22} />
                            </div>
                            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
                                Confirm Item Returned?
                            </h2>
                            <p className="mt-1.5 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                                Confirm handover and set{" "}
                                <strong>&quot;{getItemName(returnTarget)}&quot;</strong> to{" "}
                                <strong>Returned</strong>. Your Administrator account and current
                                timestamp will be recorded.
                            </p>
                            <textarea
                                value={returnNotes}
                                onChange={(e) => setReturnNotes(e.target.value)}
                                placeholder="Optional handover verification notes (e.g., claimant student ID verified)..."
                                rows={3}
                                className="mt-4 w-full rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] bg-slate-50 dark:bg-[#0D0E12] px-4 py-3 text-sm text-[#111827] dark:text-[#F3F4F6] outline-none focus:border-blue-500 resize-none"
                            />
                            <div className="mt-5 flex gap-3">
                                <button
                                    onClick={handleConfirmReturn}
                                    disabled={submitting}
                                    className="btn-dynamic flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                                >
                                    {submitting ? "Confirming..." : "Confirm Returned"}
                                </button>
                                <button
                                    onClick={() => setReturnTarget(null)}
                                    className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] py-2.5 text-sm font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:bg-slate-50 dark:hover:bg-[#2A2D35] cursor-pointer"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {deleteTarget && (
                    <div
                        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-xs p-4 animate-in fade-in"
                        onClick={() => setDeleteTarget(null)}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#181A20] border border-[#E2E8F0] dark:border-[#2A2D35] p-6 shadow-2xl animate-in zoom-in-95 duration-200"
                        >
                            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400">
                                <ShieldAlert size={22} />
                            </div>
                            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
                                Permanently Delete Found Item?
                            </h2>
                            <p className="mt-1.5 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                                Are you sure you want to permanently remove{" "}
                                <strong className="text-[#111827] dark:text-[#F3F4F6]">
                                    &quot;{getItemName(deleteTarget)}&quot;
                                </strong>{" "}
                                from the database? Any linked claims for this item will also be removed.
                            </p>
                            <div className="mt-6 flex gap-3">
                                <button
                                    onClick={handleDelete}
                                    disabled={submitting}
                                    className="btn-dynamic flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                                >
                                    {submitting ? "Deleting..." : "Confirm Delete"}
                                </button>
                                <button
                                    onClick={() => setDeleteTarget(null)}
                                    className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] py-2.5 text-sm font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:bg-slate-50 dark:hover:bg-[#2A2D35] cursor-pointer"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
