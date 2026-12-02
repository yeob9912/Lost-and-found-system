import React from "react";

interface DirectSupportIllustrationProps {
    className?: string;
}

/**
 * Transparent vector illustration depicting a student sending an email/support
 * inquiry directly to a helpful ASTU campus administrator.
 * Blends naturally into both light and dark themes with zero background frame.
 */
export default function DirectSupportIllustration({
    className = "",
}: DirectSupportIllustrationProps) {
    return (
        <svg
            viewBox="0 0 620 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Illustration of a student sending a message directly to campus administration support"
            style={{ marginTop: 0, marginLeft: 0, marginRight: 0 }}
            className={`mt-0 ml-0 mr-0 block h-auto w-full bg-transparent ${className}`}
        >
            <defs>
                <radialGradient id="fb-support-aura" cx="50%" cy="50%" r="48%">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
                    <stop offset="60%" stopColor="#0EA5E9" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </radialGradient>

                <linearGradient id="fb-student-top" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#047857" />
                </linearGradient>

                <linearGradient id="fb-admin-top" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#4338CA" />
                </linearGradient>

                <linearGradient id="fb-envelope-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="100%" stopColor="#ECFDF5" />
                </linearGradient>

                <linearGradient id="fb-flight-arc" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#6366F1" stopOpacity="0.85" />
                </linearGradient>
            </defs>

            {/* Transparent Ambient Aura */}
            <circle cx="310" cy="200" r="190" fill="url(#fb-support-aura)" />

            {/* Subtle Ground Ellipses */}
            <ellipse cx="155" cy="348" rx="95" ry="12" fill="#0F172A" fillOpacity="0.14" />
            <ellipse cx="465" cy="348" rx="95" ry="12" fill="#0F172A" fillOpacity="0.14" />

            {/* ================================================================= */}
            {/* LEFT SIDE: STUDENT COMPOSING & SENDING MESSAGE ON LAPTOP          */}
            {/* ================================================================= */}
            <g>
                {/* Desk Line */}
                <rect x="64" y="294" width="192" height="10" rx="5" fill="#94A3B8" fillOpacity="0.45" />
                <rect x="86" y="304" width="8" height="42" rx="4" fill="#64748B" fillOpacity="0.4" />
                <rect x="226" y="304" width="8" height="42" rx="4" fill="#64748B" fillOpacity="0.4" />

                {/* Student Torso (Emerald Top) */}
                <path
                    d="M84 226 C84 205, 166 205, 166 226 L172 294 L78 294 Z"
                    fill="url(#fb-student-top)"
                />
                {/* Head & Neck */}
                <rect x="115" y="185" width="18" height="22" rx="7" fill="#9C6133" />
                <circle cx="126" cy="162" r="27" fill="#B57544" />
                {/* Hair */}
                <path
                    d="M98 158 C98 134, 123 124, 144 132 C154 137, 157 151, 152 162 C142 146, 114 146, 102 161 Z"
                    fill="#1E293B"
                />
                {/* Eyes & Friendly Expression */}
                <circle cx="136" cy="161" r="2.8" fill="#1E293B" />
                <circle cx="123" cy="161" r="2.8" fill="#1E293B" />
                <path
                    d="M124 172 Q132 178 140 171"
                    stroke="#451A03"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                />

                {/* Arm Typing on Laptop */}
                <path
                    d="M110 234 C128 258, 154 276, 182 284"
                    stroke="#059669"
                    strokeWidth="19"
                    strokeLinecap="round"
                />
                <circle cx="184" cy="285" r="8.5" fill="#B57544" />

                {/* Open Laptop */}
                <path d="M168 294 L236 294 L244 287 L176 287 Z" fill="#475569" />
                <path
                    d="M174 287 L194 236 L252 236 L236 287 Z"
                    fill="#1E293B"
                    stroke="#38BDF8"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                />
                {/* Compose Window Lines on Laptop Screen */}
                <rect x="197" y="246" width="38" height="4" rx="2" fill="#34D399" />
                <rect x="193" y="255" width="32" height="3" rx="1.5" fill="#94A3B8" fillOpacity="0.7" />
                <rect x="190" y="263" width="24" height="3" rx="1.5" fill="#94A3B8" fillOpacity="0.55" />
            </g>

            {/* ================================================================= */}
            {/* CENTER: MESSAGE / EMAIL FLYING TO ADMIN SUPPORT DESK              */}
            {/* ================================================================= */}
            {/* Dotted Flight Path */}
            <path
                d="M215 215 C258 110, 365 95, 424 196"
                stroke="url(#fb-flight-arc)"
                strokeWidth="3"
                strokeDasharray="7 7"
                strokeLinecap="round"
            />

            {/* Floating Email Envelope Centerpiece */}
            <g transform="translate(274, 98) rotate(-6)" className="animate-[pulse_4s_ease-in-out_infinite]">
                <rect
                    x="0"
                    y="0"
                    width="74"
                    height="50"
                    rx="11"
                    fill="url(#fb-envelope-grad)"
                    stroke="#10B981"
                    strokeWidth="2.5"
                />
                <path
                    d="M4 6 L37 30 L70 6"
                    stroke="#10B981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                />
                {/* Tiny Notification Badge */}
                <circle cx="69" cy="5" r="10" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
                <path d="M65 5 L68 8 L73 2.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </g>

            {/* Floating Paper Plane Following Trajectory */}
            <g transform="translate(368, 126) rotate(22)">
                <path
                    d="M0 14 L34 0 L22 30 L14 19 Z"
                    fill="#38BDF8"
                    stroke="#E0F2FE"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                />
                <path d="M14 19 L34 0" stroke="#0284C7" strokeWidth="1.5" />
            </g>

            {/* Subtle Decorative Sparkles */}
            <circle cx="248" cy="126" r="4" fill="#34D399" fillOpacity="0.7" />
            <circle cx="386" cy="96" r="3.5" fill="#FBBF24" fillOpacity="0.85" />
            <circle cx="315" cy="172" r="3" fill="#38BDF8" fillOpacity="0.65" />

            {/* ================================================================= */}
            {/* RIGHT SIDE: CAMPUS ADMINISTRATOR RECEIVING & REPLYING             */}
            {/* ================================================================= */}
            <g>
                {/* Desk Line */}
                <rect x="366" y="294" width="192" height="10" rx="5" fill="#94A3B8" fillOpacity="0.45" />
                <rect x="388" y="304" width="8" height="42" rx="4" fill="#64748B" fillOpacity="0.4" />
                <rect x="528" y="304" width="8" height="42" rx="4" fill="#64748B" fillOpacity="0.4" />

                {/* Admin Monitor Screen */}
                <rect x="380" y="226" width="68" height="46" rx="7" fill="#1E293B" stroke="#6366F1" strokeOpacity="0.55" strokeWidth="2" />
                <rect x="410" y="272" width="8" height="22" fill="#64748B" />
                <rect x="396" y="289" width="36" height="5" rx="2.5" fill="#475569" />
                {/* Incoming Chat / Inbox Bars on Admin Screen */}
                <rect x="388" y="236" width="44" height="7" rx="3.5" fill="#38BDF8" fillOpacity="0.85" />
                <rect x="396" y="248" width="44" height="7" rx="3.5" fill="#34D399" fillOpacity="0.85" />
                <rect x="388" y="260" width="28" height="5" rx="2.5" fill="#94A3B8" fillOpacity="0.6" />

                {/* Admin Torso (Blue/Indigo Jacket) */}
                <path
                    d="M454 226 C454 205, 536 205, 536 226 L542 294 L448 294 Z"
                    fill="url(#fb-admin-top)"
                />
                {/* White Collar Accent + Admin Shield Pin */}
                <path d="M477 210 L495 244 L513 210 Z" fill="#F8FAFC" fillOpacity="0.92" />
                <circle cx="516" cy="242" r="7" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
                <path d="M513 242 L515 244 L519 240" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

                {/* Head & Neck */}
                <rect x="486" y="185" width="18" height="22" rx="7" fill="#C68642" />
                <circle cx="494" cy="162" r="27" fill="#D49A60" />
                {/* Hair */}
                <path
                    d="M466 159 C466 133, 492 123, 514 132 C525 137, 526 156, 520 168 C514 150, 492 142, 470 156 Z"
                    fill="#1E1B4B"
                />
                {/* Headset Mic (Support Cue) */}
                <path
                    d="M519 156 C523 166, 517 177, 502 178"
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                />
                <circle cx="520" cy="158" r="5" fill="#0284C7" />

                {/* Welcoming Eyes & Warm Smile */}
                <circle cx="483" cy="161" r="2.8" fill="#1E1B4B" />
                <circle cx="496" cy="161" r="2.8" fill="#1E1B4B" />
                <path
                    d="M481 171 Q489 178 498 171"
                    stroke="#7C2D12"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    fill="none"
                />

                {/* Arm Reaching to Respond */}
                <path
                    d="M466 238 C450 258, 434 274, 418 282"
                    stroke="#3B82F6"
                    strokeWidth="19"
                    strokeLinecap="round"
                />
                <circle cx="416" cy="283" r="8.5" fill="#D49A60" />
            </g>

            {/* Reply Speech Bubble Above Admin */}
            <g transform="translate(518, 108)">
                <rect
                    x="0"
                    y="0"
                    width="54"
                    height="36"
                    rx="12"
                    fill="#10B981"
                    fillOpacity="0.92"
                />
                <path d="M12 34 L6 44 L22 36 Z" fill="#10B981" fillOpacity="0.92" />
                <circle cx="17" cy="18" r="3" fill="#FFFFFF" />
                <circle cx="27" cy="18" r="3" fill="#FFFFFF" />
                <circle cx="37" cy="18" r="3" fill="#FFFFFF" />
            </g>
        </svg>
    );
}

