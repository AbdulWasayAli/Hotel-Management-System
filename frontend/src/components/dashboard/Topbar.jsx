import { HiOutlineMenuAlt4, HiOutlineSearch } from "react-icons/hi";
import NotificationBell from "../common/NotificationBell";

export default function Topbar({ userName, roleLabel, onMenuClick }) {
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-6 border-b border-line bg-cream/85 px-6 py-5 backdrop-blur-md lg:px-10">
      <div className="flex items-center gap-4">
        <button
          className="text-xl text-ink lg:hidden"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <HiOutlineMenuAlt4 />
        </button>
        <div>
          <p className="text-[9px] uppercase tracking-[0.28em] text-gold-dark">{roleLabel}</p>
          <p className="mt-1 hidden text-[12px] text-stone-light sm:block">{today}</p>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden items-center gap-2.5 border-b border-line pb-1.5 md:flex">
          <HiOutlineSearch className="text-stone-light" />
          <input
            placeholder="Search"
            className="w-36 bg-transparent text-[13px] placeholder:text-stone-light/60 focus:outline-none"
          />
        </div>

        <NotificationBell />

        <div className="flex items-center gap-3 border-l border-line pl-5">
          <div className="flex h-9 w-9 items-center justify-center bg-onyx font-display text-[13px] text-gold">
            {userName.charAt(0)}
          </div>
          <span className="hidden text-[13px] text-ink sm:block">{userName}</span>
        </div>
      </div>
    </header>
  );
}
