import { useState, useEffect } from "react";
import axios from "axios";
import PageHero from "../../components/public/PageHero";
import { img } from "../../data/images";
import { API_BASE_URL } from "../../config/api.js";

const CATEGORIES = ["All", "Room", "Lobby", "Pool", "Dining", "Exterior", "Other"];

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/gallery`);
        const data = res.data;
        setImages(data.images || []);
      } catch (err) {
        console.error("Failed to fetch gallery:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, []);

  const filteredImages = activeCategory === "All"
    ? images
    : images.filter(img => img.category === activeCategory);

  return (
    <div>
      <PageHero title="Gallery" crumbs={["Gallery"]} image={img.poolResort} />
      <section className="bg-cream py-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">LuxuryStay</p>
            <h2 className="mt-3 font-display text-4xl text-ink">Explore the hotel</h2>
            <p className="mt-4 text-sm leading-7 text-stone">A look at our rooms, shared spaces and guest facilities.</p>
          </div>

          {/* Category Filter */}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 text-xs uppercase tracking-wider transition ${
                  activeCategory === cat
                    ? "bg-onyx text-gold"
                    : "bg-transparent border border-line text-stone hover:text-ink hover:border-ink"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Gallery Grid */}
          {loading ? (
            <div className="mt-12 text-center text-sm text-stone">Loading gallery...</div>
          ) : filteredImages.length === 0 ? (
            <div className="mt-12 text-center text-sm text-stone">
              {images.length === 0
                ? "No images in gallery yet. Admin can upload images from the dashboard."
                : "No images in this category."}
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredImages.map((image) => (
                <div key={image._id} className="aspect-[4/3] overflow-hidden bg-sand">
                  <img
                    src={image.imageUrl}
                    alt="Hotel gallery"
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
