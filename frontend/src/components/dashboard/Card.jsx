export default function Card({
  title,
  action,
  children,
  className = "",
}) {
  return (
    <section
      className={`border border-line bg-surface ${className}`}
    >
      {(title || action) && (
        <div className="flex items-center justify-between border-b border-line px-7 py-5">
          {title && (
            <h3 className="font-display text-xl font-light text-ink">
              {title}
            </h3>
          )}

          {action}
        </div>
      )}

      <div className="p-7">
        {children}
      </div>
    </section>
  );
}

export function TableWrap({ children }) {
  return (
    <div className="-mx-7 overflow-x-auto px-7">
      {children}
    </div>
  );
}

export function Th({ children }) {
  return (
    <th className="whitespace-nowrap pb-4 pr-6 text-left text-[9px] font-medium uppercase tracking-[0.2em] text-stone-light last:pr-0">
      {children}
    </th>
  );
}

export function Td({
  children,
  className = "",
}) {
  return (
    <td
      className={`whitespace-nowrap py-4 pr-6 text-[13px] text-ink last:pr-0 ${className}`}
    >
      {children}
    </td>
  );
}

export function Tr({ children }) {
  return (
    <tr className="border-t border-line transition-colors duration-300 hover:bg-cream/60">
      {children}
    </tr>
  );
}

/**
 * Icon-only row action
 *
 * IMPORTANT:
 * onClick ko receive karna zaroori hai,
 * warna RoomManagement ka Edit/Delete click nahi karega.
 */
export function RowAction({
  icon: Icon,
  title,
  tone = "gold",
  onClick,
  disabled = false,
}) {
  const tones = {
    gold:
      "hover:border-gold hover:text-gold-dark",

    emerald:
      "hover:border-emerald-500 hover:text-emerald-700",

    sky:
      "hover:border-sky-500 hover:text-sky-700",

    danger:
      "hover:border-rose-400 hover:text-rose-600",
  };

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={`
        border border-line
        p-2
        text-stone-light
        transition-colors
        duration-300
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${tones[tone]}
      `}
    >
      <Icon size={13} />
    </button>
  );
}
