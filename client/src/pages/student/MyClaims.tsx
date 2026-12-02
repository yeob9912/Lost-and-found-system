import { useState, useEffect, useCallback } from "react";
import {
    Search,
    Filter,
    Clock,
    CheckCircle2,
    XCircle,
    Eye,
    CalendarDays,
    MapPin,
    Package,
    FileText,
    MessageSquare,
    Send,
    UploadCloud,
    RefreshCw,
    CheckCheck,
    AlertTriangle,
    X,
} from "lucide-react";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import { getMyClaims, replyToClaim, type BackendClaim } from "../../services/claimService";

const PLACEHOLDER_IMAGE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='280' viewBox='0 0 400 280'%3E%3Crect width='400' height='280' fill='%231e293b'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2394a3b8' font-family='sans-serif' font-size='18'%3ENo Image%3C/text%3E%3C/svg%3E";

type FilterStatus =
    | "All"
    | "pending"
    | "verification_requested"
    | "response_submitted"
    | "approved"
    | "rejected"
    | "completed";

const StatusBadge = ({ status }: { status: BackendClaim["status"] }) => {
    const map: Record<BackendClaim["status"], { label: string; style: string; icon: JSX.Element }> = {
        pending: {
            label: "Pending Review",
            style: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/50",
            icon: <Clock size={14} />,
        },
        verification_requested: {
            label: "Verification Requested",
            style: "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/50",
            icon: <MessageSquare size={14} />,
        },
        response_submitted: {
            label: "Response Submitted",
            style: "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/50",
            icon: <Send size={14} />,
        },
        approved: {
            label: "Approved",
            style: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50",
            icon: <CheckCircle2 size={14} />,
        },
        rejected: {
            label: "Rejected",
            style: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/50",
            icon: <XCircle size={14} />,
        },
        completed: {
            label: "Completed & Returned",
            style: "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/50",
            icon: <CheckCheck size={14} />,
        },
    };

    const current = map[status] || map.pending;

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${current.style}`}
        >
            {current.icon}
            {current.label}
        </span>
    );
};

const getItemMeta = (claim: BackendClaim) => {
    const isMatch = claim.claimType === "match" || (!claim.foundItem && Boolean(claim.lostItem));
    const item = isMatch ? claim.lostItem : claim.foundItem;
    const location = isMatch
        ? claim.incidentLocation || claim.lostItem?.location || "Campus"
        : claim.foundItem?.foundLocation || claim.incidentLocation || "Campus";

    return {
        isMatch,
        name: item?.name || "Unknown Item",
        category: item?.category || "General",
        description: item?.description || "No item description available.",
        image: item?.image || PLACEHOLDER_IMAGE,
        location,
    };
};

const MyClaims = () => {
    const [claims, setClaims] = useState<BackendClaim[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeFilter, setActiveFilter] = useState<FilterStatus>("All");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedClaim, setSelectedClaim] = useState<BackendClaim | null>(null);

    // Reply to verification state
    const [replyMessage, setReplyMessage] = useState("");
    const [replyFile, setReplyFile] = useState<File | null>(null);
    const [replying, setReplying] = useState(false);
    const [replyError, setReplyError] = useState("");
    const [replySuccess, setReplySuccess] = useState("");

    const loadClaims = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const list = await getMyClaims();
            setClaims(list);
            setSelectedClaim((prev) =>
                prev ? list.find((c) => c._id === prev._id) || prev : null
            );
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to load claims.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadClaims();
    }, [loadClaims]);

    const totalClaims = claims.length;
    const pendingClaims = claims.filter((c) =>
        ["pending", "verification_requested", "response_submitted"].includes(c.status)
    ).length;
    const approvedClaims = claims.filter((c) =>
        ["approved", "completed"].includes(c.status)
    ).length;
    const rejectedClaims = claims.filter((c) => c.status === "rejected").length;

    const filteredClaims = claims.filter((claim) => {
        const meta = getItemMeta(claim);
        const matchesStatus = activeFilter === "All" || claim.status === activeFilter;
        const matchesSearch =
            meta.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            meta.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            meta.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
            claim.explanation.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const handleReplySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClaim) return;
        setReplyError("");
        setReplySuccess("");

        if (!replyMessage.trim() && !replyFile) {
            setReplyError("Please enter a response message or attach supporting evidence.");
            return;
        }

        setReplying(true);
        try {
            await replyToClaim(
                selectedClaim._id,
                replyMessage,
                replyFile ? [replyFile] : []
            );
            setReplyMessage("");
            setReplyFile(null);
            setReplySuccess("Your verification response was sent to administration.");
            await loadClaims();
        } catch (err: unknown) {
            setReplyError(err instanceof Error ? err.message : "Failed to submit reply.");
        } finally {
            setReplying(false);
        }
    };

    const openDetails = (claim: BackendClaim) => {
        setSelectedClaim(claim);
        setReplyMessage("");
        setReplyFile(null);
        setReplyError("");
        setReplySuccess("");
    };

    return (
        <div className="min-h-screen bg-[#F4F6F0]/85 dark:bg-[#0D0E12]/85 text-[#111827] dark:text-[#F3F4F6] relative z-10 transition-colors flex flex-col justify-between">
            <Navbar />
            <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-10 flex-1">
                {/* Page Heading */}
                <div className="fb-fade-up mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#E2EBDF] dark:bg-emerald-950/60 flex items-center justify-center">
                            <FileText className="text-[#2D5A46] dark:text-emerald-400" size={23} />
                        </div>

                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-[#1A362B] dark:text-[#F3F4F6]">
                                My Claims &amp; Matches
                            </h1>
                            <p className="text-sm text-[#718276] dark:text-[#9CA3AF] mt-1">
                                Track your ownership claims and found-item match reports in real time.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={loadClaims}
                        className="btn-dynamic inline-flex items-center gap-2 rounded-xl border border-[#E2E9DF] dark:border-[#2A2D35] bg-white dark:bg-[#181A20] px-4 py-2.5 text-sm font-semibold text-[#1A362B] dark:text-[#F3F4F6] shadow-xs cursor-pointer"
                    >
                        <RefreshCw size={15} className={loading ? "animate-spin text-emerald-500" : ""} />
                        <span>Refresh</span>
                    </button>
                </div>

                {/* Statistics Cards */}
                <div className="fb-fade-up fb-delay-1 grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="glass-card rounded-2xl p-5 shadow-sm transition hover:-translate-y-0.5">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-[#718276] dark:text-[#9CA3AF] font-medium">
                                Total Submissions
                            </span>
                            <div className="w-9 h-9 rounded-lg bg-[#E9F0E6] dark:bg-emerald-950/60 flex items-center justify-center">
                                <FileText size={19} className="text-[#2D5A46] dark:text-emerald-400" />
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold text-[#1A362B] dark:text-[#F3F4F6]">
                            {loading ? "—" : totalClaims}
                        </h2>
                    </div>

                    <div className="glass-card rounded-2xl p-5 shadow-sm transition hover:-translate-y-0.5">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-[#718276] dark:text-[#9CA3AF] font-medium">
                                Active / Pending
                            </span>
                            <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center">
                                <Clock size={19} className="text-amber-600 dark:text-amber-400" />
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold text-[#1A362B] dark:text-[#F3F4F6]">
                            {loading ? "—" : pendingClaims}
                        </h2>
                    </div>

                    <div className="glass-card rounded-2xl p-5 shadow-sm transition hover:-translate-y-0.5">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-[#718276] dark:text-[#9CA3AF] font-medium">
                                Approved / Returned
                            </span>
                            <div className="w-9 h-9 rounded-lg bg-green-50 dark:bg-emerald-950/40 flex items-center justify-center">
                                <CheckCircle2 size={19} className="text-green-600 dark:text-emerald-400" />
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold text-[#1A362B] dark:text-[#F3F4F6]">
                            {loading ? "—" : approvedClaims}
                        </h2>
                    </div>

                    <div className="glass-card rounded-2xl p-5 shadow-sm transition hover:-translate-y-0.5">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-[#718276] dark:text-[#9CA3AF] font-medium">
                                Rejected
                            </span>
                            <div className="w-9 h-9 rounded-lg bg-red-50 dark:bg-red-950/40 flex items-center justify-center">
                                <XCircle size={19} className="text-red-600 dark:text-red-400" />
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold text-[#1A362B] dark:text-[#F3F4F6]">
                            {loading ? "—" : rejectedClaims}
                        </h2>
                    </div>
                </div>

                {error && (
                    <div className="mb-6 rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                        <AlertTriangle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Claims Section */}
                <div className="fb-fade-up fb-delay-2 glass-panel rounded-2xl shadow-xl overflow-hidden">
                    {/* Search and Filters */}
                    <div className="p-5 sm:p-6 border-b border-[#EDF0EA] dark:border-[#2A2D35]">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-bold text-[#1A362B] dark:text-[#F3F4F6]">
                                    Submitted Claims &amp; Match Reports
                                </h2>
                                <p className="text-sm text-[#849187] dark:text-[#9CA3AF] mt-1">
                                    Check status updates or respond if campus security asks for additional proof.
                                </p>
                            </div>

                            <div className="relative w-full lg:w-80">
                                <Search
                                    size={19}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#849187] dark:text-[#9CA3AF]"
                                />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search your claims..."
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E2E9DF] dark:border-[#2A2D35] bg-[#FAFBF8] dark:bg-[#181A20] text-sm text-[#1A362B] dark:text-[#F3F4F6] placeholder:text-[#A0AAA0] dark:placeholder:text-[#6B7280] outline-none focus:border-[#2D5A46] dark:focus:border-emerald-500 focus:ring-2 focus:ring-[#2D5A46]/10 transition"
                                />
                            </div>
                        </div>

                        {/* Filter Buttons */}
                        <div className="flex items-center gap-2 flex-wrap mt-6">
                            <Filter size={17} className="text-[#718276] dark:text-[#9CA3AF]" />
                            {(
                                [
                                    { key: "All", label: "All" },
                                    { key: "pending", label: "Pending" },
                                    { key: "verification_requested", label: "Needs Info" },
                                    { key: "approved", label: "Approved" },
                                    { key: "completed", label: "Completed" },
                                    { key: "rejected", label: "Rejected" },
                                ] as const
                            ).map((filter) => (
                                <button
                                    key={filter.key}
                                    onClick={() => setActiveFilter(filter.key)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                                        activeFilter === filter.key
                                            ? "bg-[#2D5A46] dark:bg-emerald-600 text-white shadow-sm"
                                            : "bg-[#F4F6F0] dark:bg-[#181A20] text-[#718276] dark:text-[#9CA3AF] hover:bg-[#E9F0E6] dark:hover:bg-[#2A2D35] hover:text-[#2D5A46] dark:hover:text-emerald-400"
                                    }`}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Claims List */}
                    <div className="p-5 sm:p-6">
                        {loading ? (
                            <div className="py-16 text-center text-sm text-[#718276] dark:text-[#9CA3AF]">
                                Loading your claims...
                            </div>
                        ) : filteredClaims.length > 0 ? (
                            <div className="space-y-4">
                                {filteredClaims.map((claim) => {
                                    const meta = getItemMeta(claim);
                                    return (
                                        <div
                                            key={claim._id}
                                            className="border border-[#E9EEE6] dark:border-[#2A2D35] bg-white/50 dark:bg-[#181A20]/60 rounded-2xl p-4 hover:border-[#B9CDBB] dark:hover:border-emerald-600/50 hover:shadow-sm transition-all"
                                        >
                                            <div className="flex flex-col sm:flex-row gap-4">
                                                <img
                                                    src={meta.image}
                                                    alt={meta.name}
                                                    className="w-full sm:w-36 h-44 sm:h-32 object-cover rounded-xl bg-[#F4F6F0] dark:bg-[#22242B]"
                                                />

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                                        <div>
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <h3 className="text-lg font-bold text-[#1A362B] dark:text-[#F3F4F6]">
                                                                    {meta.name}
                                                                </h3>
                                                                <span
                                                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                                                        meta.isMatch
                                                                            ? "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                                                                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                                                                    }`}
                                                                >
                                                                    {meta.isMatch ? "Found Match Report" : "Ownership Claim"}
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-[#849187] dark:text-[#9CA3AF] mt-1">
                                                                {meta.category}
                                                            </p>
                                                        </div>

                                                        <StatusBadge status={claim.status} />
                                                    </div>

                                                    <p className="text-sm text-[#718276] dark:text-[#9CA3AF] mt-3 leading-relaxed line-clamp-2">
                                                        {claim.explanation}
                                                    </p>

                                                    {claim.status === "verification_requested" && (
                                                        <div className="mt-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/40 px-3 py-2 text-xs text-purple-800 dark:text-purple-300 font-medium">
                                                            Admin requested additional verification. Click View Details to respond.
                                                        </div>
                                                    )}

                                                    {claim.status === "rejected" && claim.rejectionReason && (
                                                        <div className="mt-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                                                            <strong>Reason:</strong> {claim.rejectionReason}
                                                        </div>
                                                    )}

                                                    <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-xs text-[#849187] dark:text-[#9CA3AF]">
                                                        <span className="flex items-center gap-1.5">
                                                            <MapPin size={14} />
                                                            {meta.location}
                                                        </span>
                                                        <span className="flex items-center gap-1.5">
                                                            <CalendarDays size={14} />
                                                            Submitted {new Date(claim.createdAt).toLocaleDateString()}
                                                        </span>
                                                    </div>

                                                    <div className="flex justify-end mt-4">
                                                        <button
                                                            onClick={() => openDetails(claim)}
                                                            className="btn-dynamic inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E9F0E6] dark:bg-emerald-950/60 text-[#2D5A46] dark:text-emerald-400 text-sm font-semibold hover:bg-[#DCE8D9] dark:hover:bg-emerald-900/60 cursor-pointer"
                                                        >
                                                            <Eye size={16} />
                                                            {claim.status === "verification_requested"
                                                                ? "Respond / View Details"
                                                                : "View Details"}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="py-16 text-center">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E9F0E6] dark:bg-emerald-950/60 flex items-center justify-center mb-4">
                                    <Package size={30} className="text-[#2D5A46] dark:text-emerald-400" />
                                </div>
                                <h3 className="text-lg font-bold text-[#1A362B] dark:text-[#F3F4F6]">
                                    No claims found
                                </h3>
                                <p className="text-sm text-[#849187] dark:text-[#9CA3AF] mt-2 max-w-sm mx-auto">
                                    {searchTerm
                                        ? "No claims match your search. Try another keyword."
                                        : "You have not submitted any claims or match reports with this status yet."}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Claim Details Modal */}
            {selectedClaim && (() => {
                const meta = getItemMeta(selectedClaim);
                const canReply = ["verification_requested", "response_submitted"].includes(
                    selectedClaim.status
                );
                return (
                    <div
                        className="fixed inset-0 z-50 bg-[#10251D]/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={() => setSelectedClaim(null)}
                    >
                        <div
                            className="bg-white dark:bg-[#181A20] border border-gray-100 dark:border-[#2A2D35] text-[#111827] dark:text-[#F3F4F6] w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between px-6 py-5 border-b border-[#EDF0EA] dark:border-[#2A2D35]">
                                <div>
                                    <h2 className="text-lg font-bold text-[#1A362B] dark:text-[#F3F4F6]">
                                        {meta.isMatch ? "Found Match Details" : "Ownership Claim Details"}
                                    </h2>
                                    <p className="text-xs text-[#849187] dark:text-[#9CA3AF] mt-1">
                                        Ref #{selectedClaim._id.slice(-6).toUpperCase()}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setSelectedClaim(null)}
                                    className="w-9 h-9 rounded-full bg-[#F4F6F0] dark:bg-[#2A2D35] text-[#718276] dark:text-[#9CA3AF] hover:bg-[#E9F0E6] dark:hover:bg-[#343842] transition flex items-center justify-center cursor-pointer"
                                    aria-label="Close details"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 overflow-y-auto space-y-5">
                                <img
                                    src={meta.image}
                                    alt={meta.name}
                                    className="w-full h-48 object-cover rounded-xl bg-[#F4F6F0] dark:bg-[#22242B]"
                                />

                                <div className="flex items-center justify-between gap-3 flex-wrap">
                                    <div>
                                        <h3 className="text-xl font-bold text-[#1A362B] dark:text-[#F3F4F6]">
                                            {meta.name}
                                        </h3>
                                        <p className="text-sm text-[#849187] dark:text-[#9CA3AF] mt-0.5">
                                            {meta.category}
                                        </p>
                                    </div>
                                    <StatusBadge status={selectedClaim.status} />
                                </div>

                                <div className="space-y-3 text-sm">
                                    <div>
                                        <p className="text-xs font-semibold text-[#849187] dark:text-[#9CA3AF] mb-1">
                                            Item Description
                                        </p>
                                        <p className="text-[#40594A] dark:text-[#D1D5DB]">
                                            {meta.description}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold text-[#849187] dark:text-[#9CA3AF] mb-1">
                                            Your Submitted Explanation
                                        </p>
                                        <p className="text-[#40594A] dark:text-[#D1D5DB] leading-relaxed rounded-xl bg-[#FAFBF8] dark:bg-[#0D0E12] border border-[#E2E9DF] dark:border-[#2A2D35] p-3">
                                            {selectedClaim.explanation}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-4 text-xs text-[#718276] dark:text-[#9CA3AF]">
                                        <span className="flex items-center gap-1.5">
                                            <MapPin size={14} /> {meta.location}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <CalendarDays size={14} />
                                            Submitted: {new Date(selectedClaim.createdAt).toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                {/* Uploaded Ownership Evidence */}
                                {selectedClaim.ownershipEvidence && selectedClaim.ownershipEvidence.length > 0 && (
                                    <div>
                                        <p className="text-xs font-semibold text-[#849187] dark:text-[#9CA3AF] mb-2">
                                            Attached Evidence
                                        </p>
                                        <div className="flex gap-2 flex-wrap">
                                            {selectedClaim.ownershipEvidence.map((ev, idx) => (
                                                <a
                                                    key={idx}
                                                    href={ev.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="block h-20 w-24 overflow-hidden rounded-xl border border-[#E2E9DF] dark:border-[#2A2D35]"
                                                >
                                                    <img
                                                        src={ev.url}
                                                        alt={`Evidence ${idx + 1}`}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Verification Messages Thread */}
                                {selectedClaim.verificationMessages &&
                                    selectedClaim.verificationMessages.length > 0 && (
                                        <div>
                                            <p className="text-xs font-semibold text-[#849187] dark:text-[#9CA3AF] mb-2">
                                                Verification Conversation
                                            </p>
                                            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                                                {selectedClaim.verificationMessages.map((msg, i) => (
                                                    <div
                                                        key={msg._id || i}
                                                        className={`rounded-xl p-3 text-xs border ${
                                                            msg.senderRole === "admin"
                                                                ? "bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800/40 text-purple-900 dark:text-purple-200"
                                                                : "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 text-emerald-900 dark:text-emerald-200"
                                                        }`}
                                                    >
                                                        <div className="flex justify-between font-bold mb-1">
                                                            <span>
                                                                {msg.senderRole === "admin"
                                                                    ? "Campus Security / Admin"
                                                                    : "You"}
                                                            </span>
                                                            <span className="opacity-70 font-normal">
                                                                {new Date(msg.createdAt).toLocaleString()}
                                                            </span>
                                                        </div>
                                                        <p className="leading-relaxed">{msg.message}</p>
                                                        {msg.attachments && msg.attachments.length > 0 && (
                                                            <div className="mt-2 flex gap-2 flex-wrap">
                                                                {msg.attachments.map((att, aIdx) => (
                                                                    <img
                                                                        key={aIdx}
                                                                        src={att.url}
                                                                        alt="Attachment"
                                                                        className="h-14 w-14 rounded-lg object-cover border border-black/10"
                                                                    />
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                {/* Reply Form if Verification Requested */}
                                {canReply && (
                                    <form
                                        onSubmit={handleReplySubmit}
                                        className="rounded-2xl border border-purple-200 dark:border-purple-800/50 bg-purple-50/60 dark:bg-purple-950/20 p-4 space-y-3"
                                    >
                                        <p className="text-xs font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                                            <MessageSquare size={14} /> Submit Verification Response
                                        </p>
                                        {replyError && (
                                            <p className="text-xs text-red-600 dark:text-red-400">{replyError}</p>
                                        )}
                                        {replySuccess && (
                                            <p className="text-xs text-emerald-600 dark:text-emerald-400">{replySuccess}</p>
                                        )}
                                        <textarea
                                            rows={3}
                                            value={replyMessage}
                                            onChange={(e) => setReplyMessage(e.target.value)}
                                            placeholder="Provide additional serial numbers, receipts, or clarifying details..."
                                            className="w-full rounded-xl border border-purple-200 dark:border-[#2A2D35] bg-white dark:bg-[#0D0E12] px-3 py-2 text-xs text-[#111827] dark:text-[#F3F4F6] outline-none focus:border-purple-500"
                                        />
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-700 dark:text-purple-300 cursor-pointer hover:underline">
                                                <UploadCloud size={14} />
                                                <span>
                                                    {replyFile ? replyFile.name : "Attach proof image (optional)"}
                                                </span>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={(e) => setReplyFile(e.target.files?.[0] || null)}
                                                />
                                            </label>
                                            <button
                                                type="submit"
                                                disabled={replying}
                                                className="btn-dynamic inline-flex items-center gap-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-60 cursor-pointer"
                                            >
                                                <Send size={13} />
                                                <span>{replying ? "Sending..." : "Send Response"}</span>
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* Status Information Box */}
                                <div className="p-4 rounded-xl bg-[#F4F6F0] dark:bg-[#22242B] border border-transparent dark:border-[#2A2D35]">
                                    <p className="text-sm font-semibold text-[#1A362B] dark:text-[#F3F4F6] mb-1">
                                        Current Status Guidance
                                    </p>
                                    <p className="text-sm text-[#718276] dark:text-[#9CA3AF]">
                                        {selectedClaim.status === "pending" &&
                                            "Your submission is waiting for campus security / admin review."}
                                        {selectedClaim.status === "verification_requested" &&
                                            "Administration asked for additional proof. Use the verification box above to reply."}
                                        {selectedClaim.status === "response_submitted" &&
                                            "Your verification response has been received and is awaiting admin review."}
                                        {selectedClaim.status === "approved" &&
                                            "Your submission has been approved! Please coordinate physical handover with Campus Security / Admin."}
                                        {selectedClaim.status === "completed" &&
                                            `Handover completed.${selectedClaim.returnNotes ? ` Notes: ${selectedClaim.returnNotes}` : ""}`}
                                        {selectedClaim.status === "rejected" &&
                                            `Your submission was not approved.${selectedClaim.rejectionReason ? ` Reason: ${selectedClaim.rejectionReason}` : ""}`}
                                    </p>
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="px-6 py-4 border-t border-[#EDF0EA] dark:border-[#2A2D35] flex justify-end">
                                <button
                                    onClick={() => setSelectedClaim(null)}
                                    className="btn-dynamic px-5 py-2.5 rounded-lg bg-[#2D5A46] text-white text-sm font-semibold hover:bg-[#1A362B] transition cursor-pointer"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
            <Footer />
        </div>
    );
};

export default MyClaims;
