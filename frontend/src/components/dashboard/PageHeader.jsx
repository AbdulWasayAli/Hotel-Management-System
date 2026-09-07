export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-5 border-b border-line pb-7">
      <div>
        <h2 className="font-display text-3xl font-light text-ink">{title}</h2>
        {subtitle && <p className="mt-2.5 text-[13px] text-stone-light">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
