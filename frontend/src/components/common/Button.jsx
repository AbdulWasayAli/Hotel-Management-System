const variants = {
  primary: "bg-gold text-onyx hover:bg-gold-light",
  dark: "bg-ink text-cream hover:bg-charcoal",
  outline: "border border-gold/70 text-gold hover:bg-gold hover:text-onyx",
  outlineDark: "border border-ink/25 text-ink hover:bg-ink hover:text-cream",
  ghost: "text-ink hover:text-gold-dark",
};

const sizes = {
  md: "px-8 py-4 text-[11px] tracking-[0.22em]",
  sm: "px-6 py-3 text-[10px] tracking-[0.18em]",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  as: Comp = "button",
  ...props
}) {
  return (
    <Comp
      className={`group inline-flex cursor-pointer items-center justify-center gap-2.5 font-medium uppercase transition-all duration-500 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </Comp>
  );
}
