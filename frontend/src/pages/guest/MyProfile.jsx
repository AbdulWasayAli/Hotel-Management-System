import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PageHeader from "../../components/dashboard/PageHeader";
import Card from "../../components/dashboard/Card";
import FormField from "../../components/dashboard/FormField";
import Button from "../../components/common/Button";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function MyProfile() {
  const toast = useToast();
  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    nationality: "Pakistani",
    preferences: "",
    createdAt: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const navigate = useNavigate();

  const getStoredUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  };

  // Load user profile details safely from localStorage cache
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const storedUser = getStoredUser();
      const nameParts = (storedUser.name || storedUser.fullName || "Guest User").split(" ");
      
      setUser({
        firstName: storedUser.firstName || nameParts[0] || "",
        lastName: storedUser.lastName || nameParts.slice(1).join(" ") || "",
        email: storedUser.email || "",
        phone: storedUser.phone || storedUser.phoneNumber || "",
        address: storedUser.address || "korangi",
        nationality: storedUser.nationality || "Pakistani",
        preferences: storedUser.preferences || "non smoking room",
        createdAt: storedUser.createdAt || new Date(),
      });
    } catch (err) {
      console.error("PROFILE LOAD ERROR:", err);
      setError("Failed to load profile details.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // Handle input changes
  const handleChange = (field, value) => {
    setUser((prev) => ({ ...prev, [field]: value }));
  };

  // Handle profile update submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    const storedUser = getStoredUser();
    const userId = storedUser._id || storedUser.id;

    if (!userId) {
      setError("User ID not found. Please log in again.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setSuccessMsg(null);

      const payload = {
        name: `${user.firstName} ${user.lastName}`.trim(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        address: user.address,
        nationality: user.nationality,
        preferences: user.preferences,
      };

      const res = await axios.put(`${API_BASE_URL}/api/guests/${userId}`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const data = res.data;

      // Update local storage cache with new details including address and preferences
      const updatedUserCache = { ...storedUser, ...payload };
      localStorage.setItem("user", JSON.stringify(updatedUserCache));

      setSuccessMsg("Profile updated successfully!");
    } catch (err) {
      console.error("PROFILE UPDATE ERROR:", err);
      const msg = err.response?.data?.message || err.message || "Something went wrong while updating profile.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="My Profile" subtitle="Update your personal details and stay preferences" />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading profile...
        </div>
      </div>
    );
  }

  const initialLetter = user.firstName ? user.firstName.charAt(0).toUpperCase() : "G";
  const fullName = `${user.firstName} ${user.lastName}`.trim() || "Guest";
  const memberSinceYear = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : "January 2025";

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Update your personal details and stay preferences" />

      {error && (
        <div className="mb-6 max-w-3xl rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mb-6 max-w-3xl rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700 border border-emerald-200">
          {successMsg}
        </div>
      )}

      <Card className="max-w-3xl">
        <div className="mb-10 flex items-center gap-5 border-b border-line pb-8">
          <div className="flex h-16 w-16 items-center justify-center bg-onyx font-display text-2xl text-gold">
            {initialLetter}
          </div>
          <div>
            <p className="font-display text-2xl font-light text-ink">{fullName}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-stone-light">
              Guest since {memberSinceYear}
            </p>
          </div>
        </div>

        <form className="space-y-9" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-9 sm:grid-cols-2">
            <FormField
              label="First Name"
              value={user.firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
            />
            <FormField
              label="Last Name"
              value={user.lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
            />
          </div>
          <FormField
            label="Email"
            type="email"
            value={user.email}
            onChange={(e) => handleChange("email", e.target.value)}
          />
          <FormField
            label="Phone"
            value={user.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
          />
          <FormField
            label="Address"
            value={user.address}
            onChange={(e) => handleChange("address", e.target.value)}
          />
          <div className="grid grid-cols-1 gap-9 sm:grid-cols-2">
            <FormField
              label="Nationality"
              value={user.nationality}
              onChange={(e) => handleChange("nationality", e.target.value)}
            />
            <FormField
              label="Preferences"
              value={user.preferences}
              onChange={(e) => handleChange("preferences", e.target.value)}
            />
          </div>

          <div className="border-t border-line pt-8">
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
