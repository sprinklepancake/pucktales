// Hand-drawn style icons, all strokes so they pick up the text colour.
const PATHS = {
  puck: (
    <>
      <ellipse cx="12" cy="9" rx="8" ry="3.2" />
      <path d="M4 9v5c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2V9" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </>
  ),
  cup: (
    <>
      <path d="M6 4h12c0 3-2.7 5-6 5S6 7 6 4z" />
      <path d="M10 9.5v2h4v-2" />
      <path d="M9 11.5h6l1 3H8z" />
      <path d="M7.5 14.5h9l.8 6H6.7z" />
    </>
  ),
  stick: (
    <>
      <path d="M17 3 9.5 17.5" />
      <path d="M9.5 17.5c-.6 1.3-1.6 2-3 2H3.5" />
      <path d="M12.8 11.2l1.6.8M14 8.9l1.6.8" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  locate: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
    </>
  ),
};

export function Icon({ name, size = 22, className = '' }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}
