import Billing from "../models/Billing.js";
import Reservation from "../models/Reservation.js";
import GuestService from "../models/GuestService.js";
import SystemSetting from "../models/SystemSetting.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { sendInvoiceEmail } from "../utils/emailService.js";

// =====================================================
// CREATE BILL (Auto-fetches completed guest services)
// =====================================================

const createBilling = async (req, res) => {
  try {
    const {
      reservation,
      additionalServices = [],
    } = req.body;

    if (!reservation) {
      return res.status(400).json({
        status: "error",
        message: "Reservation is required",
      });
    }

    const existingBilling =
      await Billing.findOne({
        reservation,
      });

    if (existingBilling) {
      return res.status(400).json({
        status: "error",
        message:
          "Bill already exists for this reservation.",
        billing: existingBilling,
      });
    }

    const data =
      await Reservation.findById(
        reservation
      )
        .populate("room")
        .populate("guest");

    if (!data) {
      return res.status(404).json({
        status: "error",
        message: "Reservation not found",
      });
    }

    if (!data.room) {
      return res.status(404).json({
        status: "error",
        message:
          "Room not found for this reservation",
      });
    }

    const checkIn =
      new Date(data.checkIn);

    const checkOut =
      new Date(data.checkOut);

    const durationOfStay = Math.ceil(
      (checkOut - checkIn) /
        (1000 * 60 * 60 * 24)
    );

    if (durationOfStay <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid stay duration",
      });
    }

    const roomRate =
      Number(data.room.pricePerNight);

    if (
      Number.isNaN(roomRate) ||
      roomRate < 0
    ) {
      return res.status(400).json({
        status: "error",
        message:
          "Invalid room price",
      });
    }

    const roomCharges =
      roomRate * durationOfStay;

    // =================================================
    // AUTO-FETCH COMPLETED SERVICES FROM GUEST SERVICES
    // =================================================
    const completedServices = await GuestService.find({
      reservation: reservation,
      $or: [
        { status: { $regex: /^completed$/i } },
        { serviceStatus: { $regex: /^completed$/i } }
      ]
    });

    // Map completed services to the format required by billing schema
    const fetchedServices = completedServices.map(s => ({
      name: s.serviceType || s.description || "Service",
      amount: Number(s.price || s.amount || 500) // Default price agar price field na ho toh 500 set ho jayegi
    }));

    // Combine manual body services and auto-fetched services
    const combinedServices = [...additionalServices, ...fetchedServices];

    let additionalServicesTotal = 0;

    if (Array.isArray(combinedServices)) {
      combinedServices.forEach(
        (service) => {
          additionalServicesTotal +=
            Number(service.amount || 0);
        }
      );
    }

    const totalAmount =
      roomCharges +
      additionalServicesTotal;

    // Tax rate from SystemSettings
    const settings = await SystemSetting.findOne();
    const taxRate = settings?.taxRate || 0;
    const taxAmount = Math.round(totalAmount * taxRate / 100);
    const finalAmount = totalAmount + taxAmount;

    const billing =
      await Billing.create({
        reservation,
        roomRate,
        durationOfStay,
        roomCharges,
        additionalServices: combinedServices,
        additionalServicesTotal,
        totalAmount: finalAmount,
        taxRate,
        taxAmount,
        paymentStatus: "Pending",
      });

    // Notify guest about new bill
    const reservationData = await Reservation.findById(reservation).populate("guest", "-password");
    if (reservationData?.guest) {
      await Notification.create({
        user: reservationData.guest._id,
        title: "New Bill Generated",
        message: `Your bill of Rs. ${finalAmount.toLocaleString()} has been generated. Please check your bills.`,
        type: "billing",
        link: "/guest/my-bills",
      });
    }

    return res.status(201).json({
      status: "success",
      message:
        "Bill Generated Successfully!",
      billing,
    });
  } catch (error) {
    console.log(
      "CREATE BILL ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message: "Billing Failed",
    });
  }
};

// =====================================================
// GET ALL BILLING RECORDS (Dynamically syncs services)
// =====================================================

