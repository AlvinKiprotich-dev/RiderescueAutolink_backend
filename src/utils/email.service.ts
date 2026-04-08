import nodemailer from "nodemailer";
import * as env from "../config/env.config";

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // Configure transporter based on email service
    if (env.EMAIL_SERVICE === "gmail") {
      this.transporter = nodemailer.createTransport({
        service: "gmail",
        host: env.EMAIL_HOST,
        port: env.EMAIL_PORT,
        secure: false, // Gmail uses TLS
        auth: {
          user: env.EMAIL_USER,
          pass: env.EMAIL_PASS,
        },
      });
    } else {
      // Fallback to generic SMTP configuration
      this.transporter = nodemailer.createTransport({
        host: env.EMAIL_HOST,
        port: env.EMAIL_PORT,
        secure: env.EMAIL_PORT === 465, // true for 465, false for other ports
        auth: {
          user: env.EMAIL_USER,
          pass: env.EMAIL_PASS,
        },
      });
    }
  }

  /**
   * Send email with custom options
   */
  async sendEmail(options: EmailOptions): Promise<{ success: boolean; message: string }> {
    try {
      const mailOptions = {
        from: options.from || `${env.EMAIL_NAME} <${env.EMAIL_USER}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      };

      await this.transporter.sendMail(mailOptions);
      return { success: true, message: "Email sent successfully" };
    } catch (error) {
      console.error("Error sending email:", error);
      return { success: false, message: "Failed to send email" };
    }
  }

  /**
   * Send email using a template
   */
  async sendTemplateEmail(
    to: string | string[],
    template: EmailTemplate,
    from?: string
  ): Promise<{ success: boolean; message: string }> {
    return this.sendEmail({
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
      from,
    });
  }

  /**
   * Verify email configuration
   */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error("Email configuration error:", error);
      return false;
    }
  }
}

// Create singleton instance
export const emailService = new EmailService(); 