// Muted, low-chroma status tones — saturated pills read cheap on a luxury surface.
const statusStyles = {
  Available: "text-emerald-800 bg-emerald-50 ring-emerald-600/15",
  Occupied: "text-rose-800 bg-rose-50 ring-rose-600/15",
  Reserved: "text-amber-800 bg-amber-50 ring-amber-600/15",
  Cleaning: "text-sky-800 bg-sky-50 ring-sky-600/15",
  Maintenance: "text-orange-800 bg-orange-50 ring-orange-600/15",
  Pending: "text-amber-800 bg-amber-50 ring-amber-600/15",
  Confirmed: "text-sky-800 bg-sky-50 ring-sky-600/15",
  "Checked In": "text-emerald-800 bg-emerald-50 ring-emerald-600/15",
  "Checked Out": "text-stone bg-cream-dark ring-stone/15",
  Cancelled: "text-rose-800 bg-rose-50 ring-rose-600/15",
  Paid: "text-emerald-800 bg-emerald-50 ring-emerald-600/15",
  "In Progress": "text-sky-800 bg-sky-50 ring-sky-600/15",
  Completed: "text-emerald-800 bg-emerald-50 ring-emerald-600/15",
  Resolved: "text-emerald-800 bg-emerald-50 ring-emerald-600/15",
  Low: "text-stone bg-cream-dark ring-stone/15",
  Medium: "text-amber-800 bg-amber-50 ring-amber-600/15",
  High: "text-rose-800 bg-rose-50 ring-rose-600/15",
  active: "text-emerald-800 bg-emerald-50 ring-emerald-600/15",
  inactive: "text-stone bg-cream-dark ring-stone/15",
};

export default function Badge({ children, tone }) {
  const style =
    statusStyles[children] || statusStyles[tone] || "text-stone bg-cream-dark ring-stone/15";
  return (
    <span
      className={`inline-flex items-center px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] ring-1 ring-inset ${style}`}
    >
      {children}
    </span>
  );
}
