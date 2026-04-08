import nodemailer from "nodemailer";
import * as env from "../config/env.config";

type EmailOptions =
  | { text: string; html?: never }
  | { html: string; text?: never };

export const sendEmail = async (
  email: string,
  subject: string,
  options: EmailOptions
) => {
  const transporter = nodemailer.createTransport({
    host: env.EMAIL_HOST || "smtp.zoho.com",
    port: parseInt(env.EMAIL_PORT as unknown as string) || 465,
    secure: true,
    auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS },
  });

  const mailOptions = {
    from: `${env.EMAIL_NAME} <${env.EMAIL_USER}>`,
    to: email,
    subject: subject,
    ...options,
  };

  await transporter.sendMail(mailOptions);
};
