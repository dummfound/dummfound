const PATHS = {
  back: (
    <path
      d="M10.25 3.5 5.75 8l4.5 4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  link: (
    <path
      d="M5.5 10.5L10.5 5.5M10.5 5.5H6.75M10.5 5.5V9.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  close: <path d="M3.2 3.2l9.6 9.6M12.8 3.2L3.2 12.8" strokeLinecap="round" />,
  mail: (
    <>
      <path
        d="M2.75 4.25h10.5c.69 0 1.25.56 1.25 1.25v6.5c0 .69-.56 1.25-1.25 1.25H2.75c-.69 0-1.25-.56-1.25-1.25V5.5c0-.69.56-1.25 1.25-1.25z"
        strokeLinejoin="round"
      />
      <path
        d="M2.75 5.75 8 9.25l5.25-3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
};

/** Stroke icons on a 16×16 grid; size comes from the CSS class. */
export const Icon = ({ name, className, strokeWidth = 1.35 }) => (
  <svg
    className={className}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    aria-hidden="true"
    focusable="false"
  >
    {PATHS[name]}
  </svg>
);
