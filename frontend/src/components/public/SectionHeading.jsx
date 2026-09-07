export default function SectionHeading({ label, title, lede, center = true, light = false }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <span className={`eyebrow ${center ? "eyebrow-center" : ""} ${light ? "eyebrow-light" : ""}`}>
        {label}
      </span>
      <h2
        className={`mt-5 font-display text-4xl leading-[1.15] font-light sm:text-5xl ${
          light ? "text-cream" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {lede && (
        <p className={`mt-5 text-sm leading-relaxed ${light ? "text-cream/50" : "text-stone"}`}>
          {lede}
        </p>
      )}
      <span
        className={`mt-7 block h-px w-16 ${center ? "mx-auto" : ""} ${
          light ? "bg-gold/50" : "bg-gold/40"
        }`}
      />
    </div>
  );
}
