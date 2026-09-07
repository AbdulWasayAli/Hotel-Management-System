export default function FormField({
  label,
  name,
  value,
  defaultValue,
  type = "text",
  placeholder,
  onChange,
  min,
  max,
  disabled,
}) {
  return (
    <label className="block">
      <span className="text-[9px] uppercase tracking-[0.24em] text-gold-dark">
        {label}
      </span>

      <input
        type={type}
        name={name}
        value={value !== undefined ? value : defaultValue || ""}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        disabled={disabled}
        className="mt-2.5 w-full border-b border-line bg-transparent pb-3 text-sm text-ink placeholder:text-stone-light/55 transition-colors focus:border-gold focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      />
    </label>
  );
}
