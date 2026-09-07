import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { HiMenuAlt4, HiX } from "react-icons/hi";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/rooms", label: "Rooms" },
  { to: "/gallery", label: "Gallery" },
  { to: "/feedback", label: "Feedback" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Check user login
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) return null;

    try {
      return JSON.parse(storedUser);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);

    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Login ke baad Navbar update
  useEffect(() => {
    const updateAuth = () => {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        setUser(null);
        return;
      }

      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    };

    window.addEventListener("authChanged", updateAuth);

    return () => {
      window.removeEventListener("authChanged", updateAuth);
    };
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setOpen(false);

    window.dispatchEvent(new Event("authChanged"));

    navigate("/login", { replace: true });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/8 bg-onyx/90 py-0 backdrop-blur-md"
          : "border-b border-white/10 py-3"
      }`}
    >
      <div className="container-x flex h-20 items-center justify-between">
        <Link to="/" className="group flex flex-col leading-none">
          <span className="font-display text-[26px] font-normal tracking-wide text-cream">
            Luxury<span className="text-gold">Stay</span>
          </span>

        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${
                  isActive ? "text-gold" : "text-cream/75 hover:text-cream"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-8 lg:flex">
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="link-underline text-[11px] font-normal uppercase tracking-[0.24em] text-cream/75 hover:text-cream"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="link-underline text-[11px] font-normal uppercase tracking-[0.24em] text-cream/75 hover:text-cream"
            >
              Login
            </Link>
          )}

          <Link to="/rooms" className="bg-gold px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-onyx transition hover:bg-gold-light">
            Book Now
          </Link>
        </div>

        <button
          className="text-2xl text-cream lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <HiX /> : <HiMenuAlt4 />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-onyx lg:hidden">
          <div className="container-x flex flex-col py-6">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `border-b border-white/6 py-4 text-[11px] uppercase tracking-[0.24em] ${
                    isActive ? "text-gold" : "text-cream/70"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="border-b border-white/6 py-4 text-left text-[11px] uppercase tracking-[0.24em] text-cream/70"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="border-b border-white/6 py-4 text-[11px] uppercase tracking-[0.24em] text-cream/70"
              >
                Login
              </Link>
            )}

            <Link
              to="/rooms"
              onClick={() => setOpen(false)}
              className="mt-6 bg-gold py-4 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-onyx"
            >
              Book Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
