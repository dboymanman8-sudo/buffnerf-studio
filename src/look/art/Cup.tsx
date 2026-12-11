// Illustration: a takeaway coffee cup with "UM" scrawled on it in marker.
import React from 'react';
export const CupUm: React.FC = () => (
  <svg viewBox="0 0 200 200" width="100%" height="100%">
    <defs>
      <radialGradient id="cbg" cx="50%" cy="45%" r="60%"><stop offset="0" stopColor="#f6e3c6" /><stop offset="1" stopColor="#d9b98f" /></radialGradient>
    </defs>
    <rect width="200" height="200" fill="url(#cbg)" />
    <path d="M58 52 L142 52 L130 178 L70 178 Z" fill="#ffffff" />
    <path d="M62 92 L138 92 L134 132 L66 132 Z" fill="#c98a4b" />
    <rect x="52" y="38" width="96" height="16" rx="6" fill="#2f6f6b" />
    <rect x="66" y="28" width="68" height="12" rx="5" fill="#2f6f6b" />
    <text x="100" y="124" textAnchor="middle" fontFamily="Mont, sans-serif" fontWeight={900} fontSize={34} fill="#1b1d2a" transform="rotate(-6 100 112)">UM</text>
    <path d="M86 150 q14 8 28 0" stroke="#e0605a" strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d="M150 70 l14 -10 M154 90 l18 0" stroke="#FF5A5F" strokeWidth={5} strokeLinecap="round" />
  </svg>
);
