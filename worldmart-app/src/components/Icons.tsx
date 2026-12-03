// ============================================================
// Consistent inline SVG icon set & product artwork
// Decorative icons use aria-hidden="true" by default
// ============================================================
import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function BaseIcon({ size = 18, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export const SearchIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </BaseIcon>
)

export const CheckCircleIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m9 12 2 2 4-4" />
  </BaseIcon>
)

export const CheckIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <path d="m5 12 5 5L20 7" />
  </BaseIcon>
)

export const ChevronRightIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <path d="m9 6 6 6-6 6" />
  </BaseIcon>
)

export const GridIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </BaseIcon>
)

export const ArrowRightIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </BaseIcon>
)

export const ShieldLockIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </BaseIcon>
)

export const SendIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </BaseIcon>
)

export const TargetIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
  </BaseIcon>
)

export const SunIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
  </BaseIcon>
)

export const MoonIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </BaseIcon>
)

export const MenuIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </BaseIcon>
)

export const CartIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="17" cy="20" r="1.5" />
    <path d="M3 4h2l2.4 10.5a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.45-1.15L20.5 8H6.5" />
  </BaseIcon>
)

export const HomeIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20h14V9.5" />
    <path d="M10 20v-5h4v5" />
  </BaseIcon>
)

export const UserIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-3.5 3.6-5.5 8-5.5s8 2 8 5.5" />
  </BaseIcon>
)

export const ChatBubbleIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-2.9-.4-4.1-1L3 20.5l1.5-4.7A8.5 8.5 0 1 1 21 11.5z" />
  </BaseIcon>
)

export const PackageIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <path d="M12 2 3 7v10l9 5 9-5V7l-9-5z" />
    <path d="m3 7 9 5 9-5M12 22V12" />
  </BaseIcon>
)

export const SlidersIcon = (p: IconProps) => (
  <BaseIcon {...p}>
    <path d="M4 8h16M4 16h16" />
    <circle cx="9" cy="8" r="2.2" fill="var(--color-surface, #fff)" />
    <circle cx="15" cy="16" r="2.2" fill="var(--color-surface, #fff)" />
  </BaseIcon>
)

// ── Category SVG Icons ──────────────────────────────────────
export function CategoryIcon({ categoryId, size = 18 }: { categoryId: string; size?: number }) {
  switch (categoryId) {
    case 'CAT-01': // Industrial Machinery
      return (
        <BaseIcon size={size}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z" />
        </BaseIcon>
      )
    case 'CAT-02': // Electronics & Electrical
      return (
        <BaseIcon size={size}>
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 6V3m6 3V3M9 21v-3m6 3v-3M6 9H3m3 6H3m18-6h-3m3 6h-3" />
        </BaseIcon>
      )
    case 'CAT-03': // Building Materials
      return (
        <BaseIcon size={size}>
          <rect x="3" y="4" width="18" height="16" rx="1.5" />
          <path d="M3 10h18M3 15h18M9 4v6m6 0v5m-6 0v5" />
        </BaseIcon>
      )
    case 'CAT-04': // Packaging & Printing
      return (
        <BaseIcon size={size}>
          <path d="M12 2 3 7v10l9 5 9-5V7l-9-5z" />
          <path d="m3 7 9 5 9-5M12 22V12" />
        </BaseIcon>
      )
    case 'CAT-05': // Textiles & Apparel
      return (
        <BaseIcon size={size}>
          <path d="M4 7c3-2 13-2 16 0M4 12c3-2 13-2 16 0M4 17c3-2 13-2 16 0" />
          <path d="M7 4v16M17 4v16" />
        </BaseIcon>
      )
    case 'CAT-06': // Food & Agriculture
      return (
        <BaseIcon size={size}>
          <path d="M12 21V9" />
          <path d="M12 13c-4 0-6-3-6-6 3 0 6 2 6 6z" />
          <path d="M12 10c4 0 6-3 6-6-3 0-6 2-6 6z" />
        </BaseIcon>
      )
    case 'CAT-07': // Medical & Healthcare
      return (
        <BaseIcon size={size}>
          <path d="M12 5v14M5 12h14" />
          <rect x="3" y="3" width="18" height="18" rx="4" />
        </BaseIcon>
      )
    case 'CAT-08': // Home & Furniture
      return (
        <BaseIcon size={size}>
          <path d="M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5" />
          <path d="M3 14a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3H3v-3z" />
          <path d="M5 17v3m14-3v3" />
        </BaseIcon>
      )
    case 'CAT-09': // Chemicals & Minerals
      return (
        <BaseIcon size={size}>
          <path d="M9 3h6M10 3v5l-5.5 9.5A2 2 0 0 0 6.2 20h11.6a2 2 0 0 0 1.7-2.5L14 8V3" />
          <path d="M7 15h10" />
        </BaseIcon>
      )
    default: // Automotive & More
      return (
        <BaseIcon size={size}>
          <circle cx="7.5" cy="16.5" r="2.5" />
          <circle cx="16.5" cy="16.5" r="2.5" />
          <path d="M5 16.5H3v-4l2.5-5h11l2.5 5v4h-2M10 16.5h4" />
        </BaseIcon>
      )
  }
}

