import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaTwitter, FaPinterestP } from "react-icons/fa";
import { galleryPhotos } from "../../data/images";

const galleryImages = galleryPhotos.slice(0, 6).map((src, i) => ({ id: `ftr${i + 1}`, src }));

export default function Footer() {
  return (
    <footer className="bg-onyx text-cream/70">
      <div className="container-x grid grid-cols-1 gap-14 py-20 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex flex-col leading-none"><span className="font-display text-[26px] text-cream">Luxury<span className="text-gold">Stay</span></span><span className="mt-1.5 text-[8px] uppercase tracking-[0.42em] text-cream/40">Hospitality</span></Link>
          <p className="mt-7 text-[13px] leading-loose text-cream/45">A high-end hotel chain known for exceptional service and comfortable stays.</p>
          <div className="mt-8 flex gap-3">{[FaFacebookF, FaTwitter, FaInstagram, FaPinterestP].map((Icon, i) => <a key={i} href="#" aria-label="Social media" className="flex h-10 w-10 items-center justify-center border border-white/12 text-cream/50 transition hover:border-gold hover:bg-gold hover:text-onyx"><Icon size={12} /></a>)}</div>
        </div>
        <div><h4 className="font-display text-lg text-cream">Contact</h4><span className="mt-4 block h-px w-10 bg-gold/50" /><ul className="mt-7 space-y-4 text-[13px] leading-relaxed text-cream/50"><li><span className="block text-[9px] uppercase tracking-[0.24em] text-gold/70">Phone</span>+92 300 1234567</li><li><span className="block text-[9px] uppercase tracking-[0.24em] text-gold/70">Email</span>info@luxurystay.com</li><li><span className="block text-[9px] uppercase tracking-[0.24em] text-gold/70">Address</span>Hotel address, Pakistan</li></ul></div>
        <div><h4 className="font-display text-lg text-cream">Explore</h4><span className="mt-4 block h-px w-10 bg-gold/50" /><ul className="mt-7 space-y-3.5 text-[13px] text-cream/50">{[{ to: "/about", label: "About Hotel" }, { to: "/rooms", label: "Rooms & Suites" }, { to: "/gallery", label: "Gallery" }, { to: "/feedback", label: "Feedback" }, { to: "/contact", label: "Contact" }, { to: "/login", label: "Guest Login" }].map((link) => <li key={link.label}><Link to={link.to} className="hover:text-gold">{link.label}</Link></li>)}</ul></div>
        <div><h4 className="font-display text-lg text-cream">Gallery</h4><span className="mt-4 block h-px w-10 bg-gold/50" /><div className="mt-7 grid grid-cols-3 gap-2">{galleryImages.slice(0, 6).map((image) => <div key={image.id} className="aspect-square overflow-hidden"><img src={image.src} alt="Hotel gallery" loading="lazy" className="h-full w-full object-cover opacity-60 transition duration-500 hover:scale-105 hover:opacity-100" /></div>)}</div></div>
      </div>
      <div className="border-t border-white/8"><div className="container-x flex flex-col items-center justify-between gap-3 py-7 text-[11px] tracking-wide text-cream/35 sm:flex-row"><p>© {new Date().getFullYear()} LuxuryStay Hospitality. All rights reserved.</p><p className="uppercase tracking-[0.2em]">Hotel Management System</p></div></div>
    </footer>
  );
}
