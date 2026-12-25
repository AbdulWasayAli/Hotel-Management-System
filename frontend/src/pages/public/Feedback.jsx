import { useState, useEffect } from "react";
import axios from "axios";
import { FaStar, FaQuoteLeft } from "react-icons/fa";
import { HiCheckCircle } from "react-icons/hi";
import PageHero from "../../components/public/PageHero";
import { img } from "../../data/images";
import { API_BASE_URL } from "../../config/api.js";

export default function Feedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [form, setForm] = useState({ name: "", role: "Guest", text: "", rating: 5 });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/feedback/public`)
      .then((res) => setFeedbacks(res.data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/feedback`, form);
      setSubmitted(true);
      setForm({ name: "", role: "Guest", text: "", rating: 5 });
      const res = await axios.get(`${API_BASE_URL}/api/feedback/public`);
      setFeedbacks(res.data);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to submit feedback");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHero title="Feedback" crumbs={["Feedback"]} image={img.lobby} />

      {/* Feedback Form */}
      <section className="bg-cream py-20">
        <div className="container-x grid gap-16 lg:grid-cols-[1fr_1.2fr]">
          {/* Left Side - Info */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">Share Your Experience</p>
            <h2 className="mt-4 font-display text-4xl text-ink">We Value Your Feedback</h2>
            <p className="mt-6 text-[15px] leading-8 text-stone">
              Your feedback helps us improve our services and provide a better experience for all our guests. 
              Take a moment to share your thoughts with us.
            </p>

            <div className="mt-10 space-y-6">
              {[
                { num: "01", title: "Share Your Experience", desc: "Tell us about your stay and what you enjoyed most." },
                { num: "02", title: "Rate Our Service", desc: "Give us a rating from 1 to 5 stars." },
                { num: "03", title: "Help Us Improve", desc: "Your suggestions help us serve you better." },
              ].map((item) => (
                <div key={item.num} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-gold/10 font-display text-lg text-gold">{item.num}</span>
                  <div>
                    <h4 className="font-display text-lg text-ink">{item.title}</h4>
                    <p className="mt-1 text-[13px] text-stone">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Side - Form */}
          <div>
            {submitted ? (
              <div className="rounded-lg border border-green-200 bg-green-50 p-12 text-center">
                <HiCheckCircle className="mx-auto text-6xl text-green-500" />
                <h3 className="mt-6 font-display text-3xl text-ink">Thank You!</h3>
                <p className="mt-3 text-[15px] text-stone">Your feedback has been submitted successfully.</p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-8 bg-gold px-8 py-3 text-[11px] font-semibold uppercase tracking-wider text-onyx hover:bg-gold-light"
                >
                  Submit Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="rounded-lg border border-stone/10 bg-white p-8 shadow-sm">
                <h3 className="font-display text-2xl text-ink">Leave a Feedback</h3>

                <div className="mt-8 space-y-5">
                  <div>
                    <label className="block text-[13px] font-medium text-ink">Your Name</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="mt-2 w-full border border-stone/20 bg-surface px-4 py-3 text-[14px] text-ink outline-none transition focus:border-gold focus:bg-white"
                      placeholder="Enter your name"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-ink">Your Role</label>
                    <select
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      className="mt-2 w-full border border-stone/20 bg-surface px-4 py-3 text-[14px] text-ink outline-none transition focus:border-gold focus:bg-white"
                    >
                      <option value="Guest">Guest</option>
                      <option value="Business Traveler">Business Traveler</option>
                      <option value="Tourist">Tourist</option>
                      <option value="Family Vacation">Family Vacation</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-ink">Rating</label>
                    <div className="mt-2 flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setForm({ ...form, rating: star })}
                          className="text-3xl transition hover:scale-110"
                        >
                          <FaStar className={star <= form.rating ? "text-gold" : "text-stone/20"} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-ink">Your Feedback</label>
                    <textarea
                      required
                      rows={5}
                      value={form.text}
                      onChange={(e) => setForm({ ...form, text: e.target.value })}
                      className="mt-2 w-full resize-none border border-stone/20 bg-surface px-4 py-3 text-[14px] text-ink outline-none transition focus:border-gold focus:bg-white"
                      placeholder="Tell us about your experience..."
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-6 w-full bg-gold py-4 text-[11px] font-semibold uppercase tracking-wider text-onyx transition hover:bg-gold-light disabled:opacity-50"
                >
                  {loading ? "Submitting..." : "Submit Feedback"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Existing Feedbacks */}
      {feedbacks.length > 0 && (
        <section className="bg-surface py-20">
          <div className="container-x">
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">Testimonials</p>
              <h2 className="mt-3 font-display text-4xl text-ink">What Our Guests Say</h2>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {feedbacks.slice(0, 6).map((t) => (
                <div key={t._id} className="rounded-lg border border-stone/10 bg-white p-8 shadow-sm">
                  <FaQuoteLeft className="text-gold/30 text-3xl" />
                  <p className="mt-4 text-[14px] leading-7 text-stone">{t.text}</p>
                  <div className="mt-4 flex gap-1">
                    {[...Array(t.rating)].map((_, i) => <FaStar key={i} className="text-gold" />)}
                  </div>
                  <div className="mt-5 border-t border-stone/10 pt-4">
                    <p className="font-display text-lg text-ink">{t.name}</p>
                    <p className="text-[12px] text-stone">{t.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
