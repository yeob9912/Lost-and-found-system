import { useState, useEffect, useCallback } from "react";
import {
    Search,
    Mail,
    MessageSquare,
    CheckCircle2,
    Clock,
    Trash2,
    Send,
    X,
    RefreshCw,
    Filter,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
    fetchContactMessages,
    replyToContactMessage,
    updateContactMessageStatus,
    deleteContactMessage,
} from "../../services/adminService";

interface ContactMsg {
    _id: string;
    sender?: { _id?: string; fullName?: string; email?: string; studentId?: string };
    fullName: string;
    email: string;
    subject: string;
    message: string;
    status: "New" | "In Progress" | "Replied" | "Resolved";
    adminReply?: string;
    repliedBy?: { fullName?: string };
    repliedAt?: string;
    createdAt: string;
}

export default function ContactMessages() {
    const [messages, setMessages] = useState<ContactMsg[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedMsg, setSelectedMsg] = useState<ContactMsg | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<ContactMsg | null>(null);
    const [replyText, setReplyText] = useState("");
    const [replyStatus, setReplyStatus] = useState<"Replied" | "Resolved">("Replied");
    const [sending, setSending] = useState(false);
    const [actionMsg, setActionMsg] = useState("");

    const loadMessages = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params: Record<string, string> = {};
            if (statusFilter !== "All") params.status = statusFilter;
            const data = await fetchContactMessages(params);
            const list: ContactMsg[] = data?.messages || [];
            setMessages(list);
            setSelectedMsg((prev) => (prev ? list.find((m) => m._id === prev._id) || prev : null));
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to load contact messages.");
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        loadMessages();
    }, [loadMessages]);

    const notify = (msg: string) => {
        setActionMsg(msg);
        setTimeout(() => setActionMsg(""), 3500);
    };

    const openReplyModal = (msg: ContactMsg) => {
        setSelectedMsg(msg);
        setReplyText(msg.adminReply || "");
        setReplyStatus(msg.status === "Resolved" ? "Resolved" : "Replied");
    };

    const handleSendReply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedMsg || !replyText.trim()) return;
        setSending(true);
        try {
            await replyToContactMessage(selectedMsg._id, replyText.trim(), replyStatus);
            notify(`Reply sent to ${selectedMsg.fullName}.`);
            setSelectedMsg(null);
            loadMessages();
        } catch (err: unknown) {
            notify(err instanceof Error ? err.message : "Failed to send reply.");
        } finally {
            setSending(false);
        }
    };

    const handleStatusChange = async (id: string, status: ContactMsg["status"]) => {
        try {
            await updateContactMessageStatus(id, status);
            notify(`Message marked as ${status}.`);
            loadMessages();
        } catch (err: unknown) {
            notify(err instanceof Error ? err.message : "Failed to update status.");
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteContactMessage(id);
            setConfirmDelete(null);
            if (selectedMsg?._id === id) setSelectedMsg(null);
            notify("Contact message deleted.");
            loadMessages();
        } catch (err: unknown) {
            notify(err instanceof Error ? err.message : "Failed to delete message.");
        }
    };

    const getStatusBadge = (status: ContactMsg["status"]) => {
        switch (status) {
            case "New":
                return "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300";
            case "In Progress":
                return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";
            case "Replied":
                return "bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300";
            case "Resolved":
                return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
        }
    };

    const filtered = messages.filter((m) =>
        `${m.fullName} ${m.email} ${m.subject} ${m.message}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const stats = {
        total: messages.length,
        unread: messages.filter((m) => m.status === "New").length,
        inProgress: messages.filter((m) => m.status === "In Progress").length,
        resolved: messages.filter((m) => ["Replied", "Resolved"].includes(m.status)).length,
    };

    return (
        <AdminLayout title="Contact Messages" subtitle="User Support & Inquiries">
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[#111827] dark:text-[#F3F4F6]">
                            Contact Messages
                        </h1>
                        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                            Read and respond directly to inquiries sent from the student Contact page.
                        </p>
                    </div>
                    <button
                        onClick={loadMessages}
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
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Total Inquiries</p>
                            <Mail className="text-blue-600 dark:text-blue-400" size={20} />
                        </div>
                        <h2 className="mt-3 text-2xl font-bold text-[#111827] dark:text-[#F3F4F6]">
                            {loading ? "—" : stats.total}
                        </h2>
                    </div>

                    <div className="glass-card rounded-2xl p-5 transition-all hover:-translate-y-0.5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">New Messages</p>
                            <MessageSquare className="text-sky-500 dark:text-sky-400" size={20} />
                        </div>
                        <h2 className="mt-3 text-2xl font-bold text-sky-600 dark:text-sky-400">
                            {loading ? "—" : stats.unread}
                        </h2>
                    </div>

                    <div className="glass-card rounded-2xl p-5 transition-all hover:-translate-y-0.5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">In Progress</p>
                            <Clock className="text-amber-500 dark:text-amber-400" size={20} />
                        </div>
                        <h2 className="mt-3 text-2xl font-bold text-amber-600 dark:text-amber-400">
                            {loading ? "—" : stats.inProgress}
                        </h2>
                    </div>

                    <div className="glass-card rounded-2xl p-5 transition-all hover:-translate-y-0.5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Replied / Resolved</p>
                            <CheckCircle2 className="text-emerald-600 dark:text-emerald-400" size={20} />
                        </div>
                        <h2 className="mt-3 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                            {loading ? "—" : stats.resolved}
                        </h2>
                    </div>
                </div>

                <div className="glass-panel overflow-hidden rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/30 transition-colors">
                    <div className="flex flex-col gap-3 border-b border-[#E2E8F0] dark:border-[#2A2D35] p-5 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="font-bold text-[#111827] dark:text-[#F3F4F6]">Inbox</h2>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] px-3 bg-slate-50 dark:bg-[#0D0E12]">
                                <Search size={16} className="text-[#6B7280] dark:text-[#9CA3AF]" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search sender, subject..."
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
                                    <option value="New" className="dark:bg-[#181A20]">New</option>
                                    <option value="In Progress" className="dark:bg-[#181A20]">In Progress</option>
                                    <option value="Replied" className="dark:bg-[#181A20]">Replied</option>
                                    <option value="Resolved" className="dark:bg-[#181A20]">Resolved</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        {error ? (
                            <div className="p-10 text-center text-sm text-red-500">{error}</div>
                        ) : loading ? (
                            <div className="p-10 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                                Loading contact messages...
                            </div>
                        ) : (
                            <table className="w-full min-w-[920px] text-left text-sm">
                                <thead className="bg-slate-50 dark:bg-[#0D0E12] text-xs uppercase text-[#6B7280] dark:text-[#9CA3AF] border-b border-[#E2E8F0] dark:border-[#2A2D35]">
                                    <tr>
                                        <th className="px-5 py-4">Sender</th>
                                        <th className="px-5 py-4">Subject &amp; Preview</th>
                                        <th className="px-5 py-4">Received</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#2A2D35]">
                                    {filtered.map((msg) => (
                                        <tr
                                            key={msg._id}
                                            className="hover:bg-slate-50/70 dark:hover:bg-[#2A2D35]/30 transition-colors"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                                                    {msg.fullName}
                                                </p>
                                                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                                    {msg.email}
                                                    {msg.sender?.studentId ? ` • ${msg.sender.studentId}` : ""}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 max-w-sm">
                                                <p className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                                                    {msg.subject}
                                                </p>
                                                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] line-clamp-1 mt-0.5">
                                                    {msg.message}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                                {new Date(msg.createdAt).toLocaleString()}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadge(msg.status)}`}>
                                                    {msg.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        title="View & Reply"
                                                        onClick={() => openReplyModal(msg)}
                                                        className="rounded-lg p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                                                    >
                                                        <Send size={16} />
                                                    </button>
                                                    {msg.status !== "Resolved" && (
                                                        <button
                                                            title="Mark Resolved"
                                                            onClick={() => handleStatusChange(msg._id, "Resolved")}
                                                            className="rounded-lg p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                                                        >
                                                            <CheckCircle2 size={16} />
                                                        </button>
                                                    )}
                                                    <button
                                                        title="Delete"
                                                        onClick={() => setConfirmDelete(msg)}
                                                        className="rounded-lg p-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="p-10 text-center text-[#6B7280] dark:text-[#9CA3AF]">
                                                No contact messages found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* View & Reply Modal */}
                {selectedMsg && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-xs p-4"
                        onClick={() => setSelectedMsg(null)}
                    >
                        <form
                            onSubmit={handleSendReply}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-[#181A20] border border-[#E2E8F0] dark:border-[#2A2D35] p-6 shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden"
                        >
                            <div className="mb-4 flex items-start justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
                                        {selectedMsg.subject}
                                    </h2>
                                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                                        From {selectedMsg.fullName} ({selectedMsg.email})
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedMsg(null)}
                                    className="rounded-lg p-1 text-[#6B7280] dark:text-[#9CA3AF] hover:bg-slate-100 dark:hover:bg-[#2A2D35] cursor-pointer"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="overflow-y-auto space-y-4 pr-1 text-sm">
                                <div className="rounded-xl bg-slate-50 dark:bg-[#0D0E12] border border-[#E2E8F0] dark:border-[#2A2D35] p-4">
                                    <p className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-1.5">
                                        User Message
                                    </p>
                                    <p className="text-sm text-[#111827] dark:text-[#F3F4F6] leading-relaxed whitespace-pre-wrap">
                                        {selectedMsg.message}
                                    </p>
                                    <p className="mt-2 text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                                        Received: {new Date(selectedMsg.createdAt).toLocaleString()}
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] mb-1.5">
                                        Admin Reply
                                    </label>
                                    <textarea
                                        rows={4}
                                        required
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder="Write a helpful response to this student..."
                                        className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] bg-slate-50 dark:bg-[#0D0E12] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F3F4F6] outline-none focus:border-emerald-500"
                                    />
                                    {!selectedMsg.sender && (
                                        <p className="mt-1.5 text-[11px] text-amber-600 dark:text-amber-400">
                                            Note: Sender submitted while logged out. Reply will be saved here for record-keeping; you can also email them at {selectedMsg.email}.
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-3">
                                    <label className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                                        Update Status:
                                    </label>
                                    <select
                                        value={replyStatus}
                                        onChange={(e) => setReplyStatus(e.target.value as "Replied" | "Resolved")}
                                        className="rounded-lg border border-[#E2E8F0] dark:border-[#2A2D35] bg-slate-50 dark:bg-[#0D0E12] px-3 py-1.5 text-xs text-[#111827] dark:text-[#F3F4F6] outline-none"
                                    >
                                        <option value="Replied">Replied</option>
                                        <option value="Resolved">Resolved</option>
                                    </select>
                                </div>
                            </div>

                            <div className="mt-5 pt-3 border-t border-[#E2E8F0] dark:border-[#2A2D35] flex gap-3">
                                <button
                                    type="submit"
                                    disabled={sending || !replyText.trim()}
                                    className="btn-dynamic flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-sm font-bold text-white disabled:opacity-60 cursor-pointer"
                                >
                                    <Send size={15} />
                                    <span>{sending ? "Sending..." : "Save & Send Reply"}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedMsg(null)}
                                    className="rounded-xl border border-[#E2E8F0] dark:border-[#2A2D35] px-5 py-2.5 text-sm font-semibold text-[#6B7280] dark:text-[#9CA3AF] cursor-pointer"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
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
                                Delete Contact Message?
                            </h3>
                            <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                                Are you sure you want to delete the message{" "}
                                <strong className="text-[#111827] dark:text-[#F3F4F6]">
                                    &quot;{confirmDelete.subject}&quot;
                                </strong>{" "}
                                from {confirmDelete.fullName}?
                            </p>
                            <div className="mt-6 flex gap-3">
                                <button
                                    onClick={() => handleDelete(confirmDelete._id)}
                                    className="btn-dynamic flex-1 rounded-xl bg-red-600 hover:bg-red-700 py-2.5 text-sm font-bold text-white cursor-pointer"
                                >
                                    Delete Message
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