// ── Abstract B2B Product Vector Artwork ─────────────────────
export function ProductArtwork({ categoryId }: { categoryId: string }) {
  switch (categoryId) {
    case 'CAT-01': // Industrial Machinery
      return (
        <svg viewBox="0 0 180 130" aria-hidden="true" style={{ width: '88%', height: '88%' }}>
          <rect x="26" y="76" width="128" height="32" rx="6" fill="#4f6474" />
          <rect x="38" y="34" width="52" height="42" rx="5" fill="#7c909d" />
          <circle cx="64" cy="55" r="12" fill="#256B56" />
          <circle cx="64" cy="55" r="5" fill="#e9f2ed" />
          <rect x="98" y="48" width="44" height="28" rx="4" fill="#9fb0ba" />
          <rect x="44" y="22" width="38" height="12" rx="3" fill="#324859" />
        </svg>
      )
    case 'CAT-05': // Textiles & Apparel
      return (
        <svg viewBox="0 0 180 130" aria-hidden="true" style={{ width: '88%', height: '88%' }}>
          <rect x="34" y="32" width="76" height="66" rx="14" fill="#4f6980" />
          <ellipse cx="110" cy="65" rx="18" ry="33" fill="#7fa2b8" />
          <ellipse cx="110" cy="65" rx="7" ry="14" fill="#213547" />
          <path d="M52 32v66M74 32v66" stroke="#d9e5ec" strokeWidth="2.5" strokeDasharray="5 4" />
          <rect x="132" y="42" width="18" height="54" rx="4" fill="#B18A52" />
        </svg>
      )
    case 'CAT-06': // Food & Agriculture
      return (
        <svg viewBox="0 0 180 130" aria-hidden="true" style={{ width: '88%', height: '88%' }}>
          <path d="M46 44c0-8 10-14 44-14s44 6 44 14l8 54c0 8-14 14-52 14s-52-6-52-14z" fill="#b9935b" />
          <path d="M68 30c4-10 40-10 44 0" fill="#8d6b3d" />
          <path d="M90 52v38M90 66c-9 0-14-6-14-12 7 0 14 4 14 12zm0 10c9 0 14-6 14-12-7 0-14 4-14 12z" stroke="#f8efe2" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      )
    case 'CAT-07': // Medical & Healthcare
      return (
        <svg viewBox="0 0 180 130" aria-hidden="true" style={{ width: '88%', height: '88%' }}>
          <rect x="36" y="32" width="108" height="74" rx="10" fill="#dce9e4" stroke="#5c7b72" strokeWidth="3" />
          <path d="M72 32v-8a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v8" stroke="#5c7b72" strokeWidth="4" fill="none" />
          <rect x="82" y="50" width="16" height="38" rx="3" fill="#256B56" />
          <rect x="71" y="61" width="38" height="16" rx="3" fill="#256B56" />
        </svg>
      )
    case 'CAT-08': // Home & Furniture
      return (
        <svg viewBox="0 0 180 130" aria-hidden="true" style={{ width: '88%', height: '88%' }}>
          <rect x="44" y="32" width="92" height="34" rx="8" fill="#5e7688" />
          <rect x="34" y="56" width="112" height="24" rx="6" fill="#7c95a6" />
          <path d="M48 80v24M132 80v24" stroke="#3b4f5e" strokeWidth="6" strokeLinecap="round" />
        </svg>
      )
    case 'CAT-10': // Automotive Parts
      return (
        <svg viewBox="0 0 180 130" aria-hidden="true" style={{ width: '88%', height: '88%' }}>
          <circle cx="90" cy="65" r="40" fill="#5e7180" />
          <circle cx="90" cy="65" r="24" fill="#9fb0ba" />
          <circle cx="90" cy="65" r="9" fill="#1F344A" />
          <circle cx="90" cy="36" r="3" fill="#e9eef2" />
          <circle cx="90" cy="94" r="3" fill="#e9eef2" />
          <circle cx="61" cy="65" r="3" fill="#e9eef2" />
          <circle cx="119" cy="65" r="3" fill="#e9eef2" />
        </svg>
      )
    case 'CAT-09': // HDPE Granules / Chemicals
      return (
        <svg viewBox="0 0 180 130" aria-hidden="true" style={{ width: '88%', height: '88%' }}>
          <rect x="34" y="54" width="112" height="50" rx="8" fill="#6d8291" />
          <rect x="48" y="34" width="84" height="24" rx="5" fill="#9eafb7" />
          <circle cx="62" cy="105" r="10" fill="#263c4b" />
          <circle cx="118" cy="105" r="10" fill="#263c4b" />
          <rect x="72" y="42" width="36" height="9" rx="3" fill="#2F8068" />
          <path d="M82 34V20h16v14" stroke="#526a78" strokeWidth="5" fill="none" />
        </svg>
      )
    case 'CAT-03': // Mild Steel Pipes / Building Materials
      return (
        <svg viewBox="0 0 180 130" aria-hidden="true" style={{ width: '88%', height: '88%' }}>
          <rect x="28" y="36" width="124" height="66" rx="6" fill="#98a7b0" />
          <path d="M28 58h124M28 80h124M62 36v22m56 0v22M90 80v22" stroke="#eef1ef" strokeWidth="4" />
          <rect x="38" y="25" width="104" height="12" rx="3" fill="#647782" />
        </svg>
      )
    case 'CAT-02': // Electronics / Control & CCTV
      return (
        <svg viewBox="0 0 180 130" aria-hidden="true" style={{ width: '88%', height: '88%' }}>
          <rect x="52" y="16" width="76" height="98" rx="8" fill="#344b5d" />
          <rect x="61" y="25" width="58" height="78" rx="4" fill="#dce9e4" />
          <rect x="69" y="35" width="42" height="22" rx="3" fill="#2F8068" />
          <path d="M73 70h34M73 79h34M73 88h22" stroke="#768b91" strokeWidth="4" strokeLinecap="round" />
          <circle cx="90" cy="109" r="2.5" fill="#fff" />
        </svg>
      )
    case 'CAT-04': // Corrugated Packaging Boxes
    default:
      return (
        <svg viewBox="0 0 180 130" aria-hidden="true" style={{ width: '88%', height: '88%' }}>
          <path d="M42 42 90 20l48 22v58l-48 23-48-23Z" fill="#c99c65" />
          <path d="M90 20v61m48-39L90 81 42 42" stroke="#9a7047" strokeWidth="3" fill="none" />
          <path d="M65 50h50v22H65z" fill="#f2e4cf" />
          <text x="90" y="65" textAnchor="middle" fontSize="9" fill="#6e5032" fontWeight="bold">
            PACK
          </text>
        </svg>
      )
  }
}

