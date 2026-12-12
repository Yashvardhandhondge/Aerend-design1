/* Ærend logo — the Æ logomark, optionally locked up with the wordmark. */
export function Logo({ size = 40, variant = "mark", tagline, className, style }) {
  const radius = Math.round(size * 0.227); // matches the 176→40 superellipse ratio
  const stroke = +(size * 0.0714).toFixed(2);
  const mark = (
    <svg width={size} height={size} viewBox="0 0 176 176" fill="none" aria-hidden="true" style={{ display: "block", borderRadius: radius, flexShrink: 0 }}>
      <path d="M136.469 0H39.5312C17.6987 0 0 17.6987 0 39.5312V136.469C0 158.301 17.6987 176 39.5312 176H136.469C158.301 176 176 158.301 176 136.469V39.5312C176 17.6987 158.301 0 136.469 0Z" fill="#9B7FD4" />
      <path d="M37.6748 130.625L72.8404 45.2375" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M72.8403 45.2375L108.006 130.625" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M55.2402 91.7812H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M108.006 45.2375H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M108.006 130.625H138.325" stroke="#fff" strokeWidth="12.5709" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (variant === "mark") {
    return <span className={className} style={{ display: "inline-flex", ...style }}>{mark}</span>;
  }
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.32), ...style }}>
      {mark}
      <span style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
        <span style={{ fontFamily: "var(--ae-font, 'Plus Jakarta Sans', sans-serif)", fontWeight: 800, fontSize: Math.round(size * 0.62), letterSpacing: "-0.02em", color: "var(--ae-midnight, #2d1b5b)" }}>ærend</span>
        {tagline && <span style={{ fontFamily: "var(--ae-font, 'Plus Jakarta Sans', sans-serif)", fontWeight: 600, fontSize: Math.round(size * 0.3), color: "var(--ae-gray-500, #8f8f8f)", marginTop: Math.round(size * 0.1) }}>{tagline}</span>}
      </span>
    </span>
  );
}
