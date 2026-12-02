import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';

import React from "react";
import { Link } from "react-router-dom";
import {
    PackageSearch,
    Search,
    ClipboardList,
    MessageCircle,
    Handshake,
    Target,
    Eye,
    ShieldCheck,
    Users,
    ArrowRight,
    HeartHandshake,
    CheckCircle2,
} from "lucide-react";
import ReturnItemIllustration from "../../components/about/ReturnItemIllustration";

const About = () => {
    const steps = [
        {
            number: "01",
            icon: ClipboardList,
            title: "Report an Item",
            description:
                "Submit a report when you lose or find an item. Include its name, category, description, location, date, and image.",
        },
        {
            number: "02",
            icon: Search,
            title: "Search Items",
            description:
                "Browse lost and found reports. Use search and category filters to identify items that match your belongings.",
        },
        {
            number: "03",
            icon: MessageCircle,
            title: "Connect",
            description:
                "Contact the relevant person through the available communication options to discuss a possible item match.",
        },
        {
            number: "04",
            icon: Handshake,
            title: "Recover Your Item",
            description:
                "Verify ownership and arrange a safe handover to return the item to its rightful owner.",
        },
    ];

    const values = [
        {
            icon: ShieldCheck,
            title: "Trust and Privacy",
            description:
                "Encouraging responsible communication and protecting users' personal information.",
        },
        {
            icon: Users,
            title: "Community Cooperation",
            description:
                "Helping ASTU students and university members support one another.",
        },
        {
            icon: HeartHandshake,
            title: "Responsibility",
            description:
                "Promoting honesty, accurate reporting, and responsible item recovery.",
        },
    ];

    return (
        <div className="min-h-screen bg-[#f5faf7]/85 dark:bg-[#0D0E12]/85 text-gray-800 dark:text-gray-100 flex flex-col justify-between relative z-10 transition-colors">
            <div>
                <Navbar />
                <main>

                    {/* HERO SECTION */}
                    <section className="relative overflow-hidden border-b border-emerald-100/80 dark:border-[#2A2D35]/80 bg-white/85 dark:bg-[#0D151B]/95 transition-colors duration-300">
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/[0.06] via-transparent to-teal-500/[0.07] dark:from-emerald-500/[0.08] dark:to-cyan-500/[0.05]" />
                        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/15 dark:bg-emerald-500/15 blur-3xl" />
                        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-blue-400/10 dark:bg-blue-500/10 blur-3xl" />

                        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 md:grid-cols-2 lg:gap-12 lg:px-8 lg:py-16">
                            <div className="fb-fade-up">
                                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 dark:border-emerald-700/60 bg-emerald-100/80 dark:bg-emerald-950/70 px-4 py-2 text-xs font-bold tracking-wider text-emerald-800 dark:text-emerald-300">
                                    <HeartHandshake size={15} />
                                    ABOUT FINDBACK
                                </span>

                                <h1 className="mt-5 text-3xl font-extrabold leading-tight text-gray-900 dark:text-white md:text-4xl lg:text-[42px]">
                                    Helping the ASTU Community
                                    <span className="block bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-cyan-300 bg-clip-text text-transparent">
                                        Find What Matters.
                                    </span>
                                </h1>

                                <p className="mt-5 max-w-xl text-sm leading-7 text-gray-600 dark:text-gray-300 md:text-base">
                                    FindBack is a university-focused lost and found platform
                                    designed to help ASTU students and authorized university
                                    members report missing belongings, discover recovered
                                    items, and connect with their rightful owners.
                                </p>

                                <div className="mt-8 flex flex-wrap gap-3.5">
                                    <Link
                                        to="/lost-items"
                                        className="btn-dynamic inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20"
                                    >
                                        <span>Explore Lost Items</span>
                                        <ArrowRight size={17} />
                                    </Link>

                                    <Link
                                        to="/found-items"
                                        className="btn-dynamic inline-flex items-center gap-2 rounded-xl border border-emerald-600/30 dark:border-emerald-400/35 bg-white/80 dark:bg-[#181A20]/80 px-6 py-3 text-sm font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-[#232733]"
                                    >
                                        <span>Browse Found Items</span>
                                    </Link>
                                </div>
                            </div>

                            <div className="fb-fade-up fb-delay-1 mt-0 ml-0 mr-0 flex items-center justify-center bg-transparent">
                                <ReturnItemIllustration className="mt-0 ml-0 mr-0 w-full max-w-lg" />
                            </div>
                        </div>
                    </section>

                    {/* ABOUT FINDBACK */}
                    <section className="fb-fade-up fb-delay-1 mx-auto max-w-7xl px-5 py-14 lg:px-8">
                        <div className="grid items-center gap-10 md:grid-cols-2">

                            <div>
                                <span className="text-xs font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                                    WHY FINDBACK EXISTS
                                </span>

                                <h2 className="mt-3 text-2xl font-extrabold text-gray-900 dark:text-white">
                                    Making Lost and Found Easier
                                </h2>

                                <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-300">
                                    Losing personal belongings on a university campus can be
                                    frustrating. Finding them becomes even more difficult
                                    when information about lost and recovered items is
                                    scattered across different places and people.
                                </p>

                                <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-300">
                                    FindBack provides a centralized platform where users
                                    can report lost belongings, publish information about
                                    found items, and search existing reports without
                                    depending only on informal communication.
                                </p>

                                <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-300">
                                    Our goal is to make the recovery process more organized,
                                    accessible, and convenient for the ASTU community.
                                </p>
                            </div>

                            <div className="glass-panel rounded-2xl p-6 shadow-lg sm:p-8">
                                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                                    <PackageSearch size={25} />
                                </div>

                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                    One Platform, Two Purposes
                                </h3>

                                <div className="mt-6 space-y-6">

                                    <div className="flex gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
                                            <Search size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800 dark:text-gray-200">
                                                Lost Items
                                            </h4>
                                            <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                                Help users publish and search for belongings they
                                                have lost.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400">
                                            <ShieldCheck size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800 dark:text-gray-200">
                                                Found Items
                                            </h4>
                                            <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                                Help people report recovered belongings so their
                                                rightful owners can identify them.
                                            </p>
                                        </div>
                                    </div>

                                </div>
                            </div>

                        </div>
                    </section>

                    {/* MISSION AND VISION */}
                    <section className="fb-fade-up fb-delay-2 border-y border-emerald-100/50 dark:border-[#2A2D35] bg-white/60 dark:bg-[#181A20]/60 backdrop-blur-[14px]">
                        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-12 md:grid-cols-2 lg:px-8">

                            <div className="rounded-2xl border border-emerald-100 dark:border-[#2A2D35] bg-emerald-50/70 dark:bg-[#1E2028] p-7">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
                                    <Target size={22} />
                                </div>

                                <h3 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">
                                    Our Mission
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-300">
                                    To provide an accessible and organized platform that
                                    connects people who have lost belongings with those who
                                    have found them, making item recovery easier within the
                                    ASTU community.
                                </p>
                            </div>

                            <div className="rounded-2xl border border-emerald-100 dark:border-[#2A2D35] bg-emerald-50/70 dark:bg-[#1E2028] p-7">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
                                    <Eye size={22} />
                                </div>

                                <h3 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">
                                    Our Vision
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-300">
                                    To build a connected university community where lost
                                    belongings can be easily reported, identified, and
                                    returned to their rightful owners through responsible
                                    cooperation.
                                </p>
                            </div>

                        </div>
                    </section>

                    {/* HOW IT WORKS */}
                    <section className="fb-fade-up fb-delay-2 mx-auto max-w-7xl px-5 py-14 lg:px-8">

                        <div className="mx-auto mb-10 max-w-2xl text-center">
                            <span className="text-xs font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                                SIMPLE AND ORGANIZED
                            </span>

                            <h2 className="mt-3 text-2xl font-extrabold text-gray-900 dark:text-white">
                                How FindBack Works
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                Four simple steps to help lost belongings find their way
                                back to their owners.
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {steps.map((step) => {
                                const Icon = step.icon;

                                return (
                                    <div
                                        key={step.number}
                                        className="glass-card rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-xl"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                                                <Icon size={23} />
                                            </div>

                                            <span className="text-sm font-extrabold text-emerald-200 dark:text-emerald-800">
                                                {step.number}
                                            </span>
                                        </div>

                                        <h3 className="mt-5 text-base font-bold text-gray-900 dark:text-white">
                                            {step.title}
                                        </h3>

                                        <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                            {step.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* CORE VALUES */}
                    <section className="fb-fade-up fb-delay-3 border-y border-emerald-100/50 dark:border-[#2A2D35] bg-white/60 dark:bg-[#181A20]/60 backdrop-blur-[14px]">
                        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">

                            <div className="mb-9 text-center">
                                <span className="text-xs font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                                    WHAT MATTERS TO US
                                </span>

                                <h2 className="mt-3 text-2xl font-extrabold text-gray-900 dark:text-white">
                                    Our Core Values
                                </h2>

                                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                                    The principles that guide the FindBack platform.
                                </p>
                            </div>

                            <div className="grid gap-5 md:grid-cols-3">
                                {values.map((value) => {
                                    const Icon = value.icon;

                                    return (
                                        <div
                                            key={value.title}
                                            className="rounded-xl border border-gray-100 dark:border-[#2A2D35] bg-[#f8fcf9] dark:bg-[#1E2028] p-6 text-center"
                                        >
                                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                                                <Icon size={23} />
                                            </div>

                                            <h3 className="mt-4 font-bold text-gray-900 dark:text-white">
                                                {value.title}
                                            </h3>

                                            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                                {value.description}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* WHO CAN USE FINDBACK */}
                    <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8">

                        <div className="grid items-center gap-8 md:grid-cols-2">

                            <div>
                                <span className="text-xs font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                                    OUR COMMUNITY
                                </span>

                                <h2 className="mt-3 text-2xl font-extrabold text-gray-900 dark:text-white">
                                    Designed for the ASTU Community
                                </h2>

                                <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-300">
                                    FindBack is intended for ASTU students and authorized
                                    university community members who need a convenient way
                                    to report, search for, or recover belongings.
                                </p>

                                <div className="mt-5 space-y-3">
                                    {[
                                        "ASTU Students",
                                        "Administrative Staff",
                                    ].map((member) => (
                                        <div key={member} className="flex items-center gap-3">
                                            <CheckCircle2
                                                size={18}
                                                className="shrink-0 text-emerald-600 dark:text-emerald-400"
                                            />
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                                                {member}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-2xl border border-emerald-100 dark:border-[#2A2D35] bg-emerald-50 dark:bg-[#1E2028] p-7">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white dark:bg-[#181A20] text-emerald-700 dark:text-emerald-400 shadow-sm border border-transparent dark:border-[#2A2D35]">
                                    <ShieldCheck size={25} />
                                </div>

                                <h3 className="mt-5 text-lg font-bold text-gray-900 dark:text-white">
                                    Your Information Matters
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-300">
                                    FindBack encourages responsible use of personal
                                    information. Users should provide accurate item details
                                    and verify ownership before handing over belongings.
                                    Sensitive information should not be published in public
                                    item descriptions.
                                </p>
                            </div>

                        </div>
                    </section>

                </main>
            </div>
            <Footer />
        </div>
    );
};

export default About;
