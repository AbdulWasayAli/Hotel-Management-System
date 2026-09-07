export default function StatCard({ icon: Icon, label, value, hint, tone = "gold" }) {
  const accents = {
    gold: "text-gold-dark",
    emerald: "text-emerald-700",
    sky: "text-sky-700",
    rose: "text-rose-700",
  };

  return (
    <div className="group border border-line bg-surface px-7 py-8 transition-colors duration-500 hover:border-gold/40">
      <div className="flex items-start justify-between">
        <p className="text-[9px] uppercase tracking-[0.24em] text-stone-light">{label}</p>
        <Icon className={`text-xl ${accents[tone]} opacity-60`} />
      </div>
      <p className="mt-6 font-display text-4xl font-light text-ink">{value}</p>
      {hint && (
        <p className="mt-3 border-t border-line pt-3 text-[11px] tracking-wide text-stone-light">
          {hint}
        </p>
      )}
    </div>
  );
}
