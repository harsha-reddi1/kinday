"use client";

import React from "react";

const S = {
  stroke: "#292524",
  strokeWidth: 3.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function KinDayMascot({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      {/* Crest */}
      <path d="M36 14 C33 7, 41 6, 40 13 C43 7, 49 9, 45 15" fill="#F59E0B" {...S} />
      {/* Body */}
      <ellipse cx="40" cy="45" rx="24" ry="23" fill="#FCD34D" {...S} />
      {/* Wings */}
      <path d="M16 42 C10 44, 11 54, 18 53" fill="#FBBF24" {...S} />
      <path d="M64 42 C70 44, 69 54, 62 53" fill="#FBBF24" {...S} />
      {/* Eyes */}
      <circle cx="31" cy="39" r="3.4" fill="#1C1917" />
      <circle cx="49" cy="39" r="3.4" fill="#1C1917" />
      <circle cx="32.2" cy="37.8" r="1.2" fill="#FFFFFF" />
      <circle cx="50.2" cy="37.8" r="1.2" fill="#FFFFFF" />
      {/* Rosy Cheeks */}
      <ellipse cx="24" cy="45" rx="4" ry="2.5" fill="#FB7185" opacity="0.65" />
      <ellipse cx="56" cy="45" rx="4" ry="2.5" fill="#FB7185" opacity="0.65" />
      {/* Beak */}
      <polygon points="35,44 45,44 40,51" fill="#EA580C" {...S} />
      {/* Feet */}
      <path d="M32 67 L32 73 M29 73 L35 73" {...S} />
      <path d="M48 67 L48 73 M45 73 L51 73" {...S} />
    </svg>
  );
}

export function PeekabooHiderSvg({ kind, className = "w-24 h-24" }: { kind: "tree" | "cloud" | "gift" | "basket"; className?: string }) {
  switch (kind) {
    case "tree":
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <rect x="43" y="60" width="14" height="28" rx="4" fill="#92400E" {...S} />
          <circle cx="50" cy="42" r="24" fill="#34D399" {...S} />
          <circle cx="32" cy="48" r="16" fill="#10B981" {...S} />
          <circle cx="68" cy="48" r="16" fill="#10B981" {...S} />
          <circle cx="42" cy="36" r="4" fill="#A7F3D0" />
        </svg>
      );
    case "cloud":
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M28 68 H74 C82 68, 88 62, 88 54 C88 47, 82 41, 75 41 C73 30, 63 22, 51 22 C38 22, 28 31, 27 43 C20 44, 14 50, 14 57 C14 63, 20 68, 28 68 Z"
            fill="#FFFFFF"
            {...S}
          />
          <circle cx="42" cy="50" r="2.8" fill="#1C1917" />
          <circle cx="58" cy="50" r="2.8" fill="#1C1917" />
          <path d="M46 56 Q50 60 54 56" fill="none" {...S} />
        </svg>
      );
    case "gift":
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <rect x="20" y="38" width="60" height="46" rx="8" fill="#FB7185" {...S} />
          <rect x="16" y="28" width="68" height="14" rx="5" fill="#F43F5E" {...S} />
          <rect x="44" y="28" width="12" height="56" fill="#FDE047" {...S} />
          <path d="M50 28 C38 14, 28 24, 42 28 M50 28 C62 14, 72 24, 58 28" fill="#FDE047" {...S} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path d="M22 44 L78 44 L70 80 C69 83, 66 85, 62 85 H38 C34 85, 31 83, 30 80 Z" fill="#F59E0B" {...S} />
          <path d="M18 40 H82" {...S} strokeWidth="5" />
          <path d="M34 40 C34 22, 66 22, 66 40" fill="none" {...S} />
          <path d="M28 58 H72 M30 70 H70" fill="none" {...S} />
        </svg>
      );
  }
}

const COLOR_HEX: Record<string, string> = {
  erupu: "#EF4444",
  neelam: "#3B82F6",
  pasupu: "#FACC15",
  aakupachha: "#10B981",
  naaranja: "#F97316",
  oodaa: "#A855F7",
};

const ACHULU_GLYPHS: Record<string, string> = {
  "letter-a": "అ",
  "letter-aa": "ఆ",
  "letter-i": "ఇ",
  "letter-ee": "ఈ",
  "letter-u": "ఉ",
  "letter-oo": "ఊ",
  "letter-e": "ఎ",
  "letter-ae": "ఏ",
};

