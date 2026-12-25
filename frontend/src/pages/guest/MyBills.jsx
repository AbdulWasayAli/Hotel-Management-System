import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineEye, HiOutlinePrinter, HiOutlineMail } from "react-icons/hi";
import axios from "axios";
import PageHeader from "../../components/dashboard/PageHeader";
import Card, { Th, Td, Tr, TableWrap, RowAction } from "../../components/dashboard/Card";
import Badge from "../../components/common/Badge";
import { useToast } from "../../components/common/Toast";
import { API_BASE_URL } from "../../config/api.js";

export default function MyBills() {
  const toast = useToast();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // Fetch billing data from backend
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const fetchBills = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await axios.get(`${API_BASE_URL}/api/billing`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        const data = res.data;
        const billingList = data.billings || data.bills || data.invoices || data.list || data.data || (Array.isArray(data) ? data : []);
        
        setInvoices(billingList);
      } catch (err) {
        console.error("BILLING FETCH ERROR:", err);
        if (err.response?.status === 401) {
          localStorage.clear();
          navigate("/login", { replace: true });
          return;
        }
        setError("Failed to load your billing history.");
      } finally {
        setLoading(false);
      }
    };

    fetchBills();
  }, [navigate]);

  // Calculate outstanding balance dynamically for pending items
  const outstanding = invoices
    .filter((b) => (b.paymentStatus || b.status || "").toLowerCase() !== "paid")
    .reduce((s, b) => s + (b.totalAmount || b.amount || 0), 0);

  // CONDITION: View sirf Paid invoices ka khulega
  const handleView = (b) => {
    const payStatus = (b.paymentStatus || b.status || "").trim().toLowerCase();
    if (payStatus !== "paid") {
      toast.warning("Not Available", "Invoice details/breakdown is only available for Paid bills.");
      return;
    }

    const bId = b._id || b.id;
    const shortId = bId ? bId.slice(-6).toUpperCase() : "N/A";
    const roomNum = b.room?.roomNumber || b.roomNumber || b.room || "-";
    const amount = b.totalAmount || b.amount || 0;

    let alertMsg = `--- LuxuryStay Invoice Breakdown ---\n\n`;
    alertMsg += `Invoice ID: #${shortId}\n`;
    alertMsg += `Room: Room ${roomNum}\n`;
    alertMsg += `Total Amount: Rs. ${Number(amount).toLocaleString()}\n`;
    alertMsg += `Status: PAID`;

    toast.info("Invoice Breakdown", alertMsg);
  };

  // CONDITION: Print/Slip sirf Paid invoices ka niklega
  const handlePrint = (b) => {
    const payStatus = (b.paymentStatus || b.status || "").trim().toLowerCase();
    if (payStatus !== "paid") {
      toast.warning("Not Available", "Print is only available for Paid invoices. This bill is still Pending.");
      return;
    }

    const bId = b._id || b.id;
    const shortId = bId ? bId.slice(-6).toUpperCase() : "N/A";
    const roomNum = b.room?.roomNumber || b.roomNumber || b.room || "-";
    const amount = b.totalAmount || b.amount || 0;

    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice #${shortId}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
            .invoice-box { max-width: 600px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0, 0, 0, 0.15); }
            h2 { text-align: center; color: #b8860b; }
            .details { margin-top: 20px; margin-bottom: 20px; width: 100%; border-collapse: collapse; }
            .details th, .details td { padding: 10px; border-bottom: 1px solid #ddd; text-align: left; }
            .total { font-size: 18px; font-weight: bold; text-align: right; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="invoice-box">
            <h2>LuxuryStay Invoice</h2>
            <p><strong>Invoice ID:</strong> #${shortId}</p>
            <p><strong>Status:</strong> PAID</p>
            <table class="details">
              <tr><th>Room</th><td>Room ${roomNum}</td></tr>
              <tr><th>Amount Paid</th><td>Rs. ${amount.toLocaleString()}</td></tr>
            </table>
            <div class="total">Total: Rs. ${amount.toLocaleString()}</div>
          </div>
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Send Invoice via Email
  const [sendModal, setSendModal] = useState({ open: false, billingId: null, email: "" });
  const [sending, setSending] = useState(false);

  const handleSendInvoice = async () => {
    if (!sendModal.email.trim()) {
      toast.warning("Email Required", "Please enter an email address.");
      return;
    }
    try {
      setSending(true);
      const res = await axios.post(
        `${API_BASE_URL}/api/billing/${sendModal.billingId}/send-invoice`,
        { email: sendModal.email },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      const data = res.data;
      toast.success("Invoice Sent", "Invoice sent successfully to " + sendModal.email);
      setSendModal({ open: false, billingId: null, email: "" });
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to send invoice";
      toast.error("Send Failed", msg);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div>
        <PageHeader
          title="My Bills"
          subtitle="Your billing history and payment status"
        />
        <div className="flex min-h-[300px] items-center justify-center text-sm text-stone">
          Loading your bills...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="My Bills"
        subtitle="Your billing history and payment status"
        action={
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-[0.24em] text-stone-light">Outstanding</p>
            <p className="mt-1 font-display text-2xl font-light text-gold-dark">
              Rs. {outstanding.toLocaleString()}
            </p>
          </div>
        }
      />

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      <Card>
        <TableWrap>
          <table className="w-full">
            <thead>
              <tr>
                <Th>Invoice</Th>
                <Th>Room</Th>
                <Th>Amount</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-sm text-stone">
                    No billing records found.
                  </td>
                </tr>
              ) : (
                invoices.map((b) => {
                  const bId = b._id || b.id;
                  const shortId = bId ? bId.slice(-6).toUpperCase() : "N/A";
                  const roomNum = b.room?.roomNumber || b.roomNumber || b.room || "-";
                  const amount = b.totalAmount || b.amount || 0;
                  const payStatus = b.paymentStatus || b.status || "Pending";

                  return (
                    <Tr key={bId}>
                      <Td className="font-medium uppercase tracking-wide">#{shortId}</Td>
                      <Td className="text-stone">Room {roomNum}</Td>
                      <Td className="font-display text-base text-gold-dark">
                        Rs. {amount.toLocaleString()}
                      </Td>
                      <Td>
                        <Badge tone={payStatus.toLowerCase() === 'paid' ? 'success' : 'warning'}>
                          {payStatus}
                        </Badge>
                      </Td>
                      <Td>
                        <div className="flex items-center gap-2">
                          <RowAction
                            icon={HiOutlineEye}
                            title="View Invoice"
                            onClick={() => handleView(b)}
                          />
                          <RowAction
                            icon={HiOutlinePrinter}
                            title="Print Paid Invoice"
                            tone="sky"
                            onClick={() => handlePrint(b)}
                          />
                          <RowAction
                            icon={HiOutlineMail}
                            title="Send Invoice"
                            tone="success"
                            onClick={() => setSendModal({ open: true, billingId: bId, email: "" })}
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
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">Your Email</label>
                <input
                  type="email"
                  value={sendModal.email}
                  onChange={(e) => setSendModal(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="your@email.com"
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
