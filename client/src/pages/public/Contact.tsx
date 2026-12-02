import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
    Mail,
    MapPin,
    MessageCircle,
    Send,
    ChevronDown,
    HelpCircle,
    ShieldCheck,
    AlertCircle,
    CheckCircle2,
    Loader2,
    Clock,
    Inbox,
} from "lucide-react";
import { getCurrentUser, getToken } from "../../services/authService";
import {
    submitContactMessage,
    getMyContactMessages,
    type ContactMessageItem,
} from "../../services/contactService";
import DirectSupportIllustration from "../../components/contact/DirectSupportIllustration";

const Contact = () => {
    const [currentUser] = useState(() => getCurrentUser());
    const [formData, setFormData] = useState({
        fullName: currentUser?.fullName || "",
        email: currentUser?.email || "",
        subject: "",
        message: "",
    });

    const [sending, setSending] = useState(false);
    const [formStatus, setFormStatus] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);
    const [myMessages, setMyMessages] = useState<ContactMessageItem[]>([]);
    const [loadingMessages, setLoadingMessages] = useState(false);

    const loadMyMessages = useCallback(async () => {
        if (!getToken() || !getCurrentUser()) return;
        setLoadingMessages(true);
        try {
            const list = await getMyContactMessages();
            setMyMessages(list);
        } catch {
            // Silently ignore if guest or expired
        } finally {
            setLoadingMessages(false);
        }
    }, []);

    useEffect(() => {
        loadMyMessages();
    }, [loadMyMessages]);

    const faqs = [
        {
            question: "How can I report a lost item?",
            answer:
                "Visit the Lost Items page, click Report Lost Item, and provide the required details including category, location, date, and image.",
        },
        {
            question: "How can I report an item I found?",
            answer:
                "Open the Found Items page and click Report Found Item. Provide accurate details about the item and where you found it.",
        },
        {
            question: "How do I find an item that belongs to me?",
            answer:
                "Visit the Lost Items and Found Items pages. Search using the item name, category, color, or location to identify possible matches.",
        },
        {
            question: "What should I do if someone claims my item?",
            answer:
                "Campus administrators review ownership evidence and verification replies before approving any physical handover.",
        },
        {
            question: "What if I experience a technical problem?",
            answer:
                "Use the contact form here to describe the problem. Your message goes straight to campus administrators.",
        },
    ];

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
        setFormStatus(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormStatus(null);
        setSending(true);
        try {
            const res = await submitContactMessage({
                fullName: formData.fullName,
                email: formData.email,
                subject: formData.subject,
                message: formData.message,
            });
            setFormStatus({
                type: "success",
                text:
                    res?.message ||
                    "Your message has been delivered directly to the FindBack administration team.",
            });
            setFormData((prev) => ({ ...prev, subject: "", message: "" }));
            loadMyMessages();
        } catch (err: unknown) {
            setFormStatus({
                type: "error",
                text: err instanceof Error ? err.message : "Failed to send message. Please try again.",
            });
        } finally {
            setSending(false);
        }
    };

    const getStatusBadge = (status: ContactMessageItem["status"]) => {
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

    return (
        <div className="min-h-screen bg-[#f5faf7]/85 dark:bg-[#0D0E12]/85 text-gray-800 dark:text-gray-100 flex flex-col justify-between relative z-10 transition-colors">
            <div>
                <Navbar />
                <main>
                    {/* HERO */}
                    <section className="relative overflow-hidden border-b border-emerald-100/80 dark:border-[#242C3A] transition-colors">
                        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 py-10 md:grid-cols-12 lg:gap-10 lg:px-8 lg:py-12">
                            <div className="fb-fade-up md:col-span-7">
                                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                                    <MessageCircle size={15} />
                                    DIRECT ADMIN SUPPORT
                                </p>

                                <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white md:text-4xl">
                                    Get in Touch
                                </h1>

                                <p className="mt-3.5 max-w-xl text-sm leading-7 text-gray-600 dark:text-gray-300 md:text-base">
                                    Have a question about FindBack, need help with a lost or found
                                    item, or experiencing a technical problem? Send a message
                                    directly to the campus administration team.
                                </p>
                            </div>

                            <div className="fb-fade-up fb-delay-1 mt-0 ml-0 mr-0 flex items-center justify-center bg-transparent md:col-span-5">
                                <DirectSupportIllustration className="mt-0 ml-0 mr-0 w-full max-w-md" />
                            </div>
                        </div>
                    </section>

                    {/* CONTACT CONTENT */}
                    <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
                        <div className="grid items-start gap-8 lg:grid-cols-3">
                            {/* CONTACT INFORMATION */}
                            <aside className="fb-fade-up fb-delay-1 space-y-5 lg:col-span-1">
                                <div>
                                    <span className="text-xs font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                                        CONTACT INFORMATION
                                    </span>
                                    <h2 className="mt-2 text-xl font-extrabold text-gray-900 dark:text-white">
                                        Let&apos;s Talk
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                        Messages sent here are delivered directly to FindBack campus
                                        administrators.
                                    </p>
                                </div>

                                <div className="glass-card flex gap-4 rounded-xl p-5 shadow-sm">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                                        <MapPin size={21} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800 dark:text-white">
                                            University Location
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                            Adama Science and Technology University (ASTU)
                                            <br />
                                            Adama, Ethiopia.
                                        </p>
                                    </div>
                                </div>

                                <div className="glass-card flex gap-4 rounded-xl p-5 shadow-sm">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                                        <Mail size={21} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800 dark:text-white">
                                            Direct Admin Inbox
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                            Administrators receive an instant alert whenever you
                                            submit an inquiry.
                                        </p>
                                    </div>
                                </div>

                                <div className="glass-card flex gap-4 rounded-xl p-5 shadow-sm">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                                        <MessageCircle size={21} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800 dark:text-white">
                                            General Assistance
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                            Ask questions about claims, verifications, reporting,
                                            and campus security handovers.
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-xl border border-emerald-100 dark:border-[#2A2D35] bg-emerald-50 dark:bg-[#1E2028] p-5">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck
                                            size={19}
                                            className="text-emerald-700 dark:text-emerald-400"
                                        />
                                        <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-300">
                                            Need to Report an Item?
                                        </h3>
                                    </div>
                                    <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                                        Use the Lost Items or Found Items page instead of the
                                        contact form to submit missing or recovered items.
                                    </p>
                                    <Link
                                        to="/lost-items"
                                        className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300"
                                    >
                                        Go to Lost Items
                                        <Send size={15} />
                                    </Link>
                                </div>
                            </aside>

                            {/* CONTACT FORM */}
                            <section className="fb-fade-up fb-delay-2 glass-panel rounded-2xl p-6 shadow-xl sm:p-8 lg:col-span-2">
                                <div className="mb-7">
                                    <span className="text-xs font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                                        SEND US A MESSAGE
                                    </span>
                                    <h2 className="mt-2 text-xl font-extrabold text-gray-900 dark:text-white">
                                        Message Campus Administrators
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                        Complete the form below. Your inquiry is routed directly to
                                        the FindBack Admin Center.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <div>
                                            <label
                                                htmlFor="fullName"
                                                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                                            >
                                                Full Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                id="fullName"
                                                name="fullName"
                                                type="text"
                                                value={formData.fullName}
                                                onChange={handleChange}
                                                placeholder="Enter your full name"
                                                required
                                                maxLength={100}
                                                className="w-full rounded-lg border border-gray-200 dark:border-[#2A2D35] bg-gray-50 dark:bg-[#181A20] px-4 py-3 text-sm text-gray-900 dark:text-white outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-emerald-500 focus:bg-white dark:focus:bg-[#1E2028] focus:ring-2 focus:ring-emerald-100 dark:focus:ring-emerald-900/30"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="email"
                                                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                                            >
                                                Email Address <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                id="email"
                                                name="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="example@email.com"
                                                required
                                                maxLength={254}
                                                className="w-full rounded-lg border border-gray-200 dark:border-[#2A2D35] bg-gray-50 dark:bg-[#181A20] px-4 py-3 text-sm text-gray-900 dark:text-white outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-emerald-500 focus:bg-white dark:focus:bg-[#1E2028] focus:ring-2 focus:ring-emerald-100 dark:focus:ring-emerald-900/30"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="subject"
                                            className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                                        >
                                            Subject <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="subject"
                                                name="subject"
                                                value={formData.subject}
                                                onChange={handleChange}
                                                required
                                                className="w-full appearance-none rounded-lg border border-gray-200 dark:border-[#2A2D35] bg-gray-50 dark:bg-[#181A20] px-4 py-3 text-sm text-gray-700 dark:text-gray-200 outline-none transition focus:border-emerald-500 focus:bg-white dark:focus:bg-[#1E2028] focus:ring-2 focus:ring-emerald-100 dark:focus:ring-emerald-900/30"
                                            >
                                                <option
                                                    value=""
                                                    disabled
                                                    className="dark:bg-[#181A20] dark:text-gray-400"
                                                >
                                                    Select the subject of your message
                                                </option>
                                                <option value="General Inquiry" className="dark:bg-[#181A20] dark:text-white">
                                                    General Inquiry
                                                </option>
                                                <option value="Lost Item Assistance" className="dark:bg-[#181A20] dark:text-white">
                                                    Lost Item Assistance
                                                </option>
                                                <option value="Found Item Assistance" className="dark:bg-[#181A20] dark:text-white">
                                                    Found Item Assistance
                                                </option>
                                                <option value="Claim Verification Help" className="dark:bg-[#181A20] dark:text-white">
                                                    Claim Verification Help
                                                </option>
                                                <option value="Technical Problem" className="dark:bg-[#181A20] dark:text-white">
                                                    Technical Problem
                                                </option>
                                                <option value="Account Problem" className="dark:bg-[#181A20] dark:text-white">
                                                    Account Problem
                                                </option>
                                                <option value="Feedback" className="dark:bg-[#181A20] dark:text-white">
                                                    Feedback and Suggestions
                                                </option>
                                                <option value="Other" className="dark:bg-[#181A20] dark:text-white">
                                                    Other
                                                </option>
                                            </select>
                                            <ChevronDown
                                                size={18}
                                                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="message"
                                            className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                                        >
                                            Your Message <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            id="message"
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            placeholder="Describe your question, concern, or feedback..."
                                            required
                                            minLength={10}
                                            maxLength={2000}
                                            rows={6}
                                            className="w-full resize-y rounded-lg border border-gray-200 dark:border-[#2A2D35] bg-gray-50 dark:bg-[#181A20] px-4 py-3 text-sm text-gray-900 dark:text-white outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-emerald-500 focus:bg-white dark:focus:bg-[#1E2028] focus:ring-2 focus:ring-emerald-100 dark:focus:ring-emerald-900/30"
                                        />
                                        <p className="mt-2 text-right text-xs text-gray-400 dark:text-gray-500">
                                            {formData.message.length}/2000 characters
                                        </p>
                                    </div>

                                    {formStatus && (
                                        <div
                                            role="status"
                                            className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm font-medium ${
                                                formStatus.type === "success"
                                                    ? "border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300"
                                                    : "border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300"
                                            }`}
                                        >
                                            {formStatus.type === "success" ? (
                                                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                                            ) : (
                                                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                            )}
                                            <p>{formStatus.text}</p>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={sending}
                                        className="btn-dynamic flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 dark:bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 dark:hover:bg-emerald-600 sm:w-auto disabled:opacity-60 cursor-pointer"
                                    >
                                        {sending ? (
                                            <>
                                                <Loader2 size={17} className="animate-spin" />
                                                Sending to Admin...
                                            </>
                                        ) : (
                                            <>
                                                <Send size={17} />
                                                Send Message to Admin
                                            </>
                                        )}
                                    </button>

                                    <p className="text-xs leading-5 text-gray-400 dark:text-gray-500">
                                        Do not include passwords or private credentials in your
                                        message.
                                    </p>
                                </form>

                                {/* Logged-in Student Support History */}
                                {currentUser && (
                                    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-[#2A2D35]">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                                <Inbox size={18} className="text-emerald-600 dark:text-emerald-400" />
                                                Your Sent Messages &amp; Admin Replies
                                            </h3>
                                            {loadingMessages && (
                                                <span className="text-xs text-gray-400">Updating...</span>
                                            )}
                                        </div>

                                        {myMessages.length === 0 ? (
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                You haven&apos;t sent any support messages yet.
                                            </p>
                                        ) : (
                                            <div className="space-y-3">
                                                {myMessages.map((msg) => (
                                                    <div
                                                        key={msg._id}
                                                        className="rounded-xl border border-gray-200/80 dark:border-[#2A2D35] bg-gray-50/80 dark:bg-[#181A20] p-4 space-y-2"
                                                    >
                                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                                                                {msg.subject}
                                                            </p>
                                                            <span
                                                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadge(
                                                                    msg.status
                                                                )}`}
                                                            >
                                                                {msg.status}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                                                            {msg.message}
                                                        </p>
                                                        {msg.adminReply && (
                                                            <div className="mt-2 rounded-lg border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-xs text-emerald-900 dark:text-emerald-200">
                                                                <p className="font-bold mb-1">
                                                                    Admin Reply
                                                                    {msg.repliedBy?.fullName
                                                                        ? ` (${msg.repliedBy.fullName})`
                                                                        : ""}
                                                                    :
                                                                </p>
                                                                <p>{msg.adminReply}</p>
                                                            </div>
                                                        )}
                                                        <p className="text-[11px] text-gray-400 dark:text-gray-500 flex items-center gap-1">
                                                            <Clock size={11} />
                                                            {new Date(msg.createdAt).toLocaleString()}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </section>
                        </div>
                    </section>

                    {/* FAQ SECTION */}
                    <section className="fb-fade-up fb-delay-3 border-t border-emerald-100 dark:border-[#2A2D35] bg-white dark:bg-[#181A20]/40">
                        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
                            <div className="mb-8 text-center">
                                <span className="text-xs font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                                    QUICK ANSWERS
                                </span>
                                <h2 className="mt-3 text-2xl font-extrabold text-gray-900 dark:text-white">
                                    Frequently Asked Questions
                                </h2>
                                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                                    Find answers to common questions about using FindBack.
                                </p>
                            </div>

                            <div className="mx-auto max-w-3xl space-y-3">
                                {faqs.map((faq, index) => (
                                    <details
                                        key={index}
                                        className="group rounded-xl border border-emerald-100 dark:border-[#2A2D35] bg-[#f8fcf9] dark:bg-[#181A20] p-5"
                                    >
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-gray-800 dark:text-white">
                                            <span className="flex items-center gap-3">
                                                <HelpCircle
                                                    size={18}
                                                    className="shrink-0 text-emerald-600 dark:text-emerald-400"
                                                />
                                                {faq.question}
                                            </span>
                                            <ChevronDown
                                                size={19}
                                                className="shrink-0 text-emerald-600 dark:text-emerald-400 transition group-open:rotate-180"
                                            />
                                        </summary>
                                        <p className="mt-4 border-t border-gray-100 dark:border-[#2A2D35] pt-4 pl-8 text-sm leading-7 text-gray-500 dark:text-gray-400">
                                            {faq.answer}
                                        </p>
                                    </details>
                                ))}
                            </div>
                        </div>
                    </section>
                </main>
            </div>
            <Footer />
        </div>
    );
};

export default Contact;
