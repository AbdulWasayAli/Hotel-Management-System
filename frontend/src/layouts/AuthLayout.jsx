import { Link, Outlet } from "react-router-dom";
import { HiArrowNarrowLeft } from "react-icons/hi";
import { img } from "../data/images";

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[1.1fr_1fr]">
      {/* Visual side */}
      <div className="relative hidden overflow-hidden bg-onyx lg:block">
        <img
          src={img.resortNight}
          alt="LuxuryStay Hospitality"
          className="animate-kenburns absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-onyx via-onyx/45 to-onyx/70" />

        <div className="relative z-10 flex h-full flex-col justify-between p-14">
          <Link to="/" className="flex flex-col leading-none">
            <span className="font-display text-[28px] text-cream">
              Luxury<span className="text-gold">Stay</span>
            </span>
            <span className="mt-1.5 text-[8px] uppercase tracking-[0.42em] text-cream/40">
              Hospitality
            </span>
          </Link>

          <div className="max-w-md">
            <span className="font-display text-6xl leading-none text-gold/25">&ldquo;</span>
            <p className="-mt-5 font-display text-3xl font-light italic leading-snug text-cream">
              Every detail considered, so your only task is to enjoy the stay.
            </p>
            <span className="mt-10 block h-px w-14 bg-gold/50" />
            <p className="mt-5 text-[10px] uppercase tracking-[0.26em] text-cream/40">
              LuxuryStay Hospitality
            </p>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex flex-col justify-center bg-cream px-8 py-14 sm:px-16 lg:px-20">
        <Link
          to="/"
          className="mb-12 inline-flex items-center gap-3 self-start text-[10px] uppercase tracking-[0.24em] text-stone-light transition-colors hover:text-gold-dark"
        >
          <HiArrowNarrowLeft /> Back to site
        </Link>

        <Link to="/" className="mb-10 font-display text-2xl text-ink lg:hidden">
          Luxury<span className="text-gold-dark">Stay</span>
        </Link>

        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
