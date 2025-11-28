import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  try {
    const { to, subject, message } = await req.json();

    if (!to || !subject || !message) {
      return NextResponse.json({ success: false, error: "Missing required fields" });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      text: message,
      html: `<div style="font-family:sans-serif; line-height:1.5; white-space:pre-line;">${message}</div>`,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Error sending email:", err);
    return NextResponse.json({ success: false, error: err.message });
  }
}
