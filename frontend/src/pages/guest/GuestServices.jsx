import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import { HiOutlinePlus, HiX } from "react-icons/hi";
import axios from "axios";
import PageHeader from "../../components/dashboard/PageHeader";
import Card, { Th, Td, Tr, TableWrap } from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

// Fixed Price List for Additional Services
const SERVICE_PRICES = {
  "Room Service": 1000,
  "Wake-up Call": 0,
  "Transportation": 1500,
  "Laundry": 800,
  "Other": 500,
};

export default function GuestServices() {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [servicePrices, setServicePrices] = useState({
    "Room Service": 1000,
    "Wake-up Call": 0,
    "Transportation": 1500,
    "Laundry": 800,
    "Other": 500,
  });
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Modal State for New Service Request
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [serviceType, setServiceType] = useState("Room Service");
  const [description, setDescription] = useState("");
  const [reservationId, setReservationId] = useState("");
  const [myReservations, setMyReservations] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Feedback State
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [review, setReview] = useState("");
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);

  // Maintenance State
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [maintenanceForm, setMaintenanceForm] = useState({
    roomNumber: "",
    issueType: "AC",
    description: "",
  });
  const [maintenanceSubmitting, setMaintenanceSubmitting] = useState(false);

  const navigate = useNavigate();

  // Ultimate Smart check to extract room number
  const getRoomDisplay = (s) => {
    if (!s) return "N/A";
    
    if (typeof s.reservation === "object" && s.reservation !== null) {
      if (s.reservation.room) {
        if (typeof s.reservation.room === "object") {
          return s.reservation.room.roomNumber || s.reservation.room.name || "N/A";
        }
        return s.reservation.room;
      }
      if (s.reservation.roomNumber) {
        return s.reservation.roomNumber;
      }
    }

    const resId = (typeof s.reservation === "object" && s.reservation !== null) 
      ? (s.reservation._id || s.reservation.id) 
      : s.reservation;

    if (resId) {
      const foundRes = myReservations.find(r => (r._id || r.id) === resId);
      if (foundRes && foundRes.room) {
        return typeof foundRes.room === "object" 
          ? (foundRes.room.roomNumber || foundRes.room.name || "N/A") 
          : foundRes.room;
      }
    }

    if (myReservations.length > 0 && myReservations[0].room) {
      const r = myReservations[0].room;
      return typeof r === "object" ? (r.roomNumber || r.name || "N/A") : r;
    }

    return s.roomNumber || s.room || "N/A";
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

        const [servRes, resRes, settingsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/guest-services`, { headers }).catch(() => null),
          axios.get(`${API_BASE_URL}/api/reservations`, { headers }).catch(() => null),
          axios.get(`${API_BASE_URL}/api/settings`, { headers }).catch(() => null),
        ]);

        if ((servRes && servRes.status === 401) || (resRes && resRes.status === 401)) {
          localStorage.clear();
          navigate("/login", { replace: true });
          return;
        }

        if (settingsRes && settingsRes.data) {
          const settingsData = settingsRes.data;
          const sp = settingsData?.settings?.servicePrices || settingsData?.servicePrices;
          if (sp) {
            setServicePrices({
              "Room Service": sp.roomService ?? 1000,
              "Wake-up Call": sp.wakeUpCall ?? 0,
              "Transportation": sp.transportation ?? 1500,
              "Laundry": sp.laundry ?? 800,
              "Other": sp.other ?? 500,
            });
          }
        }

        let serviceList = [];
        if (servRes && servRes.data) {
          const servData = servRes.data;
          if (Array.isArray(servData)) {
            serviceList = servData;
          } else if (servData && typeof servData === "object") {
            serviceList = servData.list || servData.data || servData.requests || servData.services || [servData];
          }
        }

        let reservationList = [];
        if (resRes && resRes.data) {
          const resData = resRes.data;
          const rawReservations = Array.isArray(resData)
            ? resData
            : resData.list || resData.data || resData.reservations || [];
          
          reservationList = rawReservations.filter((res) => {
            const status = (res.status || "").toLowerCase().trim();
            return status === "checked-in" || status === "checked in" || status === "checkedin";
          });
        }

        setRequests(serviceList);
        setMyReservations(reservationList);

        if (reservationList.length > 0) {
          const firstId = reservationList[0]._id || reservationList[0].id;
          setReservationId(firstId);
        }
      } catch (err) {
        console.error("SERVICES FETCH ERROR:", err);
        setError("Failed to load service requests from server.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  // Fetch maintenance requests
  useEffect(() => {
    const fetchMaintenance = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/maintenance`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = res.data;
        setMaintenanceRequests(data.maintenance || data.requests || []);
      } catch (err) {
        console.error("Maintenance fetch error:", err);
      }
    };
    fetchMaintenance();
  }, []);

  // Submit maintenance request
  const handleMaintenanceSubmit = async (e) => {
    e.preventDefault();
    if (!maintenanceForm.roomNumber.trim() || !maintenanceForm.description.trim()) {
      setError("Room number and description are required.");
      return;
    }
    try {
      setMaintenanceSubmitting(true);
      setError(null);
      const res = await axios.post(`${API_BASE_URL}/api/maintenance`, {
        roomNumber: maintenanceForm.roomNumber.trim(),
        issueType: maintenanceForm.issueType,
        description: maintenanceForm.description.trim(),
        reportedBy: "Guest",
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = res.data;
      setMaintenanceRequests(prev => [data.maintenance || data.request, ...prev]);
      setShowMaintenanceModal(false);
      setMaintenanceForm({ roomNumber: "", issueType: "AC", description: "" });
      setSuccessMsg("Maintenance request submitted successfully!");
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to submit maintenance request.";
      setError(msg);
    } finally {
      setMaintenanceSubmitting(false);
    }
  };

  const handleOpenModal = () => {
    if (myReservations.length === 0) {
      setError("You can only request services while you are currently Checked-In to a room.");
      return;
    }
    setError(null);
    setIsModalOpen(true);
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!reservationId) {
      setError("Please select a valid checked-in stay/room for this service.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setSuccessMsg(null);

      const calculatedPrice = servicePrices[serviceType] !== undefined ? servicePrices[serviceType] : 500;

      const payload = {
        reservation: reservationId,
        serviceType,
        description,
        price: calculatedPrice,
      };

      const res = await axios.post(`${API_BASE_URL}/api/guest-services/service`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const data = res.data;

      const newReq = data.data || data.request || data.service || data;
      
      if (newReq && typeof newReq.reservation !== "object") {
        const matchedRes = myReservations.find(r => (r._id || r.id) === reservationId);
        if (matchedRes) {
          newReq.reservation = matchedRes;
        }
      }

      setRequests((prev) => [newReq, ...prev]);

      setIsModalOpen(false);
      setDescription("");
      setServiceType("Room Service");
      setSuccessMsg("Service request submitted successfully!");
    } catch (err) {
      console.error("SERVICE POST ERROR:", err);
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || "Something went wrong while submitting request.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError("Please select a star rating before submitting feedback.");
      return;
    }

    try {
      setFeedbackSubmitting(true);
      setError(null);
      setSuccessMsg(null);

      const res = await axios.post(`${API_BASE_URL}/api/guest-services/feedback`, { rating, review }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const data = res.data;

      setRating(0);
      setReview("");
      setSuccessMsg("Thank you! Your feedback has been recorded.");
    } catch (err) {
      console.error("FEEDBACK ERROR:", err);
      const msg = err.response?.data?.message || err.message || "Failed to submit feedback.";
      setError(msg);
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="Services & Feedback" subtitle="Request in-room services or share your experience" />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading services...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Services & Feedback"
        subtitle="Request in-room services or share your experience"
      />

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mb-6 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700 border border-emerald-200">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* My Requests Section */}
        <Card
          title="My Requests"
          action={
            <Button size="sm" onClick={handleOpenModal}>
              <HiOutlinePlus /> Request
            </Button>
          }
        >
          <TableWrap>
            <table className="w-full">
              <thead>
                <tr>
                  <Th>Service</Th>
                  <Th>Room</Th>
                  <Th>Price</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-12 text-center text-sm text-stone">
                      No service requests found.
                    </td>
                  </tr>
                ) : (
                  requests.map((s) => {
                    const sId = s._id || s.id || Math.random();
                    const roomNum = getRoomDisplay(s);
                    const statusText = s.serviceStatus || s.status || "Pending";
                    const servicePrice = s.price !== undefined ? s.price : (SERVICE_PRICES[s.serviceType] || 0);
                    return (
                      <Tr key={sId}>
                        <Td className="font-medium">{s.serviceType}</Td>
                        <Td className="text-stone">Room {roomNum}</Td>
                        <Td className="text-stone">Rs. {servicePrice}</Td>
                        <Td>
                          <Badge>{statusText}</Badge>
                        </Td>
                      </Tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </TableWrap>
        </Card>

        {/* Leave Feedback Section */}
        <Card title="Leave Feedback">
          <form className="space-y-8" onSubmit={handleFeedbackSubmit}>
            <div>
              <span className="text-[9px] uppercase tracking-[0.24em] text-gold-dark">
                Your Rating
              </span>
              <div className="mt-4 flex gap-2.5">
                {Array.from({ length: 5 }).map((_, i) => {
                  const n = i + 1;
                  const filled = n <= (hover || rating);
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      onMouseEnter={() => setHover(n)}
                      onMouseLeave={() => setHover(0)}
                      className="transition-transform duration-300 hover:scale-110"
                      aria-label={`Rate ${n} of 5`}
                    >
                      <FaStar
                        size={24}
                        className={filled ? "text-gold" : "text-sand"}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <span className="text-[9px] uppercase tracking-[0.24em] text-gold-dark">
                Your Review
              </span>
              <textarea
                rows={5}
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Tell us about your stay..."
                className="mt-2.5 w-full resize-none border-b border-line bg-transparent pb-3 text-sm text-ink placeholder:text-stone-light/55 transition-colors focus:border-gold focus:outline-none"
              />
            </label>

            <div className="border-t border-line pt-8">
              <Button type="submit" size="sm" disabled={feedbackSubmitting}>
                {feedbackSubmitting ? "Submitting..." : "Submit Feedback"}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Maintenance Requests Section */}
      <div className="mt-8">
        <Card
          title="Maintenance Requests"
          action={
            <Button size="sm" onClick={() => setShowMaintenanceModal(true)}>
              <HiOutlinePlus /> Report Issue
            </Button>
          }
        >
          <TableWrap>
            <table className="w-full">
              <thead>
                <tr>
                  <Th>Room</Th>
                  <Th>Issue Type</Th>
                  <Th>Description</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {maintenanceRequests.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-10 text-center text-sm text-stone">
                      No maintenance requests yet.
                    </td>
                  </tr>
                ) : (
                  maintenanceRequests.slice(0, 5).map((req) => (
                    <Tr key={req._id || req.id}>
                      <Td className="font-medium">Room {req.roomNumber}</Td>
                      <Td className="text-stone">{req.issueType}</Td>
                      <Td className="text-stone truncate max-w-[200px]">{req.description}</Td>
                      <Td><Badge>{req.status || "Pending"}</Badge></Td>
                    </Tr>
                  ))
                )}
              </tbody>
            </table>
          </TableWrap>
        </Card>
      </div>

      {/* New Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg border border-line bg-surface p-8 shadow-xl">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h3 className="font-display text-xl font-light text-ink">New Service Request</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-stone hover:text-ink">
                <HiX size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="mt-6 space-y-6">
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">
                  Select Active Check-In Room
                </label>
                <select
                  value={reservationId}
                  onChange={(e) => setReservationId(e.target.value)}
                  className="w-full border border-line bg-transparent p-3 text-sm text-ink focus:border-gold focus:outline-none"
                  required
                >
                  {myReservations.length === 0 ? (
                    <option value="">No active checked-in rooms available</option>
                  ) : (
                    myReservations.map((res) => {
                      const rId = res._id || res.id;
                      const roomNum = res.room?.roomNumber || res.room?.name || res.room || "Room";
                      return (
                        <option key={rId} value={rId}>
                          Room {roomNum} (Checked-In)
                        </option>
                      );
                    })
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">
                  Service Type
                </label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full border border-line bg-transparent p-3 text-sm text-ink focus:border-gold focus:outline-none"
                >
                  <option value="Room Service">Room Service (Rs. {servicePrices["Room Service"]})</option>
                  <option value="Wake-up Call">Wake-up Call (Rs. {servicePrices["Wake-up Call"]})</option>
                  <option value="Transportation">Transportation (Rs. {servicePrices["Transportation"]})</option>
                  <option value="Laundry">Laundry (Rs. {servicePrices["Laundry"]})</option>
                  <option value="Other">Other (Rs. {servicePrices["Other"]})</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">
                  Description / Details
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Specify your request details..."
                  className="w-full resize-none border border-line bg-transparent p-3 text-sm text-ink focus:border-gold focus:outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-line pt-4">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting || myReservations.length === 0}>
                  {submitting ? "Submitting..." : "Send Request"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Maintenance Request Modal */}
      {showMaintenanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg border border-line bg-surface p-8 shadow-xl">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h3 className="font-display text-xl font-light text-ink">Report Maintenance Issue</h3>
              <button onClick={() => setShowMaintenanceModal(false)} className="text-stone hover:text-ink">
                <HiX size={20} />
              </button>
            </div>

            <form onSubmit={handleMaintenanceSubmit} className="mt-6 space-y-6">
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">Room Number</label>
                <input
                  type="text"
                  value={maintenanceForm.roomNumber}
                  onChange={(e) => setMaintenanceForm(prev => ({ ...prev, roomNumber: e.target.value }))}
                  placeholder="e.g. 101"
                  className="w-full border border-line bg-transparent p-3 text-sm text-ink focus:border-gold focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">Issue Type</label>
                <select
                  value={maintenanceForm.issueType}
                  onChange={(e) => setMaintenanceForm(prev => ({ ...prev, issueType: e.target.value }))}
                  className="w-full border border-line bg-transparent p-3 text-sm text-ink focus:border-gold focus:outline-none"
                >
                  <option value="AC">AC</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Electricity">Electricity</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Internet">Internet</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">Description</label>
                <textarea
                  rows={3}
                  value={maintenanceForm.description}
                  onChange={(e) => setMaintenanceForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the issue..."
                  className="w-full resize-none border border-line bg-transparent p-3 text-sm text-ink focus:border-gold focus:outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-line pt-4">
                <Button type="button" variant="outline" onClick={() => setShowMaintenanceModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={maintenanceSubmitting}>
                  {maintenanceSubmitting ? "Submitting..." : "Submit Report"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
