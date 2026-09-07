import nodemailer from "nodemailer";

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

const sendInvoiceEmail = async (to, guestName, invoiceHtml) => {
  try {
    const info = await getTransporter().sendMail({
      from: `"Luxury Stay Hospitality" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Invoice - Luxury Stay Hospitality`,
      html: invoiceHtml,
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error: error.message };
  }
};

export { sendInvoiceEmail };
