import React from "react";

interface ReturnItemIllustrationProps {
    className?: string;
}

/**
 * Transparent vector illustration depicting an ASTU student happily returning
 * a recovered backpack/device to its relieved, smiling rightful owner.
 * Designed with zero background box/frame so it blends seamlessly across
 * both light and dark themes.
 */
export default function ReturnItemIllustration({
    className = "",
}: ReturnItemIllustrationProps) {
    return (
        <svg
            viewBox="0 0 640 460"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Illustration of one student returning a recovered belonging to its happy rightful owner"
            style={{ marginTop: 0, marginLeft: 0, marginRight: 0 }}
            className={`mt-0 ml-0 mr-0 block h-auto w-full bg-transparent ${className}`}
        >
            <defs>
                {/* Soft transparent radial ambient aura behind the interaction */}
                <radialGradient id="fb-aura-center" cx="50%" cy="48%" r="48%">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                    <stop offset="55%" stopColor="#3B82F6" stopOpacity="0.10" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </radialGradient>

                <linearGradient id="fb-finder-hoodie" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#047857" />
                </linearGradient>

                <linearGradient id="fb-owner-jacket" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#4F46E5" />
                </linearGradient>

                <linearGradient id="fb-bag-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#D97706" />
                </linearGradient>

                <linearGradient id="fb-pants-left" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#1E293B" />
                </linearGradient>

                <linearGradient id="fb-pants-right" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#312E81" />
                    <stop offset="100%" stopColor="#1E1B4B" />
                </linearGradient>

                <linearGradient id="fb-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.7" />
                    <stop offset="50%" stopColor="#FBBF24" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.7" />
                </linearGradient>
            </defs>

            {/* Transparent Ambient Glow Halo */}
            <circle cx="320" cy="225" r="215" fill="url(#fb-aura-center)" />

            {/* Subtle Decorative Dotted Connection Orbit (No boxes/cards) */}
            <path
                d="M155 112 C240 48, 400 48, 485 112"
                stroke="url(#fb-arc-grad)"
                strokeWidth="2.5"
                strokeDasharray="6 7"
                strokeLinecap="round"
            />

            {/* Floating Verification Check Badge Above Handover */}
            <g className="animate-[pulse_4s_ease-in-out_infinite]">
                <circle cx="320" cy="72" r="24" fill="#10B981" fillOpacity="0.16" />
                <circle
                    cx="320"
                    cy="72"
                    r="17"
                    fill="#10B981"
                    stroke="#FFFFFF"
                    strokeOpacity="0.7"
                    strokeWidth="2"
                />
                <path
                    d="M312.5 72.5 L317.8 77.8 L328.5 66.5"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </g>

            {/* Subtle Sparkles Communicating Joy & Trust */}
            <g fill="#FBBF24">
                <path d="M402 108 L405 115 L412 118 L405 121 L402 128 L399 121 L392 118 L399 115 Z" opacity="0.9" />
                <path d="M238 118 L240 123 L245 125 L240 127 L238 132 L236 127 L231 125 L236 123 Z" opacity="0.75" />
                <circle cx="525" cy="145" r="4" opacity="0.65" />
                <circle cx="115" cy="155" r="4" opacity="0.55" />
            </g>
            <g fill="#34D399" opacity="0.65">
                <circle cx="468" cy="78" r="3.5" />
                <circle cx="176" cy="84" r="3" />
            </g>

            {/* Soft Ground Shadows (Completely transparent fade, no rectangle) */}
            <ellipse cx="182" cy="408" rx="86" ry="13" fill="#0F172A" fillOpacity="0.16" />
            <ellipse cx="458" cy="408" rx="86" ry="13" fill="#0F172A" fillOpacity="0.16" />

            {/* ================================================================= */}
            {/* LEFT CHARACTER: HELPFUL FINDER (Extending & Returning Lost Item)   */}
            {/* ================================================================= */}
            <g>
                {/* Back Arm (Supporting from below) */}
                <path
                    d="M190 218 C220 245, 250 250, 276 238"
                    stroke="#047857"
                    strokeWidth="22"
                    strokeLinecap="round"
                />
                <circle cx="279" cy="237" r="10" fill="#8D5524" />

                {/* Legs */}
                <path
                    d="M158 292 L146 392"
                    stroke="url(#fb-pants-left)"
                    strokeWidth="26"
                    strokeLinecap="round"
                />
                <path
                    d="M196 292 L212 392"
                    stroke="url(#fb-pants-left)"
                    strokeWidth="26"
                    strokeLinecap="round"
                />

                {/* Shoes */}
                <path
                    d="M132 396 C132 387, 158 387, 164 396 L168 403 C152 406, 134 405, 132 396 Z"
                    fill="#F8FAFC"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                />
                <path
                    d="M198 396 C198 387, 224 387, 232 396 L234 403 C218 406, 200 405, 198 396 Z"
                    fill="#F8FAFC"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                />

                {/* Torso (Emerald Hoodie) */}
                <path
                    d="M136 196 C136 178, 218 178, 218 196 L222 296 C222 308, 132 308, 132 296 Z"
                    fill="url(#fb-finder-hoodie)"
                />
                {/* Hoodie Collar & Lanyard / Student Tag */}
                <path
                    d="M156 186 Q177 204 198 186"
                    stroke="#A7F3D0"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                />
                <path
                    d="M164 192 L176 238 L188 192"
                    stroke="#ECFDF5"
                    strokeOpacity="0.65"
                    strokeWidth="2.5"
                    fill="none"
                />
                <rect x="170" y="236" width="13" height="17" rx="3" fill="#FFFFFF" fillOpacity="0.9" />

                {/* Head & Neck */}
                <rect x="167" y="156" width="20" height="24" rx="8" fill="#8D5524" />
                <circle cx="179" cy="134" r="30" fill="#A56938" />
                {/* Hair */}
                <path
                    d="M148 130 C147 104, 173 94, 196 102 C209 107, 213 122, 207 132 C197 117, 166 116, 152 132 Z"
                    fill="#1E293B"
                />
                {/* Warm Friendly Eyes & Smile (Looking Right Toward Owner) */}
                <circle cx="192" cy="132" r="3" fill="#1E293B" />
                <circle cx="177" cy="132" r="3" fill="#1E293B" />
                <path
                    d="M179 144 Q187 151 196 143"
                    stroke="#451A03"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    fill="none"
                />
                {/* Cheek warmth */}
                <circle cx="197" cy="139" r="4" fill="#F43F5E" fillOpacity="0.22" />

                {/* Front Arm Offering the Recovered Item */}
                <path
                    d="M162 206 C195 234, 240 232, 278 214"
                    stroke="#10B981"
                    strokeWidth="23"
                    strokeLinecap="round"
                />
                <circle cx="282" cy="212" r="10.5" fill="#A56938" />
            </g>

            {/* ================================================================= */}
            {/* CENTERPIECE: RECOVERED ITEM BEING HANDED OVER                     */}
            {/* ================================================================= */}
            <g transform="translate(278, 174)">
                {/* Glowing Trust Ring Around Handover */}
                <circle cx="42" cy="42" r="52" fill="#FBBF24" fillOpacity="0.14" />

                {/* Recovered Backpack / Satchel + Glowing Tag */}
                <path
                    d="M28 16 C28 5, 56 5, 56 16"
                    stroke="#92400E"
                    strokeWidth="5"
                    strokeLinecap="round"
                    fill="none"
                />
                <rect
                    x="14"
                    y="15"
                    width="56"
                    height="62"
                    rx="16"
                    fill="url(#fb-bag-grad)"
                    stroke="#FEF3C7"
                    strokeWidth="2"
                />
                {/* Top Flap */}
                <path
                    d="M15 31 C15 20, 22 16, 42 16 C62 16, 69 20, 69 31 L69 40 C55 46, 29 46, 15 40 Z"
                    fill="#FBBF24"
                />
                {/* Front Pocket & Buckles */}
                <rect x="24" y="48" width="36" height="20" rx="6" fill="#B45309" fillOpacity="0.45" />
                <rect x="37" y="37" width="10" height="12" rx="3" fill="#FFFBEB" />
                {/* Returned ID / Tag Hanging off Side */}
                <g transform="translate(59, 44) rotate(12)">
                    <rect x="0" y="0" width="17" height="22" rx="4" fill="#FFFFFF" stroke="#10B981" strokeWidth="2" />
                    <path d="M5 11 L8 14 L13 8" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </g>
            </g>

            {/* ================================================================= */}
            {/* RIGHT CHARACTER: HAPPY OWNER (Happily Accepting Item)             */}
            {/* ================================================================= */}
            <g>
                {/* Back Arm (Welcoming Gesture) */}
                <path
                    d="M448 212 C418 232, 392 228, 366 216"
                    stroke="#4338CA"
                    strokeWidth="21"
                    strokeLinecap="round"
                />
                <circle cx="362" cy="215" r="10" fill="#C68642" />

                {/* Legs */}
                <path
                    d="M442 292 L430 392"
                    stroke="url(#fb-pants-right)"
                    strokeWidth="26"
                    strokeLinecap="round"
                />
                <path
                    d="M478 292 L494 392"
                    stroke="url(#fb-pants-right)"
                    strokeWidth="26"
                    strokeLinecap="round"
                />

                {/* Shoes */}
                <path
                    d="M408 396 C408 387, 434 387, 442 396 L444 403 C428 406, 410 405, 408 396 Z"
                    fill="#F8FAFC"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                />
                <path
                    d="M474 396 C474 387, 500 387, 508 396 L510 403 C494 406, 476 405, 474 396 Z"
                    fill="#F8FAFC"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                />

                {/* Torso (Blue/Indigo Jacket over Light Shirt) */}
                <path
                    d="M422 196 C422 178, 504 178, 504 196 L508 296 C508 308, 418 308, 418 296 Z"
                    fill="url(#fb-owner-jacket)"
                />
                {/* Inner White Shirt V-Neck */}
                <path
                    d="M446 184 L462 222 L478 184 Z"
                    fill="#F8FAFC"
                    fillOpacity="0.92"
                />

                {/* Head & Neck */}
                <rect x="452" y="156" width="20" height="24" rx="8" fill="#C68642" />
                <circle cx="460" cy="134" r="30" fill="#D49A60" />
                {/* Hair (Stylish Waves) */}
                <path
                    d="M430 132 C428 103, 456 91, 480 100 C495 106, 498 130, 490 144 C484 123, 458 112, 434 127 Z"
                    fill="#1E1B4B"
                />
                {/* Happy Cheerful Eyes (Curved Joyful Arcs) & Wide Grateful Smile */}
                <path
                    d="M441 131 Q445 126 449 131"
                    stroke="#1E1B4B"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    fill="none"
                />
                <path
                    d="M457 131 Q461 126 465 131"
                    stroke="#1E1B4B"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    fill="none"
                />
                <path
                    d="M442 141 Q452 154 463 141 Z"
                    fill="#FFFFFF"
                    stroke="#7C2D12"
                    strokeWidth="2"
                    strokeLinejoin="round"
                />
                {/* Rosy Happy Cheeks */}
                <circle cx="439" cy="139" r="4.5" fill="#FB7185" fillOpacity="0.32" />
                <circle cx="467" cy="139" r="4.5" fill="#FB7185" fillOpacity="0.32" />

                {/* Front Arm Reaching Out Happily to Receive Item */}
                <path
                    d="M472 208 C438 238, 396 244, 362 232"
                    stroke="#3B82F6"
                    strokeWidth="22"
                    strokeLinecap="round"
                />
                <circle cx="358" cy="231" r="10.5" fill="#D49A60" />
            </g>

            {/* Small Heart Accent Floating Above the Happy Receiver */}
            <path
                d="M503 110 C503 105, 510 103, 513 108 C516 103, 523 105, 523 110 C523 117, 513 123, 513 123 C513 123, 503 117, 503 110 Z"
                fill="#F43F5E"
                fillOpacity="0.85"
            />
        </svg>
    );
}

