import type { ReactNode, SVGProps } from 'react'

/** Small line icons, one weight and one grid so they read as a set. */
function Icon({ children, size = 16, ...rest }: { children: ReactNode; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      {children}
    </svg>
  )
}

type P = { size?: number }

export const HandIcon = (p: P) => (
  <Icon {...p}>
    <rect x="4" y="6" width="10" height="14" rx="1.5" />
    <path d="M14 8.5l4.5 1.2-3 10.3" />
  </Icon>
)
export const LibraryIcon = (p: P) => (
  <Icon {...p}>
    <rect x="6" y="7" width="12" height="13" rx="1.5" />
    <path d="M8 4.5h8M10 2.5h4" />
  </Icon>
)
export const GraveyardIcon = (p: P) => (
  <Icon {...p}>
    <path d="M7 20V10a5 5 0 0 1 10 0v10z" />
    <path d="M12 9v6M9.5 11.5h5" />
  </Icon>
)
export const ExileIcon = (p: P) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8" />
    <path d="M6.3 6.3l11.4 11.4" />
  </Icon>
)
export const CommandIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 18.5h16M5 18.5l-1.2-9.500 5 4 3.200-6.500 3.200 6.500 5-4-1.200 9.500" />
  </Icon>
)
export const LifeIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z" />
  </Icon>
)
export const ClockIcon = (p: P) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 7.500V12l3 2" />
  </Icon>
)
export const SwordIcon = (p: P) => (
  <Icon {...p}>
    <path d="M5 19l9-9M14 6l4-3 3 3-3 4M7.500 14.500l2 2M4 20l2-2" />
  </Icon>
)
/** a pencil: the card's text was changed (Sleight of Mind) */
export const PencilIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z M13.500 7l3.500 3.500" />
  </Icon>
)
export const ShieldIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 3l7 2.500v6c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9v-6z" />
  </Icon>
)
export const GearIcon = (p: P) => (
  <Icon {...p}>
    {/* eight teeth round a hole: a gear, not a sun */}
    <path d="M18.55 9.83 L21.02 10.17 L21.02 13.83 L18.55 14.17 L18.17 15.10 L19.67 17.08 L17.08 19.67 L15.10 18.17 L14.17 18.55 L13.83 21.02 L10.17 21.02 L9.83 18.55 L8.90 18.17 L6.92 19.67 L4.33 17.08 L5.83 15.10 L5.45 14.17 L2.98 13.83 L2.98 10.17 L5.45 9.83 L5.83 8.90 L4.33 6.92 L6.92 4.33 L8.90 5.83 L9.83 5.45 L10.17 2.98 L13.83 2.98 L14.17 5.45 L15.10 5.83 L17.08 4.33 L19.67 6.92 L18.17 8.90Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
)
export const HelpIcon = (p: P) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.500" />
    <path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .9-1 1.700M12 17v.1" />
  </Icon>
)
export const CameraIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 8h3l1.500-2h7L17 8h3v11H4z" />
    <circle cx="12" cy="13" r="3.500" />
  </Icon>
)
export const ZoomIcon = (p: P) => (
  <Icon {...p}>
    <circle cx="10.500" cy="10.500" r="5.500" />
    <path d="M15 15l5 5M10.500 8v5M8 10.500h5" />
  </Icon>
)
export const ExpandIcon = (p: P) => (
  <Icon {...p}>
    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
  </Icon>
)
export const CollapseIcon = (p: P) => (
  <Icon {...p}>
    <path d="M19 11h-6V5M5 13h6v6M13 11l7-7M11 13l-7 7" />
  </Icon>
)
export const CloseIcon = (p: P) => (
  <Icon {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
)
export const PlayIcon = (p: P) => (
  <Icon {...p}>
    <path d="M7 5l12 7-12 7z" />
  </Icon>
)
export const PauseIcon = (p: P) => (
  <Icon {...p}>
    <path d="M8 5v14M16 5v14" />
  </Icon>
)
export const SkipIcon = (p: P) => (
  <Icon {...p}>
    <path d="M5 5l11 7-11 7zM19 5v14" />
  </Icon>
)
export const LockIcon = (p: P) => (
  <Icon {...p}>
    <rect x="5" y="11" width="14" height="10" rx="1.5" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2" />
  </Icon>
)
export const CrownIcon = CommandIcon
export const PoisonIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 3a6.500 6.500 0 0 0-4 11.600V17h8v-2.400A6.500 6.500 0 0 0 12 3z" />
    <path d="M10 20.500v-3.500M14 20.500v-3.500M9.500 10.500h.1M14.500 10.500h.1" />
  </Icon>
)
export const EnergyIcon = (p: P) => (
  <Icon {...p}>
    <path d="M13 2.500L5.500 13.500H11L10 21.500l8-11.500h-5.500z" />
  </Icon>
)
export const StarIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900 6.800 19.700l1-5.900L3.500 9.700l5.900-.8z" />
  </Icon>
)
export const RadIcon = (p: P) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="1.800" />
    <path d="M12 4.500a7.500 7.500 0 0 1 6.500 3.750L14 10.800M5.500 8.250A7.500 7.500 0 0 1 12 4.500M5.500 8.250L10 10.800M12 19.500A7.500 7.500 0 0 1 5.500 15.750L10 13.200M18.500 15.750A7.500 7.500 0 0 1 12 19.500M18.500 15.750L14 13.200" />
  </Icon>
)
export const TicketIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v1h16v-1a2 2 0 0 1 0-4v0a2 2 0 0 0 0-4V7H4z" />
  </Icon>
)
export const MonarchIcon = CrownIcon
export const LandIcon = (p: P) => (
  <Icon {...p}>
    <path d="M3 18.500l5.500-9 3.500 5 2.500-3.500L21 18.500z" />
    <circle cx="17" cy="6.500" r="1.800" />
  </Icon>
)
export const ArrowsIcon = (p: P) => (
  <Icon {...p}>
    <path d="M5 19c0-8 6-12 13-12M14 4l4 3-3 4" />
  </Icon>
)
export const KeyboardIcon = (p: P) => (
  <Icon {...p}>
    <rect x="3" y="6.500" width="18" height="11" rx="1.800" />
    <path d="M7 10h.1M10.500 10h.1M14 10h.1M17.500 10h.1M7.500 14h9" />
  </Icon>
)

