import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { formatDisplayDate } from '../../components/common/ItemDetails';
import ItemDetailsModal from '../../components/common/ItemDetailsModal';
import AnimatedModal from '../../components/common/AnimatedModal';
import AuthRequiredModal from '../../components/common/AuthRequiredModal';
import { getCurrentUser, getToken, verifySession } from '../../services/authService';

import React, { useMemo, useState, useEffect } from "react";
import LostItemForm from '../../components/lost-items/LostItemForm';
import { Link } from "react-router-dom";
import {
    Search,
    MapPin,
    CalendarDays,
    Clock,
    Menu,
    X,
    ChevronDown,
    ChevronUp,
    ArrowRight,
    PackageSearch,
    PlusCircle,
    Filter,
    AlertCircle,
    Eye,
    Phone,
    ShieldCheck,
    Laptop,
    Smartphone,
    BookOpen,
    Wallet,
    KeyRound,
    Watch,
    Briefcase,
} from "lucide-react";

// Sample lost items
// Replace these sample records with your backend API data.

const lostItems = [
    {
        id: 1,
        name: "HP Laptop",
        category: "Electronics",
        brand: "HP",
        color: "Silver",
        location: "ASTU Library",
        date: "2026-10-28",
        description:
            "A silver HP laptop was lost around the library study area. It was inside a black laptop bag.",
        image:
            "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900",
        status: "Lost",
    },
    {
        id: 2,
        name: "Black Wallet",
        category: "Personal Items",
        brand: "Unknown",
        color: "Black",
        location: "Main Cafeteria",
        date: "2026-10-29",
        description:
            "A black wallet was lost near the main cafeteria. It contains personal cards and other belongings.",
        image:
            "https://images.unsplash.com/photo-1627123424574-724758594e93?w=900",
        status: "Lost",
    },
    {
        id: 3,
        name: "Samsung Phone",
        category: "Electronics",
        brand: "Samsung",
        color: "Blue",
        location: "Engineering Block",
        date: "2026-10-30",
        description:
            "A blue Samsung smartphone was reported missing around the Engineering Block.",
        image:
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900",
        status: "Lost",
    },
    {
        id: 4,
        name: "Student Backpack",
        category: "Bags",
        brand: "Unknown",
        color: "Black",
        location: "ASTU Dormitory",
        date: "2026-10-31",
        description:
            "A black student backpack was lost near the dormitory entrance. It contains educational materials.",
        image:
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900",
        status: "Lost",
    },
    {
        id: 5,
        name: "Wrist Watch",
        category: "Accessories",
        brand: "Casio",
        color: "Silver",
        location: "Sports Field",
        date: "2026-11-01",
        description:
            "A silver Casio wristwatch was lost around the university sports field.",
        image:
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",
        status: "Lost",
    },
    {
        id: 6,
        name: "Mathematics Notebook",
        category: "Educational Materials",
        brand: "Unknown",
        color: "Blue",
        location: "Classroom Block",
        date: "2026-11-02",
        description:
            "A blue mathematics notebook was lost in one of the classrooms. It contains handwritten study notes.",
        image:
            "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=900",
        status: "Lost",
    },
];

const categories = [
    "All Categories",
    "Electronics",
    "Personal Items",
    "Bags",
    "Accessories",
    "Educational Materials",
    "Documents / ID",
    "Clothing",
    "Keys",
    "Other",
];