const getBillings = async (req, res) => {
  try {
    let billings = [];

    if (
      req.user.role === "admin" ||
      req.user.role === "manager" ||
      req.user.role === "receptionist"
    ) {
      billings =
        await Billing.find()
          .populate({
            path: "reservation",
            populate: [
              {
                path: "guest",
                select: "-password",
              },
              {
                path: "room",
              },
            ],
          })
          .sort({
            createdAt: -1,
          });
    } else if (req.user.role === "guest") {
      const guestId = req.user._id || req.user.id;

      const allBills = await Billing.find()
        .populate({
          path: "reservation",
          populate: [
            { path: "guest", select: "-password" },
            { path: "room" },
          ],
        })
        .sort({ createdAt: -1 });

      billings = allBills.filter(b => {
        const resGuestId = 
          b.reservation?.guest?._id?.toString() || 
          b.reservation?.guest?.toString();
        
        const directGuestId = b.guest?.toString();

        return (
          resGuestId === guestId?.toString() || 
          directGuestId === guestId?.toString()
        );
      });
    }

    // Dynamic sync: Update bills with latest completed guest services on fetch
    for (let billing of billings) {
      if (billing.reservation && billing.reservation._id) {
        const completedServices = await GuestService.find({
          reservation: billing.reservation._id,
          $or: [
            { status: { $regex: /^completed$/i } },
            { serviceStatus: { $regex: /^completed$/i } }
          ]
        });

        const fetchedServices = completedServices.map(s => ({
          name: s.serviceType || s.description || "Service",
          amount: Number(s.price || s.amount || 500)
        }));

        // If new completed services are found, recalculate total dynamically
        if (fetchedServices.length > 0) {
          let additionalServicesTotal = 0;
          fetchedServices.forEach(s => {
            additionalServicesTotal += Number(s.amount || 0);
          });
          billing.additionalServices = fetchedServices;
          billing.additionalServicesTotal = additionalServicesTotal;
          billing.totalAmount = (billing.roomCharges || 0) + additionalServicesTotal;
        }
      }
    }

    return res.status(200).json({
      status: "success",
      message: "Billing List",
      billings,
    });
  } catch (error) {
    console.log(
      "GET BILLINGS ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message:
        "Billing Fetch Failed",
    });
  }
};

// =====================================================
// GET SINGLE INVOICE
// =====================================================

const getInvoice = async (req, res) => {
  try {
    let billing = await Billing.findById(
      req.params.id
    ).populate({
      path: "reservation",
      populate: [
        {
          path: "guest",
          select: "-password",
        },
        {
          path: "room",
        },
      ],
    });

    if (!billing) {
      return res.status(404).json({
        status: "error",
        message: "Invoice not found",
      });
    }

    if (!billing.reservation) {
      return res.status(400).json({
        status: "error",
        message:
          "Reservation not found for this invoice",
      });
    }

    if (req.user.role === "guest") {
      const invoiceGuestId =
        billing.reservation.guest?._id?.toString();

      const loggedInGuestId =
        req.user._id?.toString();

      if (
        !invoiceGuestId ||
        !loggedInGuestId ||
        invoiceGuestId !== loggedInGuestId
      ) {
        return res.status(403).json({
          status: "error",
          message:
            "You are not authorized to view this invoice",
        });
      }
    }

    // Auto-sync completed services for single invoice view
    const completedServices = await GuestService.find({
      reservation: billing.reservation._id,
      $or: [
        { status: { $regex: /^completed$/i } },
        { serviceStatus: { $regex: /^completed$/i } }
      ]
    });

    const fetchedServices = completedServices.map(s => ({
      name: s.serviceType || s.description || "Service",
      amount: Number(s.price || s.amount || 500)
    }));

    let additionalServicesTotal = 0;
    fetchedServices.forEach(s => {
      additionalServicesTotal += Number(s.amount || 0);
    });

    billing.additionalServices = fetchedServices;
    billing.additionalServicesTotal = additionalServicesTotal;
    
    // Tax apply karo
    const settings = await SystemSetting.findOne();
    const taxRate = settings?.taxRate || 0;
    const subTotal = (billing.roomCharges || 0) + additionalServicesTotal;
    const taxAmount = Math.round(subTotal * taxRate / 100);
    billing.totalAmount = subTotal + taxAmount;
    billing.taxRate = taxRate;
    billing.taxAmount = taxAmount;

    return res.status(200).json({
      status: "success",
      message: "Invoice Details",

      invoice: {
        _id: billing._id,
        reservation:
          billing.reservation?._id || null,
        guest:
          billing.reservation?.guest || null,
        room:
          billing.reservation?.room || null,
        checkIn:
          billing.reservation?.checkIn || null,
        checkOut:
          billing.reservation?.checkOut || null,
        roomRate:
          billing.roomRate || 0,
        durationOfStay:
          billing.durationOfStay || 0,
        roomCharges:
          billing.roomCharges || 0,
        additionalServices:
          billing.additionalServices || [],
        additionalServicesTotal:
          billing.additionalServicesTotal || 0,
        taxRate: taxRate,
        taxAmount: taxAmount,
        totalAmount:
          billing.totalAmount || 0,
        paymentStatus:
          billing.paymentStatus || "Pending",
        createdAt:
          billing.createdAt || null,
      },
    });
  } catch (error) {
    console.error(
      "GET INVOICE ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message: "Invoice Fetch Failed",
      error: error.message,
    });
  }
};

// =====================================================
// UPDATE PAYMENT STATUS
// =====================================================

