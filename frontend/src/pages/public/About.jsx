import { Link } from "react-router-dom";
import PageHero from "../../components/public/PageHero";
import Button from "../../components/common/Button";
import { img } from "../../data/images";

const modules = [
  ["Room management", "Track room availability, pricing and cleaning status."],
  ["Reservations", "Manage bookings, confirmations, check-in and check-out."],
  ["Guest services", "Handle room service, wake-up calls, transport and feedback."],
  ["Hotel operations", "Support housekeeping, maintenance, billing and reporting."],
];

export default function About() {
  return (
    <div>
      <PageHero title="About Us" crumbs={["About"]} image={img.lobby} />
      <section className="bg-cream py-20"><div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center"><div><p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">LuxuryStay Hospitality</p><h2 className="mt-4 font-display text-4xl text-ink">A complete hotel management system.</h2><p className="mt-6 text-[15px] leading-8 text-stone">LuxuryStay is built to make hotel operations simpler. It provides separate, secure workspaces for administrators, receptionists, housekeeping, maintenance staff and guests.</p><p className="mt-4 text-[15px] leading-8 text-stone">Guests can reserve rooms and request services, while staff can manage the complete journey from booking to billing and checkout.</p><Button as={Link} to="/rooms" className="mt-8">Browse Rooms</Button></div><img src={img.poolResort} alt="LuxuryStay resort" className="aspect-[4/3] h-full w-full object-cover" /></div></section>
      <section className="bg-surface py-20"><div className="container-x"><div className="max-w-2xl"><p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">System features</p><h2 className="mt-3 font-display text-4xl text-ink">What the system manages</h2></div><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{modules.map(([title, description]) => <article key={title} className="border border-line p-6"><h3 className="font-display text-2xl text-ink">{title}</h3><p className="mt-3 text-sm leading-6 text-stone">{description}</p></article>)}</div></div></section>
    </div>
  );
}
