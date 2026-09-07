import { useState } from "react";
import { HiOutlineEye, HiOutlineEyeOff } from "react-icons/hi";

export default function PasswordInput({
  name,
  value,
  onChange,
  placeholder,
  disabled,
  className = "",
  label,
  required,
  minLength,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      {label && (
        <label className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
          {label}
        </label>
      )}
      <div className="relative mt-2">
        <input
          type={showPassword ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          className={`w-full border-b border-line bg-transparent px-1 py-3 pr-10 text-sm outline-none focus:border-gold disabled:opacity-50 ${className}`}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-stone hover:text-ink transition-colors"
          tabIndex={-1}
        >
          {showPassword ? <HiOutlineEye size={18} /> : <HiOutlineEyeOff size={18} />}
        </button>
      </div>
    </div>
  );
}
