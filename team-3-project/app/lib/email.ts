import nodemailer from "nodemailer";
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER, 
    pass: process.env.SMTP_PASS, 
  },
});
export async function sendEmail(
  to: string,
  message: string,
  subject: string = "Notification"
) {
  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to,
      subject,
      text: message,
      html: `<p>${message}</p>`,
    };
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: " + info.response);
  } catch (err) {
    console.error("Error sending email:", err);
  }
}