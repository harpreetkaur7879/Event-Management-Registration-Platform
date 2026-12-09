const nodemailer = require('nodemailer');

const sendConfirmationEmail = async ({
  to,
  participantName,
  eventName,
  eventDate,
  eventTime,
  venue,
  registrationId,
  ticketCategory,
  qrCodeDataUrl,
}) => {
  if (!to) return null;

  try {
    let transporter;

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.ethereal.email',
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } else {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }

    const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #f8fafc; border-radius: 12px;">
        <div style="background: #ffffff; padding: 32px; border-radius: 12px; border: 1px solid #e2e8f0;">
          <div style="text-align: center; margin-bottom: 24px;">
            <span style="display: inline-block; padding: 6px 14px; background: #eef2ff; color: #4f46e5; border-radius: 9999px; font-size: 12px; font-weight: 600;">REGISTRATION CONFIRMED</span>
            <h1 style="margin: 16px 0 8px; font-size: 24px; color: #0f172a;">You're going to ${eventName}!</h1>
            <p style="margin: 0; color: #64748b; font-size: 15px;">Hi ${participantName || 'Participant'}, your spot is officially reserved.</p>
          </div>

          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
            <p style="margin: 6px 0; font-size: 14px; color: #334155;"><strong>Registration ID:</strong> ${registrationId}</p>
            <p style="margin: 6px 0; font-size: 14px; color: #334155;"><strong>Ticket Category:</strong> ${ticketCategory}</p>
            <p style="margin: 6px 0; font-size: 14px; color: #334155;"><strong>Date:</strong> ${formattedDate}</p>
            <p style="margin: 6px 0; font-size: 14px; color: #334155;"><strong>Time:</strong> ${eventTime}</p>
            ${venue ? `<p style="margin: 6px 0; font-size: 14px; color: #334155;"><strong>Location:</strong> ${venue}</p>` : ''}
          </div>

          ${
            qrCodeDataUrl
              ? `<div style="text-align: center; margin-top: 20px;">
                   <p style="font-size: 13px; color: #64748b; margin-bottom: 10px;">Present this QR code at the event check-in:</p>
                   <img src="${qrCodeDataUrl}" alt="Ticket QR Code" style="width: 160px; height: 160px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px;" />
                 </div>`
              : ''
          }
        </div>
        <p style="text-align: center; font-size: 12px; color: #94a3b8; margin-top: 16px;">Powered by Eventora</p>
      </div>
    `;

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'Eventora <noreply@eventora.app>',
      to,
      subject: `Ticket Confirmed: ${eventName} (${registrationId})`,
      html,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`Confirmation email preview URL: ${previewUrl}`);
    }
    return info;
  } catch (error) {
    console.error('Email delivery error:', error.message);
    return null;
  }
};

module.exports = { sendConfirmationEmail };
