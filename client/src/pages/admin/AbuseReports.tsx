import { useState, useEffect, useCallback } from "react";
import {
    Search,
    Eye,
    Check,
    X,
    Flag,
    Trash2,
    Filter,
    AlertTriangle,
    UserX,
    ShieldCheck,
    RefreshCw,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
    fetchAbuseReports,
    updateAbuseReportStatus,
    deleteAbuseReport,
} from "../../services/adminService";

interface AbuseReport {
    _id: string;
    abuserName: string;
    reportedUser?: {
        fullName?: string;
        studentId?: string;
        email?: string;
    };
    reporter?: {
        fullName?: string;
        studentId?: string;
        email?: string;
    };
    targetType: string;
    targetId?: string;
    targetLabel: string;
    reason: string;
    details: string;
    status: "Pending" | "Under Review" | "Resolved" | "Dismissed";
    resolutionNote?: string;
    createdAt: string;
}

export default function AbuseReports() {
    const [reports, setReports] = useState<AbuseReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedReport, setSelectedReport] = useState<AbuseReport | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<AbuseReport | null>(null);
    const [actionMsg, setActionMsg] = useState("");

    const loadReports = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params: Record<string, string> = {};
            if (statusFilter !== "All") params.status = statusFilter;
            const data = await fetchAbuseReports(params);
            const list: AbuseReport[] = data?.reports || [];
            setReports(list);
            setSelectedReport((prev) =>
                prev ? list.find((r) => r._id === prev._id) || prev : null
            );
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to load abuse reports.");
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    const notify = (msg: string) => {
        setActionMsg(msg);
        setTimeout(() => setActionMsg(""), 3500);
    };

    const handleStatusChange = async (id: string, status: AbuseReport["status"]) => {
        try {
            await updateAbuseReportStatus(id, status);
            notify(`Report marked as ${status}.`);
            loadReports();
        } catch (err: unknown) {
            notify(err instanceof Error ? err.message : "Failed to update report status.");
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteAbuseReport(id);
            setConfirmDelete(null);
            if (selectedReport?._id === id) setSelectedReport(null);
            notify("Abuse report removed.");
            loadReports();
        } catch (err: unknown) {
            notify(err instanceof Error ? err.message : "Failed to delete abuse report.");
        }
    };

    const getStatusBadge = (status: AbuseReport["status"]) => {
        switch (status) {
            case "Pending":
                return "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300";
            case "Under Review":
                return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";
            case "Resolved":
                return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
            case "Dismissed":
                return "bg-slate-100 text-slate-600 dark:bg-[#2A2D35] dark:text-[#9CA3AF]";
        }
    };

    const filtered = reports.filter((r) => {
        const abuserName = r.reportedUser?.fullName || r.abuserName || "";
        const reporterName = r.reporter?.fullName || "";
        return `${abuserName} ${reporterName} ${r.targetLabel} ${r.reason}`
            .toLowerCase()
            .includes(search.toLowerCase());
    });

    const stats = {
        total: reports.length,
        pending: reports.filter((r) => r.status === "Pending").length,
        underReview: reports.filter((r) => r.status === "Under Review").length,
        resolved: reports.filter((r) => r.status === "Resolved").length,
    };

    return (
        <AdminLayout title="Abuse Reports" subtitle="Moderation & Safety">
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[#111827] dark:text-[#F3F4F6]">
                            Abuse Reports
                        </h1>
                        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                            Review flagged posts, dishonest claims, and policy violations across ASTU FindBack.
                        </p>
                    </div>
                    <button
                        onClick={loadReports}
                        className="btn-dynamic flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] bg-white dark:bg-[#181A20] px-4 py-2.5 text-sm font-medium text-[#6B7280] dark:text-[#9CA3AF] hover:bg-slate-50 dark:hover:bg-[#2A2D35] shadow-xs cursor-pointer"
                    >
                        <RefreshCw size={15} className={loading ? "animate-spin text-emerald-600" : ""} /> Refresh
                    </button>
                </div>

                {actionMsg && (
                    <div className="mb-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 px-4 py-3 text-sm font-medium text-emerald-800 dark:text-emerald-300">
                        ✓ {actionMsg}
                    </div>
                )}

                <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="glass-card rounded-2xl p-5 transition-all hover:-translate-y-0.5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Total Reports</p>
                            <Flag className="text-blue-600 dark:text-blue-400" size={20} />
                        </div>
                        <h2 className="mt-3 text-2xl font-bold text-[#111827] dark:text-[#F3F4F6]">
                            {loading ? "—" : stats.total}
                        </h2>
                    </div>

                    <div className="glass-card rounded-2xl p-5 transition-all hover:-translate-y-0.5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Pending</p>
                            <AlertTriangle className="text-red-500 dark:text-red-400" size={20} />
                        </div>
                        <h2 className="mt-3 text-2xl font-bold text-red-600 dark:text-red-400">
                            {loading ? "—" : stats.pending}
                        </h2>
                    </div>

                    <div className="glass-card rounded-2xl p-5 transition-all hover:-translate-y-0.5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Under Review</p>
                            <UserX className="text-amber-500 dark:text-amber-400" size={20} />
                        </div>
                        <h2 className="mt-3 text-2xl font-bold text-amber-600 dark:text-amber-400">
                            {loading ? "—" : stats.underReview}
                        </h2>
                    </div>

                    <div className="glass-card rounded-2xl p-5 transition-all hover:-translate-y-0.5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Resolved</p>
                            <ShieldCheck className="text-emerald-600 dark:text-emerald-400" size={20} />
                        </div>
                        <h2 className="mt-3 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                            {loading ? "—" : stats.resolved}
                        </h2>
                    </div>
                </div>

                <div className="glass-panel overflow-hidden rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/30 transition-colors">
                    <div className="flex flex-col gap-3 border-b border-[#E2E8F0] dark:border-[#2A2D35] p-5 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="font-bold text-[#111827] dark:text-[#F3F4F6]">Flagged Incidents</h2>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] px-3 bg-slate-50 dark:bg-[#0D0E12]">
                                <Search size={16} className="text-[#6B7280] dark:text-[#9CA3AF]" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search reports..."
                                    className="w-full bg-transparent py-2 text-sm text-[#111827] dark:text-[#F3F4F6] outline-none sm:w-52 placeholder:text-[#6B7280] dark:placeholder:text-[#9CA3AF]"
                                />
                            </div>
                            <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] px-3 bg-slate-50 dark:bg-[#0D0E12]">
                                <Filter size={15} className="text-[#6B7280] dark:text-[#9CA3AF]" />
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="bg-transparent py-2 text-sm text-[#111827] dark:text-[#F3F4F6] outline-none"
                                >
                                    <option value="All" className="dark:bg-[#181A20]">All Status</option>
                                    <option value="Pending" className="dark:bg-[#181A20]">Pending</option>
                                    <option value="Under Review" className="dark:bg-[#181A20]">Under Review</option>
                                    <option value="Resolved" className="dark:bg-[#181A20]">Resolved</option>
                                    <option value="Dismissed" className="dark:bg-[#181A20]">Dismissed</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        {error ? (
                            <div className="p-10 text-center text-sm text-red-500">{error}</div>
                        ) : loading ? (
                            <div className="p-10 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                                Loading abuse reports...
                            </div>
                        ) : (
                            <table className="w-full min-w-[920px] text-left text-sm">
                                <thead className="bg-slate-50 dark:bg-[#0D0E12] text-xs uppercase text-[#6B7280] dark:text-[#9CA3AF] border-b border-[#E2E8F0] dark:border-[#2A2D35]">
                                    <tr>
                                        <th className="px-5 py-4">Flagged User</th>
                                        <th className="px-5 py-4">Target Post</th>
                                        <th className="px-5 py-4">Reason</th>
                                        <th className="px-5 py-4">Reported By</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#2A2D35]">
                                    {filtered.map((report) => {
                                        const abuserName = report.reportedUser?.fullName || report.abuserName;
                                        return (
                                            <tr
                                                key={report._id}
                                                className="hover:bg-slate-50/70 dark:hover:bg-[#2A2D35]/30 transition-colors"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                                                        {abuserName}
                                                    </p>
                                                    {report.reportedUser?.studentId && (
                                                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                                            {report.reportedUser.studentId}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 text-[#111827] dark:text-[#F3F4F6] font-medium">
                                                    {report.targetLabel}
                                                </td>
                                                <td className="px-5 py-4 text-xs text-red-600 dark:text-red-400 font-semibold">
                                                    {report.reason}
                                                </td>
                                                <td className="px-5 py-4 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                                    <p className="font-medium text-[#111827] dark:text-[#F3F4F6]">
                                                        {report.reporter?.fullName || "Student"}
                                                    </p>
                                                    <p>{new Date(report.createdAt).toLocaleDateString()}</p>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadge(report.status)}`}>
                                                        {report.status}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            title="Inspect report"
                                                            onClick={() => setSelectedReport(report)}
                                                            className="rounded-lg p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                                                        >
                                                            <Eye size={16} />
                                                        </button>
                                                        {report.status !== "Resolved" && (
                                                            <button
                                                                title="Mark Resolved"
                                                                onClick={() => handleStatusChange(report._id, "Resolved")}
                                                                className="rounded-lg p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                                                            >
                                                                <Check size={16} />
                                                            </button>
                                                        )}
                                                        {report.status !== "Dismissed" && (
                                                            <button
                                                                title="Dismiss"
                                                                onClick={() => handleStatusChange(report._id, "Dismissed")}
                                                                className="rounded-lg p-2 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        )}
                                                        <button
                                                            title="Delete"
                                                            onClick={() => setConfirmDelete(report)}
                                                            className="rounded-lg p-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-10 text-center text-[#6B7280] dark:text-[#9CA3AF]">
                                                No abuse reports found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* Details Modal */}
                {selectedReport && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-xs p-4"
                        onClick={() => setSelectedReport(null)}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#181A20] border border-[#E2E8F0] dark:border-[#2A2D35] p-6 shadow-2xl animate-in zoom-in-95 duration-200"
                        >
                            <div className="mb-4 flex items-start justify-between">
                                <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
                                    Abuse Report Details
                                </h2>
                                <button
                                    onClick={() => setSelectedReport(null)}
                                    className="rounded-lg p-1 text-[#6B7280] dark:text-[#9CA3AF] hover:bg-slate-100 dark:hover:bg-[#2A2D35] cursor-pointer"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                            <div className="space-y-3 text-sm">
                                {[
                                    ["Flagged User", selectedReport.reportedUser?.fullName || selectedReport.abuserName],
                                    ["Target", selectedReport.targetLabel],
                                    ["Reason", selectedReport.reason],
                                    ["Reported By", selectedReport.reporter?.fullName || "Student"],
                                    ["Reporter Email", selectedReport.reporter?.email || "—"],
                                    ["Submitted", new Date(selectedReport.createdAt).toLocaleString()],
                                    ["Status", selectedReport.status],
                                ].map(([k, v]) => (
                                    <div key={k} className="flex justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#2A2D35] pb-2">
                                        <span className="text-[#6B7280] dark:text-[#9CA3AF]">{k}</span>
                                        <span className="font-medium text-[#111827] dark:text-[#F3F4F6] text-right">{v}</span>
                                    </div>
                                ))}
                                <div>
                                    <p className="text-[#6B7280] dark:text-[#9CA3AF] mb-1">Report Details</p>
                                    <p className="rounded-xl bg-slate-50 dark:bg-[#0D0E12] border border-[#E2E8F0] dark:border-[#2A2D35] p-3 text-xs leading-5 text-[#111827] dark:text-[#F3F4F6]">
                                        {selectedReport.details}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-5 flex flex-wrap gap-2">
                                <button
                                    onClick={() => handleStatusChange(selectedReport._id, "Under Review")}
                                    className="btn-dynamic flex-1 rounded-xl bg-amber-600 hover:bg-amber-700 py-2.5 text-xs font-bold text-white cursor-pointer"
                                >
                                    Mark Under Review
                                </button>
                                <button
                                    onClick={() => handleStatusChange(selectedReport._id, "Resolved")}
                                    className="btn-dynamic flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-xs font-bold text-white cursor-pointer"
                                >
                                    Resolve
                                </button>
                                <button
                                    onClick={() => handleStatusChange(selectedReport._id, "Dismissed")}
                                    className="btn-dynamic flex-1 rounded-xl bg-slate-600 hover:bg-slate-700 py-2.5 text-xs font-bold text-white cursor-pointer"
                                >
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {confirmDelete && (
                    <div
                        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-xs p-4"
                        onClick={() => setConfirmDelete(null)}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#181A20] border border-[#E2E8F0] dark:border-[#2A2D35] p-6 shadow-2xl"
                        >
                            <h3 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
                                Delete Abuse Report?
                            </h3>
                            <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                                Are you sure you want to permanently remove the abuse report for{" "}
                                <strong className="text-[#111827] dark:text-[#F3F4F6]">
                                    {confirmDelete.targetLabel}
                                </strong>
                                ?
                            </p>
                            <div className="mt-6 flex gap-3">
                                <button
                                    onClick={() => handleDelete(confirmDelete._id)}
                                    className="btn-dynamic flex-1 rounded-xl bg-red-600 hover:bg-red-700 py-2.5 text-sm font-bold text-white cursor-pointer"
                                >
                                    Delete Report
                                </button>
                                <button
                                    onClick={() => setConfirmDelete(null)}
                                    className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] py-2.5 text-sm font-semibold text-[#6B7280] dark:text-[#9CA3AF] cursor-pointer"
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
