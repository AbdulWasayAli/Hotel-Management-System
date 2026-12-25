import { useState, useEffect } from "react";
import axios from "axios";
import { HiOutlineTrash, HiOutlineUpload, HiOutlineX } from "react-icons/hi";
import PageHeader from "../../components/dashboard/PageHeader";
import Card from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

const CATEGORIES = ["Room", "Lobby", "Pool", "Dining", "Exterior", "Other"];

export default function GalleryManagement() {
  const toast = useToast();

  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    category: "Other",
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/gallery/admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setImages(res.data.images || []);
    } catch (err) {
      console.error("Failed to fetch gallery images:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.warning("No Image", "Please select an image first.");
      return;
    }

    try {
      setUploading(true);

      // Upload image to Cloudinary via upload endpoint
      const uploadFormData = new FormData();
      uploadFormData.append("image", selectedFile);

      const token = localStorage.getItem("token");
      const uploadRes = await axios.post(`${API_BASE_URL}/api/upload`, uploadFormData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const imageUrl = uploadRes.data.imageUrl || uploadRes.data.url;

      // Save to gallery
      const res = await axios.post(`${API_BASE_URL}/api/gallery/admin`, {
        category: formData.category,
        imageUrl,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setImages(prev => [res.data.image, ...prev]);
      setShowUpload(false);
      setFormData({ category: "Other" });
      setSelectedFile(null);
      setPreview(null);
      toast.success("Uploaded", "Image uploaded successfully!");
    } catch (err) {
      toast.error("Upload Failed", err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await toast.confirm("Delete Image", "Are you sure you want to delete this image?", { confirmText: "Delete", cancelText: "Cancel", danger: true });
    if (!confirmed) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/api/gallery/admin/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setImages(prev => prev.filter(img => img._id !== id));
    } catch (err) {
      toast.error("Delete Failed", "Failed to delete image");
    }
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API_BASE_URL}/api/gallery/admin/${id}`, { isActive: !currentStatus }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setImages(prev =>
        prev.map(img =>
          img._id === id ? { ...img, isActive: !currentStatus } : img
        )
      );
    } catch (err) {
      toast.error("Update Failed", "Failed to update image");
    }
  };

  return (
    <div>
      <PageHeader
        title="Gallery Management"
        subtitle="Upload and manage hotel gallery images"
        action={
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 bg-onyx px-4 py-2 text-[13px] text-gold hover:bg-onyx/90"
          >
            <HiOutlineUpload /> Upload Image
          </button>
        }
      />

      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading gallery...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {images.length === 0 ? (
            <Card>
              <p className="py-8 text-center text-sm text-stone">No images in gallery yet.</p>
            </Card>
          ) : (
            images.map((img) => (
              <div key={img._id} className="border border-line bg-surface overflow-hidden">
                <div className="relative aspect-square">
                  <img
                    src={img.imageUrl}
                    alt={img.title || "Gallery image"}
                    className="h-full w-full object-cover"
                  />
                  {!img.isActive && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <Badge tone="warning">Hidden</Badge>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs text-stone">{img.category}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <button
                      onClick={() => handleToggleActive(img._id, img.isActive)}
                      className={`flex-1 py-1.5 text-xs border ${
                        img.isActive ? "border-line text-stone hover:bg-line" : "border-gold text-gold hover:bg-gold/10"
                      }`}
                    >
                      {img.isActive ? "Hide" : "Show"}
                    </button>
                    <button
                      onClick={() => handleDelete(img._id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 border border-line"
                    >
                      <HiOutlineTrash size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg border border-line bg-surface p-8 shadow-xl">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h3 className="font-display text-xl font-light text-ink">Upload Gallery Image</h3>
              <button onClick={() => { setShowUpload(false); setPreview(null); setSelectedFile(null); }} className="text-stone hover:text-ink">
                <HiOutlineX size={20} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">Image *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="w-full border border-line bg-transparent p-3 text-sm text-ink focus:border-gold focus:outline-none"
                  required
                />
                {preview && (
                  <img src={preview} alt="Preview" className="mt-3 h-40 w-full object-cover border border-line" />
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full border border-line bg-transparent p-3 text-sm text-ink focus:border-gold focus:outline-none"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-line pt-4">
                <button type="button" onClick={() => { setShowUpload(false); setPreview(null); setSelectedFile(null); }} className="px-4 py-2 text-sm border border-line hover:bg-line">
                  Cancel
                </button>
                <button type="submit" disabled={uploading || !selectedFile} className="px-4 py-2 text-sm bg-onyx text-gold hover:bg-onyx/90 disabled:opacity-50">
                  {uploading ? "Uploading..." : "Upload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
