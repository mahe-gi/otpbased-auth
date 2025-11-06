import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

// Configure AWS SES Client
const sesClient = new SESClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * Send OTP email via Amazon SES
 * @param {string} email - Recipient email address
 * @param {string} otp - 6-digit OTP code
 * @returns {Promise<boolean>} - Success status
 */
export const sendOTPEmail = async (email, otp) => {
  const params = {
    Source: process.env.SES_FROM_EMAIL || 'noreply@digitalbevy.com',
    Destination: {
      ToAddresses: [email],
    },
    Message: {
      Subject: {
        Data: 'Your Login OTP Code',
        Charset: 'UTF-8',
      },
      Body: {
        Html: {
          Data: `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="UTF-8">
                <style>
                  body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                  .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                  .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                  .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                  .otp-box { background-color: #fff; border: 2px dashed #4F46E5; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 20px 0; border-radius: 8px; }
                  .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #6b7280; }
                  .warning { color: #ef4444; font-size: 14px; margin-top: 10px; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="header">
                    <h1>DigitalBevy Login</h1>
                  </div>
                  <div class="content">
                    <h2>Your One-Time Password</h2>
                    <p>Hello,</p>
                    <p>You requested to log in to your account. Please use the following OTP code:</p>
                    <div class="otp-box">${otp}</div>
                    <p>This code will expire in <strong>${process.env.OTP_EXPIRY_MINUTES || '10'} minutes</strong>.</p>
                    <p class="warning">⚠️ If you didn't request this code, please ignore this email.</p>
                    <p>Best regards,<br>DigitalBevy Team</p>
                  </div>
                  <div class="footer">
                    <p>This is an automated email. Please do not reply.</p>
                  </div>
                </div>
              </body>
            </html>
          `,
          Charset: 'UTF-8',
        },
        Text: {
          Data: `Your OTP code is: ${otp}\n\nThis code will expire in ${process.env.OTP_EXPIRY_MINUTES || '10'} minutes.\n\nIf you didn't request this code, please ignore this email.\n\nBest regards,\nDigitalBevy Team`,
          Charset: 'UTF-8',
        },
      },
    },
  };

  try {
    const command = new SendEmailCommand(params);
    await sesClient.send(command);
    console.log(`✅ OTP email sent successfully to ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending OTP email:', error);
    throw new Error('Failed to send OTP email. Please try again.');
  }
};

/**
 * Send welcome email to new user
 * @param {string} email - Recipient email address
 * @param {string} name - User name
 * @returns {Promise<boolean>} - Success status
 */
export const sendWelcomeEmail = async (email, name) => {
  const params = {
    Source: process.env.SES_FROM_EMAIL || 'noreply@digitalbevy.com',
    Destination: {
      ToAddresses: [email],
    },
    Message: {
      Subject: {
        Data: 'Welcome to DigitalBevy!',
        Charset: 'UTF-8',
      },
      Body: {
        Html: {
          Data: `
            <!DOCTYPE html>
            <html>
              <body style="font-family: Arial, sans-serif;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h2>Welcome, ${name}! 🎉</h2>
                  <p>Your account has been successfully created.</p>
                  <p>You can now log in using your email address and OTP verification.</p>
                  <p>Best regards,<br>DigitalBevy Team</p>
                </div>
              </body>
            </html>
          `,
          Charset: 'UTF-8',
        },
      },
    },
  };

  try {
    const command = new SendEmailCommand(params);
    await sesClient.send(command);
    console.log(`✅ Welcome email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending welcome email:', error);
    // Don't throw error - welcome email is not critical
    return false;
  }
};
