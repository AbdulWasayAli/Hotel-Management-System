import { useEffect, useState } from "react";
import axios from "axios";

import PageHeader from "../../components/dashboard/PageHeader";
import Card from "../../components/dashboard/Card";
import FormField from "../../components/dashboard/FormField";
import Button from "../../components/common/Button";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function SystemSettings() {
  const toast = useToast();

  const [settings, setSettings] = useState({
    hotelName: "",
    taxRate: "",
    currency: "",
    checkInTime: "",
    checkOutTime: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // =====================================================
  // FETCH SETTINGS
  // =====================================================

  const fetchSettings = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_BASE_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("GET SETTINGS:", response.data);

      const data = response.data?.settings;

      if (data) {
        setSettings({
          hotelName: data.hotelName || "",
          taxRate:
            data.taxRate !== undefined
              ? data.taxRate
              : "",
          currency: data.currency || "",
          checkInTime: data.checkInTime || "",
          checkOutTime: data.checkOutTime || "",
        });
      }
    } catch (error) {
      console.error(
        "FETCH SETTINGS ERROR:",
        error.response?.data || error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        toast.error("Session Expired", "Please login again.");

        window.location.href = "/login";
        return;
      }

      if (error.response?.status === 403) {
        toast.error("Access Denied", "Only Admin or Manager can view settings.");
        return;
      }

      toast.error("Error", error.response?.data?.message || "Failed to load system settings");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD
  // =====================================================

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Not Logged In", "Please login first.");
      window.location.href = "/login";
      return;
    }

    fetchSettings();
  }, []);

  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // SAVE SETTINGS
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const payload = {
        hotelName: settings.hotelName.trim(),
        taxRate: Number(settings.taxRate),
        currency: settings.currency.trim(),
        checkInTime: settings.checkInTime,
        checkOutTime: settings.checkOutTime,
      };

      console.log("SENDING SETTINGS:", payload);

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API_BASE_URL}/api/settings`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log(
        "UPDATE SETTINGS RESPONSE:",
        response.data
      );

      const updated = response.data?.settings;

      if (updated) {
        setSettings({
          hotelName: updated.hotelName || "",
          taxRate:
            updated.taxRate !== undefined
              ? updated.taxRate
              : "",
          currency: updated.currency || "",
          checkInTime: updated.checkInTime || "",
          checkOutTime: updated.checkOutTime || "",
        });
      }

      toast.success("Settings Saved", "System Settings Updated Successfully!");
    } catch (error) {
      console.error(
        "UPDATE SETTINGS ERROR:",
        error.response?.data || error
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        toast.error("Session Expired", "Please login again.");

        window.location.href = "/login";
        return;
      }

      if (error.response?.status === 403) {
        toast.error("Access Denied", "Only Admin can update system settings.");
        return;
      }

      toast.error("Error", error.response?.data?.message || "Failed to update system settings");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div>
        <PageHeader
          title="System Settings"
          subtitle="Hotel-wide policies and configuration — Admin only"
        />

        <Card className="max-w-3xl">
          <div className="py-12 text-center text-sm text-stone">
            Loading settings...
          </div>
        </Card>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div>
      <PageHeader
        title="System Settings"
        subtitle="Hotel-wide policies and configuration — Admin only"
      />

      <Card
        title="Hotel Configuration"
        className="max-w-3xl"
      >
        <form
          className="space-y-9"
          onSubmit={handleSubmit}
        >
          {/* HOTEL NAME */}

          <FormField
            label="Hotel Name"
            name="hotelName"
            value={settings.hotelName}
            onChange={handleChange}
          />

          {/* TAX + CURRENCY */}

          <div className="grid grid-cols-1 gap-9 sm:grid-cols-2">
            <FormField
              label="Tax Rate (%)"
              name="taxRate"
              type="number"
              min="0"
              max="100"
              value={settings.taxRate}
              onChange={handleChange}
            />

            <FormField
              label="Currency"
              name="currency"
              value={settings.currency}
              onChange={handleChange}
            />
          </div>

          {/* CHECK IN + CHECK OUT */}

          <div className="grid grid-cols-1 gap-9 sm:grid-cols-2">
            <FormField
              label="Check-In Time"
              name="checkInTime"
              type="time"
              value={settings.checkInTime}
              onChange={handleChange}
            />

            <FormField
              label="Check-Out Time"
              name="checkOutTime"
              type="time"
              value={settings.checkOutTime}
              onChange={handleChange}
            />
          </div>

          {/* SAVE */}

          <div className="border-t border-line pt-8">
            <Button
              type="submit"
              size="sm"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
