// Eight-pointed star, the mark used in printed Qurans to divide sections.
export default function Star({ children, className = 'size-12', tone = 'text-cobalt' }) {
  return (
    <span className={`relative grid shrink-0 place-items-center ${className}`}>
      <svg viewBox="0 0 48 48" className={`absolute inset-0 size-full ${tone}`} fill="currentColor" aria-hidden="true">
        <rect x="9" y="9" width="30" height="30" rx="2" />
        <rect x="9" y="9" width="30" height="30" rx="2" transform="rotate(45 24 24)" />
        <path d="M11 22V13a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v9c-8-4-18-4-26 0Z" fill="#fff" opacity=".22" />
      </svg>
      <span className="relative text-sm font-medium text-white tabular-nums">{children}</span>
    </span>
  );
}