export function CardArtwork({
  id,
  className = "w-24 h-24",
}: {
  id: string;
  className?: string;
}) {
  // 1. Telugu Vowel Medallion
  if (id in ACHULU_GLYPHS) {
    return (
      <div
        className={`${className} rounded-3xl bg-white/90 border-2 border-orange-300 shadow-inner flex items-center justify-center`}
      >
        <span className="font-telugu text-5xl sm:text-6xl font-extrabold text-orange-600 leading-none">
          {ACHULU_GLYPHS[id]}
        </span>
      </div>
    );
  }

  // 2. Color Paint Drop Swatch
  if (id in COLOR_HEX) {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <path
          d="M50 12 C50 12, 80 46, 80 65 C80 81, 66 90, 50 90 C34 90, 20 81, 20 65 C20 46, 50 12, 50 12 Z"
          fill={COLOR_HEX[id]}
          {...S}
        />
        <path d="M37 58 C35 66, 39 74, 46 76" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }

  // 3. Bespoke Illustrated SVG Icons for Animals, Family, Body, Food, Actions & Objects
  switch (id) {
    case "aavu": // Cow
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="22" cy="36" rx="10" ry="7" fill="#44403C" {...S} />
          <ellipse cx="78" cy="36" rx="10" ry="7" fill="#44403C" {...S} />
          <path d="M32 24 C29 14, 36 14, 37 22" fill="#FDE68A" {...S} />
          <path d="M68 24 C71 14, 64 14, 63 22" fill="#FDE68A" {...S} />
          <rect x="24" y="22" width="52" height="58" rx="24" fill="#FFFFFF" {...S} />
          <circle cx="36" cy="32" r="8" fill="#44403C" />
          <circle cx="39" cy="44" r="3.5" fill="#1C1917" />
          <circle cx="61" cy="44" r="3.5" fill="#1C1917" />
          <ellipse cx="50" cy="64" rx="22" ry="15" fill="#FECDD3" {...S} />
          <circle cx="42" cy="63" r="2.5" fill="#9F1239" />
          <circle cx="58" cy="63" r="2.5" fill="#9F1239" />
          <path d="M44 71 Q50 75 56 71" fill="none" {...S} />
        </svg>
      );
    case "baathu": // Duck
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="52" r="30" fill="#FDE047" {...S} />
          <circle cx="39" cy="44" r="3.5" fill="#1C1917" />
          <circle cx="61" cy="44" r="3.5" fill="#1C1917" />
          <ellipse cx="50" cy="58" rx="16" ry="9" fill="#FB923C" {...S} />
          <path d="M44 22 C46 13, 55 13, 53 22" fill="#FACC15" {...S} />
        </svg>
      );
    case "simham": // Lion
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="52" r="34" fill="#EA580C" {...S} />
          <circle cx="50" cy="52" r="23" fill="#FCD34D" {...S} />
          <circle cx="41" cy="47" r="3.2" fill="#1C1917" />
          <circle cx="59" cy="47" r="3.2" fill="#1C1917" />
          <polygon points="45,55 55,55 50,61" fill="#78350F" {...S} />
          <path d="M43 65 Q50 70 57 65" fill="none" {...S} />
        </svg>
      );
    case "pilli": // Cat
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <polygon points="24,44 28,18 46,34" fill="#FDA4AF" {...S} />
          <polygon points="76,44 72,18 54,34" fill="#FDA4AF" {...S} />
          <ellipse cx="50" cy="56" rx="28" ry="25" fill="#FFE4E6" {...S} />
          <circle cx="40" cy="52" r="3.2" fill="#1C1917" />
          <circle cx="60" cy="52" r="3.2" fill="#1C1917" />
          <polygon points="46,59 54,59 50,64" fill="#F43F5E" />
          <path d="M18 56 H32 M18 63 H32 M68 56 H82 M68 63 H82" fill="none" {...S} />
        </svg>
      );
    case "kukka": // Dog
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="22" cy="52" rx="10" ry="20" fill="#B45309" {...S} />
          <ellipse cx="78" cy="52" rx="10" ry="20" fill="#B45309" {...S} />
          <circle cx="50" cy="52" r="27" fill="#FDE68A" {...S} />
          <circle cx="40" cy="46" r="3.4" fill="#1C1917" />
          <circle cx="60" cy="46" r="3.4" fill="#1C1917" />
          <ellipse cx="50" cy="56" rx="6" ry="4.5" fill="#1C1917" />
          <path d="M44 64 Q50 70 56 64" fill="none" {...S} />
          <path d="M47 68 C47 76, 53 76, 53 68" fill="#FB7185" {...S} />
        </svg>
      );
    case "gorre": // Sheep
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="34" cy="36" r="14" fill="#FFFFFF" {...S} />
          <circle cx="66" cy="36" r="14" fill="#FFFFFF" {...S} />
          <circle cx="50" cy="28" r="15" fill="#FFFFFF" {...S} />
          <circle cx="30" cy="56" r="14" fill="#FFFFFF" {...S} />
          <circle cx="70" cy="56" r="14" fill="#FFFFFF" {...S} />
          <ellipse cx="50" cy="54" rx="20" ry="22" fill="#F5D0FE" {...S} />
          <circle cx="43" cy="50" r="3" fill="#1C1917" />
          <circle cx="57" cy="50" r="3" fill="#1C1917" />
          <path d="M45 60 Q50 64 55 60" fill="none" {...S} />
        </svg>
      );
    case "kappa": // Frog
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="34" cy="32" r="11" fill="#84CC16" {...S} />
          <circle cx="66" cy="32" r="11" fill="#84CC16" {...S} />
          <ellipse cx="50" cy="58" rx="32" ry="24" fill="#A3E635" {...S} />
          <circle cx="34" cy="32" r="5" fill="#FFFFFF" />
          <circle cx="66" cy="32" r="5" fill="#FFFFFF" />
          <circle cx="34" cy="32" r="2.5" fill="#1C1917" />
          <circle cx="66" cy="32" r="2.5" fill="#1C1917" />
          <path d="M36 60 Q50 70 64 60" fill="none" {...S} />
        </svg>
      );
    case "enugu": // Elephant
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="22" cy="50" rx="14" ry="22" fill="#93C5FD" {...S} />
          <ellipse cx="78" cy="50" rx="14" ry="22" fill="#93C5FD" {...S} />
          <circle cx="50" cy="48" r="24" fill="#BFDBFE" {...S} />
          <path d="M44 54 C44 76, 58 80, 62 72" fill="none" stroke="#60A5FA" strokeWidth="10" strokeLinecap="round" />
          <path d="M44 54 C44 76, 58 80, 62 72" fill="none" {...S} />
          <circle cx="40" cy="42" r="3" fill="#1C1917" />
          <circle cx="60" cy="42" r="3" fill="#1C1917" />
        </svg>
      );
    case "kothi": // Monkey
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="20" cy="48" r="10" fill="#D97706" {...S} />
          <circle cx="80" cy="48" r="10" fill="#D97706" {...S} />
          <circle cx="50" cy="50" r="26" fill="#B45309" {...S} />
          <ellipse cx="50" cy="58" rx="19" ry="14" fill="#FDE68A" {...S} />
          <circle cx="42" cy="44" r="3.2" fill="#1C1917" />
          <circle cx="58" cy="44" r="3.2" fill="#1C1917" />
          <path d="M43 60 Q50 65 57 60" fill="none" {...S} />
        </svg>
      );
    case "kodi": // Rooster
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path d="M38 24 C36 14, 46 14, 46 22 C48 12, 58 14, 56 23" fill="#EF4444" {...S} />
          <circle cx="50" cy="54" r="26" fill="#FFFFFF" {...S} />
          <circle cx="42" cy="48" r="3" fill="#1C1917" />
          <polygon points="48,52 60,55 48,60" fill="#F59E0B" {...S} />
          <ellipse cx="46" cy="64" rx="5" ry="6" fill="#EF4444" {...S} />
        </svg>
      );
    case "chepa": // Fish
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <polygon points="68,50 88,34 88,66" fill="#38BDF8" {...S} />
          <ellipse cx="44" cy="50" rx="28" ry="20" fill="#0EA5E9" {...S} />
          <circle cx="30" cy="46" r="4" fill="#FFFFFF" />
          <circle cx="29" cy="46" r="2" fill="#1C1917" />
          <path d="M44 42 Q50 50 44 58" fill="none" {...S} />
        </svg>
      );
    case "pakshi": // Bird
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="48" cy="54" rx="25" ry="21" fill="#60A5FA" {...S} />
          <ellipse cx="42" cy="56" rx="13" ry="10" fill="#BAE6FD" {...S} />
          <polygon points="71,48 84,52 71,56" fill="#F59E0B" {...S} />
          <circle cx="60" cy="46" r="3" fill="#1C1917" />
        </svg>
      );
    case "banthi": // Ball
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="50" r="34" fill="#FFFFFF" {...S} />
          <path d="M22 32 Q50 50 78 32" fill="none" {...S} />
          <path d="M22 68 Q50 50 78 68" fill="none" {...S} />
          <circle cx="50" cy="50" r="10" fill="#10B981" {...S} />
        </svg>
      );
    case "chandamaama": // Moon
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M58 18 C36 20, 22 38, 24 58 C26 76, 44 86, 66 80 C48 76, 40 60, 44 42 C46 31, 52 23, 58 18 Z"
            fill="#FDE047"
            {...S}
          />
          <polygon points="72,26 75,34 83,34 77,39 79,47 72,42 65,47 67,39 61,34 69,34" fill="#FBBF24" {...S} />
        </svg>
      );
    case "sooryudu": // Sun
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="50" r="22" fill="#FACC15" {...S} />
          <path d="M50 14 V22 M50 78 V86 M14 50 H22 M78 50 H86 M24 24 L30 30 M70 70 L76 76 M76 24 L70 30 M30 70 L24 76" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case "nakshathram": // Star
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <polygon
            points="50,12 61,38 88,40 67,58 74,86 50,71 26,86 33,58 12,40 39,38"
            fill="#FDE047"
            {...S}
          />
          <circle cx="43" cy="49" r="2.6" fill="#1C1917" />
          <circle cx="57" cy="49" r="2.6" fill="#1C1917" />
          <path d="M46 56 Q50 59 54 56" fill="none" {...S} />
        </svg>
      );
    case "paalu": // Milk bottle
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <rect x="34" y="34" width="32" height="50" rx="8" fill="#FFFFFF" {...S} />
          <rect x="38" y="20" width="24" height="14" rx="4" fill="#BAE6FD" {...S} />
          <rect x="38" y="52" width="24" height="26" rx="4" fill="#F0F9FF" />
        </svg>
      );
    case "neellu": // Water drop
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M50 14 C50 14, 78 48, 78 65 C78 79, 65 88, 50 88 C35 88, 22 79, 22 65 C22 48, 50 14, 50 14 Z"
            fill="#38BDF8"
            {...S}
          />
          <path d="M36 58 C34 66, 39 73, 45 75" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case "apple":
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path d="M50 26 C52 14, 62 12, 64 20 C58 24, 52 24, 50 26 Z" fill="#22C55E" {...S} />
          <path d="M50 30 C32 24, 18 38, 22 58 C25 76, 38 86, 50 82 C62 86, 75 76, 78 58 C82 38, 68 24, 50 30 Z" fill="#EF4444" {...S} />
          <path d="M34 44 C31 50, 32 58, 36 62" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case "aratipandu": // Banana
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M24 68 C40 84, 76 74, 80 34 C80 26, 72 22, 68 28 C64 52, 46 62, 26 58 C20 58, 19 64, 24 68 Z"
            fill="#FACC15"
            {...S}
          />
        </svg>
      );
    case "maamidi": // Mango
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path d="M52 22 C60 12, 72 16, 66 26 Z" fill="#22C55E" {...S} />
          <path
            d="M50 24 C32 24, 22 42, 26 62 C30 78, 46 86, 60 80 C74 74, 78 52, 68 36 C63 28, 57 24, 50 24 Z"
            fill="#FB923C"
            {...S}
          />
        </svg>
      );
    case "draaksha": // Grapes
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path d="M50 18 V28" {...S} />
          <circle cx="38" cy="38" r="10" fill="#A855F7" {...S} />
          <circle cx="62" cy="38" r="10" fill="#A855F7" {...S} />
          <circle cx="50" cy="40" r="10" fill="#C084FC" {...S} />
          <circle cx="42" cy="56" r="10" fill="#9333EA" {...S} />
          <circle cx="58" cy="56" r="10" fill="#9333EA" {...S} />
          <circle cx="50" cy="72" r="10" fill="#7E22CE" {...S} />
        </svg>
      );
    case "kaaru": // Car
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path d="M26 52 L34 32 H66 L74 52 Z" fill="#BAE6FD" {...S} />
          <rect x="16" y="48" width="68" height="22" rx="8" fill="#EF4444" {...S} />
          <circle cx="32" cy="72" r="9" fill="#44403C" {...S} />
          <circle cx="68" cy="72" r="9" fill="#44403C" {...S} />
        </svg>
      );
    case "railu": // Train
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <rect x="22" y="34" width="56" height="36" rx="8" fill="#EF4444" {...S} />
          <rect x="34" y="20" width="32" height="14" rx="4" fill="#FDE047" {...S} />
          <rect x="32" y="42" width="14" height="12" rx="2" fill="#FFFFFF" {...S} />
          <rect x="54" y="42" width="14" height="12" rx="2" fill="#FFFFFF" {...S} />
          <circle cx="32" cy="74" r="8" fill="#44403C" {...S} />
          <circle cx="68" cy="74" r="8" fill="#44403C" {...S} />
        </svg>
      );
    case "varsham": // Rain cloud
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M26 54 H74 C81 54, 86 49, 86 42 C86 36, 81 31, 74 31 C72 21, 63 14, 52 14 C40 14, 30 22, 29 33 C22 34, 16 39, 16 45 C16 50, 21 54, 26 54 Z"
            fill="#BAE6FD"
            {...S}
          />
          <path d="M34 64 L30 78 M50 64 L46 80 M66 64 L62 78" stroke="#0284C7" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
    case "pusthakam": // Book
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path d="M18 28 Q34 22 50 30 Q66 22 82 28 V76 Q66 70 50 78 Q34 70 18 76 Z" fill="#FFFFFF" {...S} />
          <path d="M50 30 V78" {...S} />
          <path d="M26 42 H42 M26 54 H42 M58 42 H74 M58 54 H74" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    default: {
      // Crisp illustrated vector badge for family/body/everyday cards
      const badgeMap: Record<string, { bg: string; glyph: string }> = {
        amma: { bg: "#FFE4E6", glyph: "అమ్మ" },
        naanna: { bg: "#E0F2FE", glyph: "నాన్న" },
        thaatha: { bg: "#FEF3C7", glyph: "తాత" },
        ammamma: { bg: "#F3E8FF", glyph: "అమ్మమ్మ" },
        kallu: { bg: "#E0F2FE", glyph: "👀" },
        mukku: { bg: "#FEF3C7", glyph: "👃" },
        noru: { bg: "#FFE4E6", glyph: "👄" },
        chevulu: { bg: "#FFEDD5", glyph: "👂" },
        chethulu: { bg: "#D1FAE5", glyph: "🙌" },
        kaallu: { bg: "#F3E8FF", glyph: "🦶" },
        annam: { bg: "#F5F5F4", glyph: "🍚" },
        laddu: { bg: "#FEF3C7", glyph: "🟠" },
        chappatlu: { bg: "#FEF3C7", glyph: "👏" },
        byebye: { bg: "#E0F2FE", glyph: "👋" },
        nidra: { bg: "#E0E7FF", glyph: "😴" },
        navvu: { bg: "#FEF9C3", glyph: "😄" },
        chenchaa: { bg: "#F5F5F4", glyph: "🥄" },
        cheppu: { bg: "#E0F2FE", glyph: "👟" },
      };
      const entry = badgeMap[id];
      if (entry && /^[\u0C00-\u0C7F]+$/.test(entry.glyph)) {
        return (
          <div
            className={`${className} rounded-full border-2 border-stone-800/80 flex items-center justify-center shadow-sm`}
            style={{ backgroundColor: entry.bg }}
          >
            <span className="font-telugu text-xl sm:text-2xl font-extrabold text-stone-900 px-2">
              {entry.glyph}
            </span>
          </div>
        );
      }
      return (
        <div
          className={`${className} rounded-full border-2 border-stone-800/15 flex items-center justify-center`}
          style={{ backgroundColor: entry?.bg || "#FEF3C7" }}
        >
          <span className="text-5xl leading-none">{entry?.glyph || "⭐"}</span>
        </div>
      );
    }
  }
}
