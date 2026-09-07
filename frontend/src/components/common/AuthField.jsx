import { useState } from "react";
import { HiOutlineEye, HiOutlineEyeOff } from "react-icons/hi";

export default function AuthField({
  label,
  type = "text",
  placeholder,
  icon: Icon,
  name,
  value,
  onChange,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <label className="block">
      <span className="text-[9px] uppercase tracking-[0.26em] text-gold-dark">
        {label}
      </span>

      <div className="mt-2.5 flex items-center gap-3 border-b border-line pb-3 transition-colors focus-within:border-gold">
        {Icon && <Icon className="shrink-0 text-base text-stone-light" />}

        <input
          type={isPassword && showPassword ? "text" : type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="w-full bg-transparent text-sm text-ink placeholder:text-stone-light/55 focus:outline-none"
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="shrink-0 text-stone-light hover:text-ink transition-colors"
            tabIndex={-1}
          >
            {showPassword ? <HiOutlineEyeOff size={18} /> : <HiOutlineEye size={18} />}
          </button>
        )}
      </div>
    </label>
  );
}
