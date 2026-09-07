import { NavLink, useNavigate } from "react-router-dom";
import { HiOutlineLogout, HiX } from "react-icons/hi";

export default function Sidebar({ roleLabel, items, userName, open, onClose }) {
  const navigate = useNavigate();

  // =====================================================
  // LOGOUT HANDLER
  // =====================================================
  const handleLogout = () => {
    // LocalStorage se session clear karna
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Login page par redirect karna
    navigate("/login", { replace: true });
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-onyx/50 backdrop-blur-sm lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] shrink-0 flex-col bg-onyx text-cream transition-transform duration-500 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-start justify-between border-b border-white/8 px-7 py-7">
          <NavLink to="/" className="flex flex-col leading-none">
            <span className="font-display text-[22px] text-cream">
              Luxury<span className="text-gold">Stay</span>
            </span>
            <span className="mt-1.5 text-[7px] uppercase tracking-[0.4em] text-cream/35">
              Hospitality
            </span>
          </NavLink>
          <button className="text-cream/50 lg:hidden" onClick={onClose}>
            <HiX size={18} />
          </button>
        </div>

        {/* Role */}
        <div className="border-b border-white/8 px-7 py-5">
          <p className="text-[8px] uppercase tracking-[0.3em] text-gold">{roleLabel}</p>
          <p className="mt-2 font-display text-lg font-light text-cream">{userName}</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-4 py-6">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3.5 px-4 py-3 text-[12px] tracking-wide transition-all duration-300 ${
                  isActive
                    ? "bg-white/6 text-gold"
                    : "text-cream/55 hover:bg-white/4 hover:text-cream"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`absolute left-0 top-1/2 h-6 w-px -translate-y-1/2 bg-gold transition-opacity duration-300 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <item.icon className="shrink-0 text-[17px]" />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout Section */}
        <div className="border-t border-white/8 p-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3 text-[12px] tracking-wide text-cream/40 transition-colors hover:text-cream hover:bg-white/4 rounded-lg text-left"
          >
            <HiOutlineLogout className="text-[17px]" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}