/** The original's summoning-sickness hourglass, drawn over the whole card. */
export const HourglassIcon = ({ size = 16 }: P) => (
  <svg viewBox="0 0 24 32" width={size} height={size * (32 / 24)} aria-hidden="true">
    <path d="M3 2h18v3c0 4-4 7-7 9 3 2 7 5 7 9v7H3v-7c0-4 4-7 7-9-3-2-7-5-7-9z" fill="#0a0d10cc" stroke="#ffffffdd" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M6 5h12c0 2-3 4-6 6-3-2-6-4-6-6zM12 17c3 2 6 4 6 8H6c0-4 3-6 6-8z" fill="#ffffffb0" />
  </svg>
)

// ---- the camera of the 3D table ----
export const SeatIcon = (p: P) => (
  <Icon {...p}>
    <path d="M7 4v9h10V4M5 13h14M7 13v7M17 13v7" />
  </Icon>
)
export const AboveIcon = (p: P) => (
  <Icon {...p}>
    <rect x="4" y="13" width="16" height="7" rx="1.5" />
    <path d="M12 3v7M9 7.500l3 3 3-3" />
  </Icon>
)
export const PlayersIcon = (p: P) => (
  <Icon {...p}>
    <circle cx="9" cy="8" r="3.500" />
    <path d="M3 20c0-3.500 2.500-6 6-6s6 2.500 6 6M16 5a3.500 3.500 0 010 6.500M18 14.500c2 .8 3 2.800 3 5.500" />
  </Icon>
)
/** a lantern: the room's light on the cards */
export const LampIcon = (p: P) => (
  <Icon {...p}>
    <path d="M9 6a3 3 0 0 1 6 0M7 6h10M8 6l-1.5 12h11L16 6M5.5 18.5h13M12 10c1.6 1.7 2 2.6 2 3.5a2 2 0 0 1-4 0c0-.9.4-1.8 2-3.5" />
  </Icon>
)
export const OrbitIcon = (p: P) => (
  <Icon {...p}>
    <path d="M20 12a8 8 0 11-2.500-5.800M20 3v4h-4" />
    <circle cx="12" cy="12" r="1.500" />
  </Icon>
)
