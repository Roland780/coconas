// Coconas Atelier logó: ananászlevél-korona + betűkép.
export function Crown({ className = "crown" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 52 30" aria-hidden="true">
      <defs>
        <linearGradient id="cgold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e7d2a4" />
          <stop offset=".55" stopColor="#c9a86a" />
          <stop offset="1" stopColor="#a9844a" />
        </linearGradient>
      </defs>
      <g fill="url(#cgold)">
        <path d="M26 0c2.6 6 3.4 13 0 22-3.4-9-2.6-16 0-22z" />
        <path d="M17.5 5c4.6 3.6 7.6 9.5 7.2 17.2C19.8 17 17.2 11.6 17.5 5z" />
        <path d="M34.5 5c.3 6.6-2.3 12-7.2 17.2C26.9 14.5 29.9 8.6 34.5 5z" />
        <path d="M8.5 11.5c6 1.4 11.2 5.4 14.2 11.2-6.4-1.4-11-5-14.2-11.2z" />
        <path d="M43.5 11.5c-3.2 6.2-7.8 9.8-14.2 11.2 3-5.8 8.2-9.8 14.2-11.2z" />
        <rect x="11" y="26" width="30" height="1.2" />
      </g>
    </svg>
  );
}

export default function Logo({ light = false, large = false, as = "span" }: { light?: boolean; large?: boolean; as?: "span" | "div" }) {
  const Tag = as;
  return (
    <Tag className={`logo${light ? " light" : ""}${large ? " lg" : ""}`} aria-label="Coconas Atelier">
      <Crown />
      <span className="word">COCONAS</span>
      <span className="sub">Atelier</span>
    </Tag>
  );
}

// Ananászhéj-ihletésű rombuszrács – háttérmintának.
export const PATTERN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><path d='M0 32L32 0l32 32-32 32z' fill='none' stroke='#c9a86a' stroke-width='1.1'/><g fill='#c9a86a'><path d='M32 26c3.2 4.2 3.2 7.8 0 12-3.2-4.2-3.2-7.8 0-12z'/><path d='M0 -6c3.2 4.2 3.2 7.8 0 12-3.2-4.2-3.2-7.8 0-12z'/><path d='M64 -6c3.2 4.2 3.2 7.8 0 12-3.2-4.2-3.2-7.8 0-12z'/><path d='M0 58c3.2 4.2 3.2 7.8 0 12-3.2-4.2-3.2-7.8 0-12z'/><path d='M64 58c3.2 4.2 3.2 7.8 0 12-3.2-4.2-3.2-7.8 0-12z'/></g></svg>`,
)}")`;
