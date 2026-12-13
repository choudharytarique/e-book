const nodemailer = require('nodemailer');
const { env } = require('../config/env');

let transporter = null;
if (env.smtp.host && env.smtp.user && env.smtp.pass) {
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

async function sendEmail({ to, subject, html, text }) {
  if (!transporter) {
    console.log(`[BOOKORA Email Fallback] To: ${to} | Subject: ${subject}\n${text || ''}`);
    return { delivered: false, mode: 'console_fallback' };
  }
  await transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html,
  });
  return { delivered: true, mode: 'smtp' };
}

module.exports = { sendEmail };
