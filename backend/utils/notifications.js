const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

const sendWelcomeEmail = async (user) => {
  await transporter.sendMail({
    from: `"HopeHub" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: 'Welcome to HopeHub — Bridging Food & Hope',
    html: `<h2>Welcome, ${user.name}!</h2><p>Thank you for joining HopeHub as a <strong>${user.role}</strong>. Together we can end food waste.</p>`
  }).catch(console.error);
};

const sendDonationAlert = async (donation) => {
  // In production, query nearby NGOs and email them
  console.log('Alert: New donation listed —', donation.foodName);
};

module.exports = { sendWelcomeEmail, sendDonationAlert };