import { useEffect, useState } from "react";
import axios from "axios";
import {
  HiOutlineEye,
  HiOutlinePrinter,
  HiOutlineCheckCircle,
  HiOutlineMail,
} from "react-icons/hi";
import PageHeader from "../../components/dashboard/PageHeader";
import Card, {
  Th,
  Td,
  Tr,
  TableWrap,
  RowAction,
} from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function BillingManagement() {
  const [billingList, setBillingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const [error, setError] = useState("");

  // =========================
  // Fetch All Billings
  // GET /api/billing
  // =========================
  const fetchBillings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_BASE_URL}/api/billing`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = response.data;

      const formattedBillings = (data.billings || []).map(
        (billing) => ({
          id: billing._id,

          guest:
            billing.reservation?.guest?.name ||
            billing.reservation?.guest?.fullName ||
            "N/A",

          guestEmail:
            billing.reservation?.guest?.email ||
            billing.guestEmail ||
            "",

          room:
            billing.reservation?.room?.roomNumber ||
            billing.reservation?.room?.number ||
            "N/A",

          totalAmount: billing.totalAmount || 0,

          paymentStatus:
            billing.paymentStatus || "Pending",
        })
      );

      setBillingList(formattedBillings);
    } catch (err) {
      console.error("Billing fetch error:", err);

      setError(
        err?.response?.data?.message || err.message || "Failed to load billing data"
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // Load Billings on Mount
  // =========================
  useEffect(() => {
    fetchBillings();
  }, []);

  // =========================
  // Update Payment Status to Paid
  // PUT /api/billing/:id/payment
  // =========================
  const handleMarkAsPaid = async (billingId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API_BASE_URL}/api/billing/` + billingId + "/payment",
        { paymentStatus: "Paid" },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Payment Updated", "Payment status updated to Paid successfully!");
      await fetchBillings();
    } catch (err) {
      console.error("Update payment error:", err);
      toast.error("Payment Failed", err?.response?.data?.message || err.message || "Failed to update payment status");
    }
  };

  // =========================
  // Total Billing
  // =========================
  const total = billingList.reduce(
    (sum, billing) =>
      sum + Number(billing.totalAmount || 0),
    0
  );

  // =========================
  // Paid Billing
  // =========================
  const paid = billingList
    .filter(
      (billing) =>
        billing.paymentStatus === "Paid"
    )
    .reduce(
      (sum, billing) =>
        sum + Number(billing.totalAmount || 0),
      0
    );

  // =========================
  // View Invoice
  // GET /api/billing/:id
  // =========================
  const handleViewInvoice = async (billingId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API_BASE_URL}/api/billing/` + billingId,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = response.data;

      const invoice = data.invoice;
      
      let alertMsg = `Invoice Total: Rs. ${Number(invoice.totalAmount || 0).toLocaleString()}\n`;
      alertMsg += `Payment Status: ${invoice.paymentStatus || "Pending"}\n`;
      alertMsg += `Room Charges: Rs. ${Number(invoice.roomCharges || 0).toLocaleString()}\n`;
      alertMsg += `Additional Services Total: Rs. ${Number(invoice.additionalServicesTotal || 0).toLocaleString()}`;
      
      toast.info("Invoice Details", alertMsg);

    } catch (err) {
      console.error(
        "Invoice error:",
        err
      );

      toast.error(
        "Invoice Error",
        err.message ||
          "Failed to load invoice"
      );
    }
  };

  // =========================
  // Print Invoice (Only Paid)
  // GET /api/billing/:id
  // =========================
  const handlePrint = async (billingId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API_BASE_URL}/api/billing/` + billingId,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = response.data;

      const invoice = data.invoice;

      const guestName =
        invoice.guest?.name ||
        invoice.guest?.fullName ||
        "Guest";

      const roomNumber =
        invoice.room?.roomNumber ||
        invoice.room?.number ||
        "N/A";

      const services =
        invoice.additionalServices || [];

      const servicesHtml =
        services.length > 0
          ? services
              .map(
                (service) => `
                <tr>
                  <td>${service.serviceName || service.name || "Service"} ${service.description ? `<br><small class="text-gray-500">${service.description}</small>` : ''}</td>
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
                  No additional services requested.
                </td>
              </tr>
            `;

      const taxRate = invoice.taxRate || 0;
      const taxAmount = invoice.taxAmount || 0;
      const subTotal = (invoice.roomCharges || 0) + (invoice.additionalServicesTotal || 0);

      const printWindow = window.open(
        "",
        "_blank",
        "width=800,height=900"
      );

      if (!printWindow) {
        toast.warning("Pop-up Blocked", "Please allow pop-ups to print the invoice.");
        return;
      }

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Hotel Invoice</title>

            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 40px;
                color: #222;
              }

              .header {
                text-align: center;
                margin-bottom: 35px;
              }

              h1 {
                margin: 0;
                font-size: 28px;
              }

              .info {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                margin-bottom: 30px;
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
              .text-gray-500 { color: #6b7280; }
            </style>
          </head>

          <body>
            <div class="header">
              <h1>LUXURY STAY HOSPITALITY</h1>
              <h2>GUEST INVOICE</h2>
              <p>
                Invoice ID: ${billingId}
              </p>
            </div>

            <div class="info">
              <div>
                <strong>Guest Name:</strong>
                ${guestName}
              </div>

              <div>
                <strong>Room Number:</strong>
                ${roomNumber}
              </div>

              <div>
                <strong>Check-in Date:</strong>
                ${
                  invoice.checkIn
                    ? new Date(
                        invoice.checkIn
                      ).toLocaleDateString()
                    : "N/A"
                }
              </div>

              <div>
                <strong>Check-out Date:</strong>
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
                  <th>Amount (PKR)</th>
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

                <tr><td colspan="2"><strong>Additional Services:</strong></td></tr>
                ${servicesHtml}

                <tr>
                  <td>
                    <strong>
                      Additional Services Total
                    </strong>
                  </td>

                  <td>
                    Rs. ${Number(
                      invoice.additionalServicesTotal ||
                        0
                    ).toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td>
                    Subtotal
                  </td>

                  <td>
                    Rs. ${Number(subTotal).toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td>
                    Tax (${taxRate}%)
                  </td>

                  <td>
                    Rs. ${Number(taxAmount).toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td class="total">
                    GRAND TOTAL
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
                    ${invoice.paymentStatus}
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="footer">
              Thank you for staying with Luxury Stay Hospitality.<br>
              We hope to serve you again soon!
            </div>
          </body>
        </html>
      `);

      printWindow.document.close();

      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
      };
    } catch (err) {
      console.error(
        "Print invoice error:",
        err
      );

      toast.error(
        "Print Failed",
        err.message ||
          "Failed to print invoice"
      );
    }
  };

  // =========================
  // Send Invoice via Email
  // =========================
  const [sendModal, setSendModal] = useState({ open: false, billingId: null, email: "" });
  const [sending, setSending] = useState(false);

  const handleSendInvoice = async () => {
    if (!sendModal.email.trim()) {
      toast.warning("Email Required", "Please enter an email address.");
      return;
    }
    try {
      setSending(true);
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_BASE_URL}/api/billing/` + sendModal.billingId + "/send-invoice",
        { email: sendModal.email },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success("Invoice Sent", "Invoice sent successfully to " + sendModal.email);
      setSendModal({ open: false, billingId: null, email: "" });
    } catch (err) {
      toast.error("Send Failed", err?.response?.data?.message || err.message || "Failed to send invoice");
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Billing & Invoices"
        subtitle="View and track system-generated bills and payment statuses"
      />

      <div className="mb-8 grid grid-cols-1 gap-px bg-line sm:grid-cols-3">
        {[
          {
            label: "Total Billed",
            value: `Rs. ${total.toLocaleString()}`,
          },
          {
            label: "Collected",
            value: `Rs. ${paid.toLocaleString()}`,
          },
          {
            label: "Outstanding",
            value: `Rs. ${(
              total - paid
            ).toLocaleString()}`,
          },
        ].map((s) => (
          <div
            key={s.label}
            className="border border-line bg-surface px-7 py-7"
          >
            <p className="text-[9px] uppercase tracking-[0.24em] text-stone-light">
              {s.label}
            </p>

            <p className="mt-4 font-display text-3xl font-light text-ink">
              {s.value}
            </p>
          </div>
        ))}
      </div>

      <Card>
        <TableWrap>
          <table className="w-full">
            <thead>
              <tr>
                <Th>Invoice ID</Th>
                <Th>Guest Name</Th>
                <Th>Room No.</Th>
                <Th>Total Amount</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <Tr>
                  <Td
                    colSpan={6}
                    className="text-center text-stone py-4"
                  >
                    Loading billing data...
                  </Td>
                </Tr>
              ) : error ? (
                <Tr>
                  <Td
                    colSpan={6}
                    className="text-center text-red-500 py-4"
                  >
                    {error}
                  </Td>
                </Tr>
              ) : billingList.length === 0 ? (
                <Tr>
                  <Td
                    colSpan={6}
                    className="text-center text-stone py-4"
                  >
                    No billing records found.
                  </Td>
                </Tr>
              ) : (
                billingList.map((b) => (
                  <Tr key={b.id}>
                    <Td className="font-medium uppercase tracking-wide text-xs">
                      {b.id.substring(b.id.length - 8)}
                    </Td>

                    <Td className="text-stone font-medium">
                      {b.guest}
                    </Td>

                    <Td className="text-stone">
                      {b.room}
                    </Td>

                    <Td className="font-display text-base text-gold-dark font-semibold">
                      Rs. {Number(
                        b.totalAmount
                      ).toLocaleString()}
                    </Td>

                    <Td>
                      <Badge tone={b.paymentStatus === 'Paid' ? 'success' : 'warning'}>
                        {b.paymentStatus}
                      </Badge>
                    </Td>

                    <Td>
                      <div className="flex items-center gap-2">
                        <RowAction
                          icon={HiOutlineEye}
                          title="View Breakdown"
                          onClick={() =>
                            handleViewInvoice(
                              b.id
                            )
                          }
                        />

                        {b.paymentStatus !== "Paid" && (
                          <RowAction
                            icon={HiOutlineCheckCircle}
                            title="Mark as Paid"
                            tone="success"
                            onClick={() =>
                              handleMarkAsPaid(
                                b.id
                              )
                            }
                          />
                        )}

                        <RowAction
                          icon={HiOutlinePrinter}
                          title="Print Receipt"
                          tone="sky"
                          onClick={() =>
                            handlePrint(
                              b.id
                            )
                          }
                        />

                        <RowAction
                          icon={HiOutlineMail}
                          title="Send Invoice"
                          tone="success"
                          onClick={() =>
                            setSendModal({ open: true, billingId: b.id, email: b.guestEmail || "" })
                          }
                        />
                      </div>
                    </Td>
                  </Tr>
                ))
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