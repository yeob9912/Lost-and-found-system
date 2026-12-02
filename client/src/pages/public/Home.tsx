import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { formatDisplayDate } from '../../components/common/ItemDetails';
import ItemDetailsModal, { type ModalItem } from '../../components/common/ItemDetailsModal';
import { API_BASE_URL } from '../../config/api';

import { useEffect, useState } from 'react';

import {
    Search,
    MapPin,
    ArrowRight,
    ShieldCheck,
    Handshake,
    Heart,
    GraduationCap,
    CalendarDays,
    Eye,
    ClipboardList,
    PackageSearch,
} from 'lucide-react';

export default function Home() {
    const [selectedItem, setSelectedItem] = useState<ModalItem | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [items, setItems] = useState<ModalItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const loadRecentItems = async () => {
            setLoading(true);
            try {
                const [lostRes, foundRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/lost-items?limit=4`),
                    fetch(`${API_BASE_URL}/found-items?limit=4`),
                ]);

                const lostJson = lostRes.ok ? await lostRes.json() : { data: [] };
                const foundJson = foundRes.ok ? await foundRes.json() : { items: [] };

                const lostList = Array.isArray(lostJson.data) ? lostJson.data : [];
                const foundList = Array.isArray(foundJson.items) ? foundJson.items : [];

                const normalizedLost = lostList.map((it: any) => ({
                    id: it._id,
                    _id: it._id,
                    itemType: 'lost' as const,
                    claimCount: Number(it.claimCount ?? 0),
                    name: it.name,
                    category: it.category,
                    brand: it.brand || 'Unknown',
                    color: it.color || 'Unknown',
                    description: it.description,
                    location: it.location,
                    date: it.date ? String(it.date).split('T')[0] : '',
                    image: it.image || '',
                    status: it.status === 'returned' ? 'Returned' : 'Lost',
                    _sortDate: new Date(it.createdAt || it.date || 0).getTime(),
                }));

                const normalizedFound = foundList.map((it: any) => {
                    const claimCount = Number(it.claimCount ?? 0);
                    return {
                        id: it._id,
                        _id: it._id,
                        itemType: 'found' as const,
                        claimCount,
                        name: it.name,
                        category: it.category,
                        brand: it.brand || 'Unknown',
                        color: it.color || 'Unknown',
                        description: it.description,
                        location: it.foundLocation || it.location || 'ASTU Campus',
                        date: it.foundDate ? String(it.foundDate).split('T')[0] : '',
                        image: it.image || '',
                        status: it.status === 'returned'
                            ? 'Returned'
                            : it.status === 'claimed' || claimCount > 0
                                ? 'Claimed'
                                : 'Found',
                        _sortDate: new Date(it.createdAt || it.foundDate || 0).getTime(),
                    };
                });

                const combined = [...normalizedLost, ...normalizedFound]
                    .sort((a, b) => b._sortDate - a._sortDate)
                    .slice(0, 4);

                if (active) {
                    setItems(combined);
                }
            } catch {
                if (active) {
                    setItems([]);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadRecentItems();
        return () => {
            active = false;
        };
    }, []);

    const steps = [
        {
            icon: ClipboardList,
            title: 'Report it',
            description: 'Share where and when. Our team reviews reports.',
        },
        {
            icon: Search,
            title: 'Look for a match',
            description: 'We suggest items with similar details.',
        },
        {
            icon: ShieldCheck,
            title: 'Verify ownership',
            description: 'Submit proof for administrator review.',
        },
        {
            icon: Handshake,
            title: 'Meet & return',
            description: 'Coordinate a safe collection.',
        },
    ];

    // Filter items according to the search text.
    const filteredItems = items.filter((item) =>
        `${item.name} ${item.category} ${item.brand} ${item.location} ${item.status}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    // Status badge styles.
    const getStatusStyle = (status) => {
        switch (status) {
            case 'Lost':
                return 'bg-red-100 text-red-700';

            case 'Found':
                return 'bg-emerald-100 text-emerald-800';

            case 'Claimed':
                return 'bg-amber-100 text-amber-800';

            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div
            id="home"
            className="min-h-screen overflow-hidden bg-white/85 dark:bg-[#0D0E12]/85 font-sans text-gray-800 dark:text-gray-100 relative z-10 transition-colors"
        >
            <style>{`
        html {
          scroll-behavior: smooth;
        }

        @keyframes fb-fade-up {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fb-float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes fb-pulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(16, 91, 69, 0.12);
          }
          50% {
            box-shadow: 0 0 0 9px rgba(16, 91, 69, 0);
          }
        }

        .fb-fade-up {
          animation: fb-fade-up 0.7s ease-out both;
        }

        .fb-delay-1 {
          animation-delay: 0.12s;
        }

        .fb-delay-2 {
          animation-delay: 0.24s;
        }

        .fb-delay-3 {
          animation-delay: 0.36s;
        }

        .fb-float {
          animation: fb-float 5s ease-in-out infinite;
        }

        .fb-pulse {
          animation: fb-pulse 2.5s infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .fb-fade-up,
          .fb-float,
          .fb-pulse {
            animation: none !important;
          }

          html {
            scroll-behavior: auto;
          }

          * {
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

            {/* ================= NAVBAR ================= */}
            <Navbar />

            <main>

                {/* ================= HERO SECTION ================= */}

                <section className="relative w-full mx-0 px-0 mt-0 pt-0 pb-8 lg:pb-12">

                    <div className="relative overflow-hidden border-b border-emerald-200/60 dark:border-[#2A2D35]/80 bg-[#f5faf7]/35 dark:bg-[#0D0E12]/50 backdrop-blur-[2px] py-10 sm:py-14 lg:py-16 shadow-[0_18px_50px_-15px_rgba(16,91,69,0.12)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)]">

                        {/* Transparent ASTU Gate Background Layer */}
                        <img
                            src="/images/campus-gate.jpg"
                            alt=""
                            aria-hidden="true"
                            className="absolute inset-0 h-full w-full object-cover object-center opacity-35 dark:opacity-40 dark:brightness-75 dark:contrast-125 pointer-events-none select-none"
                        />

                        {/* Translucent Gradient Wash for Text Readability */}
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-r from-[#f5faf7]/85 via-[#f5faf7]/45 to-emerald-950/5 dark:from-[#0D0E12]/90 dark:via-[#0D0E12]/60 dark:to-[#0D0E12]/30 pointer-events-none"
                        />

                        {/* Ambient Glows */}
                        <div className="absolute -left-10 -top-10 h-64 w-64 rounded-full bg-emerald-300/15 dark:bg-emerald-600/10 blur-3xl pointer-events-none" />
                        <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-teal-400/10 dark:bg-teal-500/10 blur-3xl pointer-events-none" />

                        <div className="relative z-10 mx-auto max-w-7xl px-6 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">

                            {/* Hero Text */}
                            <div className="fb-fade-up space-y-6 lg:col-span-7">

                                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50/90 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/60 px-3.5 py-1.5 text-xs font-semibold text-emerald-950 dark:text-emerald-300 shadow-xs backdrop-blur-xs">
                                    <GraduationCap className="h-4 w-4 text-emerald-900 dark:text-emerald-400" />
                                    Adama Science and Technology University
                                </div>

                                <h2 className="max-w-2xl text-3xl font-extrabold leading-[1.15] tracking-tight text-emerald-950 dark:text-white sm:text-4xl lg:text-5xl">
                                    Find What You Lost
                                    <br />
                                    or Help Someone
                                    <br />
                                    <span className="text-emerald-800 dark:text-emerald-400">
                                        Find It Back.
                                    </span>
                                </h2>

                                <p className="max-w-xl text-sm leading-relaxed text-gray-700 dark:text-gray-200 sm:text-base">
                                    University FindBack connects ASTU students to recover lost
                                    items and return found belongings.
                                </p>

                                {/* Hero Buttons */}
                                <div className="flex flex-wrap gap-4 pt-2">

                                    <a
                                        href="/lost-items"
                                        className="btn-dynamic group inline-flex items-center gap-3 rounded-full bg-emerald-900 dark:bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm sm:px-6 sm:py-3"
                                    >
                                        <Search className="h-4 w-4 transition-transform group-hover:scale-110" />
                                        Search Items
                                    </a>

                                </div>

                            </div>

                            {/* Floating Community Card */}
                            <div className="fb-fade-up fb-delay-2 flex items-end justify-start lg:col-span-5 lg:justify-end">

                                <div className="fb-float flex w-full max-w-sm items-center gap-3 rounded-2xl border border-white/80 dark:border-[#2A2D35] bg-white/90 dark:bg-[#181A20]/90 p-4 shadow-xl backdrop-blur-xl">

                                    <div className="rounded-xl bg-emerald-100 dark:bg-emerald-950/70 p-2.5 text-emerald-900 dark:text-emerald-300 shadow-inner shrink-0">
                                        <Heart className="h-4 w-4" />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate">
                                            Help it find its owner.
                                        </h3>

                                        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400 truncate">
                                            Together, we help our community.
                                        </p>
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </section>

                {/* ================= HOW IT WORKS STRIP ================= */}

                <section
                    id="how"
                    className="mx-auto mb-10 max-w-7xl px-6"
                >

                    <div className="glass-panel grid grid-cols-1 gap-6 rounded-2xl bg-[#edf4ee]/85 dark:bg-[#181A20]/80 px-5 py-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3.5">

                        {steps.map((step, index) => {
                            const Icon = step.icon;

                            return (
                                <div
                                    key={step.title}
                                    className="fb-fade-up group flex items-center gap-3"
                                >

                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-800 dark:bg-emerald-700 text-white shadow-sm transition duration-300 group-hover:scale-105 group-hover:bg-emerald-950 dark:group-hover:bg-emerald-600">
                                        <Icon className="h-5 w-5" />
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="text-sm font-bold text-gray-950 dark:text-white">
                                            {step.title}
                                        </h3>

                                        <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                                            {step.description}
                                        </p>
                                    </div>

                                    {index !== steps.length - 1 && (
                                        <ArrowRight className="ml-auto hidden h-4 w-4 shrink-0 text-emerald-800/70 dark:text-emerald-400 lg:block" />
                                    )}

                                </div>
                            );
                        })}

                    </div>

                </section>

                {/* ================= RECENT ITEMS ================= */}

                <section
                    id="recent-items"
                    className="mx-auto mb-20 max-w-7xl px-6"
                >

                    {/* Section Heading */}
                    <div className="mb-7 flex items-center justify-between gap-4">

                        <div className="flex items-center gap-4">
                            <div className="h-10 w-1.5 rounded-full bg-emerald-800 dark:bg-emerald-500" />

                            <div>
                                <h2 className="text-2xl font-extrabold tracking-tight text-emerald-950 dark:text-white">
                                    Recent Items
                                </h2>

                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Recently reported items at ASTU.
                                </p>
                            </div>
                        </div>

                        <a
                            href="/found-items"
                            className="btn-dynamic group inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-800/20 dark:border-[#2A2D35] bg-emerald-50/60 dark:bg-[#181A20] px-3.5 py-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-300 sm:text-sm"
                        >
                            <span className="hidden sm:inline">View All Items</span>
                            <span className="sm:hidden">View All</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </a>

                    </div>

                    {/* Search Field */}
                    <div className="glass-card mb-6 flex items-center gap-3 rounded-xl px-3.5 py-2.5 transition focus-within:border-emerald-800 dark:focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-800/15">

                        <Search className="h-4 w-4 shrink-0 text-emerald-800 dark:text-emerald-400" />

                        <input
                            type="search"
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                            placeholder="Search items by name, category, brand or location..."
                            className="w-full bg-transparent text-sm text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                        />

                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 hover:text-emerald-950 dark:hover:text-emerald-300"
                            >
                                Clear
                            </button>
                        )}

                    </div>

                    {/* Item Cards */}
                    {loading ? (
                        <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {[1, 2, 3, 4].map((n) => (
                                <div key={n} className="glass-card h-80 animate-pulse rounded-2xl border border-gray-200/70 dark:border-[#2A2D35]" />
                            ))}
                        </div>
                    ) : filteredItems.length > 0 ? (
                        <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-4">

                            {filteredItems.map((item, index) => (

                                <article
                                    key={item.id}
                                    onClick={() => setSelectedItem(item)}
                                    className={`fb-fade-up group cursor-pointer overflow-hidden rounded-2xl glass-card border border-gray-200/70 dark:border-[#2A2D35] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-2xl hover:border-emerald-500/40 dark:hover:border-emerald-500/40 active:scale-[0.98] active:translate-y-0 fb-delay-${index + 1}`}
                                >

                                    {/* Item Image */}
                                    <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-gray-800">

                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center text-gray-300 dark:text-gray-600">
                                                <PackageSearch className="h-12 w-12" />
                                            </div>
                                        )}

                                    {/* Category Badge */}
                                    <span className="absolute right-3 top-3 rounded-full border border-white/70 dark:border-[#2A2D35] bg-emerald-100/95 dark:bg-[#181A20]/95 px-3 py-2 text-[11px] font-semibold text-emerald-950 dark:text-emerald-300 shadow-sm">
                                        {item.category}
                                    </span>

                                    {/* Status & Claim Count Badges */}
                                    <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
                                        <span
                                            className={`rounded-full px-3 py-1.5 text-[11px] font-bold shadow-sm ${getStatusStyle(item.status)}`}
                                        >
                                            {item.status}
                                        </span>
                                        {(item.claimCount ?? 0) > 0 && (
                                            <span className="rounded-full bg-amber-500/95 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm backdrop-blur-xs">
                                                {item.claimCount} Claimed
                                            </span>
                                        )}
                                    </div>

                                </div>

                                {/* Item Summary */}
                                <div className="p-4">

                                    <h3 className="mb-3 text-sm font-bold text-gray-950 dark:text-white">
                                        {item.name}
                                    </h3>

                                    <div className="mb-2 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                                        <MapPin className="h-4 w-4 shrink-0 text-emerald-800 dark:text-emerald-400" />
                                        {item.location}
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                        <CalendarDays className="h-4 w-4 shrink-0 text-emerald-800 dark:text-emerald-400" />
                                        {formatDisplayDate(item.date)}
                                    </div>

                                    {/* View Details Button */}
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedItem(item);
                                        }}
                                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-800/30 dark:border-[#2A2D35] bg-white/90 dark:bg-[#181A20] px-3.5 py-2.5 text-xs font-semibold text-emerald-900 dark:text-emerald-400 transition-all duration-300 group-hover:bg-emerald-900 group-hover:text-white group-hover:border-emerald-900 dark:group-hover:bg-emerald-600 dark:group-hover:text-white dark:group-hover:border-emerald-600 active:scale-[0.98] cursor-pointer"
                                    >
                                        <Eye className="h-4 w-4" />
                                        View Details
                                    </button>

                                </div>

                            </article>

                        ))}

                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-gray-300 dark:border-[#2A2D35] py-16 text-center">

                            <Search className="mx-auto mb-3 h-10 w-10 text-gray-300 dark:text-gray-600" />

                            <h3 className="font-bold text-gray-800 dark:text-gray-200">
                                No items found
                            </h3>

                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                {items.length === 0
                                    ? 'No approved lost or found items have been published yet.'
                                    : 'Try searching with another item name or keyword.'}
                            </p>

                        </div>
                    )}

                </section>

                {/* ================= PRIVACY SECTION ================= */}

                <section className="mx-auto mb-20 max-w-7xl px-6">

                    <div className="glass-panel flex flex-col gap-5 rounded-2xl bg-[#edf4ee]/80 dark:bg-[#181A20]/80 p-6 sm:flex-row sm:items-center sm:p-8">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-400">
                            <ShieldCheck className="h-5 w-5" />
                        </div>

                        <div>
                            <h3 className="text-lg font-bold text-emerald-950 dark:text-white">
                                Your information stays protected.
                            </h3>

                            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                                Ownership evidence, private identifying information and
                                personal contact details are not displayed in public item
                                reports. Authorized administrators review ownership claims
                                before an item is returned.
                            </p>
                        </div>

                    </div>

                </section>

            </main>

            {/* ================= ITEM DETAILS MODAL ================= */}
            <ItemDetailsModal
                item={selectedItem}
                onClose={() => setSelectedItem(null)}
            />

            {/* ================= FOOTER ================= */}
            <Footer />

        </div>
    );
}
