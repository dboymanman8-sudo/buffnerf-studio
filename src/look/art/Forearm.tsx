// Illustration: a flexed arm with the muscles lit up (for strength / grip facts).
import React from 'react';
export const Forearm: React.FC<{glow?: number}> = ({glow = 1}) => (
  <svg viewBox="0 0 200 200" width="100%" height="100%">
    <defs>
      <radialGradient id="bg" cx="50%" cy="45%" r="60%"><stop offset="0" stopColor="#2e3560" /><stop offset="1" stopColor="#171a30" /></radialGradient>
      <radialGradient id="hot" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffb3a8" /><stop offset="1" stopColor="#ff5a5f" /></radialGradient>
    </defs>
    <rect width="200" height="200" fill="url(#bg)" />
    {/* sleeve */}
    <path d="M-10 168 L40 150 L52 186 L-10 210 Z" fill="#FFD23F" />
    {/* upper arm + bicep */}
    <path d="M40 150 C46 118 70 96 96 96 C120 96 132 112 128 128 C124 142 100 150 52 186 Z" fill="#2a2b36" />
    <ellipse cx="92" cy="118" rx="30" ry="18" fill="url(#hot)" opacity={0.65 + 0.35 * glow} transform="rotate(-18 92 118)" />
    {/* forearm up to the fist */}
    <path d="M110 108 C118 84 126 62 134 46 L158 54 C150 74 140 98 128 124 Z" fill="#2a2b36" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${118 + i * 7} ${104 - i * 2} C${126 + i * 6} ${84} ${134 + i * 5} ${66} ${140 + i * 5} ${54}`} stroke="#ff7a7a" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.6 + 0.4 * glow} />
    ))}
    <circle cx="146" cy="40" r="22" fill="#2a2b36" />
    <path d="M132 32 h24 M130 41 h28 M132 50 h22" stroke="#40425a" strokeWidth={4} strokeLinecap="round" />
    {/* power lines */}
    <path d="M176 26 l14 -8 M180 44 l16 0 M174 62 l14 8" stroke="#FFD23F" strokeWidth={6} strokeLinecap="round" />
    <path d="M60 70 l-10 -12 M76 60 l-4 -16" stroke="#FFD23F" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