const updatePayment = async (req, res) => {
  try {
    const {
      paymentStatus,
    } = req.body;

    if (
      !paymentStatus ||
      !["Pending", "Paid"].includes(
        paymentStatus
      )
    ) {
      return res.status(400).json({
        status: "error",
        message:
          "Payment status must be Pending or Paid",
      });
    }

    const billing =
      await Billing.findByIdAndUpdate(
        req.params.id,
        {
          paymentStatus,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!billing) {
      return res.status(404).json({
        status: "error",
        message:
          "Bill not found",
      });
    }

    return res.status(200).json({
      status: "success",
      message:
        "Payment Updated Successfully!",
      billing,
    });
  } catch (error) {
    console.log(
      "UPDATE PAYMENT ERROR:",
      error
    );

    return res.status(500).json({
      status: "error",
      message:
        "Payment Update Failed",
    });
  }
};

// =====================================================
// SEND INVOICE VIA EMAIL
// =====================================================

const sendInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        status: "error",
        message: "Email address is required",
      });
    }

    const billing = await Billing.findById(id)
      .populate({
        path: "reservation",
        populate: [
          { path: "guest", select: "-password" },
          { path: "room" },
        ],
      });

    if (!billing) {
      return res.status(404).json({
        status: "error",
        message: "Bill not found",
      });
    }

    const reservation = billing.reservation;
    const guestName = reservation?.guest?.name || reservation?.guest?.fullName || "Guest";
    const roomNumber = reservation?.room?.roomNumber || "N/A";
    const services = billing.additionalServices || [];

    const servicesHtml = services.length > 0
      ? services.map(s => `
          <tr>
            <td style="padding:10px;border-bottom:1px solid #ddd;">${s.name || s.serviceName || "Service"}</td>
            <td style="padding:10px;border-bottom:1px solid #ddd;text-align:right;">Rs. ${Number(s.amount || 0).toLocaleString()}</td>
          </tr>
        `).join("")
      : `<tr><td colspan="2" style="padding:10px;text-align:center;">No additional services</td></tr>`;

    const taxRate = billing.taxRate || 0;
    const taxAmount = billing.taxAmount || 0;
    const subTotal = (billing.roomCharges || 0) + (billing.additionalServicesTotal || 0);

    const invoiceHtml = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family:Arial,sans-serif;padding:40px;color:#222;">
        <div style="text-align:center;margin-bottom:35px;">
          <h1 style="margin:0;font-size:28px;">LUXURY STAY HOSPITALITY</h1>
          <h2 style="margin:5px 0;">GUEST INVOICE</h2>
          <p>Invoice ID: ${id}</p>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:30px;">
          <div><strong>Guest Name:</strong> ${guestName}</div>
          <div><strong>Room Number:</strong> ${roomNumber}</div>
          <div><strong>Check-in:</strong> ${reservation?.checkIn ? new Date(reservation.checkIn).toLocaleDateString() : "N/A"}</div>
          <div><strong>Check-out:</strong> ${reservation?.checkOut ? new Date(reservation.checkOut).toLocaleDateString() : "N/A"}</div>
        </div>

        <table style="width:100%;border-collapse:collapse;margin-top:20px;">
          <thead>
            <tr>
              <th style="padding:12px;border-bottom:1px solid #ddd;text-align:left;background:#f5f5f5;">Description</th>
              <th style="padding:12px;border-bottom:1px solid #ddd;text-align:right;background:#f5f5f5;">Amount (PKR)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding:10px;border-bottom:1px solid #ddd;">Room Charges (${billing.durationOfStay || 0} nights × Rs. ${Number(billing.roomRate || 0).toLocaleString()})</td>
              <td style="padding:10px;border-bottom:1px solid #ddd;text-align:right;">Rs. ${Number(billing.roomCharges || 0).toLocaleString()}</td>
            </tr>
            ${servicesHtml}
            <tr>
              <td style="padding:10px;border-bottom:1px solid #ddd;"><strong>Subtotal</strong></td>
              <td style="padding:10px;border-bottom:1px solid #ddd;text-align:right;">Rs. ${Number(subTotal).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding:10px;border-bottom:1px solid #ddd;">Tax (${taxRate}%)</td>
              <td style="padding:10px;border-bottom:1px solid #ddd;text-align:right;">Rs. ${Number(taxAmount).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding:12px;border-bottom:1px solid #ddd;font-size:20px;font-weight:bold;">GRAND TOTAL</td>
              <td style="padding:12px;border-bottom:1px solid #ddd;text-align:right;font-size:20px;font-weight:bold;">Rs. ${Number(billing.totalAmount || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding:10px;"><strong>Payment Status</strong></td>
              <td style="padding:10px;text-align:right;font-weight:bold;color:green;">${billing.paymentStatus}</td>
            </tr>
          </tbody>
        </table>

        <div style="margin-top:40px;text-align:center;color:#777;font-size:13px;">
          Thank you for staying with Luxury Stay Hospitality.<br>
          We hope to serve you again soon!
        </div>
      </body>
      </html>
    `;

    const result = await sendInvoiceEmail(email, guestName, invoiceHtml);

    if (!result.success) {
      return res.status(500).json({
        status: "error",
        message: "Failed to send email: " + result.error,
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Invoice sent to " + email,
    });
  } catch (error) {
    console.log("SEND INVOICE ERROR:", error);
    return res.status(500).json({
      status: "error",
      message: "Failed to send invoice",
    });
  }
};

export default {
  createBilling,
  getBillings,
  getInvoice,
  updatePayment,
  sendInvoice,
};