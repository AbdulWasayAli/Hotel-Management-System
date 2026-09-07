import { HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker } from "react-icons/hi";
import PageHero from "../../components/public/PageHero";
import Button from "../../components/common/Button";
import { img } from "../../data/images";

const details = [
  { icon: HiOutlinePhone, label: "Phone", value: "+92 300 1234567" },
  { icon: HiOutlineMail, label: "Email", value: "info@luxurystay.com" },
  { icon: HiOutlineLocationMarker, label: "Address", value: "Hotel address, Pakistan" },
];

const fieldStyle = "mt-2 w-full border border-line bg-cream px-4 py-3 text-sm text-ink outline-none transition focus:border-gold";

export default function Contact() {
  const handleSubmit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = `Website enquiry: ${data.get("subject")}`;
    const body = `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nPhone: ${data.get("phone")}\n\nMessage:\n${data.get("message")}`;
    window.location.href = `mailto:info@luxurystay.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div>
      <PageHero title="Contact" crumbs={["Contact"]} image={img.resortNight} />
      <section className="bg-cream py-20"><div className="container-x"><div className="grid gap-6 sm:grid-cols-3">{details.map((item) => <div key={item.label} className="border border-line bg-surface p-6 text-center"><item.icon className="mx-auto text-2xl text-gold-dark" /><p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-light">{item.label}</p><p className="mt-2 text-sm text-ink">{item.value}</p></div>)}</div></div></section>
      <section className="bg-surface py-20"><div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]"><div><p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">Send a message</p><h2 className="mt-3 font-display text-4xl text-ink">How can we help?</h2><p className="mt-5 max-w-md text-sm leading-7 text-stone">For reservations, general questions or special requests, send us a message. Submitting this form opens your email app with the details filled in.</p></div><form onSubmit={handleSubmit} className="grid gap-5"><div className="grid gap-5 sm:grid-cols-2"><label className="text-xs font-medium text-ink">Your name<input name="name" required className={fieldStyle} placeholder="Your name" /></label><label className="text-xs font-medium text-ink">Email address<input name="email" type="email" required className={fieldStyle} placeholder="you@example.com" /></label></div><div className="grid gap-5 sm:grid-cols-2"><label className="text-xs font-medium text-ink">Phone number<input name="phone" className={fieldStyle} placeholder="+92 300 1234567" /></label><label className="text-xs font-medium text-ink">Subject<select name="subject" className={fieldStyle}><option>General enquiry</option><option>Room reservation</option><option>Special request</option><option>Feedback</option></select></label></div><label className="text-xs font-medium text-ink">Message<textarea name="message" required rows="5" className={fieldStyle} placeholder="Write your message here..." /></label><div><Button type="submit">Send Message</Button></div></form></div></section>
    </div>
  );
}
