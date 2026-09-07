import nodemailer from 'nodemailer';

// Setup transporter with fallback for development
const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user, pass }
    });
  }

  // Dev fallback logger
  return {
    sendMail: async (options) => {
      console.log('----------------------------------------------------');
      console.log(`[DEV EMAIL SIMULATOR] To: ${options.to}`);
      console.log(`[DEV EMAIL SIMULATOR] Subject: ${options.subject}`);
      console.log(`[DEV EMAIL SIMULATOR] Content Preview: ${options.text || options.html?.replace(/<[^>]*>?/gm, '').substring(0, 120)}...`);
      console.log('----------------------------------------------------');
      return { messageId: `dev-mock-${Date.now()}` };
    }
  };
};

const transporter = createTransporter();

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const from = process.env.EMAIL_FROM || '"RKMVCC E-Cell" <no-reply@ecell-rkmvcc.org>';
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text: text || html?.replace(/<[^>]*>?/gm, ''),
      html
    });
    return info;
  } catch (err) {
    console.error(`[Email Error] Failed to send email to ${to}:`, err.message);
    return null;
  }
};

export const emailTemplates = {
  verificationSuccess: (name, ecellId) => ({
    subject: '🎉 Congratulations! Your E-Cell Membership is Verified',
    html: `
      <div style="font-family: Arial, sans-serif; background: #0f1117; color: #f1f5f9; padding: 24px; border-radius: 8px;">
        <h2 style="color: #60a5fa; margin-bottom: 12px;">Welcome to RKMVCC E-Cell!</h2>
        <p>Dear <strong>${name}</strong>,</p>
        <p>Your membership application has been reviewed and officially verified by the leadership team.</p>
        <div style="background: #1e293b; padding: 16px; border-radius: 6px; margin: 16px 0; border-left: 4px solid #3b82f6;">
          <p style="margin: 0; font-size: 14px; color: #94a3b8;">Your Official E-Cell Member ID:</p>
          <p style="margin: 6px 0 0 0; font-size: 22px; font-weight: bold; color: #ffffff; letter-spacing: 1px;">${ecellId}</p>
        </div>
        <p>You can now log in to the hidden Team Portal, view your assigned tasks, access meeting links, and download your Official Digital ID Card.</p>
        <p style="margin-top: 24px; color: #94a3b8; font-size: 12px;">RKMVCC Entrepreneurship Cell &bull; Empowering Future Innovators</p>
      </div>
    `
  }),

  taskAssigned: (memberName, taskTitle, dueDate) => ({
    subject: `📋 New Task Assigned: ${taskTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; background: #0f1117; color: #f1f5f9; padding: 24px; border-radius: 8px;">
        <h2 style="color: #60a5fa; margin-bottom: 12px;">New Task Assigned</h2>
        <p>Hello <strong>${memberName}</strong>,</p>
        <p>You have been assigned a new task on the E-Cell Team Portal:</p>
        <div style="background: #1e293b; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 0; font-size: 18px; font-weight: bold; color: #ffffff;">${taskTitle}</p>
          <p style="margin: 8px 0 0 0; font-size: 14px; color: #f59e0b;">Due Date: ${new Date(dueDate).toLocaleString()}</p>
        </div>
        <p>Please log in to your dashboard to view the full details and submit your work before the deadline.</p>
      </div>
    `
  }),

  meetingInvite: (memberName, title, dateTime, meetLink) => ({
    subject: `🗓️ Meeting Scheduled: ${title}`,
    html: `
      <div style="font-family: Arial, sans-serif; background: #0f1117; color: #f1f5f9; padding: 24px; border-radius: 8px;">
        <h2 style="color: #60a5fa; margin-bottom: 12px;">E-Cell Meeting Scheduled</h2>
        <p>Hi <strong>${memberName}</strong>,</p>
        <p>You are invited to the following E-Cell team session:</p>
        <div style="background: #1e293b; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 0 0 8px 0; font-size: 18px; font-weight: bold; color: #ffffff;">${title}</p>
          <p style="margin: 0 0 12px 0; font-size: 14px; color: #94a3b8;">Time: ${new Date(dateTime).toLocaleString()}</p>
          <a href="${meetLink}" style="display: inline-block; background: #2563eb; color: #ffffff; padding: 10px 18px; text-decoration: none; border-radius: 4px; font-weight: bold;">Join Google Meet</a>
        </div>
        <p style="font-size: 13px; color: #94a3b8;">Meet Link: <a href="${meetLink}" style="color: #60a5fa;">${meetLink}</a></p>
      </div>
    `
  })
};
