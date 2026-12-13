/** Original Haru initial; deliberately does not use the Meshtastic mark. */
export const HaruMark = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    width="36"
    height="36"
    viewBox="0 0 36 36"
    fill="none"
    className={className}
  >
    <path
      d="M10 7v22M26 7v22M10 18h16"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);
