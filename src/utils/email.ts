import nodemailer from "nodemailer";
import { config } from "../config/env";

export interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.EMAIL_HOST,
      port: config.EMAIL_PORT,
      secure: config.EMAIL_PORT === 465, // true for 465, false for other ports
      auth: {
        user: config.EMAIL_USER,
        pass: config.EMAIL_PASS,
      },
    });
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `"Rental App" <${config.EMAIL_USER}>`,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });

      console.log(`📧 Email sent successfully to ${options.to}`);
    } catch (error) {
      console.error("❌ Email sending failed:", error);
      throw new Error("Email sending failed");
    }
  }

  async sendPasswordResetEmail(
    email: string,
    resetToken: string
  ): Promise<void> {
    const resetUrl = `${config.CLIENT_URL}/reset-password?token=${resetToken}`;

    const html = `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #333; margin-bottom: 10px;">Password Reset Request</h1>
          <p style="color: #666; font-size: 16px;">We received a request to reset your password</p>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 25px; border-radius: 8px; margin-bottom: 25px;">
          <p style="margin-bottom: 20px; color: #333; line-height: 1.6;">
            Click the button below to reset your password. This link will expire in 1 hour.
          </p>
          
          <div style="text-align: center; margin: 25px 0;">
            <a href="${resetUrl}" 
               style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
              Reset Password
            </a>
          </div>
          
          <p style="margin-top: 20px; color: #666; font-size: 14px;">
            If the button doesn't work, copy and paste this link into your browser:
            <br>
            <a href="${resetUrl}" style="color: #007bff; word-break: break-all;">${resetUrl}</a>
          </p>
        </div>
        
        <div style="border-top: 1px solid #eee; padding-top: 20px;">
          <p style="color: #666; font-size: 14px; margin-bottom: 10px;">
            If you didn't request this password reset, please ignore this email.
          </p>
          <p style="color: #666; font-size: 14px;">
            For security reasons, this link will expire in 1 hour.
          </p>
        </div>
      </div>
    `;

    const text = `
      Password Reset Request
      
      We received a request to reset your password.
      
      Please click on the following link to reset your password:
      ${resetUrl}
      
      This link will expire in 1 hour.
      
      If you didn't request this password reset, please ignore this email.
    `;

    await this.sendEmail({
      to: email,
      subject: "Password Reset Request",
      text,
      html,
    });
  }

  async sendWelcomeEmail(email: string, name: string): Promise<void> {
    const html = `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #333; margin-bottom: 10px;">Welcome to Auth App!</h1>
          <p style="color: #666; font-size: 16px;">Thank you for joining us, ${name}!</p>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 25px; border-radius: 8px; margin-bottom: 25px;">
          <p style="margin-bottom: 20px; color: #333; line-height: 1.6;">
            Your account has been successfully created. You can now start using all our features.
          </p>
          
          <div style="text-align: center; margin: 25px 0;">
            <a href="${config.CLIENT_URL}/login" 
               style="background-color: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
              Go to Dashboard
            </a>
          </div>
        </div>
        
        <div style="border-top: 1px solid #eee; padding-top: 20px;">
          <p style="color: #666; font-size: 14px;">
            If you have any questions, feel free to reach out to our support team.
          </p>
        </div>
      </div>
    `;

    const text = `
      Welcome to Auth App!
      
      Thank you for joining us, ${name}!
      
      Your account has been successfully created. You can now start using all our features.
      
      Visit: ${config.CLIENT_URL}/login
      
      If you have any questions, feel free to reach out to our support team.
    `;

    await this.sendEmail({
      to: email,
      subject: "Welcome to Auth App!",
      text,
      html,
    });
  }
}

export const emailService = new EmailService();
