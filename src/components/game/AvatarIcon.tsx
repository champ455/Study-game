import React from 'react';

export default function AvatarIcon({ type, className = "" }: { type: string, className?: string }) {
    if (type === 'minion') {
        return (
            <svg viewBox="0 0 100 100" className={className}>
                {/* Body (Pill shape) */}
                <rect x="20" y="10" width="60" height="80" rx="30" fill="#fde047" />
                
                {/* Overalls */}
                <path d="M 20 65 L 80 65 L 80 75 Q 80 90 50 90 Q 20 90 20 75 Z" fill="#3b82f6" />
                <path d="M 30 55 L 70 55 L 70 65 L 30 65 Z" fill="#3b82f6" />
                {/* Suspenders */}
                <line x1="20" y1="45" x2="33" y2="55" stroke="#2563eb" strokeWidth="6" strokeLinecap="round" />
                <line x1="80" y1="45" x2="67" y2="55" stroke="#2563eb" strokeWidth="6" strokeLinecap="round" />
                
                {/* Goggle Strap */}
                <rect x="20" y="32" width="60" height="8" fill="#1e293b" />
                
                {/* Goggles */}
                <circle cx="36" cy="36" r="14" fill="#ffffff" stroke="#94a3b8" strokeWidth="5" />
                <circle cx="64" cy="36" r="14" fill="#ffffff" stroke="#94a3b8" strokeWidth="5" />
                
                {/* Eyes (Brown Irises) */}
                <circle cx="36" cy="36" r="5" fill="#78350f" />
                <circle cx="64" cy="36" r="5" fill="#78350f" />
                {/* Pupils */}
                <circle cx="36" cy="36" r="2.5" fill="#000000" />
                <circle cx="64" cy="36" r="2.5" fill="#000000" />
                {/* Catchlights */}
                <circle cx="38" cy="34" r="1.5" fill="#ffffff" />
                <circle cx="66" cy="34" r="1.5" fill="#ffffff" />
                
                {/* Smile */}
                <path d="M 40 52 Q 50 58 60 52" stroke="#422006" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </svg>
        )
    }
    
    if (type === 'white-cat') {
        return (
            <svg viewBox="0 0 100 100" className={className}>
                {/* Ears */}
                <polygon points="20,45 20,15 45,35" fill="#ffffff" />
                <polygon points="80,45 80,15 55,35" fill="#ffffff" />
                <polygon points="24,39 24,22 38,34" fill="#fbcfe8" />
                <polygon points="76,39 76,22 62,34" fill="#fbcfe8" />
                {/* Face */}
                <ellipse cx="50" cy="55" rx="36" ry="30" fill="#ffffff" />
                {/* Eyes (big, cute) */}
                <circle cx="34" cy="54" r="7.5" fill="#0f172a" />
                <circle cx="66" cy="54" r="7.5" fill="#0f172a" />
                {/* Eye Highlights */}
                <circle cx="36" cy="52" r="2.5" fill="#ffffff" />
                <circle cx="68" cy="52" r="2.5" fill="#ffffff" />
                {/* Blush */}
                <ellipse cx="24" cy="62" rx="4" ry="2" fill="#fecdd3" opacity="0.8"/>
                <ellipse cx="76" cy="62" rx="4" ry="2" fill="#fecdd3" opacity="0.8"/>
                {/* Tiny Nose */}
                <ellipse cx="50" cy="63" rx="3" ry="2" fill="#f472b6" />
                {/* Cute Mouth */}
                <path d="M 46 66 Q 50 70 50 66 Q 50 70 54 66" stroke="#0f172a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </svg>
        )
    }


    // Generic fallback
    return (
        <svg viewBox="0 0 100 100" className={className}>
            <circle cx="50" cy="50" r="45" fill="#334155" />
            <circle cx="50" cy="35" r="15" fill="#94a3b8" />
            <path d="M25,80 Q50,50 75,80" stroke="#94a3b8" strokeWidth="15" strokeLinecap="round" fill="none" />
        </svg>
    )
}
