import logo from "../../assets/brand/logo-white.webp";

export default function SeasonalLogo({ season, className = "size-20", loading }) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <img
        src={logo}
        alt="ERA AXIS"
        width={320}
        height={320}
        className="block size-full"
        loading={loading}
        decoding="async"
      />
      {season === "christmas" && (
        <svg
          data-santa-hat=""
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 40 34"
          className="pointer-events-none absolute left-[12%] top-[10%] w-[34%]"
        >
          <g transform="rotate(-12 20 24)" stroke="var(--color-primary-deep)" strokeWidth="0.8" strokeLinejoin="round">
            <path d="M9 25 13 12Q16 2 23 7L35 20 32 26Z" fill="var(--color-field-danger)" />
            <path d="M8 23Q20 20 34 23L34 28Q20 31 8 28Z" fill="var(--color-text-inverse)" />
            <circle cx="22" cy="6" r="4.5" fill="var(--color-text-inverse)" />
          </g>
        </svg>
      )}
    </span>
  );
}
