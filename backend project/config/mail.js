const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = async () => {
  if (transporter) return transporter;

  if (process.env.MAIL_USER && process.env.MAIL_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.MAIL_PORT) || 587,
      secure: process.env.MAIL_SECURE === 'true',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
    await transporter.verify();
  }

  return transporter;
};

const sendMail = async ({ to, subject, html }) => {
  const t = await getTransporter();

  if (!t) {
    console.log(`\n📧 [DEV] Email not sent — no SMTP configured.`);
    console.log(`📧 [DEV] To: ${to}`);
    console.log(`📧 [DEV] Subject: ${subject}`);
    console.log(`📧 [DEV] Body preview: ${html.slice(0, 200)}...\n`);
    return { messageId: false, devMode: true };
  }

  const mailOptions = {
    from: process.env.MAIL_FROM || '"EPMS" <noreply@epms.com>',
    to,
    subject,
    html,
  };

  const info = await t.sendMail(mailOptions);
  if (info.messageId) {
    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`📧 Email sent to ${to}${previewUrl ? ` — preview: ${previewUrl}` : ''}`);
  }
  return info;
};

module.exports = { sendMail };