const LostItems = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showReportModal, setShowReportModal] = useState(false);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [successBanner, setSuccessBanner] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] =
        useState("All Categories");
    const [selectedItem, setSelectedItem] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Fetch live approved lost items from backend API
    useEffect(() => {
        let isMounted = true;
        const fetchItems = async () => {
            setLoading(true);
            try {
                const res = await fetch("http://localhost:5000/api/lost-items?limit=50");
                if (res.ok) {
                    const data = await res.json();
                    const apiItems = Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);
                    if (isMounted) {
                        const normalized = apiItems.map((it) => ({
                            id: it._id || it.id,
                            _id: it._id,
                            name: it.name,
                            category: it.category || "Other",
                            brand: it.brand || 'Unknown',
                            color: it.color || 'Unknown',
                            location: it.location,
                            date: it.date ? String(it.date).split('T')[0] : new Date().toISOString().split('T')[0],
                            description: it.description,
                            image: it.image || 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900',
                            status: it.status === 'match_found' ? 'Match Found' : it.status === 'returned' ? 'Returned' : 'Lost',
                            reportedBy: it.reportedBy?.fullName || (typeof it.reportedBy === 'string' ? it.reportedBy : 'ASTU Student'),
                        }));
                        setItems(normalized);
                    }
                } else if (isMounted) {
                    setItems(lostItems);
                }
            } catch {
                // Keep sample items only if backend is offline
                if (isMounted) {
                    setItems(lostItems);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };
        fetchItems();
        return () => {
            isMounted = false;
        };
    }, []);

    // Search and filter lost items
    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            const search = searchTerm.toLowerCase().trim();

            const matchesSearch =
                !search ||
                [
                    item.name,
                    item.category,
                    item.brand,
                    item.color,
                    item.location,
                    item.description,
                ].some((value) => value && value.toLowerCase().includes(search));

            const matchesCategory =
                selectedCategory === "All Categories" ||
                (item.category || "").toLowerCase() === selectedCategory.toLowerCase();

            return matchesSearch && matchesCategory;
        });
    }, [items, searchTerm, selectedCategory]);

    const handleOpenReportModal = async () => {
        const user = getCurrentUser();
        const token = getToken();
        if (!user || !token) {
            setShowAuthModal(true);
            return;
        }
        const liveUser = await verifySession();
        if (!liveUser) {
            setShowAuthModal(true);
            return;
        }
        setShowReportModal(true);
    };

    const clearFilters = () => {
        setSearchTerm("");
        setSelectedCategory("All Categories");
        setSelectedItem(null);
    };

    const formatDate = (date) => {
        return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    return (
        <div className="min-h-screen bg-[#f5faf7]/85 dark:bg-[#0D0E12]/85 text-gray-800 dark:text-gray-100 relative z-10 transition-colors">

            {/* ================= NAVBAR ================= */}
            <Navbar />

            {/* ================= HERO SECTION ================= */}

            <section className="relative overflow-hidden border-b border-emerald-100/80 dark:border-[#242C3A] bg-gradient-to-br from-emerald-50/90 via-white/85 to-sky-50/85 dark:from-[#0F1722]/95 dark:via-[#111827]/90 dark:to-[#0C191A]/95 transition-colors">
                {/* Subtle CSS atmospheric glow & hairline decorative accent */}
                <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-400/15 dark:bg-emerald-500/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-blue-400/10 dark:bg-sky-500/10 blur-3xl" />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.035] dark:opacity-[0.05] [background-image:radial-gradient(#10b981_1px,transparent_1px)] [background-size:22px_22px]"
                />

                <div className="relative mx-auto max-w-7xl px-5 py-7 sm:py-9 lg:px-8">
                    <div className="max-w-2xl">
                        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            ASTU Lost Items Directory
                        </p>

                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-3xl lg:text-[34px] leading-tight">
                            Lost Something? Let&apos;s Help You Find It.
                        </h1>

                        <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                            Browse items reported missing within Adama Science and
                            Technology University. Your lost belongings might already
                            have been reported by someone.
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={handleOpenReportModal}
                                className="btn-dynamic group inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-emerald-600/20 cursor-pointer"
                            >
                                <PlusCircle size={17} className="transition-transform duration-300 group-hover:rotate-90" />
                                <span>Report Lost Item</span>
                            </button>

                            <Link
                                to="/lost-items#browse-items"
                                onClick={(e) => {
                                    const el = document.getElementById("browse-items");
                                    if (el) {
                                        e.preventDefault();
                                        el.scrollIntoView({ behavior: "smooth" });
                                    }
                                }}
                                className="btn-dynamic inline-flex items-center gap-2 rounded-xl border border-emerald-600/25 dark:border-emerald-400/30 bg-white/80 dark:bg-[#181A20]/80 px-5 py-2.5 text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-[#1E2430]"
                            >
                                <Search size={16} />
                                <span>Search Items</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================= MAIN CONTENT ================= */}

            <main
                id="browse-items"
                className="mx-auto max-w-7xl px-5 py-8 sm:py-10 lg:px-8"
            >

                {/* Section Heading */}
                <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            LOST PROPERTY
                        </div>

                        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white sm:text-3xl">
                            Recently Reported Lost Items
                        </h2>

                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                            Find items reported missing around ASTU.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start rounded-lg border border-emerald-100 dark:border-[#2A2D35] bg-white dark:bg-[#181A20] px-3.5 py-2 sm:self-auto shadow-sm">
                        <PackageSearch size={20} className="text-emerald-600 dark:text-emerald-400" />
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                            {filteredItems.length} Items Found
                        </span>
                    </div>
                </div>

                {/* ================= SEARCH AND FILTER ================= */}

                <div className="glass-panel mb-6 rounded-2xl p-4 shadow-lg sm:p-5">

                    <div className="mb-5 flex items-center gap-2">
                        <Filter size={19} className="text-emerald-600 dark:text-emerald-400" />
                        <h3 className="font-bold text-gray-800 dark:text-gray-100">
                            Find Your Lost Item
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                        {/* Search Input */}
                        <div className="relative md:col-span-2">
                            <Search
                                size={20}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                            />

                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by item name, brand, color, or location..."
                                className="w-full rounded-xl border border-gray-200 dark:border-[#2A2D35] bg-gray-50 dark:bg-[#181A20] py-2.5 pl-11 pr-4 text-xs sm:text-sm text-gray-900 dark:text-gray-100 outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-emerald-500 focus:bg-white dark:focus:bg-[#1E2028] focus:ring-2 focus:ring-emerald-100 dark:focus:ring-emerald-900/30"
                            />
                        </div>

                        {/* Category Filter */}
                        <div className="relative">
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full appearance-none rounded-xl border border-gray-200 dark:border-[#2A2D35] bg-gray-50 dark:bg-[#181A20] px-3.5 py-2.5 text-xs sm:text-sm text-gray-700 dark:text-gray-200 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:focus:ring-emerald-900/30"
                            >
                                {categories.map((category) => (
                                    <option key={category} value={category} className="dark:bg-[#181A20] dark:text-gray-200">
                                        {category}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown
                                size={18}
                                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                            />
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Search using an item name or select a category to narrow
                            your results.
                        </p>

                        <button
                            onClick={clearFilters}
                            className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 transition hover:text-emerald-900 dark:hover:text-emerald-300"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>

                {/* ================= LOST ITEM CARDS ================= */}

                {loading ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="glass-card h-96 animate-pulse rounded-2xl border border-gray-200/70 dark:border-[#2A2D35]" />
                        ))}
                    </div>
                ) : filteredItems.length > 0 ? (

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

                        {filteredItems.map((item) => (

                            <article
                                key={item.id || item._id}
                                onClick={() => setSelectedItem({ ...item, status: item.status || 'Lost' })}
                                className="glass-card group cursor-pointer overflow-hidden rounded-2xl border border-gray-200/70 dark:border-[#2A2D35] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-2xl hover:border-emerald-500/40 dark:hover:border-emerald-500/40 active:scale-[0.98] active:translate-y-0"
                            >

                                {/* Item Image */}
                                <div className="relative h-56 overflow-hidden bg-emerald-50 dark:bg-emerald-950/20">

                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />

                                    <div className="absolute left-4 top-4">
                                        <span className="rounded-full bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                                            Lost Item
                                        </span>
                                    </div>

                                    <div className="absolute right-4 top-4">
                                        <span className="rounded-full bg-white/95 dark:bg-[#181A20]/90 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 shadow-sm border border-transparent dark:border-[#2A2D35]">
                                            {item.category}
                                        </span>
                                    </div>

                                </div>

                                {/* Card Content */}
                                <div className="p-5">

                                    <div className="mb-3 flex items-start justify-between gap-3">

                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white transition group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                                            {item.name}
                                        </h3>

                                        <span className="shrink-0 rounded-md bg-red-50 dark:bg-red-950/50 px-2 py-1 text-[10px] font-bold uppercase text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50">
                                            {item.status}
                                        </span>
                                    </div>

                                    {/* Basic Information */}
                                    <div className="space-y-2.5">

                                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                            <MapPin size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                                            <span>{item.location}</span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                            <CalendarDays size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                                            <span>{formatDate(item.date)}</span>
                                        </div>

                                    </div>

                                    <div className="my-5 border-t border-gray-100 dark:border-[#2A2D35]" />

                                    {/* View Item Details Modal Trigger */}
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedItem({ ...item, status: item.status || 'Lost' });
                                        }}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 px-4 py-3 text-sm font-bold text-emerald-800 dark:text-emerald-300 transition-all duration-300 group-hover:bg-emerald-800 group-hover:text-white dark:group-hover:bg-emerald-600 dark:group-hover:text-white active:scale-[0.98] cursor-pointer"
                                    >
                                        <Eye size={16} />
                                        View Item Details
                                    </button>

                                    {/* Reported Item Footer */}
                                    <div className="mt-5 flex items-center justify-between">

                                        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
                                            Reported on {formatDisplayDate(item.date)}
                                        </span>

                                        <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                            <Eye size={14} />
                                            Public Report
                                        </span>

                                    </div>

                                </div>
                            </article>
                        ))}

                    </div>

                ) : (

                    /* ================= EMPTY STATE ================= */

                    <div className="rounded-2xl border border-dashed border-emerald-200 dark:border-[#2A2D35] bg-white dark:bg-[#181A20] px-5 py-16 text-center">

                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/60">
                            <PackageSearch size={30} className="text-emerald-600 dark:text-emerald-400" />
                        </div>

                        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                            No Lost Items Found
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
                            We couldn't find any lost items matching your search.
                            Try another keyword or change your selected category.
                        </p>

                        <button
                            onClick={clearFilters}
                            className="mt-6 rounded-lg bg-emerald-600 dark:bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            Clear Search
                        </button>

                    </div>
                )}

            </main>
            {/* ================= LOST ITEM REPORT MODAL ================= */}
            <AnimatedModal
                isOpen={showReportModal}
                onClose={() => setShowReportModal(false)}
                ariaLabel="Report Lost Item"
            >
                <LostItemForm
                    isModal
                    onCancel={() => setShowReportModal(false)}
                    onSuccess={(newItem) => {
                        setShowReportModal(false);
                        setSuccessBanner(`Your lost item "${newItem.name}" has been submitted and is awaiting admin approval.`);
                        setTimeout(() => setSuccessBanner(""), 6000);
                    }}
                />
            </AnimatedModal>

            {/* ================= SUCCESS BANNER ================= */}
            {successBanner && (
                <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl bg-emerald-900 px-5 py-4 text-xs sm:text-sm font-semibold text-white shadow-2xl">
                    <span className="text-emerald-400">&#10003;</span>
                    <span>{successBanner}</span>
                </div>
            )}

            {/* ================= ITEM DETAILS MODAL ================= */}
            <ItemDetailsModal
                item={selectedItem}
                onClose={() => setSelectedItem(null)}
            />

            {/* ================= LOGIN / SIGNUP CONFIRMATION ================= */}
            <AuthRequiredModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                actionLabel="report a lost item"
            />

            {/* ================= FOOTER ================= */}
            <Footer />

        </div>
    );
};

export default LostItems;
