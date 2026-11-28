export function LogoMark({ size = 40 }) {
  return (
    <div className="logo-mark" style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="logo-glyph"
        aria-hidden="true"
      >
        <path
          d="M17.2 6.8A7.2 7.2 0 1 0 17.2 17.2"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path d="M6.4 17.4 4.6 21.6 9.4 19.4z" fill="currentColor" />
      </svg>
    </div>
  );
}
