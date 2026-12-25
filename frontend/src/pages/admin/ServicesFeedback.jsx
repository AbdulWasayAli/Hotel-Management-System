import { useEffect, useState } from "react";
import axios from "axios";
import { FaStar } from "react-icons/fa";
import PageHeader from "../../components/dashboard/PageHeader";
import Card, {
  Th,
  Td,
  Tr,
  TableWrap,
} from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function ServicesFeedback() {
  const toast = useToast();
  const [services, setServices] = useState([]);
  const [feedback, setFeedback] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [updatingId, setUpdatingId] = useState(null);

  // =====================================================
  // FETCH SERVICES
  // =====================================================

  const fetchServices = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `${API_BASE_URL}/api/guest-services/?type=service`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setServices(res.data.list || []);
    } catch (err) {
      console.error(
        "Fetch services error:",
        err
      );

      throw err;
    }
  };

  // =====================================================
  // FETCH FEEDBACK
  // =====================================================

  const fetchFeedback = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `${API_BASE_URL}/api/guest-services/?type=feedback`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setFeedback(res.data.list || []);
    } catch (err) {
      console.error(
        "Fetch feedback error:",
        err
      );

      throw err;
    }
  };

  // =====================================================
  // FETCH EVERYTHING
  // =====================================================

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        fetchServices(),
        fetchFeedback(),
      ]);
    } catch (err) {
      setError(
        err.message ||
          "Failed to load services and feedback"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD ON PAGE OPEN
  // =====================================================

  useEffect(() => {
    fetchData();
  }, []);

  // =====================================================
  // UPDATE SERVICE STATUS
  // =====================================================

  const updateServiceStatus = async (
    serviceId,
    serviceStatus
  ) => {
    try {
      setUpdatingId(serviceId);

      const token = localStorage.getItem("token");

      const res = await axios.put(
        `${API_BASE_URL}/api/guest-services/${serviceId}/status`,
        { serviceStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update UI immediately
      setServices((prev) =>
        prev.map((service) =>
          service._id === serviceId
            ? {
                ...service,
                serviceStatus,
              }
            : service
        )
      );
    } catch (err) {
      console.error(
        "Update service status error:",
        err
      );

      toast.error(
        "Error",
        err.message || "Failed to update service status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // =====================================================
  // GET GUEST NAME
  // =====================================================

  const getGuestName = (service) => {
    if (
      service.guest?.firstName ||
      service.guest?.lastName
    ) {
      return `${service.guest.firstName || ""} ${
        service.guest.lastName || ""
      }`.trim();
    }

    if (service.guest?.user?.name) {
      return service.guest.user.name;
    }

    return "Guest";
  };

  // =====================================================
  // GET ROOM NUMBER
  // =====================================================

  const getRoomNumber = (service) => {
    return (
      service.reservation?.room?.roomNumber ||
      service.reservation?.room?.number ||
      "N/A"
    );
  };

  // =====================================================
  // AVERAGE RATING
  // =====================================================

  const avg =
    feedback.length > 0
      ? (
          feedback.reduce(
            (sum, item) =>
              sum + Number(item.rating || 0),
            0
          ) / feedback.length
        ).toFixed(1)
      : "0.0";

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div>
      <PageHeader
        title="Services & Feedback"
        subtitle="Manage service requests and review guest feedback"
      />

      {loading ? (
        <Card>
          <div className="py-12 text-center text-sm text-stone">
            Loading services and feedback...
          </div>
        </Card>
      ) : error ? (
        <Card>
          <div className="py-12 text-center text-sm text-red-500">
            {error}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* =================================================
              SERVICE REQUESTS
          ================================================= */}

          <Card
            title="Service Requests"
            className="lg:col-span-2"
          >
            <TableWrap>
              <table className="w-full">
                <thead>
                  <tr>
                    <Th>Guest</Th>
                    <Th>Room</Th>
                    <Th>Service</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>

                <tbody>
                  {services.length === 0 ? (
                    <Tr>
                      <Td
                        colSpan={4}
                        className="py-10 text-center text-stone"
                      >
                        No service requests found.
                      </Td>
                    </Tr>
                  ) : (
                    services.map((service) => (
                      <Tr key={service._id}>
                        {/* Guest */}
                        <Td className="font-medium">
                          {getGuestName(service)}
                        </Td>

                        {/* Room */}
                        <Td className="text-stone">
                          {getRoomNumber(service)}
                        </Td>

                        {/* Service */}
                        <Td>
                          <div>
                            <p className="text-stone">
                              {service.serviceType}
                            </p>

                            {service.description && (
                              <p className="mt-1 text-[11px] text-stone-light">
                                {service.description}
                              </p>
                            )}
                          </div>
                        </Td>

                        {/* Status */}
                        <Td>
                          <select
                            value={
                              service.serviceStatus ||
                              "Pending"
                            }
                            disabled={
                              updatingId ===
                              service._id
                            }
                            onChange={(e) =>
                              updateServiceStatus(
                                service._id,
                                e.target.value
                              )
                            }
                            className="border border-line bg-surface px-3 py-2 text-xs text-ink outline-none focus:border-gold"
                          >
                            <option value="Pending">
                              Pending
                            </option>

                            <option value="In Progress">
                              In Progress
                            </option>

                            <option value="Completed">
                              Completed
                            </option>

                            <option value="Cancelled">
                              Cancelled
                            </option>
                          </select>
                        </Td>
                      </Tr>
                    ))
                  )}
                </tbody>
              </table>
            </TableWrap>
          </Card>

          {/* =================================================
              FEEDBACK
          ================================================= */}

          <Card
            title="Feedback"
            action={
              <span className="flex items-center gap-1.5 font-display text-xl text-gold-dark">
                {avg}

                <FaStar
                  size={11}
                  className="text-gold"
                />
              </span>
            }
          >
            <div className="space-y-6">
              {feedback.length === 0 ? (
                <div className="py-8 text-center text-sm text-stone">
                  No feedback found.
                </div>
              ) : (
                feedback.map((item) => (
                  <figure
                    key={item._id}
                    className="border-b border-line pb-6 last:border-0 last:pb-0"
                  >
                    {/* Guest + Stars */}
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-[13px] font-medium text-ink">
                        {getGuestName(item)}
                      </p>

                      <div className="flex gap-0.5 text-gold">
                        {Array.from({
                          length: Number(
                            item.rating || 0
                          ),
                        }).map((_, index) => (
                          <FaStar
                            key={index}
                            size={9}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Review */}
                    <blockquote className="mt-2.5 text-[12px] leading-relaxed text-stone-light">
                      {item.review ||
                        "No review provided."}
                    </blockquote>

                    {/* Date */}
                    {item.createdAt && (
                      <p className="mt-2 text-[10px] text-stone-light">
                        {new Date(
                          item.createdAt
                        ).toLocaleDateString()}
                      </p>
                    )}
                  </figure>
                ))
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
