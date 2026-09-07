import { Link } from "react-router-dom";
import { HiOutlineHome } from "react-icons/hi";
import Button from "../../components/common/Button";
import { img } from "../../data/images";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[48vh] items-center justify-center overflow-hidden bg-onyx px-6 pb-14 pt-32 text-center">
      <img src={img.lobby} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
      <div className="absolute inset-0 bg-onyx/80" />
      <div className="relative z-10 max-w-lg">
        <p className="font-display text-6xl leading-none text-gold sm:text-7xl">404</p>
        <h1 className="mt-4 font-display text-3xl text-cream">Page not found</h1>
        <p className="mt-3 text-sm leading-7 text-cream/65">The page you requested is not available. Please return to the home page or browse our rooms.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-4"><Button as={Link} to="/"><HiOutlineHome /> Back to Home</Button><Link to="/rooms" className="border border-cream/45 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-cream hover:text-onyx">View Rooms</Link></div>
      </div>
    </section>
  );
}
