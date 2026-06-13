import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../config/logger';

let transporter: nodemailer.Transporter;

const initTransporter = () => {
  if (transporter) return transporter;

  // Fallback to fake SMTP or direct console logging if SMTP vars aren't set
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    logger.warn('SMTP Credentials missing. Custom mock mail stream initialized. Emails will log to console.');
    
    transporter = nodemailer.createTransport({
      streamTransport: true,
      newline: 'unix',
      buffer: true
    });
  } else {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT || 587,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

export const sendEmail = async (options: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> => {
  const mailTransporter = initTransporter();
  
  const mailOptions = {
    from: `"AI Interview Prep" <${env.FROM_EMAIL}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
  };

  const info = await mailTransporter.sendMail(mailOptions);
  
  // If console logger (streamTransport)
  if (info.message) {
    logger.info('--- MOCK EMAIL SENT ---');
    logger.debug(info.message.toString());
    logger.info('-----------------------');
  } else {
    logger.info(`Email sent to ${options.to} (MessageId: ${info.messageId})`);
  }
};

export const sendVerificationEmail = async (email: string, name: string, token: string) => {
  const verificationUrl = `${env.CLIENT_URL}/verify-email?token=${token}`;
  
  const html = `
    <div style="font-family: Outfit, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #3b82f6; text-align: center;">Welcome to AI Interview Prep!</h2>
      <p>Hi ${name},</p>
      <p>Thank you for registering. Please confirm your email address by clicking the link below:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verificationUrl}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">Verify Email Address</a>
      </div>
      <p>This verification link is valid for 24 hours.</p>
      <p>If you did not create an account, you can safely ignore this email.</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">AI Interview Prep &copy; 2026</p>
    </div>
  `;

  await sendEmail({
    to: email,
    subject: 'Verify your email address - AI Interview Prep',
    html,
  });
};

export const sendPasswordResetEmail = async (email: string, name: string, token: string) => {
  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${token}`;

  const html = `
    <div style="font-family: Outfit, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #ef4444; text-align: center;">Password Reset Request</h2>
      <p>Hi ${name},</p>
      <p>We received a request to reset your password. Click the link below to set a new password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="background-color: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">Reset Password</a>
      </div>
      <p>This reset link is valid for 1 hour.</p>
      <p>If you did not request a password reset, please ignore this email.</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">AI Interview Prep &copy; 2026</p>
    </div>
  `;

  await sendEmail({
    to: email,
    subject: 'Reset your password - AI Interview Prep',
    html,
  });
};
