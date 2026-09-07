import { Link } from "react-router-dom";
import { img } from "../../data/images";

export default function PageHero({ title, crumbs = [], image = img.lobby }) {
  return (
    <section className="relative flex h-[42vh] min-h-[300px] items-center justify-center overflow-hidden bg-onyx">
      <img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-onyx/80 via-onyx/40 to-onyx/85" />

      <div className="relative z-10 px-6 pt-16 text-center">
        <h1 className="font-display text-5xl font-light tracking-tight text-cream sm:text-6xl">
          {title}
        </h1>
        <nav className="mt-5 flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.18em] text-cream/50">
          <Link to="/" className="transition-colors hover:text-gold">
            Home
          </Link>
          {crumbs.map((c) => (
            <span key={c} className="flex items-center gap-3">
              <span className="text-gold/50">/</span>
              <span className="text-cream/80">{c}</span>
            </span>
          ))}
        </nav>
      </div>
    </section>
  );
}
