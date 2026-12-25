import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiOutlineEye,
  HiOutlinePrinter,
  HiOutlineCheckCircle,
  HiOutlineMail,
} from "react-icons/hi";

import { useToast } from "../../components/common/Toast";
import PageHeader from "../../components/dashboard/PageHeader";
import Card, {
  Th,
  Td,
  Tr,
  TableWrap,
  RowAction,
} from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import axios from "axios";
import { API_BASE_URL } from "../../config/api.js";

export default function Billing() {
  const [billings, setBillings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const toast = useToast();

  const navigate = useNavigate();

  // =====================================================
  // FETCH ALL BILLINGS
  // =====================================================
  const fetchBillings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const res = await axios.get(`${API_BASE_URL}/api/billing`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const data = res.data;

      let billingData = [];

      if (Array.isArray(data)) {
        billingData = data;
      } else if (Array.isArray(data.billings)) {
        billingData = data.billings;
      } else if (Array.isArray(data.data)) {
        billingData = data.data;
      }

      setBillings(billingData);
    } catch (err) {
      console.error("Billing fetch error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.message || "Failed to load billing data"
      );

      setBillings([]);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD BILLINGS
  // =====================================================
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    fetchBillings();
  }, [navigate]);

  // =====================================================
  // VIEW INVOICE
  // =====================================================
  const handleView = async (billingId) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/billing/` + billingId, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const data = res.data;

      const invoice = data.invoice || data.billing || data;

      const guestName =
        invoice.guest?.name ||
        invoice.guest?.fullName ||
        invoice.reservation?.guest?.name ||
        invoice.reservation?.guest?.fullName ||
        "Guest";

      const roomNumber =
        invoice.room?.roomNumber ||
        invoice.room?.number ||
        invoice.reservation?.room?.roomNumber ||
        invoice.reservation?.room?.number ||
        "N/A";

      const totalAmount =
        Number(invoice.totalAmount || 0).toLocaleString();

      const paymentStatus =
        invoice.paymentStatus || "Pending";

      const checkIn = invoice.checkIn
        ? new Date(invoice.checkIn).toLocaleDateString()
        : "N/A";

      const checkOut = invoice.checkOut
        ? new Date(invoice.checkOut).toLocaleDateString()
        : "N/A";

      toast.success("Invoice Details", `Guest: ${guestName} | Room: ${roomNumber} | Check-in: ${checkIn} | Check-out: ${checkOut} | Total: Rs. ${totalAmount} | Payment: ${paymentStatus}`);
    } catch (err) {
      console.error("Invoice error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      toast.error("Error", err.message || "Failed to load invoice");
    }
  };

  // =====================================================
  // MARK AS PAID
  // =====================================================
  const handleMarkAsPaid = async (billingId) => {
    try {
      await axios.put(`${API_BASE_URL}/api/billing/` + billingId + "/payment", {
        paymentStatus: "Paid",
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      toast.success("Success", "Payment status updated to Paid successfully!");

      await fetchBillings();
    } catch (err) {
      console.error("Update payment error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      toast.error("Error", err.message || "Failed to update payment status");
    }
  };

  // =====================================================
  // PRINT INVOICE
  // =====================================================
  const handlePrint = async (billingId) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/billing/` + billingId, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      const data = res.data;

      const invoice =
        data.invoice || data.billing || data;

      // =================================================
      // ONLY PAID INVOICES CAN BE PRINTED
      // =================================================
      if (
        (invoice.paymentStatus || "").toLowerCase() !==
        "paid"
      ) {
        toast.warning("Warning", "Only paid invoices can be printed. Payment status is Pending.");

        return;
      }

      // =================================================
      // GUEST
      // =================================================
      const guestName =
        invoice.guest?.name ||
        invoice.guest?.fullName ||
        invoice.reservation?.guest?.name ||
        invoice.reservation?.guest?.fullName ||
        "Guest";

      // =================================================
      // ROOM
      // =================================================
      const roomNumber =
        invoice.room?.roomNumber ||
        invoice.room?.number ||
        invoice.reservation?.room?.roomNumber ||
        invoice.reservation?.room?.number ||
        "N/A";

      // =================================================
      // SERVICES
      // =================================================
      const services =
        invoice.additionalServices || [];

      const servicesHtml =
        services.length > 0
          ? services
              .map(
                (service) => `
                  <tr>
                    <td>
                      ${service.name || "Service"}
                    </td>

                    <td>
                      Rs. ${Number(
                        service.amount || 0
                      ).toLocaleString()}
                    </td>
                  </tr>
                `
              )
              .join("")
          : `
              <tr>
                <td colspan="2">
                  No additional services
                </td>
              </tr>
            `;

      // =================================================
      // OPEN PRINT WINDOW
      // =================================================
      const printWindow = window.open(
        "",
        "_blank",
        "width=800,height=900"
      );

      if (!printWindow) {
        throw new Error(
          "Please allow pop-ups to print the invoice."
        );
      }

      // =================================================
      // INVOICE HTML
      // =================================================
      printWindow.document.write(`
        <!DOCTYPE html>

        <html>
          <head>
            <title>Hotel Invoice</title>

            <style>
              * {
                box-sizing: border-box;
              }

              body {
                font-family: Arial, sans-serif;
                padding: 40px;
                color: #222;
                margin: 0;
              }

              .header {
                text-align: center;
                margin-bottom: 35px;
              }

              h1 {
                margin: 0;
                font-size: 28px;
              }

              .header p {
                margin-top: 8px;
                color: #666;
              }

              .info {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 14px;
                margin-bottom: 30px;
              }

              .info-item {
                padding: 10px 0;
              }

              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 20px;
              }

              th,
              td {
                padding: 12px;
                border-bottom: 1px solid #ddd;
                text-align: left;
              }

              th {
                background: #f5f5f5;
              }

              .total {
                font-size: 20px;
                font-weight: bold;
              }

              .status {
                font-weight: bold;
                color: green;
              }

              .footer {
                margin-top: 40px;
                text-align: center;
                color: #777;
                font-size: 13px;
              }

              @media print {
                body {
                  padding: 20px;
                }
              }
            </style>
          </head>

          <body>

            <div class="header">
              <h1>HOTEL INVOICE</h1>

              <p>
                Invoice ID: ${billingId}
              </p>
            </div>

            <div class="info">

              <div class="info-item">
                <strong>Guest:</strong>
                ${guestName}
              </div>

              <div class="info-item">
                <strong>Room:</strong>
                ${roomNumber}
              </div>

              <div class="info-item">
                <strong>Check-in:</strong>
                ${
                  invoice.checkIn
                    ? new Date(
                        invoice.checkIn
                      ).toLocaleDateString()
                    : "N/A"
                }
              </div>

              <div class="info-item">
                <strong>Check-out:</strong>
                ${
                  invoice.checkOut
                    ? new Date(
                        invoice.checkOut
                      ).toLocaleDateString()
                    : "N/A"
                }
              </div>

            </div>

            <table>

              <thead>
                <tr>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>

                <tr>
                  <td>
                    Room Charges
                    (${
                      invoice.durationOfStay || 0
                    } nights ×
                    Rs. ${Number(
                      invoice.roomRate || 0
                    ).toLocaleString()})
                  </td>

                  <td>
                    Rs. ${Number(
                      invoice.roomCharges || 0
                    ).toLocaleString()}
                  </td>
                </tr>

                ${servicesHtml}

                <tr>
                  <td>
                    <strong>
                      Additional Services Total
                    </strong>
                  </td>

                  <td>
                    Rs. ${Number(
                      invoice.additionalServicesTotal || 0
                    ).toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td class="total">
                    TOTAL
                  </td>

                  <td class="total">
                    Rs. ${Number(
                      invoice.totalAmount || 0
                    ).toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td>
                    <strong>
                      Payment Status
                    </strong>
                  </td>

                  <td class="status">
                    ${invoice.paymentStatus || "Paid"}
                  </td>
                </tr>

              </tbody>

            </table>

            <div class="footer">
              Thank you for staying with us.
            </div>

          </body>
        </html>
      `);

      printWindow.document.close();

      // =================================================
      // START PRINT
      // =================================================
      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
      };
    } catch (err) {
      console.error(
        "Print invoice error:",
        err
      );

      toast.error("Error", err.message || "Failed to print invoice");
    }
  };

  // =====================================================
  // SEND INVOICE VIA EMAIL
  // =====================================================
  const [sendModal, setSendModal] = useState({ open: false, billingId: null, email: "" });
  const [sending, setSending] = useState(false);

  const handleSendInvoice = async () => {
    if (!sendModal.email.trim()) {
      toast.warning("Warning", "Please enter an email address.");
      return;
    }
    try {
      setSending(true);
      await axios.post(`${API_BASE_URL}/api/billing/` + sendModal.billingId + "/send-invoice", {
        email: sendModal.email,
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      toast.success("Email Sent", "Invoice sent successfully to " + sendModal.email);
      setSendModal({ open: false, billingId: null, email: "" });
    } catch (err) {
      toast.error("Email Failed", err.message || "Failed to send invoice");
    } finally {
      setSending(false);
    }
  };

  // =====================================================
  // BILLING STATISTICS
  // =====================================================

  const totalBilled = billings.reduce(
    (sum, billing) =>
      sum +
      Number(
        billing.totalAmount ||
          billing.amount ||
          0
      ),
    0
  );

  const collected = billings
    .filter(
      (billing) =>
        (billing.paymentStatus || "").toLowerCase() ===
        "paid"
    )
    .reduce(
      (sum, billing) =>
        sum +
        Number(
          billing.totalAmount ||
            billing.amount ||
            0
        ),
      0
    );

  const outstanding = totalBilled - collected;

  // =====================================================
  // RENDER
  // =====================================================
  return (
    <div>
      <PageHeader
        title="Billing"
        subtitle="View invoices and payment statuses"
      />

      {/* =================================================
          ERROR
      ================================================= */}
      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* =================================================
          STATS
      ================================================= */}
      <div className="mb-8 grid grid-cols-1 gap-px bg-line sm:grid-cols-3">

        <div className="border border-line bg-surface px-7 py-7">
          <p className="text-[9px] uppercase tracking-[0.24em] text-stone-light">
            Total Billed
          </p>

          <p className="mt-4 font-display text-3xl font-light text-ink">
            ${totalBilled.toLocaleString()}
          </p>
        </div>

        <div className="border border-line bg-surface px-7 py-7">
          <p className="text-[9px] uppercase tracking-[0.24em] text-stone-light">
            Collected
          </p>

          <p className="mt-4 font-display text-3xl font-light text-green-600">
            ${collected.toLocaleString()}
          </p>
        </div>

        <div className="border border-line bg-surface px-7 py-7">
          <p className="text-[9px] uppercase tracking-[0.24em] text-stone-light">
            Outstanding
          </p>

          <p className="mt-4 font-display text-3xl font-light text-gold-dark">
            ${outstanding.toLocaleString()}
          </p>
        </div>

      </div>

      {/* =================================================
          TABLE
      ================================================= */}
      <Card>
        <TableWrap>
          <table className="w-full">

            <thead>
              <tr>
                <Th>Invoice</Th>
                <Th>Guest</Th>
                <Th>Room</Th>
                <Th>Amount</Th>
                <Th>Payment</Th>
                <Th>Actions</Th>
              </tr>
            </thead>

            <tbody>

              {/* LOADING */}
              {loading ? (
                <Tr>
                  <Td
                    colSpan={6}
                    className="py-10 text-center text-stone"
                  >
                    Loading billing data...
                  </Td>
                </Tr>
              ) : billings.length === 0 ? (

                /* EMPTY */
                <Tr>
                  <Td
                    colSpan={6}
                    className="py-10 text-center text-stone"
                  >
                    No invoices found.
                  </Td>
                </Tr>

              ) : (

                /* BILLING DATA */
                billings.map((b) => {

                  const billId =
                    b._id || b.id;

                  const invoiceNumber =
                    b.invoiceNumber ||
                    (billId
                      ? billId
                          .slice(-6)
                          .toUpperCase()
                      : "N/A");

                  const guestName =
                    b.guest?.name ||
                    b.guest?.fullName ||
                    b.reservation?.guest?.name ||
                    b.reservation?.guest?.fullName ||
                    "Guest";

                  const roomNumber =
                    b.room?.roomNumber ||
                    b.room?.number ||
                    b.reservation?.room?.roomNumber ||
                    b.reservation?.room?.number ||
                    "-";

                  const amount =
                    b.totalAmount ||
                    b.amount ||
                    0;

                  const status =
                    b.paymentStatus ||
                    "Pending";

                  const isPaid =
                    status.toLowerCase() ===
                    "paid";

                  return (
                    <Tr key={billId}>

                      {/* INVOICE */}
                      <Td className="font-medium uppercase tracking-wide">
                        {invoiceNumber}
                      </Td>

                      {/* GUEST */}
                      <Td className="text-stone">
                        {guestName}
                      </Td>

                      {/* ROOM */}
                      <Td className="text-stone">
                        Room {roomNumber}
                      </Td>

                      {/* AMOUNT */}
                      <Td className="font-display text-base text-gold-dark">
                        $
                        {Number(
                          amount
                        ).toLocaleString()}
                      </Td>

                      {/* PAYMENT */}
                      <Td>
                        <Badge
                          tone={
                            isPaid
                              ? "success"
                              : "warning"
                          }
                        >
                          {status}
                        </Badge>
                      </Td>

                      {/* ACTIONS */}
                      <Td>
                        <div className="flex items-center gap-2">

                          {/* VIEW */}
                          <RowAction
                            icon={HiOutlineEye}
                            title="View Invoice"
                            onClick={() =>
                              handleView(
                                billId
                              )
                            }
                          />

                          {/* MARK AS PAID */}
                          {!isPaid && (
                            <RowAction
                              icon={
                                HiOutlineCheckCircle
                              }
                              title="Mark as Paid"
                              tone="success"
                              onClick={() =>
                                handleMarkAsPaid(
                                  billId
                                )
                              }
                            />
                          )}

                          {/* PRINT */}
                          <RowAction
                            icon={
                              HiOutlinePrinter
                            }
                            title="Print Invoice"
                            tone="sky"
                            onClick={() =>
                              handlePrint(
                                billId
                              )
                            }
                          />

                          {/* SEND INVOICE */}
                          <RowAction
                            icon={HiOutlineMail}
                            title="Send Invoice"
                            tone="success"
                            onClick={() =>
                              setSendModal({ open: true, billingId: billId, email: "" })
                            }
                          />

                        </div>
                      </Td>

                    </Tr>
                  );
                })
              )}

            </tbody>

          </table>
        </TableWrap>
      </Card>

      {/* Send Invoice Modal */}
      {sendModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md border border-line bg-surface p-8 shadow-xl">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h3 className="font-display text-xl font-light text-ink">Send Invoice via Email</h3>
              <button onClick={() => setSendModal({ open: false, billingId: null, email: "" })} className="text-stone hover:text-ink">✕</button>
            </div>
            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">Guest Email</label>
                <input
                  type="email"
                  value={sendModal.email}
                  onChange={(e) => setSendModal(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="guest@email.com"
                  className="w-full border border-line bg-transparent p-3 text-sm text-ink focus:border-gold focus:outline-none"
                  required
                />
              </div>
              <div className="flex justify-end gap-3 border-t border-line pt-4">
                <button onClick={() => setSendModal({ open: false, billingId: null, email: "" })} className="px-4 py-2 text-sm border border-line hover:bg-line">Cancel</button>
                <button onClick={handleSendInvoice} disabled={sending} className="px-4 py-2 text-sm bg-onyx text-gold hover:bg-onyx/90 disabled:opacity-50">
                  {sending ? "Sending..." : "Send Invoice"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
